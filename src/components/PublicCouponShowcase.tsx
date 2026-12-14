import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { usePublicCouponOffers } from "@/hooks/usePublicCouponOffers";

const PublicCouponShowcase = () => {
  const { data } = usePublicCouponOffers();
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (resetTimer.current) clearTimeout(resetTimer.current);
  }, []);

  const offers = useMemo(
    () => (data || []).filter((offer) => Boolean(offer.code) && Date.parse(offer.expiry_date) >= Date.now()),
    [data],
  );

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCopiedCode(null), 1800);
      toast.success(`${code} copied`);
    } catch {
      toast.error("Could not copy the code. Please select and copy it.");
    }
  };

  if (offers.length === 0) return null;

  return (
    <section aria-label="Public coupon codes" className="border-b border-border bg-muted/40">
      <div className="container mx-auto flex min-h-10 items-center gap-3 px-4">
        <h2 className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary sm:text-xs">
          Public offers
        </h2>
        <div className="flex min-w-0 flex-1 items-center gap-3 overflow-x-auto py-1.5">
          {offers.map((offer) => {
            const terms = [
              `Min ₹${Number(offer.min_amount || 0).toLocaleString("en-IN")}`,
              Number(offer.min_quantity) > 0 ? `${offer.min_quantity}+ items` : null,
              offer.auto_apply ? "Auto-applies when eligible" : null,
            ].filter(Boolean);

            return (
              <div key={offer.code} className="flex shrink-0 items-center gap-2 border-r border-border pr-3 last:border-r-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`${copiedCode === offer.code ? "Copied" : "Copy"} public coupon code ${offer.code}`}
                  className="h-7 max-w-[40vw] gap-1.5 px-2 font-mono text-xs"
                  onClick={() => void copyCode(offer.code)}
                >
                  <span className="truncate">{offer.code}</span>
                  {copiedCode === offer.code
                    ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    : <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </Button>
                <span className="whitespace-nowrap text-xs font-medium text-foreground">
                  {offer.discount_percent}% off eligible items
                </span>
                {terms.length > 0 && (
                  <span className="whitespace-nowrap text-[11px] text-muted-foreground">
                    {terms.join(" · ")}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PublicCouponShowcase;