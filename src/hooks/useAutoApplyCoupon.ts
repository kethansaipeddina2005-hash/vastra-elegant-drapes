import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { eligibleAutoApplyOffers, type PublicCouponOffer } from '@/lib/couponEligibility';

interface UseAutoApplyCouponOptions {
  cartAmount: number;
  cartQuantity: number;
  promoCode: string;
  eligibilityKey?: string;
  applyCoupon: (code: string) => Promise<boolean>;
}

export function useAutoApplyCoupon({
  cartAmount,
  cartQuantity,
  promoCode,
  eligibilityKey = "",
  applyCoupon,
}: UseAutoApplyCouponOptions) {
  const [offers, setOffers] = useState<PublicCouponOffer[]>([]);
  const applyCouponRef = useRef(applyCoupon);
  const lastAttemptedCart = useRef('');

  useEffect(() => {
    applyCouponRef.current = applyCoupon;
  }, [applyCoupon]);

  useEffect(() => {
    let cancelled = false;
    supabase.rpc('get_public_coupon_offers').then(({ data, error }) => {
      if (!cancelled && !error) setOffers((data || []) as PublicCouponOffer[]);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (promoCode.trim()) {
      lastAttemptedCart.current = '';
      return;
    }
    if (cartQuantity <= 0 || offers.length === 0) return;

    const candidates = eligibleAutoApplyOffers(offers, cartAmount, cartQuantity);
    if (candidates.length === 0) return;

    const cartKey = `${cartAmount}:${cartQuantity}:${eligibilityKey}`;
    if (lastAttemptedCart.current === cartKey) return;
    lastAttemptedCart.current = cartKey;

    let cancelled = false;
    void (async () => {
      for (const offer of candidates) {
        if (cancelled) return;
        try {
          if (await applyCouponRef.current(offer.code)) return;
        } catch {
          // A failed offer should not block another eligible automatic offer.
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [cartAmount, cartQuantity, eligibilityKey, offers, promoCode]);

  return offers;
}