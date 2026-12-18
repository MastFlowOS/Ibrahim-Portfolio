import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { PORTRAIT_POINTS } from '@/data/portraitPoints';

interface GlacierAtmosphereProps {
  /** Renders the interactive 3D point-cloud crystalline glacier emblem inside the hero portal */
  showPortalSculpture?: boolean;
  /** Center Y position (0..1 of canvas height) for the 3D portal hologram */
  portalCenterY?: number;
  /** Number of drifting arctic snow & ice dust motes */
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

interface Point3D {
  x: number;
  y: number;
  z: number;
  hue: 'white' | 'ice' | 'glacier' | 'gold';
  size: number;
}

function buildCrystalPointCloud(): Point3D[] {
  const pts: Point3D[] = [];

  // 1. Pre-sampled 3D halftone dot-matrix portrait of the founder
  for (let i = 0; i < PORTRAIT_POINTS.length; i++) {
    const [x, y, z, r, hueIdx] = PORTRAIT_POINTS[i];
    const hue: Point3D['hue'] = hueIdx === 0 ? 'white' : hueIdx === 1 ? 'ice' : 'glacier';
    pts.push({ x, y, z, hue, size: r * 0.9 });
  }

  // 2. Delicate orbital halo ring framing the portrait inside the ice portal
  const ringCount = 56;
  for (let k = 0; k < ringCount; k++) {
    const theta = (k / ringCount) * Math.PI * 2;
    const rad = 0.88;
    pts.push({
      x: Math.cos(theta) * rad,
      y: 0.72 + Math.sin(theta) * 0.05,
      z: Math.sin(theta) * rad * 0.45,
      hue: k % 8 === 0 ? 'gold' : 'ice',
      size: k % 8 === 0 ? 1.8 : 1.0,
    });
  }

  return pts;
}

export function GlacierAtmosphere({
  showPortalSculpture = false,
  portalCenterY = 0.44,
  snowCount = 72,
  tone = 'dark',
  className = '',
}: GlacierAtmosphereProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isMobile = window.innerWidth < 1024;
    // On mobile, skip ambient-only snow canvases so scrolling stays 60fps
    if (isMobile && !showPortalSculpture) {
      return;
    }

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let inView = true;

    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };

    const cloud = showPortalSculpture ? buildCrystalPointCloud() : [];
    const motes: SnowMote[] = [];

    const seedMotes = (w: number, h: number) => {
      motes.length = 0;
      const count = w < 640 ? Math.min(18, Math.round(snowCount * 0.25)) : snowCount;
      for (let i = 0; i < count; i++) {
        motes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.9 + Math.random() * 2.1,
          vx: (Math.random() - 0.35) * 0.28,
          vy: 0.14 + Math.random() * 0.36,
          alpha: 0.2 + Math.random() * 0.65,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.008 + Math.random() * 0.018,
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
      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;

      ctx.clearRect(0, 0, width, height);

      // 1. Drifting Arctic Snow & Ice Crystal Motes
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

      // 2. Live 3D Dot-Matrix Portrait Hologram Inside Monumental Portal
      if (showPortalSculpture && cloud.length > 0) {
        const cx = width * 0.5;
        const cy = height * (width < 640 ? 0.37 : portalCenterY);
        const scale = Math.min(width, height) * (width < 640 ? 0.23 : 0.205);

        // Subtle frontal 3D hologram tilt so the face always faces the viewer
        const rotY = isMobile || reducedMotion ? 0 : Math.sin(time * 0.55) * 0.14 + pointer.x * 0.26;
        const rotX = isMobile || reducedMotion ? 0.04 : 0.04 + Math.sin(time * 0.4) * 0.05 + pointer.y * 0.14;
        const cosY = Math.cos(rotY);
        const sinY = Math.sin(rotY);
        const cosX = Math.cos(rotX);
        const sinX = Math.sin(rotX);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';

        // Soft inner portal glacier nebula halo
        const halo = ctx.createRadialGradient(cx, cy, 4, cx, cy, scale * 1.15);
        halo.addColorStop(0, 'rgba(130, 214, 255, 0.18)');
        halo.addColorStop(0.55, 'rgba(58, 160, 226, 0.07)');
        halo.addColorStop(1, 'rgba(4, 21, 45, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, scale * 1.15, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < cloud.length; i++) {
          const p = cloud[i];
          const waveZ = isMobile || reducedMotion ? 0 : Math.sin(time * 1.4 + p.x * 3.0 + p.y * 2.5) * 0.015;
          const pz0 = p.z + waveZ;

          // Rotate around Y then X
          const rx = p.x * cosY - pz0 * sinY;
          const rz1 = p.x * sinY + pz0 * cosY;
          const ry = p.y * cosX - rz1 * sinX;
          const rz = p.y * sinX + rz1 * cosX;

          const perspective = 2.8 / (2.8 - rz);
          const sx = cx + rx * scale * perspective;
          const sy = cy + ry * scale * perspective;
          const dotRadius = Math.max(0.7, p.size * perspective * (width < 640 ? 0.72 : 0.88));
          const depthAlpha = Math.max(0.22, Math.min(0.95, 0.55 + rz * 0.45));

          ctx.beginPath();
          ctx.arc(sx, sy, dotRadius, 0, Math.PI * 2);
          if (p.hue === 'white') {
            ctx.fillStyle = `rgba(246, 252, 255, ${depthAlpha.toFixed(3)})`;
          } else if (p.hue === 'ice') {
            ctx.fillStyle = `rgba(174, 230, 255, ${depthAlpha.toFixed(3)})`;
          } else if (p.hue === 'gold') {
            ctx.fillStyle = `rgba(220, 192, 128, ${(depthAlpha * 0.9).toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(82, 194, 245, ${depthAlpha.toFixed(3)})`;
          }
          ctx.fill();
        }
        ctx.restore();
      }
    };

    const loop = () => {
      if (!inView || reducedMotion || isMobile) {
        rafId = 0;
        return;
      }
      drawFrame();
      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (reducedMotion || isMobile) {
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

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.targetX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointer.targetY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
    };

    if (showPortalSculpture && !reducedMotion) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    drawFrame();
    startLoop();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [showPortalSculpture, portalCenterY, snowCount, tone, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full ${className}`}
    />
  );
}
