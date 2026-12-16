import { supabase } from "@/integrations/supabase/client";

export interface CouponValidationResult {
  valid: boolean;
  message: string;
  code?: string;
  discount_percent?: number;
  configured_percent?: number;
  partner_scoped?: boolean;
  subtotal?: number;
  discount_amount?: number;
  usage_check_pending?: boolean;
}

/** Only product IDs and quantities leave the browser; prices and rules are server-derived. */
export async function validateCartCoupon(
  code: string,
  lines: { id: number; quantity: number }[],
  email?: string,
): Promise<CouponValidationResult> {
  try {
    const { data, error } = await supabase.rpc("validate_cart_coupon", {
      _code: code.trim().toUpperCase(),
      _items: lines.map(item => ({ product_id: item.id, quantity: item.quantity })),
      _customer_email: email?.trim() || null,
    });
    if (error || !data) return { valid: false, message: "Unable to check your coupon right now. Please try again." };
    return data as unknown as CouponValidationResult;
  } catch {
    return { valid: false, message: "Unable to check your coupon right now. Please try again." };
  }
}