import { beforeEach, describe, expect, it, vi } from 'vitest';
const { select, eq, remove, from } = vi.hoisted(() => ({ select: vi.fn(), eq: vi.fn(), remove: vi.fn(), from: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from } }));
import { deleteAbandonedCart } from './abandonedCartDeletion';
describe('abandoned cart deletion', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    from.mockReturnValue({ delete: remove });
    remove.mockReturnValue({ eq });
    eq.mockReturnValue({ select });
  });
  it('deletes only the selected entry and verifies its removal', async () => {
    select.mockResolvedValue({ data: [{ id: 'cart-1' }], error: null });
    await deleteAbandonedCart('cart-1');
    expect(from).toHaveBeenCalledWith('abandoned_carts');
    expect(eq).toHaveBeenCalledWith('id', 'cart-1');
  });
  it('does not report success when access rules remove no rows', async () => {
    select.mockResolvedValue({ data: [], error: null });
    await expect(deleteAbandonedCart('cart-1')).rejects.toThrow('Cart was not deleted');
  });
  it('preserves errors and rejects a missing entry', async () => {
    select.mockResolvedValue({ data: null, error: new Error('Permission denied') });
    await expect(deleteAbandonedCart('cart-1')).rejects.toThrow('Permission denied');
    from.mockClear();
    await expect(deleteAbandonedCart('')).rejects.toThrow('Select a cart');
    expect(from).not.toHaveBeenCalled();
  });
});