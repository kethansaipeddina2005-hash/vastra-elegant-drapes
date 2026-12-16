import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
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
    <section
      aria-label="Public coupon codes"
      className={`relative isolate ${
        embedded
          ? "bg-background/70 backdrop-blur-[3px]"
          : "border-b border-primary/15 bg-background/70 backdrop-blur-[3px]"
      }`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/55 to-transparent"
      />

      <div
        className={`${
          embedded ? "px-5 py-5 md:px-12 md:py-6" : "container mx-auto px-4 py-4"
        } flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-10`}
      >
        <div className="flex shrink-0 items-center gap-3 lg:whitespace-nowrap">
          <span aria-hidden="true" className="hidden h-px w-7 bg-gradient-to-r from-transparent to-primary/60 lg:block" />
          <div className="min-w-0">
            <h2 className="font-playfair text-lg italic leading-none text-foreground lg:text-xl">Exclusive Offers</h2>
            <p className="mt-2 text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
              A little extra, just for you
            </p>
          </div>
        </div>

        <div
          role="list"
          aria-label="Available public offers"
          className="flex min-w-0 w-full flex-1 snap-x snap-proximity items-stretch gap-4 overflow-x-auto pb-1"
        >
          {offers.map((offer) => {
            const terms = [
              Number(offer.min_amount) > 0 ? `On ₹${Number(offer.min_amount).toLocaleString("en-IN")}+` : null,
              Number(offer.min_quantity) > 0 ? `${offer.min_quantity}+ items` : null,
              offer.auto_apply ? "Auto-applies when eligible" : null,
            ].filter(Boolean);

            return (
              <div
                key={offer.code}
                role="listitem"
                className="flex max-w-full shrink-0 snap-start items-center gap-4 border border-primary/20 bg-background/55 px-5 py-3 transition-colors duration-300 hover:border-primary/45 sm:gap-6 sm:px-6"
              >
                <div className="min-w-0">
                  <p className="font-playfair text-xl leading-none text-foreground sm:text-2xl">
                    {offer.discount_percent}%
                    <span className="ml-1.5 font-playfair text-sm italic text-muted-foreground">off</span>
                  </p>
                  <p className="mt-2 max-w-52 text-[10px] uppercase leading-relaxed tracking-[0.14em] text-muted-foreground sm:text-[10px]">
                    {terms.length > 0 ? terms.join(" · ") : "On eligible items"}
                  </p>
                </div>

                <span aria-hidden="true" className="h-10 w-px shrink-0 bg-primary/25" />

                <button
                  type="button"
                  aria-label={`${copiedCode === offer.code ? "Copied" : "Copy"} public coupon code ${offer.code}`}
                  onClick={() => void copyCode(offer.code)}
                  className="group flex shrink-0 items-center gap-2.5 border border-primary/30 bg-secondary/35 px-4 py-2.5 transition-colors duration-300 hover:border-primary/70 hover:bg-secondary/70 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <span className="font-mono text-xs tracking-[0.22em] text-foreground">{offer.code}</span>
                  {copiedCode === offer.code
                    ? <Check className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                    : <Copy className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" aria-hidden="true" />}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PublicCouponShowcase;
