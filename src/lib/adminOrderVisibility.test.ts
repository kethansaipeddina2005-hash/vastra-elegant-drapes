import { describe, expect, it } from 'vitest';
import { isPlacedAdminOrder } from './adminOrderVisibility';

describe('admin orders versus payment attempts', () => {
  it('excludes failed online payments even with historical shipped status', () => {
    expect(isPlacedAdminOrder({ payment_method: 'razorpay', payment_status: 'failed', status: 'shipped' })).toBe(false);
  });
  it('excludes pending online payments even with historical delivered status', () => {
    expect(isPlacedAdminOrder({ payment_method: 'razorpay', payment_status: 'pending', status: 'delivered' })).toBe(false);
  });
  it('excludes cancelled online attempts', () => {
    expect(isPlacedAdminOrder({ payment_method: 'razorpay', payment_status: 'cancelled', status: 'cancelled' })).toBe(false);
  });
  it('keeps paid online purchases', () => {
    expect(isPlacedAdminOrder({ payment_method: 'razorpay', payment_status: 'completed', status: 'processing' })).toBe(true);
  });
  it('keeps paid purchases subsequently cancelled', () => {
    expect(isPlacedAdminOrder({ payment_method: 'razorpay', payment_status: 'completed', status: 'cancelled' })).toBe(true);
  });
  it('keeps refunded returned purchases', () => {
    expect(isPlacedAdminOrder({ payment_method: 'razorpay', payment_status: 'refunded', status: 'returned' })).toBe(true);
  });
  it('keeps COD purchases awaiting collection', () => {
    expect(isPlacedAdminOrder({ payment_method: 'cod', payment_status: 'pending', status: 'processing' })).toBe(true);
  });
});