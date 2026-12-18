import { Link } from 'react-router-dom';
import { Activity, ShoppingBag, Users, Package, RefreshCw } from 'lucide-react';
import { useStorefrontActivity } from '@/hooks/useStorefrontActivity';
import { Button } from '@/components/ui/button';

export default function StorefrontLiveActivity({ enabled }: { enabled: boolean }) {
  const { isAdmin, activity, site } = useStorefrontActivity(enabled);
  if (!enabled || !isAdmin) return null;
  const data = activity.isError ? undefined : activity.data;
  const metrics = [
    { label: 'Visitors now', value: data?.visitors, icon: Users, note: 'Visible tabs · last 90 seconds' },
    { label: 'Active carts', value: data?.active_carts, icon: ShoppingBag, note: 'Store-wide · last 15 minutes' },
    { label: 'Items in carts', value: data?.cart_items, icon: ShoppingBag, note: 'Total quantity in active carts' },
    { label: 'Orders today', value: data?.orders_today, icon: Package, note: 'Placed purchases · India time' },
  ];
  return (
    <aside aria-label="Admin live storefront activity" className="border-b border-primary/20 bg-secondary/40">
      <div className="container mx-auto px-4 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-primary"><Activity className="h-4 w-4" /> Admin only</p>
            <h2 className="font-playfair text-xl mt-1">Live store activity</h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>{activity.isError ? 'Updates unavailable' : data ? 'Auto-updates every 10 seconds' : 'Connecting…'}</span>
            <Button variant="outline" size="sm" disabled={activity.isFetching} onClick={() => void activity.refetch()} aria-label="Refresh live activity"><RefreshCw className="h-3.5 w-3.5 mr-2" /> Refresh</Button>
          </div>
        </div>
        {activity.isError && <p role="alert" className="text-sm mb-3">Live activity could not be loaded. Refresh to try again.</p>}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {metrics.map(({ label, value, icon: Icon, note }) => (
            <div key={label} className="border border-primary/15 bg-background/70 rounded-lg p-3 md:p-4" data-testid={`activity-${label.toLowerCase().replace(/ /g, '-')}`}>
              <p className="text-xs text-muted-foreground flex items-center gap-2"><Icon className="h-3.5 w-3.5 shrink-0" />{label}</p>
              <p className="font-playfair text-2xl mt-1 tabular-nums" data-testid="metric-value">{value ?? '—'}</p>
              <p className="text-[10px] text-muted-foreground mt-1">{note}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-xs">
          {data && <>
            <span className="text-muted-foreground">Today's order status:</span>
            {Object.entries(data.order_statuses).map(([status, count]) => <span key={status} className="capitalize">{status.replace(/_/g, ' ')}: {count}</span>)}
            {data.orders_today === 0 && <span>No placed orders today</span>}
            <span className="text-muted-foreground">Unpaid attempts: {data.payment_attempts}</span>
          </>}
          <Link to="/admin/orders" className="text-primary underline underline-offset-4">View orders</Link>
          <Link to="/admin/abandoned-carts" className="text-primary underline underline-offset-4">View carts</Link>
        </div>
        <p className="text-[10px] text-muted-foreground mt-3 break-words">Visitor estimate for {site}; multiple tabs count separately. Admins and browsers requesting no tracking are excluded. Closed tabs expire within 90 seconds. Cart and order totals cover the whole store, not just this hostname.{data && ` Updated ${new Date(data.updated_at).toLocaleTimeString()}.`}</p>
      </div>
    </aside>
  );
}