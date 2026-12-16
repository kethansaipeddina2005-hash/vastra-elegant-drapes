import { useId } from "react";

/** Decorative, non-interactive harvest illustration. */
const SankrantiPotOrnament = ({ className }: { className?: string }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg data-testid="sankranti-pot" viewBox="0 0 160 180" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`${id}-clay`} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="hsl(var(--secondary))" />
          <stop offset=".5" stopColor="hsl(var(--primary))" stopOpacity=".75" />
          <stop offset="1" stopColor="hsl(var(--foreground))" stopOpacity=".65" />
        </linearGradient>
      </defs>
      <ellipse cx="80" cy="163" rx="48" ry="5" fill="hsl(var(--primary) / .12)" />
      <g className="sankranti-pour-vessel" fill="hsl(var(--secondary))" stroke="hsl(var(--primary))" strokeWidth="1.4">
        <path d="M89 19 Q114 10 130 27 L117 53 Q96 52 88 33 L77 37 L73 31 Z" />
        <path d="M128 26 Q148 30 133 46 L121 44" fill="none" />
        <path d="M90 22 L120 35" stroke="hsl(var(--background) / .6)" />
      </g>
      <path className="sankranti-milk-stream" d="M77 37 C68 51 72 72 72 91" fill="none" stroke="hsl(var(--background))" strokeWidth="4" strokeLinecap="round" />
      <path className="sankranti-pot-steam" d="M91 88 Q103 76 93 65 Q85 55 97 46 M108 90 Q120 79 112 69" fill="none" stroke="hsl(var(--background) / .8)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M52 101 C51 113 33 118 37 140 Q42 161 80 162 Q118 161 123 140 C127 118 109 113 108 101 Z" fill={`url(#${id}-clay)`} stroke="hsl(var(--primary) / .65)" strokeWidth="1.4" />
      <ellipse cx="80" cy="101" rx="29" ry="8" fill="hsl(var(--secondary))" stroke="hsl(var(--primary))" strokeWidth="1.5" />
      <ellipse cx="80" cy="99" rx="24" ry="5" fill="hsl(var(--background))" />
      <path className="sankranti-milk-overflow" d="M58 99 Q51 102 54 113 Q55 120 60 118 L61 104 Q69 105 70 100" fill="hsl(var(--background))" />
      <path d="M44 130 Q80 142 116 130 M46 145 Q80 155 113 145" fill="none" stroke="hsl(var(--background) / .65)" strokeWidth="1" />
      <path d="M61 137 l5 5 5-5 5 5 5-5 5 5 5-5 5 5 5-5" fill="none" stroke="hsl(var(--background) / .65)" strokeWidth="1" />
      <path d="M52 111 Q47 121 49 130" fill="none" stroke="hsl(var(--background) / .35)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};

export default SankrantiPotOrnament;