import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import PublicCouponShowcase from "@/components/PublicCouponShowcase";
import SankrantiPotOrnament from "@/components/SankrantiPotOrnament";

const SankrantiSaleBanner = () => (
  <section
    aria-labelledby="sankranti-sale-title"
    className="container mx-auto px-4 py-6 md:py-9"
  >
    <div className="sankranti-sale-banner relative isolate flex min-h-64 flex-col justify-center overflow-hidden border border-primary/30 bg-muted md:min-h-80">
      <img
        src="/sankranti-sale.jpg"
        alt=""
        aria-hidden="true"
        className="sankranti-sale-image absolute inset-0 -z-10 h-full w-full object-cover object-[62%_52%] md:object-center"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-background via-background/90 to-background/20 md:via-background/80" />
      <div className="pointer-events-none absolute left-3 top-2 w-12 opacity-70 md:left-5 md:w-16" aria-hidden="true">
        <SankrantiPotOrnament className="h-auto w-full" />
      </div>
      <div className="pointer-events-none absolute right-2 top-2 w-20 opacity-90 md:right-8 md:top-5 md:w-40" aria-hidden="true">
        <SankrantiPotOrnament className="h-auto w-full" />
      </div>
      <div className="sankranti-sale-copy relative max-w-[34rem] space-y-3 px-5 pb-8 pt-24 md:px-12 md:pb-12 md:pt-28">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          <span className="sankranti-kite" aria-hidden="true" />
          The festive edit
        </p>
        <h2
          id="sankranti-sale-title"
          className="font-playfair text-3xl font-semibold leading-tight text-foreground md:text-5xl"
        >
          Sankranti Sale Is On
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground md:text-base">
          Welcome the harvest season with vibrant drapes and timeless Indian craftsmanship.
        </p>
        <Button asChild size="lg" className="mt-2">
          <Link to="/collections">
            Shop Collection
            <ArrowRight className="sankranti-sale-arrow ml-2 h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <PublicCouponShowcase embedded />
    </div>
  </section>
);

export default SankrantiSaleBanner;