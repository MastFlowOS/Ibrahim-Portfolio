import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

type BearingKey = 'north' | 'east' | 'south' | 'west' | 'spin';

interface QuipState {
  code: string;
  status: 'locked' | 'rejected';
  message: string;
}

const QUIPS: Record<BearingKey, QuipState[]> = {
  north: [
    {
      code: '000° TRUE NORTH · LOCKED',
      status: 'locked',
      message: 'Impeccable taste detected. Scroll down when you’re ready.',
    },
    {
      code: '000° TRUE NORTH · VERIFIED',
      status: 'locked',
      message: 'Signal locked on websites people actually remember.',
    },
  ],
  east: [
    {
      code: '090° E · MAGNETIC REPULSION',
      status: 'rejected',
      message: 'Needle physically refuses to point at cookie-cutter templates.',
    },
    {
      code: '090° E · ALLERGY ALERT',
      status: 'rejected',
      message: 'Nice try. Friends don’t let friends launch a $49 theme.',
    },
  ],
  south: [
    {
      code: '180° S · ACCESS DENIED',
      status: 'rejected',
      message: '“Make the logo 3× bigger” detected. Recalibrating dignity…',
    },
    {
      code: '180° S · TASTE OVERRIDE',
      status: 'rejected',
      message: 'What if—hear us out—we let the design breathe instead?',
    },
  ],
  west: [
    {
      code: '270° W · QUARANTINED',
      status: 'rejected',
      message: 'Zero purple AI gradients found. You’re safe inside this glacier.',
    },
    {
      code: '270° W · DEFLECTED',
      status: 'rejected',
      message: 'No “Unleash Next-Gen Synergy” headlines past this point.',
    },
  ],
  spin: [
    {
      code: '720° CALIBRATION COMPLETE',
      status: 'locked',
      message: 'Spun twice and still found zero reasons to build a boring site.',
    },
    {
      code: '000° TRUE NORTH · CONFIRMED',
      status: 'locked',
      message: 'Yes, the compass really works. So does our frontend code.',
    },
    {
      code: 'POLAR TELEMETRY · 100%',
      status: 'locked',
      message: 'Okay stop poking the glacier—the work below is even better ↓',
    },
  ],
};

// Precompute 72 degree tick marks around radius 182 (viewBox 0 0 400 400)
const TICKS = Array.from({ length: 72 }, (_, i) => {
  const deg = i * 5;
  const rad = ((deg - 90) * Math.PI) / 180;
  const isCardinal = deg % 90 === 0;
  const isMajor = deg % 30 === 0;
  const rOuter = 184;
  const rInner = isCardinal ? 164 : isMajor ? 171 : 177;
  return {
    deg,
    isCardinal,
    isMajor,
    x1: 200 + Math.cos(rad) * rInner,
    y1: 200 + Math.sin(rad) * rInner,
    x2: 200 + Math.cos(rad) * rOuter,
    y2: 200 + Math.sin(rad) * rOuter,
  };
});

function shortestDelta(fromDeg: number, toDeg: number): number {
  return ((((toDeg - fromDeg) % 360) + 540) % 360) - 180;
}

export interface PortalBox {
  x: number;
  y: number;
  diameter: number;
}

interface PolarCompassProps {
  portalBox: PortalBox;
  activeQuip: QuipState;
  onQuipChange: (quip: QuipState) => void;
}

