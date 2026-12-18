import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface GlacierAtmosphereProps {
  /** Number of drifting arctic snow & ice dust motes (desktop only) */
  snowCount?: number;
  /** Optional light tint mode for bright icy surfaces */
  tone?: 'dark' | 'light';
  className?: string;
}

interface SnowMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  twinklePhase: number;
  twinkleSpeed: number;
  icy: boolean;
}

export function GlacierAtmosphere({
  snowCount = 68,
  tone = 'dark',
  className = '',
}: GlacierAtmosphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Skip continuous snow canvas on mobile (<1024px) to keep native touch scroll 100% locked at 60fps
    if (window.innerWidth < 1024) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let inView = true;

    const motes: SnowMote[] = [];

    const seedMotes = (w: number, h: number) => {
      motes.length = 0;
      for (let i = 0; i < snowCount; i++) {
        motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.9 + Math.random() * 2.0,
          vx: (Math.random() - 0.35) * 0.26,
          vy: 0.14 + Math.random() * 0.34,
          alpha: 0.2 + Math.random() * 0.6,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.008 + Math.random() * 0.016,
          icy: Math.random() > 0.35,
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedMotes(width, height);
    };

    resize();
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);

    let time = 0;

    const drawFrame = () => {
      time += reducedMotion ? 0 : 0.0085;
      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        if (!reducedMotion) {
          m.x += m.vx + Math.sin(time * 0.8 + m.twinklePhase) * 0.12;
          m.y += m.vy;
          m.twinklePhase += m.twinkleSpeed;
          if (m.y > height + 8) {
            m.y = -8;
            m.x = Math.random() * width;
          }
          if (m.x > width + 8) m.x = -8;
          if (m.x < -8) m.x = width + 8;
        }

        const pulse = 0.65 + 0.35 * Math.sin(m.twinklePhase);
        const a = m.alpha * pulse;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        if (tone === 'light') {
          ctx.fillStyle = m.icy
            ? `rgba(74, 165, 224, ${(a * 0.55).toFixed(3)})`
            : `rgba(255, 255, 255, ${(a * 0.85).toFixed(3)})`;
        } else {
          ctx.fillStyle = m.icy
            ? `rgba(174, 228, 255, ${a.toFixed(3)})`
            : `rgba(255, 255, 255, ${a.toFixed(3)})`;
        }
        ctx.fill();
      }
    };

    const loop = () => {
      if (!inView || reducedMotion) {
        rafId = 0;
        return;
      }
      drawFrame();
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (reducedMotion) {
        drawFrame();
        return;
      }
      if (!rafId && inView) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        if (inView) {
          startLoop();
        } else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);

    drawFrame();
    startLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
    };
  }, [snowCount, tone, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none hidden h-full w-full lg:block ${className}`}
    />
  );
}
