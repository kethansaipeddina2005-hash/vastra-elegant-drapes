CREATE OR REPLACE FUNCTION public.admin_delete_order(_order_id uuid, _confirmation text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _label text;
BEGIN
  IF auth.uid() IS NULL OR NOT coalesce(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN
    RAISE EXCEPTION 'Only admins can delete orders' USING ERRCODE = '42501';
  END IF;
  SELECT coalesce(order_number, id::text) INTO _label
  FROM public.orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found' USING ERRCODE = 'P0002';
  END IF;
  IF _confirmation IS DISTINCT FROM _label THEN
    RAISE EXCEPTION 'Order confirmation does not match' USING ERRCODE = '22023';
  END IF;
  DELETE FROM public.orders WHERE id = _order_id;
  RETURN _order_id;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_delete_order(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_order(uuid, text) TO authenticated;
COMMENT ON FUNCTION public.admin_delete_order(uuid, text) IS 'Admin-only permanent deletion with exact order-label confirmation; cascading items and sales are removed, without refund or inventory changes.';