export function PolarCompass({ portalBox, activeQuip, onQuipChange }: PolarCompassProps) {
  const reducedMotion = useReducedMotion();
  const compassRef = useRef<HTMLDivElement>(null);
  const needleGroupRef = useRef<SVGGElement>(null);
  const degreeTextRef = useRef<SVGTextElement>(null);

  const [pulseState, setPulseState] = useState<'idle' | 'locked' | 'rejected'>('idle');
  const quipCounters = useRef<Record<BearingKey, number>>({
    north: 0,
    east: 0,
    south: 0,
    west: 0,
    spin: 0,
  });

  // Damped spring state — sleeps completely at 0 CPU when velocity settles
  const physics = useRef({
    angle: -22,
    velocity: 0,
    target: 0,
    shudderUntil: 0,
    overrideUntil: 0,
    rafId: 0,
  });

  const applyAngleToDom = useCallback((angleDeg: number) => {
    if (needleGroupRef.current) {
      needleGroupRef.current.style.transform = `rotate(${angleDeg.toFixed(2)}deg)`;
    }
    if (degreeTextRef.current) {
      const norm = Math.round(((angleDeg % 360) + 360) % 360);
      degreeTextRef.current.textContent = `${String(norm === 360 ? 0 : norm).padStart(3, '0')}°`;
    }
  }, []);

  const wakeSpring = useCallback(() => {
    const p = physics.current;
    if (reducedMotion) {
      p.angle = p.target;
      p.velocity = 0;
      applyAngleToDom(p.angle);
      return;
    }
    if (p.rafId) return;

    const step = (now: number) => {
      const stiffness = 0.095;
      const damping = 0.82;
      const force = (p.target - p.angle) * stiffness;
      p.velocity = (p.velocity + force) * damping;
      p.angle += p.velocity;

      let displayAngle = p.angle;
      if (now < p.shudderUntil) {
        displayAngle += Math.sin(now * 0.095) * 11;
      }

      applyAngleToDom(displayAngle);

      const settled =
        now >= p.shudderUntil &&
        Math.abs(p.target - p.angle) < 0.08 &&
        Math.abs(p.velocity) < 0.08;

      if (settled) {
        p.angle = p.target;
        p.velocity = 0;
        applyAngleToDom(p.angle);
        p.rafId = 0;
        return;
      }

      p.rafId = window.requestAnimationFrame(step);
    };

    p.rafId = window.requestAnimationFrame(step);
  }, [applyAngleToDom, reducedMotion]);

  // Initial settle swing onto 000° North on load
  useEffect(() => {
    const p = physics.current;
    p.target = 0;
    p.velocity = 4.5;
    wakeSpring();
    return () => {
      if (p.rafId) window.cancelAnimationFrame(p.rafId);
    };
  }, [wakeSpring]);

  const emitQuip = useCallback(
    (key: BearingKey) => {
      const list = QUIPS[key];
      const idx = quipCounters.current[key] % list.length;
      quipCounters.current[key] += 1;
      const next = list[idx];
      onQuipChange(next);
      setPulseState(next.status);
    },
    [onQuipChange]
  );

  // Trigger magnetic rejection or lock on a cardinal bearing
  const triggerBearing = useCallback(
    (key: BearingKey) => {
      const p = physics.current;
      const now = performance.now();

      if (key === 'spin') {
        p.overrideUntil = now + 1700;
        const baseNorth = p.angle + 720 + shortestDelta(p.angle, 0);
        p.target = baseNorth;
        p.velocity = 22;
        emitQuip('spin');
        wakeSpring();
        return;
      }

      if (key === 'north') {
        p.overrideUntil = now + 1100;
        p.target = p.angle + shortestDelta(p.angle, 0);
        p.velocity += 5;
        emitQuip('north');
        wakeSpring();
        return;
      }

      // Forbidden quadrants: lurch toward the cursed bearing, shudder in disgust, then snap back to 000° North!
      const badDeg = key === 'east' ? 90 : key === 'south' ? 180 : 270;
      p.overrideUntil = now + 1650;
      p.target = p.angle + shortestDelta(p.angle, badDeg) * 0.72;
      p.shudderUntil = now + 440;
      emitQuip(key);
      wakeSpring();

      window.setTimeout(() => {
        const cur = physics.current;
        cur.target = cur.angle + shortestDelta(cur.angle, 0);
        cur.velocity += key === 'west' ? 11 : -11;
        wakeSpring();
      }, 390);
    },
    [emitQuip, wakeSpring]
  );

  // Desktop cursor magnetic tracking inside the hero
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || window.innerWidth < 1024) return;

    const onPointerMove = (e: PointerEvent) => {
      const p = physics.current;
      if (performance.now() < p.overrideUntil) return;
      if (!compassRef.current) return;

      const rect = compassRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < 24 || dist > window.innerWidth * 0.65) return;

      // 0° = up (North), 90° = right (East), 180° = down (South), 270° = left (West)
      const cursorDeg = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
      p.target = p.angle + shortestDelta(p.angle, cursorDeg);
      wakeSpring();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [reducedMotion, wakeSpring]);

  const isRejected = activeQuip.status === 'rejected';

  return (
    <div
      ref={compassRef}
      style={{
        left: `${portalBox.x}px`,
        top: `${portalBox.y}px`,
        width: `${portalBox.diameter}px`,
        height: `${portalBox.diameter}px`,
      }}
      className="pointer-events-auto absolute z-[12] -translate-x-1/2 -translate-y-1/2 select-none"
    >
      {/* Subtle radial arctic instrument glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[6%] rounded-full transition-colors duration-500 ${
          pulseState === 'rejected'
            ? 'bg-[radial-gradient(circle_at_50%_50%,rgba(232,169,106,0.22),rgba(7,30,61,0.12)_62%,transparent_76%)]'
            : 'bg-[radial-gradient(circle_at_50%_50%,rgba(123,211,250,0.20),rgba(7,30,61,0.14)_62%,transparent_76%)]'
        }`}
      />

      {/* Precision Architectural SVG Astrolabe Dial */}
      <svg
        viewBox="0 0 400 400"
        className="pointer-events-none h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="nfNeedleNorth" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#BCE8FF" />
            <stop offset="50.1%" stopColor="#5BBCEB" />
            <stop offset="100%" stopColor="#8FD8FC" />
          </linearGradient>
          <linearGradient id="nfNeedleSouth" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DFC286" />
            <stop offset="50%" stopColor="#C8A96A" />
            <stop offset="50.1%" stopColor="#8C713E" />
            <stop offset="100%" stopColor="#B69555" />
          </linearGradient>
          <radialGradient id="nfHubGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#7BD3FA" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#7BD3FA" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer & Inner Astrolabe Rings */}
        <circle
          cx="200"
          cy="200"
          r="186"
          fill="none"
          stroke={isRejected ? '#E6B26A' : '#9EDBFF'}
          strokeOpacity="0.34"
          strokeWidth="1"
        />
        <circle
          cx="200"
          cy="200"
          r="152"
          fill="none"
          stroke="#C8A96A"
          strokeOpacity="0.3"
          strokeWidth="0.9"
          strokeDasharray="3 7"
        />
        <circle
          cx="200"
          cy="200"
          r="112"
          fill="none"
          stroke="#BEE7FF"
          strokeOpacity="0.22"
          strokeWidth="0.85"
        />
        <circle
          cx="200"
          cy="200"
          r="64"
          fill="none"
          stroke="#BEE7FF"
          strokeOpacity="0.16"
          strokeWidth="0.75"
          strokeDasharray="2 5"
        />

        {/* Sculpted Gimbal Arcs */}
        <path
          d="M 68 142 A 144 144 0 0 1 142 68"
          fill="none"
          stroke="#C8A96A"
          strokeOpacity="0.55"
          strokeWidth="1.4"
        />
        <path
          d="M 258 68 A 144 144 0 0 1 332 142"
          fill="none"
          stroke="#9EDBFF"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />
        <path
          d="M 332 258 A 144 144 0 0 1 258 332"
          fill="none"
          stroke="#C8A96A"
          strokeOpacity="0.55"
          strokeWidth="1.4"
        />
        <path
          d="M 142 332 A 144 144 0 0 1 68 258"
          fill="none"
          stroke="#9EDBFF"
          strokeOpacity="0.5"
          strokeWidth="1.4"
        />

        {/* Hairline Meridian Crosshairs */}
        <line x1="200" y1="36" x2="200" y2="168" stroke="#BEE7FF" strokeOpacity="0.18" strokeWidth="0.8" />
        <line x1="200" y1="232" x2="200" y2="364" stroke="#BEE7FF" strokeOpacity="0.14" strokeWidth="0.8" />
        <line x1="36" y1="200" x2="168" y2="200" stroke="#BEE7FF" strokeOpacity="0.14" strokeWidth="0.8" />
        <line x1="232" y1="200" x2="364" y2="200" stroke="#BEE7FF" strokeOpacity="0.14" strokeWidth="0.8" />

        {/* 72 Engraved Azimuth Ticks */}
        {TICKS.map((t) => (
          <line
            key={t.deg}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.isCardinal ? '#FFFFFF' : t.isMajor ? '#C8A96A' : '#9EDBFF'}
            strokeOpacity={t.isCardinal ? 0.85 : t.isMajor ? 0.65 : 0.28}
            strokeWidth={t.isCardinal ? 1.8 : t.isMajor ? 1.2 : 0.8}
          />
        ))}

        {/* Live Azimuth Degree Readout inside upper dial */}
        <text
          ref={degreeTextRef}
          x="200"
          y="102"
          textAnchor="middle"
          fill="#BEE7FF"
          fillOpacity="0.78"
          fontSize="11"
          fontFamily="'IBM Plex Mono', monospace"
          letterSpacing="0.22em"
        >
          000°
        </text>

        {/* Full-Diameter Faceted 3D Compass Needle */}
        <g
          ref={needleGroupRef}
          style={{
            transformOrigin: '200px 200px',
            transform: 'rotate(0deg)',
            willChange: 'transform',
          }}
        >
          {/* Subtle drop shadow under needle */}
          <polygon
            points="200,46 213,200 200,342 187,200"
            fill="rgba(2, 10, 24, 0.48)"
            transform="translate(3, 5)"
          />

          {/* South Brushed-Gold Counterweight Tail */}
          <polygon points="200,336 211,200 189,200" fill="url(#nfNeedleSouth)" />
          <circle
            cx="200"
            cy="286"
            r="8"
            fill="#04152D"
            stroke="#DFC286"
            strokeWidth="2"
          />

          {/* North Frosted-Ice & Cyan Pointer */}
          <polygon points="200,44 213,200 187,200" fill="url(#nfNeedleNorth)" />
          {/* Glowing tip diamond */}
          <polygon points="200,38 205,54 200,62 195,54" fill="#FFFFFF" />
        </g>

        {/* Central Jewel Hub */}
        <circle cx="200" cy="200" r="26" fill="url(#nfHubGlow)" />
        <circle
          cx="200"
          cy="200"
          r="15"
          fill="#061B38"
          stroke="#C8A96A"
          strokeWidth="2"
        />
        <circle cx="200" cy="200" r="5.5" fill="#FFFFFF" />
      </svg>

      {/* =====================================================================
          4 INTERACTIVE CARDINAL BEARINGS + CENTER SPIN BUTTON
         ===================================================================== */}

      {/* 000° NORTH — TRUE NORTH / STAND OUT */}
      <button
        type="button"
        onClick={() => triggerBearing('north')}
        onMouseEnter={() => {
          if (window.innerWidth >= 1024) triggerBearing('north');
        }}
        data-cursor="000° N"
        aria-label="000 degrees North: True North — Stand Out"
        style={{ touchAction: 'manipulation' }}
        className="group absolute left-1/2 top-[1%] flex min-h-[34px] -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-[#9EDBFF]/55 bg-[#04162F]/88 px-2.5 py-0.5 font-mono text-[7.5px] font-medium tracking-[0.14em] text-white uppercase shadow-[0_6px_20px_rgba(3,16,36,0.65)] transition-all hover:border-white hover:bg-[#0B2D59] sm:top-[3%] sm:min-h-[38px] sm:px-3 sm:py-1 sm:text-[10px] sm:tracking-[0.18em]"
      >
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#7BD3FA] shadow-[0_0_8px_#7BD3FA]" />
        <span>N · STAND OUT</span>
      </button>

      {/* 090° EAST — BORING TEMPLATE (Repels needle!) */}
      <button
        type="button"
        onClick={() => triggerBearing('east')}
        onMouseEnter={() => {
          if (window.innerWidth >= 1024) triggerBearing('east');
        }}
        data-cursor="TEST"
        aria-label="90 degrees East: Generic Template — test compass reaction"
        style={{ touchAction: 'manipulation' }}
        className="group absolute -right-4 top-1/2 flex min-h-[34px] -translate-y-1/2 items-center whitespace-nowrap rounded-full border border-[#C8A96A]/45 bg-[#04162F]/88 px-2 py-0.5 font-mono text-[7.5px] tracking-[0.12em] text-[#CBE7FA] uppercase shadow-[0_6px_18px_rgba(3,16,36,0.6)] transition-all hover:border-[#E6B26A] hover:text-white sm:right-[1%] sm:min-h-[38px] sm:px-3 sm:py-1 sm:text-[9.5px] sm:tracking-[0.15em]"
      >
        <span className="sm:hidden">E · TEMPLATE</span>
        <span className="hidden sm:inline">E · $49 TEMPLATE</span>
      </button>

      {/* 180° SOUTH — MAKE LOGO BIGGER (Repels needle!) */}
      <button
        type="button"
        onClick={() => triggerBearing('south')}
        onMouseEnter={() => {
          if (window.innerWidth >= 1024) triggerBearing('south');
        }}
        data-cursor="TEST"
        aria-label="180 degrees South: Make Logo Bigger — test compass reaction"
        style={{ touchAction: 'manipulation' }}
        className="group absolute bottom-[1%] left-1/2 flex min-h-[34px] -translate-x-1/2 items-center whitespace-nowrap rounded-full border border-[#C8A96A]/45 bg-[#04162F]/88 px-2.5 py-0.5 font-mono text-[7.5px] tracking-[0.12em] text-[#CBE7FA] uppercase shadow-[0_6px_18px_rgba(3,16,36,0.6)] transition-all hover:border-[#E6B26A] hover:text-white sm:bottom-[3%] sm:min-h-[38px] sm:px-3 sm:py-1 sm:text-[9.5px] sm:tracking-[0.15em]"
      >
        <span>S · “BIGGER LOGO”</span>
      </button>

      {/* 270° WEST — PURPLE AI SLOP (Repels needle!) */}
      <button
        type="button"
        onClick={() => triggerBearing('west')}
        onMouseEnter={() => {
          if (window.innerWidth >= 1024) triggerBearing('west');
        }}
        data-cursor="TEST"
        aria-label="270 degrees West: AI Slop — test compass reaction"
        style={{ touchAction: 'manipulation' }}
        className="group absolute -left-3 top-1/2 flex min-h-[34px] -translate-y-1/2 items-center whitespace-nowrap rounded-full border border-[#C8A96A]/45 bg-[#04162F]/88 px-2 py-0.5 font-mono text-[7.5px] tracking-[0.12em] text-[#CBE7FA] uppercase shadow-[0_6px_18px_rgba(3,16,36,0.6)] transition-all hover:border-[#E6B26A] hover:text-white sm:left-[1%] sm:min-h-[38px] sm:px-3 sm:py-1 sm:text-[9.5px] sm:tracking-[0.15em]"
      >
        <span>W · AI SLOP</span>
      </button>

      {/* CENTER HUB — CLICK / TAP TO SPIN */}
      <button
        type="button"
        onClick={() => triggerBearing('spin')}
        data-cursor="SPIN"
        aria-label="Spin the Northframe Taste Compass"
        style={{ touchAction: 'manipulation' }}
        className="absolute left-1/2 top-1/2 h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full focus-visible:outline-[#7BD3FA]"
      >
        <span className="sr-only">Spin the compass</span>
      </button>
    </div>
  );
}
