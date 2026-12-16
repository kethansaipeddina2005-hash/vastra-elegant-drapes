const SankrantiFlyingKites = () => (
  <div data-testid="sankranti-flying-kites" className="pointer-events-none container relative mx-auto h-16 overflow-hidden px-4 md:h-20" aria-hidden="true">
    {['left', 'right'].map((side) => (
      <svg key={side} viewBox="0 0 100 100" focusable="false" className={`sankranti-flying-kite sankranti-flying-kite-${side} absolute top-1 h-14 w-14 text-primary md:h-16 md:w-16`}>
        <path d="M45 8 L65 31 L45 55 L25 31 Z" fill="hsl(var(--secondary) / .4)" stroke="currentColor" strokeWidth="1.2" />
        <path d="M45 8 V55 M25 31 H65" fill="none" stroke="currentColor" strokeWidth=".7" />
        <path d="M45 8 L65 31 H45 Z" fill="hsl(var(--primary) / .35)" />
        <path className="sankranti-kite-tail" d="M45 55 C33 65 61 67 47 78 S35 90 48 97" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
        <path d="M43 64 l-5-2 2 6 Z M48 80 l5-2-1 6 Z" fill="hsl(var(--primary) / .55)" />
      </svg>
    ))}
  </div>
);

export default SankrantiFlyingKites;