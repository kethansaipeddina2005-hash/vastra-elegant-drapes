import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { PublicCouponOffer } from "@/lib/couponEligibility";

export const publicCouponOffersQueryKey = ["public-coupon-offers"] as const;

export function usePublicCouponOffers() {
  return useQuery({
    queryKey: publicCouponOffersQueryKey,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_public_coupon_offers");
      if (error) throw error;
      return (data || []) as PublicCouponOffer[];
    },
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    refetchInterval: 300_000,
    retry: 1,
  });
}