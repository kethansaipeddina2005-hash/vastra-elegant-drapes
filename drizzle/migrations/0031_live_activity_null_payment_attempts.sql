CREATE OR REPLACE FUNCTION public.get_storefront_live_activity(_site text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE result jsonb; day_start timestamptz := date_trunc('day',now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata';
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin'::public.app_role) THEN RAISE EXCEPTION 'Admin access required' USING ERRCODE='42501'; END IF;
 SELECT jsonb_build_object(
 'visitors',(SELECT count(*) FROM public.storefront_presence WHERE site=_site AND last_seen > now()-interval '90 seconds'),
 'active_carts',(SELECT count(*) FROM public.abandoned_carts WHERE last_activity_at > now()-interval '15 minutes' AND status IN ('active','checkout_started','recovered') AND item_count>0),
 'cart_items',(SELECT coalesce(sum(item_count),0) FROM public.abandoned_carts WHERE last_activity_at > now()-interval '15 minutes' AND status IN ('active','checkout_started','recovered') AND item_count>0),
 'orders_today',(SELECT count(*) FROM public.orders WHERE created_at>=day_start AND (coalesce(payment_status,'') IN ('completed','refunded') OR (coalesce(payment_method,'')='cod' AND coalesce(payment_status,'') NOT IN ('failed','cancelled') AND status NOT IN ('pending','pending_payment')))),
 'order_statuses',coalesce((SELECT jsonb_object_agg(status,n) FROM (SELECT status,count(*) n FROM public.orders WHERE created_at>=day_start AND (coalesce(payment_status,'') IN ('completed','refunded') OR (coalesce(payment_method,'')='cod' AND coalesce(payment_status,'') NOT IN ('failed','cancelled') AND status NOT IN ('pending','pending_payment'))) GROUP BY status) s),'{}'::jsonb),
 'payment_attempts',(SELECT count(*) FROM public.orders WHERE created_at>=day_start AND NOT (coalesce(payment_status,'') IN ('completed','refunded') OR (coalesce(payment_method,'')='cod' AND coalesce(payment_status,'') NOT IN ('failed','cancelled') AND status NOT IN ('pending','pending_payment')))),
 'updated_at',now()) INTO result;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.get_storefront_live_activity(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_storefront_live_activity(text) TO authenticated;