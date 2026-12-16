import type { OrderConfirmation } from './orderConfirmation';

// Includes legitimate cancelled/returned purchases, unlike the customer success-page gate.
export function isPlacedAdminOrder(order: OrderConfirmation): boolean {
  if (order.payment_status === 'completed' || order.payment_status === 'refunded') return true;
  return order.payment_method === 'cod'
    && !['failed', 'cancelled'].includes(order.payment_status || '')
    && !['pending', 'pending_payment'].includes(order.status);
}