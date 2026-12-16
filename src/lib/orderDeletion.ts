export function orderDeletionConfirmed(orderLabel: string, confirmation: string): boolean {
  return Boolean(orderLabel) && confirmation.trim() === orderLabel;
}