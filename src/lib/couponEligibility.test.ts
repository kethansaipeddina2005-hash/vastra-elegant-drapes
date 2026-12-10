import { describe, expect, it } from 'vitest';
import { eligibleAutoApplyOffers, meetsCouponThresholds } from './couponEligibility';

describe('coupon quantity and automatic application eligibility', () => {
  it('accepts a cart at the configured minimum item quantity', () => {
    expect(meetsCouponThresholds({ min_amount: 1000, min_quantity: 3 }, 1500, 3)).toBe(true);
  });

  it('rejects a cart below the configured minimum item quantity', () => {
    expect(meetsCouponThresholds({ min_amount: 1000, min_quantity: 3 }, 1500, 2)).toBe(false);
  });

  it('auto-applies only opted-in offers that meet quantity, spend, and expiry rules', () => {
    const offers = [
      { code: 'AUTO', discount_percent: 15, min_amount: 1000, min_quantity: 3, expiry_date: '2027-01-01T00:00:00Z', usage_limit_per_user: null, auto_apply: true },
      { code: 'MANUAL', discount_percent: 20, min_amount: 0, min_quantity: 0, expiry_date: '2027-01-01T00:00:00Z', usage_limit_per_user: null, auto_apply: false },
      { code: 'TOO-MANY', discount_percent: 25, min_amount: 0, min_quantity: 4, expiry_date: '2027-01-01T00:00:00Z', usage_limit_per_user: null, auto_apply: true },
      { code: 'EXPIRED', discount_percent: 30, min_amount: 0, min_quantity: 0, expiry_date: '2025-01-01T00:00:00Z', usage_limit_per_user: null, auto_apply: true },
    ];

    expect(eligibleAutoApplyOffers(offers, 1500, 3, Date.parse('2026-12-09T00:00:00Z')).map(({ code }) => code)).toEqual(['AUTO']);
  });
});