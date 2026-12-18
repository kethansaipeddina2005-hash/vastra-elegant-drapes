import { describe, expect, it } from 'vitest';
import { canSignalVisitor, parseStorefrontActivity } from './storefrontActivity';

describe('storefront activity', () => {
  it('counts only visible non-admin tabs that have not requested no tracking', () => {
    expect(canSignalVisitor(true, false, false, null)).toBe(true);
    expect(canSignalVisitor(false, false, false, null)).toBe(false);
    expect(canSignalVisitor(true, true, false, null)).toBe(false);
    expect(canSignalVisitor(true, false, true, null)).toBe(false);
    expect(canSignalVisitor(true, false, false, '1')).toBe(false);
  });
  it('preserves genuine zero counts and server status totals', () => {
    const data = { visitors: 0, active_carts: 2, cart_items: 5, orders_today: 1,
      payment_attempts: 3, order_statuses: { processing: 1 }, updated_at: '2026-12-18T06:50:00Z' };
    expect(parseStorefrontActivity(data)).toEqual(data);
  });
  it('does not turn unavailable or invalid counts into zero', () => {
    expect(() => parseStorefrontActivity(null)).toThrow();
    expect(() => parseStorefrontActivity({ visitors: -1 })).toThrow();
    expect(() => parseStorefrontActivity({ visitors: '12' })).toThrow();
  });
});