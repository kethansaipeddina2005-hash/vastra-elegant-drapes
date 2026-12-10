export interface CouponThreshold {
  min_amount?: number | null;
  min_quantity?: number | null;
}

export interface PublicCouponOffer extends CouponThreshold {
  code: string;
  discount_percent: number;
  expiry_date: string;
  usage_limit_per_user: number | null;
  auto_apply: boolean;
}

export function meetsCouponThresholds(
  coupon: CouponThreshold,
  cartAmount: number,
  cartQuantity: number,
): boolean {
  return (
    cartAmount >= (Number(coupon.min_amount) || 0) &&
    cartQuantity >= (Number(coupon.min_quantity) || 0)
  );
}

export function eligibleAutoApplyOffers(
  offers: PublicCouponOffer[],
  cartAmount: number,
  cartQuantity: number,
  now: number = Date.now(),
): PublicCouponOffer[] {
  return offers
    .filter((offer) =>
      offer.auto_apply &&
      new Date(offer.expiry_date).getTime() >= now &&
      meetsCouponThresholds(offer, cartAmount, cartQuantity)
    )
    .sort((a, b) => b.discount_percent - a.discount_percent);
}