export interface StorefrontActivity {
  visitors: number;
  active_carts: number;
  cart_items: number;
  orders_today: number;
  payment_attempts: number;
  order_statuses: Record<string, number>;
  updated_at: string;
}

export function canSignalVisitor(visible: boolean, isAdmin: boolean, gpc: boolean, dnt: string | null): boolean {
  return visible && !isAdmin && !gpc && dnt !== '1';
}

// Fail closed rather than presenting a missing or malformed response as zero traffic.
export function parseStorefrontActivity(value: unknown): StorefrontActivity {
  const data = value as StorefrontActivity;
  if (!data || typeof data !== 'object' ||
    !['visitors', 'active_carts', 'cart_items', 'orders_today', 'payment_attempts'].every(
      key => Number.isSafeInteger(data[key]) && data[key] >= 0,
    ) || !data.order_statuses || typeof data.order_statuses !== 'object' || Array.isArray(data.order_statuses) ||
    !Object.values(data.order_statuses).every(n => Number.isSafeInteger(n) && n >= 0) ||
    typeof data.updated_at !== 'string' || !Number.isFinite(Date.parse(data.updated_at))) {
    throw new Error('Live activity unavailable');
  }
  return data;
}