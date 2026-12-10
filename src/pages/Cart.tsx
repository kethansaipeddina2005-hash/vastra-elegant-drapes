import { Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { usePricing } from "@/contexts/PricingContext";
import { Minus, Plus, Trash2, Heart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { effectiveCouponPercent } from "@/lib/couponScope";
import { useDeliveryRates } from "@/hooks/useDeliveryRates";
import { deliveryCharge } from "@/lib/delivery";
import { useState } from "react";
import SEO from "@/components/SEO";
import { useAutoApplyCoupon } from "@/hooks/useAutoApplyCoupon";
import { meetsCouponThresholds } from "@/lib/couponEligibility";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Product } from "@/types/product";

const Cart = () => {
  const { 
    cart, 
    removeFromCart, 
    updateQuantity, 
    cartTotal, 
    cartCount,
    promoCode: savedPromoCode,
    discountPercent: savedDiscountPercent,
    setPromoCode: savePromoCode,
    setDiscountPercent: saveDiscountPercent
  } = useCart();
  const { addToWishlist, isInWishlist } = useWishlist();
  const { formatPrice, getDisplayPrice, currencySymbol } = usePricing();
  const { data: deliveryRates } = useDeliveryRates();
  const displayTotal = cart.reduce(
    (total, item) => total + getDisplayPrice(item.price, item.foreignPrice) * item.quantity,
    0,
  );

  const [promoCode, setPromoCode] = useState(savedPromoCode);
  const [discountPercent, setDiscountPercent] = useState(savedDiscountPercent);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<(Product & { selectedSize?: string | null }) | null>(null);
  const handleDeleteClick = (item: Product) => {
    setItemToDelete(item);
    setDeleteDialogOpen(true);
  };

  const handleMoveToWishlist = () => {
    if (itemToDelete) {
      if (!isInWishlist(itemToDelete.id)) {
        addToWishlist(itemToDelete);
      }
      removeFromCart(itemToDelete.id, itemToDelete.selectedSize);
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const handleDelete = () => {
    if (itemToDelete) {
      removeFromCart(itemToDelete.id, itemToDelete.selectedSize);
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    }
  };

  const handleApplyCode = async (codeArg?: string): Promise<boolean> => {
    const codeInput = (codeArg ?? promoCode).trim();
    if (!codeInput) {
      setMessage("Please enter a coupon code");
      return false;
    }

    setLoading(true);

    const { data, error } = await supabase
      .from("coupons")
      .select("*")
      .eq("code", codeInput.toUpperCase())
      .eq("is_active", true)
      .maybeSingle();

    setLoading(false);

    if (error || !data) {
      setMessage("Invalid coupon code ❌");
      setDiscountPercent(0);
      return false;
    }

    if (new Date(data.expiry_date) < new Date()) {
      setMessage("Coupon expired ❌");
      setDiscountPercent(0);
      return false;
    }

    // Check minimum order amount
    const minAmount = data.min_amount || 0;
    if (minAmount > 0 && cartTotal < minAmount) {
      setMessage(`Minimum order ₹${minAmount.toLocaleString()} required ❌`);
      setDiscountPercent(0);
      return false;
    }

    const minQuantity = Number(data.min_quantity) || 0;
    if (cartCount < minQuantity) {
      setMessage(`Add at least ${minQuantity} items to use this coupon ❌`);
      setDiscountPercent(0);
      return false;
    }

    // Check per-user usage limit
    const limit = (data as any).usage_limit_per_user as number | null;
    if (limit && limit > 0) {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData?.user) {
        setMessage("Please sign in to use this coupon ❌");
        setDiscountPercent(0);
        return false;
      }
      const { count } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userData.user.id)
        .eq("coupon_code", data.code);
      if ((count ?? 0) >= limit) {
        setMessage(
          limit === 1
            ? "This coupon is only valid on your first purchase ❌"
            : `You've already used this coupon ${limit} time(s) ❌`
        );
        setDiscountPercent(0);
        return false;
      }
    }

    const pct = await effectiveCouponPercent(data as any, cart);
    if (pct === null) {
      setMessage("This coupon doesn't apply to items in your cart ❌");
      setDiscountPercent(0);
      return false;
    }
    setPromoCode(codeInput.toUpperCase());
    setDiscountPercent(pct);
    saveDiscountPercent(pct);
    savePromoCode(codeInput.toUpperCase());
    setMessage(
      (data as any).partner_id
        ? `Success! ${data.discount_percent}% off eligible items applied ✅`
        : `Success! ${data.discount_percent}% off applied ✅`
    );
    return true;
  };

  const offers = useAutoApplyCoupon({
    cartAmount: displayTotal,
    cartQuantity: cartCount,
    promoCode,
    applyCoupon: handleApplyCode,
  });

  if (cartCount === 0) {
    return (
      <Layout>
        <SEO 
          title="Shopping Cart | Vastra"
          description="Review your shopping cart and proceed to checkout."
          noIndex={true}
        />
        <div className="container mx-auto px-6 py-16 text-center">
          <h1 className="text-4xl font-playfair font-bold text-foreground mb-4">Shopping Cart</h1>
          <p className="text-muted-foreground text-lg mb-8">Your cart is empty. Start shopping to add items here.</p>
          <Link to="/collections">
            <Button size="lg">Browse Collections</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  // Domestic estimate; the exact charge is confirmed at checkout from the delivery country.
  const shipping = deliveryCharge(deliveryRates || [], "IN", displayTotal);
  const freeAbove = (deliveryRates || []).find((r) => r.country_code === "IN")?.free_above ?? 2000;
  const discountAmount = Math.floor((discountPercent / 100) * displayTotal);
  const total = displayTotal + shipping - discountAmount;

  return (
    <Layout>
      <SEO 
        title="Shopping Cart | Vastra"
        description="Review your shopping cart and proceed to checkout."
        noIndex={true}
      />
      <div className="container mx-auto px-3 sm:px-6 py-8">
        <h1 className="text-2xl sm:text-4xl font-playfair font-bold text-foreground mb-8">Shopping Cart</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {cart.map(item => (
              <Card key={`${item.id}-${item.selectedSize || ""}`}>
                <CardContent className="p-3 sm:p-6">
                  <div className="flex gap-3 sm:gap-6">
                    <img
                      src={item.image}
                      alt={item.name}
                      width={96}
                      height={96}
                      loading="lazy"
                      decoding="async"
                      className="w-20 h-20 sm:w-24 sm:h-24 object-cover rounded flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-semibold text-sm sm:text-lg leading-tight truncate">{item.name}</h3>
                        <p className="font-semibold text-sm sm:text-lg whitespace-nowrap flex-shrink-0">{formatPrice(item.price * item.quantity, item.foreignPrice ? item.foreignPrice * item.quantity : null)}</p>
                      </div>
                      <p className="text-xs sm:text-sm text-muted-foreground mb-3">
                        {item.fabricType} • {item.color}{item.selectedSize && ` • Size ${item.selectedSize}`}
                      </p>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center border rounded">
                          <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-9 sm:w-9" onClick={() => updateQuantity(item.id, item.quantity - 1, item.selectedSize)}>
                            <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                          <span className="px-2 sm:px-4 text-xs sm:text-sm font-medium">{item.quantity}</span>
                          <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-9 sm:w-9" onClick={() => updateQuantity(item.id, item.quantity + 1, item.selectedSize)}>
                            <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                          </Button>
                        </div>
                        <Button variant="ghost" size="icon" className="h-7 w-7 sm:h-9 sm:w-9" onClick={() => handleDeleteClick(item)}>
                          <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div>
            <Card className="sticky top-4">
              <CardContent className="p-6 space-y-6">
                <h2 className="text-2xl font-playfair font-bold">Order Summary</h2>
                
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal ({cartCount} items)</span>
                    <span className="font-medium">{currencySymbol}{displayTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className="font-medium">{shipping === 0 ? "FREE" : `${currencySymbol}${shipping}`}</span>
                  </div>
                  {discountPercent > 0 && (
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>Discount ({discountPercent}%)</span>
                      <span>-{currencySymbol}{discountAmount.toLocaleString()}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>{currencySymbol}{total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Input
                    placeholder="Enter promo code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                  />
                  <Button variant="outline" className="w-full" onClick={() => handleApplyCode()} disabled={loading}>
                    {loading ? "Checking..." : "Apply Code"}
                  </Button>
                  {message && <p className="text-sm text-center text-green-600">{message}</p>}
                </div>

                {offers.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">Available Offers</p>
                    <div className="space-y-2">
                      {offers.map((offer) => {
                        const eligible = meetsCouponThresholds(offer, displayTotal, cartCount);
                        const applied = promoCode.trim().toUpperCase() === offer.code.toUpperCase();
                        return (
                          <div
                            key={offer.code}
                            className="flex items-center justify-between gap-2 rounded-md border border-dashed border-primary/40 bg-primary/5 p-3"
                          >
                            <div className="min-w-0">
                              <p className="font-mono text-sm font-semibold tracking-wide">{offer.code}</p>
                              <p className="text-xs text-muted-foreground">
                                {offer.discount_percent}% off
                                {Number(offer.min_amount) > 0
                                  ? ` on orders above ${currencySymbol}${Number(offer.min_amount).toLocaleString()}`
                                  : " on your order"}
                                {Number(offer.min_quantity) > 0
                                  ? ` · minimum ${offer.min_quantity} item${offer.min_quantity === 1 ? "" : "s"}`
                                  : ""}
                              </p>
                            </div>
                            <Button
                              size="sm"
                              variant={eligible ? "default" : "outline"}
                              disabled={!eligible || loading || applied}
                              onClick={() => handleApplyCode(offer.code)}
                            >
                              {applied ? "Applied" : eligible ? "Apply" : "Add more"}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}


                <Link to="/checkout" className="w-full">
                  <Button size="lg" className="w-full">Proceed to Checkout</Button>
                </Link>
                
                <Link to="/collections" className="w-full">
                  <Button variant="outline" className="w-full">Continue Shopping</Button>
                </Link>

                {shipping > 0 && displayTotal <= freeAbove && (
                  <p className="text-sm text-center text-muted-foreground">
                    Add {currencySymbol}{(freeAbove - displayTotal + 1).toLocaleString()} more for free shipping!
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove from Cart?</AlertDialogTitle>
            <AlertDialogDescription>
              {itemToDelete && (
                <span>What would you like to do with "{itemToDelete.name}"?</span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="outline"
              onClick={handleMoveToWishlist}
              className="gap-2"
            >
              <Heart className="h-4 w-4" />
              Move to Wishlist
            </Button>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
};

export default Cart;
