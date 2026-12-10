ALTER TABLE public.coupons
  ADD COLUMN min_quantity integer NOT NULL DEFAULT 0,
  ADD COLUMN auto_apply boolean NOT NULL DEFAULT false;

ALTER TABLE public.coupons
  ADD CONSTRAINT coupons_min_quantity_nonnegative CHECK (min_quantity >= 0),
  ADD CONSTRAINT coupons_auto_apply_requires_public CHECK (NOT auto_apply OR is_public);

CREATE OR REPLACE FUNCTION public.price_checkout_order(_order_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  o public.orders%ROWTYPE;
  c public.coupons%ROWTYPE;
  subtotal numeric;
  eligible numeric;
  shipping numeric;
  discount numeric := 0;
  pct integer := 0;
  uses integer;
  cart_quantity integer;
BEGIN
  SELECT * INTO o FROM public.orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Order not found'; END IF;
  IF o.payment_status = 'completed' OR o.razorpay_order_id IS NOT NULL THEN
    RAISE EXCEPTION 'Payment amount is already locked';
  END IF;

  SELECT COALESCE(sum(i.price * i.quantity), 0), COALESCE(sum(i.quantity), 0)::integer
    INTO subtotal, cart_quantity
  FROM public.order_items i
  WHERE i.order_id = o.id;
  IF subtotal IS NULL OR subtotal <= 0 THEN RAISE EXCEPTION 'Invalid order total'; END IF;

  shipping := public.delivery_charge(COALESCE(o.shipping_country, 'India'), subtotal);
  IF NULLIF(btrim(o.coupon_code), '') IS NOT NULL THEN
    SELECT * INTO c
    FROM public.coupons
    WHERE upper(code) = upper(btrim(o.coupon_code))
      AND is_active = true
      AND expiry_date >= now()
    FOR UPDATE;

    IF NOT FOUND
      OR subtotal < COALESCE(c.min_amount, 0)
      OR cart_quantity < COALESCE(c.min_quantity, 0)
      OR (c.partner_id IS NOT NULL AND c.approval_status IS DISTINCT FROM 'approved')
    THEN
      RAISE EXCEPTION 'Coupon is not available for this order';
    END IF;

    SELECT count(*) INTO uses
    FROM public.orders prev
    WHERE prev.id <> o.id
      AND upper(prev.coupon_code) = upper(c.code)
      AND (prev.payment_status = 'completed' OR (prev.payment_method = 'cod' AND prev.status NOT IN ('cancelled', 'pending_payment')))
      AND ((o.user_id IS NOT NULL AND prev.user_id = o.user_id) OR lower(prev.customer_email) = lower(o.customer_email));
    IF c.usage_limit_per_user IS NOT NULL AND uses >= c.usage_limit_per_user THEN
      RAISE EXCEPTION 'Coupon usage limit reached';
    END IF;

    SELECT COALESCE(sum(i.price * i.quantity), 0) INTO eligible
    FROM public.order_items i
    JOIN public.products p ON p.id = i.product_id
    WHERE i.order_id = o.id
      AND (c.partner_id IS NULL OR p.partner_id = c.partner_id);
    IF eligible <= 0 THEN RAISE EXCEPTION 'Coupon does not apply to these products'; END IF;

    pct := round(c.discount_percent * eligible / subtotal);
    discount := floor(pct * subtotal / 100);
  END IF;

  UPDATE public.orders
  SET shipping_amount = shipping,
      total_amount = subtotal,
      final_amount = subtotal + shipping - discount,
      discount_percent = pct,
      updated_at = now()
  WHERE id = o.id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_public_coupon_offers()
RETURNS TABLE (
  code text,
  discount_percent integer,
  min_amount numeric,
  min_quantity integer,
  expiry_date timestamp with time zone,
  usage_limit_per_user integer,
  auto_apply boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT c.code,
         c.discount_percent,
         COALESCE(c.min_amount, 0),
         c.min_quantity,
         c.expiry_date,
         c.usage_limit_per_user,
         c.auto_apply
  FROM public.coupons c
  WHERE c.is_active = true
    AND c.is_public = true
    AND c.expiry_date >= now()
  ORDER BY c.auto_apply DESC, c.discount_percent DESC, c.min_amount ASC
  LIMIT 20;
$function$;

REVOKE ALL ON FUNCTION public.get_public_coupon_offers() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_coupon_offers() TO anon, authenticated, service_role;