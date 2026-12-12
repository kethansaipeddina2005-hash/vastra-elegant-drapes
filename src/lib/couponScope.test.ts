import { describe, expect, it } from 'vitest';
import { calculateEligibleCouponPercent } from './couponScope';

describe('partner-targeted coupon discount', () => {
  it('limits the cart-wide rate to the selected partner products', () => {
    expect(calculateEligibleCouponPercent(20, 2000, 1000)).toBe(10);
  });

  it('does not apply when the cart has no eligible partner products', () => {
    expect(calculateEligibleCouponPercent(20, 2000, 0)).toBeNull();
  });
});