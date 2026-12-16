import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { usePublicCouponOffers } from "@/hooks/usePublicCouponOffers";

const PublicCouponShowcase = ({ embedded = false }: { embedded?: boolean }) => {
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
    <section aria-label="Public coupon codes" className={embedded ? "relative border-t border-primary/20 bg-background/80" : "border-b border-primary/20 bg-gradient-to-r from-secondary/60 via-background to-secondary/40"}>
      <div className={`${embedded ? "px-5 py-4 md:px-12" : "container mx-auto px-4 py-3"} flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-6`}>
        <div className="flex shrink-0 items-center gap-2 lg:max-w-48">
          <Sparkles className="h-4 w-4 text-foreground/70" aria-hidden="true" />
          <div className="flex items-baseline gap-2 lg:block">
            <h2 className="font-playfair text-base text-foreground lg:text-lg">Exclusive Offers</h2>
            <p className="text-[10px] tracking-wide text-muted-foreground sm:text-xs">A little extra, just for you</p>
          </div>
        </div>
        <div role="list" aria-label="Available public offers" className="flex min-w-0 w-full flex-1 snap-x snap-proximity items-stretch gap-3 overflow-x-auto pb-1">
          {offers.map((offer) => {
            const terms = [
              Number(offer.min_amount) > 0 ? `On ₹${Number(offer.min_amount).toLocaleString("en-IN")}+` : null,
              Number(offer.min_quantity) > 0 ? `${offer.min_quantity}+ items` : null,
              offer.auto_apply ? "Auto-applies when eligible" : null,
            ].filter(Boolean);

            return (
              <div key={offer.code} role="listitem" className="flex max-w-full shrink-0 snap-start items-center gap-4 rounded-lg border border-primary/25 bg-background/80 py-2 pl-3 pr-2 shadow-sm sm:gap-6 sm:pl-4">
                <div className="min-w-0">
                  <p className="font-playfair text-lg leading-tight text-foreground">
                    {offer.discount_percent}% off
                  </p>
                  <p className="mt-1 max-w-48 text-[10px] leading-relaxed text-muted-foreground sm:text-[11px]">
                    {terms.length > 0 ? terms.join(" · ") : "On eligible items"}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-label={`${copiedCode === offer.code ? "Copied" : "Copy"} public coupon code ${offer.code}`}
                  className="h-11 max-w-[40vw] shrink-0 gap-2 border-dashed border-primary/50 bg-secondary/40 px-3 font-mono text-xs tracking-wider text-foreground hover:border-primary hover:bg-secondary/70 focus-visible:ring-primary"
                  onClick={() => void copyCode(offer.code)}
                >
                  <span className="truncate">{offer.code}</span>
                  {copiedCode === offer.code
                    ? <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    : <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PublicCouponShowcase;