CREATE OR REPLACE FUNCTION public.validate_cart_coupon(_code text, _items jsonb, _customer_email text DEFAULT NULL)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE c public.coupons%ROWTYPE; subtotal numeric; eligible numeric; qty integer; pct integer; uses integer; email text; uid uuid := auth.uid();
BEGIN
 IF NULLIF(btrim(_code),'') IS NULL THEN RETURN jsonb_build_object('valid',false,'message','Please enter a coupon code'); END IF;
 IF _items IS NULL OR jsonb_typeof(_items)<>'array' THEN RETURN jsonb_build_object('valid',false,'message','Your cart is empty'); END IF;
 IF jsonb_array_length(_items)=0 OR jsonb_array_length(_items)>200 THEN RETURN jsonb_build_object('valid',false,'message','Please review your cart'); END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(_items) it WHERE COALESCE(it->>'product_id','') !~ '^[0-9]{1,9}$' OR COALESCE(it->>'quantity','') !~ '^[1-9][0-9]{0,5}$') THEN RETURN jsonb_build_object('valid',false,'message','Please review your cart quantities'); END IF;
 SELECT * INTO c FROM public.coupons WHERE upper(btrim(code))=upper(btrim(_code)) LIMIT 1;
 IF NOT FOUND THEN RETURN jsonb_build_object('valid',false,'message','Coupon code not found. Check the spelling and try again.'); END IF;
 IF NOT COALESCE(c.is_active,false) OR (c.partner_id IS NOT NULL AND c.approval_status IS DISTINCT FROM 'approved') THEN RETURN jsonb_build_object('valid',false,'message','This coupon is not currently available'); END IF;
 IF c.expiry_date < now() THEN RETURN jsonb_build_object('valid',false,'message','This coupon has expired'); END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(_items) it LEFT JOIN public.products p ON p.id=(it->>'product_id')::integer WHERE p.id IS NULL OR p.approval_status IS DISTINCT FROM 'approved') THEN RETURN jsonb_build_object('valid',false,'message','An item is no longer available. Please review your cart.'); END IF;
 SELECT sum(p.price*(it->>'quantity')::integer), sum((it->>'quantity')::integer)::integer, COALESCE(sum(CASE WHEN c.partner_id IS NULL OR p.partner_id=c.partner_id THEN p.price*(it->>'quantity')::integer ELSE 0 END),0) INTO subtotal,qty,eligible FROM jsonb_array_elements(_items) it JOIN public.products p ON p.id=(it->>'product_id')::integer;
 IF subtotal < COALESCE(c.min_amount,0) THEN RETURN jsonb_build_object('valid',false,'message','Minimum order ₹'||c.min_amount||' required'); END IF;
 IF qty < COALESCE(c.min_quantity,0) THEN RETURN jsonb_build_object('valid',false,'message','Add at least '||c.min_quantity||' items to use this coupon'); END IF;
 IF eligible<=0 THEN RETURN jsonb_build_object('valid',false,'message','This coupon does not apply to the products in your cart'); END IF;
 email := CASE WHEN uid IS NOT NULL THEN NULLIF(lower(btrim(auth.jwt()->>'email')),'') ELSE NULLIF(lower(btrim(_customer_email)),'') END;
 IF c.usage_limit_per_user IS NOT NULL THEN
 SELECT count(*) INTO uses FROM public.orders o WHERE upper(btrim(o.coupon_code))=upper(btrim(c.code)) AND (o.payment_status='completed' OR (o.payment_method='cod' AND o.status NOT IN ('cancelled','pending_payment'))) AND ((uid IS NOT NULL AND o.user_id=uid) OR (email IS NOT NULL AND lower(btrim(o.customer_email))=email));
 IF uses>=c.usage_limit_per_user THEN RETURN jsonb_build_object('valid',false,'message','You have reached the configured usage limit for this coupon'); END IF;
 END IF;
 pct:=round(c.discount_percent*eligible/subtotal);
 RETURN jsonb_build_object('valid',true,'code',upper(btrim(c.code)),'discount_percent',pct,'configured_percent',c.discount_percent,'partner_scoped',c.partner_id IS NOT NULL,'subtotal',subtotal,'discount_amount',floor(pct*subtotal/100),'usage_check_pending',c.usage_limit_per_user IS NOT NULL AND uid IS NULL AND email IS NULL,'message','Coupon applied');
END $$;
REVOKE ALL ON FUNCTION public.validate_cart_coupon(text,jsonb,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.validate_cart_coupon(text,jsonb,text) TO anon,authenticated,service_role;
COMMENT ON FUNCTION public.validate_cart_coupon(text,jsonb,text) IS 'Exact-code safe preview for guests and customers. Stored prices and configured rules only; order pricing rechecks at placement.';