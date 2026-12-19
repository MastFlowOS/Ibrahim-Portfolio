interface WorldBridgeProps {
  fromBg: string;
  toBg: string;
  accentColor: string;
  nextLabel: string;
  darkPill?: boolean;
}

export function WorldBridge({
  fromBg,
  toBg,
  accentColor,
  nextLabel,
  darkPill = false,
}: WorldBridgeProps) {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden py-9 sm:py-12"
      style={{
        background: `linear-gradient(180deg, ${fromBg} 0%, ${toBg} 100%)`,
      }}
    >
      <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4 px-5 sm:px-8">
        <span className="h-px flex-1 opacity-20" style={{ backgroundColor: accentColor }} />
        <span
          className={`rounded-full border px-4 py-1 font-mono text-[9.5px] font-medium tracking-[0.26em] uppercase ${
            darkPill
              ? 'border-white/20 bg-[#07181E]/60 text-[#F4F9F6]'
              : 'border-black/12 bg-white/75 text-[#0B1E33]'
          }`}
        >
          {nextLabel}
        </span>
        <span className="h-px flex-1 opacity-20" style={{ backgroundColor: accentColor }} />
      </div>
    </div>
  );
}
