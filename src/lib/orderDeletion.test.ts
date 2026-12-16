import { describe, expect, it } from 'vitest';
import { orderDeletionConfirmed } from './orderDeletion';

describe('permanent order deletion confirmation', () => {
  it('requires the exact order number', () => {
    expect(orderDeletionConfirmed('ORD-20261216-0001', 'ORD-20261216-0002')).toBe(false);
    expect(orderDeletionConfirmed('ORD-20261216-0001', 'ORD-20261216-0001')).toBe(true);
  });
  it('rejects empty confirmation', () => {
    expect(orderDeletionConfirmed('ORD-20261216-0001', '')).toBe(false);
  });
  it('accepts surrounding whitespace but not a changed label', () => {
    expect(orderDeletionConfirmed('ORD-20261216-0001', ' ORD-20261216-0001 ')).toBe(true);
    expect(orderDeletionConfirmed('ORD-20261216-0001', 'ord-20261216-0001')).toBe(false);
  });
});