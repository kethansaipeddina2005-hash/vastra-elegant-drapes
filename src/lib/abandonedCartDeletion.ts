import { supabase } from '@/integrations/supabase/client';

export async function deleteAbandonedCart(id: string): Promise<void> {
  if (!id) throw new Error('Select a cart to delete.');
  const { data, error } = await supabase.from('abandoned_carts').delete().eq('id', id).select('id');
  if (error) throw error;
  if (!data?.some(cart => cart.id === id)) throw new Error('Cart was not deleted. Refresh and check your admin access.');
}