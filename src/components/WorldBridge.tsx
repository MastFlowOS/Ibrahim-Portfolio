import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface WorldBridgeProps {
  fromBg: string;
  toBg: string;
  accentColor: string;
  textColor: string;
  marqueeText: string;
  nextLabel: string;
}

export function WorldBridge({
  fromBg,
  toBg,
  accentColor,
  textColor,
  marqueeText,
  nextLabel,
}: WorldBridgeProps) {
  const reducedMotion = useReducedMotion();
  const bridgeRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || !bridgeRef.current || !trackRef.current || window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        trackRef.current,
        { xPercent: -6 },
        {
          xPercent: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: bridgeRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        }
      );
    }, bridgeRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={bridgeRef}
      aria-hidden="true"
      className="relative overflow-hidden py-10 sm:py-14"
      style={{
        background: `linear-gradient(180deg, ${fromBg} 0%, ${toBg} 100%)`,
      }}
    >
      <div className="mx-auto mb-3 flex max-w-[1480px] items-center justify-between px-5 sm:px-8">
        <span className="h-px flex-1 opacity-25" style={{ backgroundColor: accentColor }} />
        <span
          className="px-4 font-mono text-[10px] tracking-[0.28em] uppercase"
          style={{ color: accentColor }}
        >
          {nextLabel}
        </span>
        <span className="h-px flex-1 opacity-25" style={{ backgroundColor: accentColor }} />
      </div>

      <div
        ref={trackRef}
        className="flex whitespace-nowrap font-display text-[clamp(2.2rem,7vw,5.4rem)] font-extrabold tracking-[-0.03em] uppercase select-none opacity-[0.09]"
        style={{ color: textColor }}
      >
        <span className="pr-10">{marqueeText}</span>
        <span className="pr-10">{marqueeText}</span>
        <span className="pr-10">{marqueeText}</span>
      </div>
    </div>
  );
}
