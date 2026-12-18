import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export function ApertureCursor() {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string>('');
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(false);

  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') {
      setEnabled(false);
      document.documentElement.classList.remove('nf-custom-cursor');
      return;
    }

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => {
      const ok = finePointer.matches && window.innerWidth >= 1024;
      setEnabled(ok);
      document.documentElement.classList.toggle('nf-custom-cursor', ok);
    };
    sync();
    finePointer.addEventListener('change', sync);
    window.addEventListener('resize', sync);

    return () => {
      finePointer.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
      document.documentElement.classList.remove('nf-custom-cursor');
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled || !ringRef.current || !dotRef.current) return;

    const xRing = gsap.quickTo(ringRef.current, 'x', { duration: 0.32, ease: 'power3.out' });
    const yRing = gsap.quickTo(ringRef.current, 'y', { duration: 0.32, ease: 'power3.out' });
    const xDot = gsap.quickTo(dotRef.current, 'x', { duration: 0.08, ease: 'power2.out' });
    const yDot = gsap.quickTo(dotRef.current, 'y', { duration: 0.08, ease: 'power2.out' });

    const onMove = (e: PointerEvent) => {
      if (!visible) setVisible(true);
      xRing(e.clientX);
      yRing(e.clientY);
      xDot(e.clientX);
      yDot(e.clientY);

      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-cursor], a, button, input[type="range"]'
      );
      if (target) {
        const customLabel = target.getAttribute('data-cursor') || '';
        setLabel(customLabel);
        setActive(true);
      } else {
        setLabel('');
        setActive(false);
      }
    };

    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    document.documentElement.addEventListener('pointerenter', onEnter);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.documentElement.removeEventListener('pointerenter', onEnter);
    };
  }, [enabled, visible]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[90] -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border transition-[width,height,border-color,background-color,opacity] duration-200 mix-blend-difference ${
          visible ? 'opacity-100' : 'opacity-0'
        } ${
          label
            ? 'h-20 w-20 border-[#7BD3FA] bg-[#D6EEFF]/16'
            : active
              ? 'h-11 w-11 border-[#7BD3FA]'
              : 'h-7 w-7 border-[#F2F9FF]/60'
        }`}
      >
        {label ? (
          <span className="font-mono text-[9px] font-medium tracking-[0.22em] text-[#F2F9FF] uppercase">
            {label}
          </span>
        ) : null}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className={`pointer-events-none fixed left-0 top-0 z-[91] h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7BD3FA] transition-opacity duration-150 ${
          visible && !label ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </>
  );
}
