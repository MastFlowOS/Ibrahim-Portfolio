import { useEffect, useState } from 'react';
import { STUDIO } from '@/config/studio';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface GlacialCurtainProps {
  onReady: () => void;
}

const CRITICAL_IMAGES = ['/media/glacier/hero-portal.jpg'];

function preloadAndDecode(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = src;
    const done = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(resolve, resolve);
      } else {
        resolve();
      }
    };
    if (img.complete) {
      done();
    } else {
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', () => resolve(), { once: true });
    }
  });
}

export function GlacialCurtain({ onReady }: GlacialCurtainProps) {
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(18);
  const [lifting, setLifting] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const progressTimer = window.setInterval(() => {
      setProgress((prev) => (prev < 88 ? prev + 9 : prev));
    }, 110);

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.then(() => undefined).catch(() => undefined)
        : Promise.resolve();

    const imagesReady = Promise.all(CRITICAL_IMAGES.map(preloadAndDecode));

    // Safety cap so slow networks never stall the exhibition
    const maxWait = new Promise<void>((resolve) => {
      window.setTimeout(resolve, 2600);
    });

    Promise.race([Promise.all([fontsReady, imagesReady]), maxWait]).then(() => {
      if (cancelled) return;
      window.clearInterval(progressTimer);
      setProgress(100);

      // Small frame settle so 100% bar & decoded GPU texture paint together
      window.setTimeout(() => {
        if (cancelled) return;
        setLifting(true);
        onReady();
        window.setTimeout(() => {
          if (!cancelled) setUnmounted(true);
        }, reducedMotion ? 40 : 560);
      }, reducedMotion ? 0 : 120);
    });

    return () => {
      cancelled = true;
      window.clearInterval(progressTimer);
    };
  }, [onReady, reducedMotion]);

  if (unmounted) return null;

  return (
    <div
      aria-hidden={lifting}
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#04152D] text-[#F5F9FC] transition-all duration-500 ease-out ${
        lifting ? 'pointer-events-none scale-[1.015] opacity-0' : 'opacity-100'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(123,211,250,0.14),transparent_54%)]"
      />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        {/* Monogram */}
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#9EDBFF]/35 bg-[#071E3D]/75">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 19V5L19 19V5" stroke="#F5F9FC" strokeWidth="2.1" strokeLinecap="square" />
          </svg>
        </div>

        <p className="mt-5 font-display text-sm font-bold tracking-[0.3em] text-white uppercase">
          {STUDIO.shortName}
        </p>
        <p className="mt-1.5 font-mono text-[10px] tracking-[0.26em] text-[#9EDBFF]/85 uppercase">
          PREPARING EXHIBITION
        </p>

        {/* Fine glacier-blue progress hairline */}
        <div className="mt-7 h-px w-48 overflow-hidden bg-[#9EDBFF]/20">
          <div
            className="h-full bg-gradient-to-r from-[#7BD3FA] via-white to-[#C8A96A] transition-all duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
