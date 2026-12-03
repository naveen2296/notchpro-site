/** An endless, edge-faded ticker. Pure CSS, so it costs nothing. */
export function Marquee({ items, speed = 40, reverse = false }: { items: React.ReactNode[]; speed?: number; reverse?: boolean }) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {items.map((it, i) => (
        <div key={i} className="flex shrink-0 items-center gap-10">
          {it}
          <span className="h-[3px] w-[14px] rounded-[2px] bg-[linear-gradient(90deg,#6ef5ff,#ff5ac8)] opacity-60" />
        </div>
      ))}
    </div>
  );
  return (
    <div
      className="relative flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
      role="marquee"
    >
      <div
        className="flex w-max hover:[animation-play-state:paused]"
        style={{ animation: `marquee ${speed}s linear infinite`, animationDirection: reverse ? "reverse" : "normal" }}
      >
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
