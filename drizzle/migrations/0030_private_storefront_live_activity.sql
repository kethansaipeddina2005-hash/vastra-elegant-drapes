CREATE TABLE public.storefront_presence (token uuid PRIMARY KEY, site text NOT NULL CHECK (length(site) BETWEEN 1 AND 253 AND site ~ '^[a-z0-9.-]+$'), last_seen timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.storefront_presence TO service_role;
REVOKE ALL ON public.storefront_presence FROM anon, authenticated;
ALTER TABLE public.storefront_presence ENABLE ROW LEVEL SECURITY;
CREATE INDEX storefront_presence_site_seen_idx ON public.storefront_presence(site,last_seen);
CREATE INDEX storefront_presence_seen_idx ON public.storefront_presence(last_seen);
CREATE FUNCTION public.touch_storefront_presence(_token uuid, _site text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
 IF _token IS NULL OR _site IS NULL OR length(_site) NOT BETWEEN 1 AND 253 OR _site !~ '^[a-z0-9.-]+$' THEN RAISE EXCEPTION 'Invalid visitor signal'; END IF;
 IF auth.uid() IS NOT NULL AND public.has_role(auth.uid(),'admin'::public.app_role) THEN RETURN; END IF;
 DELETE FROM public.storefront_presence WHERE last_seen < now() - interval '5 minutes';
 INSERT INTO public.storefront_presence(token,site,last_seen) VALUES(_token,_site,now()) ON CONFLICT(token) DO UPDATE SET last_seen=excluded.last_seen WHERE storefront_presence.site=excluded.site;
END; $$;
REVOKE ALL ON FUNCTION public.touch_storefront_presence(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.touch_storefront_presence(uuid,text) TO anon,authenticated;
CREATE FUNCTION public.get_storefront_live_activity(_site text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE result jsonb; day_start timestamptz := date_trunc('day',now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata';
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(),'admin'::public.app_role) THEN RAISE EXCEPTION 'Admin access required' USING ERRCODE='42501'; END IF;
 SELECT jsonb_build_object(
 'visitors',(SELECT count(*) FROM public.storefront_presence WHERE site=_site AND last_seen > now()-interval '90 seconds'),
 'active_carts',(SELECT count(*) FROM public.abandoned_carts WHERE last_activity_at > now()-interval '15 minutes' AND status IN ('active','checkout_started','recovered') AND item_count>0),
 'cart_items',(SELECT coalesce(sum(item_count),0) FROM public.abandoned_carts WHERE last_activity_at > now()-interval '15 minutes' AND status IN ('active','checkout_started','recovered') AND item_count>0),
 'orders_today',(SELECT count(*) FROM public.orders WHERE created_at>=day_start AND (payment_status IN ('completed','refunded') OR (payment_method='cod' AND coalesce(payment_status,'') NOT IN ('failed','cancelled') AND status NOT IN ('pending','pending_payment')))),
 'order_statuses',coalesce((SELECT jsonb_object_agg(status,n) FROM (SELECT status,count(*) n FROM public.orders WHERE created_at>=day_start AND (payment_status IN ('completed','refunded') OR (payment_method='cod' AND coalesce(payment_status,'') NOT IN ('failed','cancelled') AND status NOT IN ('pending','pending_payment'))) GROUP BY status) s),'{}'::jsonb),
 'payment_attempts',(SELECT count(*) FROM public.orders WHERE created_at>=day_start AND NOT (coalesce(payment_status,'') IN ('completed','refunded') OR (payment_method='cod' AND coalesce(payment_status,'') NOT IN ('failed','cancelled') AND status NOT IN ('pending','pending_payment')))),
 'updated_at',now()) INTO result;
 RETURN result;
END; $$;
REVOKE ALL ON FUNCTION public.get_storefront_live_activity(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_storefront_live_activity(text) TO authenticated;
COMMENT ON TABLE public.storefront_presence IS 'Approximate visible browser tabs; no identity or browsing history. Signals expire from counts after 90 seconds and are pruned after 5 minutes on subsequent heartbeat.';