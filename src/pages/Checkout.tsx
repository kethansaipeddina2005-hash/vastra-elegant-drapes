import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDeliveryRates } from "@/hooks/useDeliveryRates";
import { deliveryCharge, deliveryCountries, countryName } from "@/lib/delivery";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { usePricing } from "@/contexts/PricingContext";
import { toast } from "@/hooks/use-toast";
import { Loader2, Lock, ShieldCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { effectiveCouponPercent } from "@/lib/couponScope";
import { useAutoApplyCoupon } from "@/hooks/useAutoApplyCoupon";
import SEO from "@/components/SEO";
import { trackBeginCheckout, trackAddPaymentInfo } from "@/lib/analytics";

declare global {
  interface Window {
    Razorpay: any;
  }
}

import { attachCartCustomer, markCartPurchased } from "@/lib/cartTracking";

const GUEST_TOKEN_KEY = "vastra_guest_token";
const GUEST_ORDER_KEY = "vastra_guest_order_id";
const DETAILS_KEY = "vastra_checkout_details";

interface SavedAddress {
  id: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code: string;
  country?: string;
  is_default: boolean;
}

const emptyDetails = {
  fullName: "",
  email: "",
  phone: "",
  address: "",
  pincode: "",
};

const Checkout = () => {
  const navigate = useNavigate();
  const {
    cart,
    cartTotal,
    promoCode: savedPromoCode,
    discountPercent: savedDiscountPercent,
    setPromoCode: savePromoCode,
    setDiscountPercent: saveDiscountPercent,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const { user } = useAuth();
  const { pricingRegion, getDisplayPrice } = usePricing();

  // Guest checkout is the default. Details persist so an abandoned checkout resumes instantly.
  const [shippingData, setShippingData] = useState(() => {
    try {
      const saved = localStorage.getItem(DETAILS_KEY);
      return saved ? { ...emptyDetails, ...JSON.parse(saved) } : emptyDetails;
    } catch {
      return emptyDetails;
    }
  });

  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [country, setCountry] = useState("IN");
  const [paymentMethod, setPaymentMethod] = useState("razorpay");
  // Admin can limit each product to online, COD, or both; checkout offers only what every item allows.
  const [allowOnline, setAllowOnline] = useState(false);
  const [allowCod, setAllowCod] = useState(false);
  const [paymentOptionsLoading, setPaymentOptionsLoading] = useState(true);
  const [paymentOptionsError, setPaymentOptionsError] = useState(false);
  const cartIdsKey = cart.map((i) => i.id).join(",");
  useEffect(() => {
    let cancelled = false;
    const ids = [...new Set(cart.map((i) => Number(i.id)))];
    setPaymentOptionsLoading(true);
    setPaymentOptionsError(false);
    setAllowOnline(false);
    setAllowCod(false);
    if (!ids.length) { setPaymentOptionsLoading(false); return; }
    supabase.from("products").select("id, payment_options").in("id", ids).then(({ data, error }) => {
      if (cancelled) return;
      setPaymentOptionsLoading(false);
      if (error || !data || data.length !== ids.length) { setPaymentOptionsError(true); return; }
      const opts = data.map(p => p.payment_options);
      const on = !opts.includes("cod");
      const cod = !opts.includes("online");
      setAllowOnline(on);
      setAllowCod(cod);
      setPaymentMethod((m) => (m === "cod" && !cod ? "razorpay" : m !== "cod" && !on ? "cod" : m));
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartIdsKey]);
  const [isProcessing, setIsProcessing] = useState(false);

  const [promoCode, setPromoCode] = useState(savedPromoCode);
  const [discountPercent, setDiscountPercent] = useState(savedDiscountPercent);
  const [couponMessage, setCouponMessage] = useState(
    savedPromoCode ? `${savedDiscountPercent}% discount applied ✅` : ""
  );
  const [couponLoading, setCouponLoading] = useState(false);

  // Reuse the same draft order across payment retries so we never create duplicates.
  const draftOrderRef = useRef<string | null>(null);
  const draftCountryRef = useRef<string | null>(null);
  const paymentInfoTracked = useRef(false);

  useEffect(() => {
    try {
      localStorage.setItem(DETAILS_KEY, JSON.stringify(shippingData));
    } catch {}
  }, [shippingData]);

  const internationalOrder = country !== "IN";
  const { data: deliveryRates } = useDeliveryRates();

  const displayTotal = cart.reduce(
    (t, item) => t + getDisplayPrice(item.price, (item as any).foreignPrice) * item.quantity,
    0
  );
  // Admin-configured per-country delivery charge; falls back to ₹200 India / ₹4,000 international.
  const shipping = deliveryCharge(deliveryRates || [], country, displayTotal);
  const discountAmount = Math.floor((discountPercent / 100) * displayTotal);
  const total = displayTotal + shipping - discountAmount;

  // Signed-in shoppers get their saved address pre-filled — no extra step.
  useEffect(() => {
    if (!user) {
      setSavedAddresses([]);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("is_default", { ascending: false });
      setSavedAddresses(data || []);
      const def = data?.find((a: any) => a.is_default) || data?.[0];
      if (def) applySavedAddress(def as SavedAddress);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const applySavedAddress = (addr: SavedAddress) => {
    const saved = (addr.country || "").trim();
    const code = deliveryCountries.find(
      (c) => c.code === saved.toUpperCase() || c.name.toLowerCase() === saved.toLowerCase()
    )?.code;
    setCountry(code || "IN");
    setShippingData((prev) => ({
      ...prev,
      fullName: addr.full_name || prev.fullName,
      email: prev.email || user?.email || "",
      phone: addr.phone || prev.phone,
      address: [addr.address_line1, addr.address_line2, addr.city, addr.state]
        .filter(Boolean)
        .join(", "),
      pincode: addr.postal_code || prev.pincode,
    }));
  };

  useEffect(() => {
    if (cart.length === 0) return;
    trackBeginCheckout(
      cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        categoryNames: item.categoryNames,
      })),
      cartTotal
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const gaItems = () =>
    cart.map((item) => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      categoryNames: item.categoryNames,
    }));

  // ----------------- Coupon -----------------
  const handleApplyCoupon = async (codeArg?: string): Promise<boolean> => {
    const code = (codeArg ?? promoCode).trim().toUpperCase();
    const clearAppliedCoupon = (message: string) => {
      setDiscountPercent(0);
      savePromoCode("");
      saveDiscountPercent(0);
      setCouponMessage(message);
      return false;
    };

    if (!code) {
      setCouponMessage("Please enter a coupon code");
      return false;
    }
    setCouponLoading(true);
    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", code)
      .eq("is_active", true)
      .maybeSingle();
    setCouponLoading(false);

    if (error || !data) {
      return clearAppliedCoupon("Invalid coupon code ❌");
    }
    if (new Date(data.expiry_date) < new Date()) {
      return clearAppliedCoupon("Coupon expired ❌");
    }
    const minAmount = data.min_amount || 0;
    if (minAmount > 0 && displayTotal < minAmount) {
      return clearAppliedCoupon(`Minimum order ₹${minAmount.toLocaleString()} required ❌`);
    }
    const minQuantity = Number(data.min_quantity) || 0;
    const cartQuantity = cart.reduce((quantity, item) => quantity + item.quantity, 0);
    if (cartQuantity < minQuantity) {
      return clearAppliedCoupon(`Add at least ${minQuantity} items to use this coupon ❌`);
    }
    const limit = (data as any).usage_limit_per_user as number | null;
    if (limit && limit > 0) {
      if (!user) {
        return clearAppliedCoupon("Please sign in to use this coupon ❌");
      }
      const { count } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("coupon_code", data.code);
      if ((count ?? 0) >= limit) {
        return clearAppliedCoupon(
          limit === 1
            ? "This coupon is only valid on your first purchase ❌"
            : `You've already used this coupon ${limit} time(s) ❌`
        );
      }
    }
    const pct = await effectiveCouponPercent(data as any, cart);
    if (pct === null) {
      return clearAppliedCoupon("This coupon doesn't apply to items in your cart ❌");
    }
    setPromoCode(code);
    setDiscountPercent(pct);
    savePromoCode(code);
    saveDiscountPercent(pct);
    setCouponMessage(`Success! ${data.discount_percent}% off${(data as any).partner_id ? " eligible items" : ""} applied ✅`);
    return true;
  };

  useAutoApplyCoupon({
    cartAmount: displayTotal,
    cartQuantity: cart.reduce((quantity, item) => quantity + item.quantity, 0),
    promoCode,
    applyCoupon: handleApplyCoupon,
  });

  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      if (window.Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const shippingAddressString = [
    shippingData.address,
    shippingData.pincode,
    countryName(country),
  ]
    .filter(Boolean)
    .join(", ");

  // ----------------- Validation -----------------
  const validateDetails = (): string | null => {
    const name = shippingData.fullName.trim();
    const email = shippingData.email.trim();
    const phone = shippingData.phone.trim();
    const address = shippingData.address.trim();
    const pincode = shippingData.pincode.trim();

    if (name.length < 2) return "Please enter your full name.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return "Please enter a valid email address.";

    const digits = phone.replace(/\D/g, "");
    if (internationalOrder) {
      if (digits.length < 8 || digits.length > 15) return "Please enter a valid phone number with country code.";
    } else if (!/^[6-9]\d{9}$/.test(digits.replace(/^91/, ""))) {
      return "Please enter a valid 10-digit Indian mobile number.";
    }

    if (address.length < 10) return "Please enter your complete address (house, street, area, city, state).";

    if (internationalOrder) {
      if (!/^[A-Za-z0-9][A-Za-z0-9\s-]{2,11}$/.test(pincode))
        return "Please enter a valid postal / ZIP code.";
    } else if (!/^[1-9]\d{5}$/.test(pincode)) {
      return "Please enter a valid 6-digit Indian pincode.";
    }
    return null;
  };

  // ----------------- Place Order -----------------
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    if (paymentOptionsLoading || paymentOptionsError) {
      toast({ title: 'Payment options unavailable', description: 'Please refresh checkout and try again.', variant: 'destructive' });
      return;
    }

    const validationError = validateDetails();
    if (validationError) {
      toast({ title: "Check your details", description: validationError, variant: "destructive" });
      return;
    }

    if ((!allowOnline && paymentMethod === 'razorpay') || (!allowCod && paymentMethod === 'cod')) {
      toast({ title: 'Payment unavailable', description: 'These products do not share a payment method. Place separate orders.', variant: 'destructive' }); return;
    }
    setIsProcessing(true);

    if (!paymentInfoTracked.current) {
      paymentInfoTracked.current = true;
      trackAddPaymentInfo(gaItems(), total, paymentMethod, promoCode || null);
    }

    try {
      // Live stock re-validation to prevent oversells
      const ids = cart.map((i) => i.id);
      if (ids.length > 0 && !draftOrderRef.current) {
        const { data: liveStock, error: stockErr } = await supabase
          .from("products")
          .select("id, name, stock_quantity, sizing_enabled, size_chart")
          .in("id", ids);
        if (stockErr) throw stockErr;
        const stockMap = new Map((liveStock ?? []).map((p: any) => [p.id, p]));
        const issues: string[] = [];
        for (const item of cart) {
          const p: any = stockMap.get(item.id);
          const rows = p?.size_chart?.rows || [];
          if (p?.sizing_enabled && !item.selectedSize) throw new Error(`Please select a size for ${item.name}`);
          const available = Math.max(0, p?.sizing_enabled ? rows.find((row: any) => row.size === item.selectedSize)?.stock ?? 0 : p?.stock_quantity ?? 0);
          if (available < item.quantity) {
            issues.push(`${p?.name ?? item.name}: only ${available} left`);
            if (available <= 0) removeFromCart(item.id, item.selectedSize);
            else updateQuantity(item.id, available, item.selectedSize);
          }
        }
        if (issues.length > 0) {
          toast({
            title: "Stock changed",
            description: `We updated your cart: ${issues.join("; ")}. Please review and try again.`,
            variant: "destructive",
          });
          setIsProcessing(false);
          return;
        }
      }

      // Link the anonymous cart with the details the shopper voluntarily entered
      attachCartCustomer(
        {
          name: shippingData.fullName.trim(),
          email: shippingData.email.trim(),
          phone: shippingData.phone.trim(),
        },
        true
      );

      let guestToken = !user ? localStorage.getItem(GUEST_TOKEN_KEY) : null;
      let orderId = draftOrderRef.current;

      // A country change re-prices delivery, so a stale draft must be discarded —
      // its saved total (and any linked payment amount) no longer matches.
      if (orderId && draftCountryRef.current && draftCountryRef.current !== country) {
        orderId = null;
        draftOrderRef.current = null;
        try { localStorage.removeItem(GUEST_ORDER_KEY); } catch {}
      }

      if (!orderId) {
        // Orders are created through a security-definer RPC so guests never need
        // read access to the orders table. Ownership is derived server-side.
        const { data: created, error: orderError } = await supabase.rpc("create_checkout_order", {
          _guest_token: user ? null : guestToken,
          _customer_name: shippingData.fullName.trim(),
          _customer_email: shippingData.email.trim(),
          _customer_phone: shippingData.phone.trim(),
          _shipping_address: shippingAddressString,
          _payment_method: paymentMethod,
          _items: cart.map((item) => ({ product_id: item.id, quantity: item.quantity, selected_size: item.selectedSize ?? null })),
          _coupon_code: promoCode || null,
          _discount_percent: discountPercent,
          _total_amount: cartTotal,
          _final_amount: total,
          _pricing_region: pricingRegion,
          _shipping_pincode: shippingData.pincode.trim(),
          _shipping_country: country,
        });

        if (orderError) throw orderError;
        const result: any = Array.isArray(created) ? created[0] : created;
        if (!result?.order_id) throw new Error("Order could not be created");

        orderId = result.order_id as string;
        draftOrderRef.current = orderId;
        draftCountryRef.current = country;
        if (!user) guestToken = (result.guest_token as string) ?? guestToken;

        if (!user && guestToken) {
          try {
            localStorage.setItem(GUEST_TOKEN_KEY, guestToken);
            localStorage.setItem(GUEST_ORDER_KEY, orderId);
          } catch {}
        }

      }

      // Confirmation emails are sent only after payment is verified (or COD is
      // finalized) — never at order creation, so failed payments stay silent.


      if (paymentMethod === "razorpay") {
        if (!orderId) throw new Error("Order could not be created");
        await handleRazorpayPayment(orderId, guestToken);
      } else {
        const { error: finalizeErr } = await supabase.functions.invoke("finalize-cod-order", {
          body: {
            order_id: orderId,
            items: cart.map((item) => ({ product_id: item.id, quantity: item.quantity, selected_size: item.selectedSize ?? null })),
            shipping,
            coupon_code: promoCode || null,
            pricing_region: pricingRegion,
            guest_token: user ? null : guestToken,
          },
        });
        if (finalizeErr) throw finalizeErr;

        // COD is confirmed at placement, so notifications go out now.
        try {
          await supabase.functions.invoke("send-order-notification", {
            body: { orderId, guest_token: user ? null : guestToken },
          });
        } catch (emailError) {
          console.error("Error sending order notification:", emailError);
        }

        toast({ title: "Order Placed Successfully!", description: "Pay on delivery." });
        await markCartPurchased(orderId);
        navigate("/thank-you", { state: { orderId, shippingAddress: shippingAddressString } });
        setIsProcessing(false);
      }
    } catch (error: any) {
      console.error("Error placing order:", error);
      const serverMsg = typeof error?.message === "string" ? error.message : "";
      toast({
        title: "Order Failed",
        description: serverMsg && !/fetch|network/i.test(serverMsg)
          ? `${serverMsg}. Your cart is safe — please try again.`
          : "There was an error placing your order. Your cart is safe — please try again.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  // ----------------- Razorpay -----------------
  const handleRazorpayPayment = async (orderId: string, guestToken: string | null) => {
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        toast({
          title: "Payment Gateway Error",
          description: "Unable to load payment gateway. Please try again.",
          variant: "destructive",
        });
        setIsProcessing(false);
        return;
      }

      const { data, error } = await supabase.functions.invoke("create-razorpay-order", {
        body: {
          amount: total,
          currency: "INR",
          receipt: orderId,
          notes: { order_id: orderId, user_id: user?.id ?? "guest" },
          items: cart.map((item) => ({ product_id: item.id, quantity: item.quantity, selected_size: item.selectedSize ?? null })),
          shipping,
          coupon_code: promoCode || null,
          pricing_region: pricingRegion,
          order_id: orderId,
          guest_token: guestToken,
        },
      });

      if (error) throw error;

      const rzp = new window.Razorpay({
        key: data.keyId,
        amount: data.amount,
        currency: data.currency,
        name: "Vastra",
        description: "Purchase of Traditional Sarees",
        order_id: data.orderId,
        handler: async function (response: any) {
          try {
            const { data: verification, error: verifyError } = await supabase.functions.invoke(
              "verify-razorpay-payment",
              {
                body: {
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  order_id: orderId,
                  guest_token: guestToken,
                },
              }
            );
            if (verifyError) throw verifyError;
            if (verification?.success !== true) throw new Error("Payment confirmation is still pending");

            draftOrderRef.current = null;
            draftCountryRef.current = null;
            await markCartPurchased(orderId);
            toast({ title: "Payment Successful!", description: "Order has been confirmed." });
            navigate("/thank-you", { state: { orderId, shippingAddress: shippingAddressString } });
          } catch (err) {
            console.error("Payment verification failed:", err);
            toast({
              title: "Payment Verification Failed",
              description: "Please contact support with your order ID.",
              variant: "destructive",
            });
          } finally {
            setIsProcessing(false);
          }
        },
        prefill: {
          name: shippingData.fullName,
          email: shippingData.email,
          contact: shippingData.phone,
        },
        theme: { color: "#c2a079" },
        modal: {
          ondismiss: function () {
            // Record the cancelled attempt; the order stays unconfirmed and
            // the same draft order is reused when the shopper retries.
            supabase.rpc("record_payment_attempt", {
              _order_id: orderId,
              _guest_token: user ? null : guestToken,
              _outcome: "cancelled",
            }).then(({ error }) => error && console.error("record_payment_attempt:", error));
            toast({
              title: "Payment was not completed",
              description: "Your order is not confirmed. Your cart is saved — you can retry payment anytime.",
              variant: "destructive",
            });
            setIsProcessing(false);
          },
        },
      });
      rzp.on("payment.failed", function () {
        // Razorpay reported a failed payment: never confirm, allow retry.
        supabase.rpc("record_payment_attempt", {
          _order_id: orderId,
          _guest_token: user ? null : guestToken,
          _outcome: "failed",
        }).then(({ error }) => error && console.error("record_payment_attempt:", error));
        toast({
          title: "Payment failed",
          description: "Your order has not been confirmed. Please try again.",
          variant: "destructive",
        });
        setIsProcessing(false);
      });
      rzp.open();
    } catch (error) {
      console.error("Razorpay payment error:", error);
      toast({
        title: "Payment Failed",
        description: "There was an error processing your payment. Your cart is saved — please try again.",
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  if (cart.length === 0) {
    navigate("/cart");
    return null;
  }

  return (
    <Layout>
      <SEO
        title="Secure Checkout | Vastra"
        description="Complete your purchase securely at Vastra."
        noIndex={true}
      />
      <div className="container mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-playfair font-bold text-foreground">
                Secure Checkout
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                No account needed — checkout as a guest in under a minute.
              </p>
            </div>
            {!user && (
              <Link
                to="/account/login"
                className="text-sm text-primary underline underline-offset-4 whitespace-nowrap"
              >
                Have an account? Sign in (optional)
              </Link>
            )}
          </div>

          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="font-playfair">Delivery Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {savedAddresses.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {savedAddresses.map((addr) => (
                        <Button
                          key={addr.id}
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => applySavedAddress(addr)}
                        >
                          Use {addr.city || addr.full_name} address
                        </Button>
                      ))}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="fullName">Full Name</Label>
                      <Input
                        id="fullName"
                        required
                        autoComplete="name"
                        value={shippingData.fullName}
                        onChange={(e) => setShippingData({ ...shippingData, fullName: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        type="tel"
                        inputMode="tel"
                        required
                        autoComplete="tel"
                        value={shippingData.phone}
                        onChange={(e) => setShippingData({ ...shippingData, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      inputMode="email"
                      required
                      autoComplete="email"
                      value={shippingData.email}
                      onChange={(e) => setShippingData({ ...shippingData, email: e.target.value })}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Order confirmation and tracking are sent here.
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="address">Full Address</Label>
                    <Textarea
                      id="address"
                      required
                      rows={3}
                      autoComplete="street-address"
                      placeholder="House / street, area, city, state"
                      value={shippingData.address}
                      onChange={(e) => setShippingData({ ...shippingData, address: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="pincode">
                        {internationalOrder ? "Postal / ZIP Code" : "Pincode"}
                      </Label>
                      <Input
                        id="pincode"
                        required
                        inputMode="text"
                        autoComplete="postal-code"
                        value={shippingData.pincode}
                        onChange={(e) => setShippingData({ ...shippingData, pincode: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="country">Country</Label>
                      <Select value={country} onValueChange={setCountry}>
                        <SelectTrigger id="country" aria-label="Delivery country">
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent>
                          {deliveryCountries.map((c) => (
                            <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground mt-1">
                        {shipping === 0
                          ? "Free delivery to this destination."
                          : `Delivery to ${countryName(country)}: ₹${shipping.toLocaleString()}.`}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-4">
                  <CardTitle className="font-playfair">Payment</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    {allowOnline && <div className="flex items-center space-x-2 border rounded-lg p-4 bg-card hover:bg-accent/5 transition-colors">
                      <RadioGroupItem value="razorpay" id="razorpay" />
                      <Label htmlFor="razorpay" className="flex-1 cursor-pointer">
                        <div className="font-medium">Pay Online</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Credit/Debit Card, Netbanking, Wallets
                        </div>
                      </Label>
                    </div>}
                    {allowCod && <div className="flex items-center space-x-2 border rounded-lg p-4 bg-card hover:bg-accent/5 transition-colors">
                      <RadioGroupItem value="cod" id="cod" />
                      <Label htmlFor="cod" className="flex-1 cursor-pointer">
                        <div className="font-medium">Cash on Delivery</div>
                        <div className="text-xs text-muted-foreground mt-1">Pay when you receive</div>
                      </Label>
                    </div>}
                  </RadioGroup>
                  {paymentOptionsLoading ? <div className="h-20 animate-pulse rounded-md bg-muted" aria-label="Loading payment options" /> : paymentOptionsError ? <p className="text-destructive text-sm">Payment options could not be loaded. Please refresh checkout.</p> : !allowOnline && !allowCod && <p className="text-destructive text-sm">These products require separate orders because their payment methods differ.</p>}

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    Secure, encrypted payments. Your cart is saved if payment fails.
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div>
              <Card className="lg:sticky lg:top-4">
                <CardHeader className="pb-4">
                  <CardTitle className="font-playfair">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {cart.map((item) => (
                      <div key={`${item.id}-${item.selectedSize || ""}`} className="flex justify-between text-sm gap-3">
                        <span className="text-muted-foreground line-clamp-2">
                          {item.name}{item.selectedSize && ` (${item.selectedSize})`} × {item.quantity}
                        </span>
                        <span className="whitespace-nowrap">
                          ₹{(item.price * item.quantity).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <Input
                      placeholder="Promo code"
                      value={promoCode}
                      onChange={(e) => {
                        const nextCode = e.target.value;
                        setPromoCode(nextCode);
                        if (nextCode.trim().toUpperCase() !== savedPromoCode.toUpperCase()) {
                          setDiscountPercent(0);
                          savePromoCode("");
                          saveDiscountPercent(0);
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full"
                      onClick={() => handleApplyCoupon()}
                      disabled={couponLoading}
                    >
                      {couponLoading ? "Applying..." : "Apply Code"}
                    </Button>
                    {couponMessage && <p className="text-sm">{couponMessage}</p>}
                  </div>

                  <Separator />

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span>₹{displayTotal.toLocaleString()}</span>
                    </div>
                    {discountPercent > 0 && (
                      <div className="flex justify-between text-green-700">
                        <span>Discount ({discountPercent}%)</span>
                        <span>- ₹{discountAmount.toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        {internationalOrder ? "International Shipping" : "Shipping"}
                      </span>
                      <span>{shipping === 0 ? "FREE" : `₹${shipping.toLocaleString()}`}</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>₹{total.toLocaleString()}</span>
                  </div>

                  <Button type="submit" size="lg" className="w-full" disabled={isProcessing || paymentOptionsLoading || paymentOptionsError || (!allowOnline && !allowCod)}>
                    {isProcessing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <Lock className="mr-2 h-4 w-4" />
                        {paymentMethod === "razorpay" ? "Pay Securely" : "Place Order"}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Checkout;
