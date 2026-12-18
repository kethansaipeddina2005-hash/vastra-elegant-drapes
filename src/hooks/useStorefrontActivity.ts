import { useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { canSignalVisitor, parseStorefrontActivity } from '@/lib/storefrontActivity';

// Memory only: no cookie, localStorage, customer ID or browsing history.
let pageToken: string | undefined;

export function useStorefrontActivity(enabled: boolean) {
  const { user, loading } = useAuth();
  const site = window.location.hostname.toLowerCase();
  const lastSignal = useRef(0);
  const role = useQuery({
    queryKey: ['storefront-admin-role', user?.id],
    enabled: enabled && !loading && !!user,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('has_role', { _user_id: user!.id, _role: 'admin' });
      if (error) throw error;
      return data === true;
    },
    staleTime: 60_000,
  });
  const isAdmin = !!user && role.data === true;

  useEffect(() => {
    if (!enabled || loading || (user && !role.isSuccess) || isAdmin) return;
    let disposed = false;
    const signal = async () => {
      const gpc = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
      if (disposed || !canSignalVisitor(document.visibilityState === 'visible', isAdmin, gpc, navigator.doNotTrack)
        || Date.now() - lastSignal.current < 25_000) return;
      pageToken ??= crypto.randomUUID();
      lastSignal.current = Date.now();
      // A failed signal never blocks shopping or creates a pretend visitor count.
      await supabase.rpc('touch_storefront_presence', { _token: pageToken, _site: site });
    };
    void signal();
    const timer = window.setInterval(() => void signal(), 30_000);
    document.addEventListener('visibilitychange', signal);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', signal);
    };
  }, [enabled, loading, user?.id, role.isSuccess, isAdmin, site]);

  const activity = useQuery({
    queryKey: ['storefront-live-activity', site, user?.id],
    enabled: enabled && isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_storefront_live_activity', { _site: site });
      if (error) throw error;
      return parseStorefrontActivity(data);
    },
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
    staleTime: 5_000,
    retry: 1,
  });
  return { isAdmin, activity, site };
}