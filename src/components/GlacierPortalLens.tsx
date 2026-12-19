import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export interface PortalBox {
  x: number;
  y: number;
  diameter: number;
}

export interface PortalStatusLine {
  badge: string;
  tone: 'ice' | 'warn' | 'open';
  text: string;
}

interface CrackPath {
  d: string;
  weight: number;
  opacity: number;
}

interface CrackCluster {
  id: number;
  cx: number; // 0..400 SVG space
  cy: number;
  cracks: CrackPath[];
}

interface FlyingShard {
  id: number;
  points: string;
  cx: number;
  cy: number;
  dx: number;
  dy: number;
  rot: number;
}

// Clean, text-free atmospheric photography so the portal never has messy text-on-text collisions
const PORTAL_WORLDS = [
  {
    id: 'project-aegean',
    code: '01',
    name: 'AEGEAN',
    tag: 'Mediterranean Dining',
    image: '/media/aegean/hero.jpg',
  },
  {
    id: 'project-forno',
    code: '02',
    name: 'FORNO',
    tag: 'Wood-Fired Pizzeria',
    image: '/media/forno/margherita.webp',
  },
  {
    id: 'project-crumb',
    code: '03',
    name: 'CRUMB',
    tag: 'Scroll-Baked Cookies',
    image: '/media/crumb/assembly-final-hero.webp',
  },
];

// Fine, organic, multi-segmented crystalline fracture generator
function generateFineCrystalCracks(
  cx: number,
  cy: number,
  intensity: number,
  seedBase: number
): CrackPath[] {
  const result: CrackPath[] = [];
  const mainRays = 6 + intensity * 2;

  const rand = (n: number) => {
    const s = Math.sin(seedBase * 127.1 + n * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };

  const clampCircle = (px: number, py: number) => {
    const dist = Math.hypot(px - 200, py - 200);
    if (dist <= 193) return { x: px, y: py, clipped: false };
    const k = 193 / dist;
    return { x: 200 + (px - 200) * k, y: 200 + (py - 200) * k, clipped: true };
  };

  for (let r = 0; r < mainRays; r++) {
    let angle = (r / mainRays) * Math.PI * 2 + (rand(r * 3) - 0.5) * 0.42;
    let x = cx;
    let y = cy;
    let d = `M ${x.toFixed(1)} ${y.toFixed(1)}`;
    const segments = 7 + intensity * 2;
    const baseStep = 10 + intensity * 3.8;

    for (let s = 1; s <= segments; s++) {
      // Natural jagged crystal micro-deflections
      angle += (rand(r * 19 + s * 7) - 0.5) * 0.48;
      const segLen = baseStep * (0.65 + rand(r * 11 + s * 5) * 0.75);
      const next = clampCircle(x + Math.cos(angle) * segLen, y + Math.sin(angle) * segLen);
      x = next.x;
      y = next.y;
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;

      // Delicate hairline offshoots
      if ((s === 2 || s === 4 || s === 6) && rand(r * 29 + s) > 0.38) {
        let bAngle = angle + (rand(r * 41 + s) > 0.5 ? 0.62 : -0.62);
        let bx = x;
        let by = y;
        let bd = `M ${bx.toFixed(1)} ${by.toFixed(1)}`;
        for (let bs = 1; bs <= 3; bs++) {
          bAngle += (rand(r * 53 + s + bs) - 0.5) * 0.4;
          const bNext = clampCircle(
            bx + Math.cos(bAngle) * (segLen * 0.62),
            by + Math.sin(bAngle) * (segLen * 0.62)
          );
          bx = bNext.x;
          by = bNext.y;
          bd += ` L ${bx.toFixed(1)} ${by.toFixed(1)}`;
          if (bNext.clipped) break;
        }
        result.push({ d: bd, weight: 0.75, opacity: 0.62 });
      }

      if (next.clipped) break;
    }

    result.push({
      d,
      weight: r % 2 === 0 ? 1.35 : 0.95,
      opacity: r % 2 === 0 ? 0.92 : 0.74,
    });
  }

  // Subtle concentric stress ring fragments around impact point
  const ringSegs = 3 + intensity;
  for (let c = 0; c < ringSegs; c++) {
    const rad = 14 + c * 11 + rand(c * 71) * 6;
    const aStart = rand(c * 83) * Math.PI * 2;
    const aMid = aStart + 0.45 + rand(c * 97) * 0.35;
    const aEnd = aMid + 0.4 + rand(c * 101) * 0.35;
    const p1 = clampCircle(cx + Math.cos(aStart) * rad, cy + Math.sin(aStart) * rad);
    const p2 = clampCircle(cx + Math.cos(aMid) * (rad * 1.04), cy + Math.sin(aMid) * (rad * 1.04));
    const p3 = clampCircle(cx + Math.cos(aEnd) * rad, cy + Math.sin(aEnd) * rad);
    result.push({
      d: `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
      weight: 0.7,
      opacity: 0.48,
    });
  }

  return result;
}

function buildShatterShards(): FlyingShard[] {
  const shards: FlyingShard[] = [];
  const rings = [
    { rIn: 0, rOut: 74, slices: 7 },
    { rIn: 74, rOut: 140, slices: 9 },
    { rIn: 140, rOut: 194, slices: 10 },
  ];
  let id = 1;
  for (const ring of rings) {
    for (let i = 0; i < ring.slices; i++) {
      const a1 = (i / ring.slices) * Math.PI * 2 + ring.rIn * 0.012;
      const a2 = ((i + 1) / ring.slices) * Math.PI * 2 + ring.rIn * 0.012;
      const mid = (a1 + a2) * 0.5;

      const p1x = 200 + Math.cos(a1) * ring.rIn;
      const p1y = 200 + Math.sin(a1) * ring.rIn;
      const p2x = 200 + Math.cos(a1) * ring.rOut;
      const p2y = 200 + Math.sin(a1) * ring.rOut;
      const p3x = 200 + Math.cos(a2) * ring.rOut;
      const p3y = 200 + Math.sin(a2) * ring.rOut;
      const p4x = 200 + Math.cos(a2) * ring.rIn;
      const p4y = 200 + Math.sin(a2) * ring.rIn;

      const cx = (p1x + p2x + p3x + p4x) * 0.25;
      const cy = (p1y + p2y + p3y + p4y) * 0.25;
      const speed = 110 + ((id * 31) % 95);

      shards.push({
        id: id++,
        points:
          ring.rIn === 0
            ? `200,200 ${p2x.toFixed(1)},${p2y.toFixed(1)} ${p3x.toFixed(1)},${p3y.toFixed(1)}`
            : `${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)} ${p3x.toFixed(1)},${p3y.toFixed(1)} ${p4x.toFixed(1)},${p4y.toFixed(1)}`,
        cx,
        cy,
        dx: Math.cos(mid) * speed,
        dy: Math.sin(mid) * speed + 55,
        rot: (id % 2 === 0 ? 1 : -1) * (28 + ((id * 17) % 60)),
      });
    }
  }
  return shards;
}

interface GlacierPortalLensProps {
  portalBox: PortalBox;
  onStatusChange: (status: PortalStatusLine) => void;
  onJumpToProject: (sectionId: string) => void;
}

export function GlacierPortalLens({
  portalBox,
  onStatusChange,
  onJumpToProject,
}: GlacierPortalLensProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const specularRef = useRef<HTMLDivElement>(null);

  const [tapCount, setTapCount] = useState(0); // 0..3 = sealed/cracking, 4 = shattered open
  const [shatterCycles, setShatterCycles] = useState(0);
  const [clusters, setClusters] = useState<CrackCluster[]>([]);
  const [joltKey, setJoltKey] = useState(0);
  const [shards, setShards] = useState<FlyingShard[]>([]);
  const [shardsFlying, setShardsFlying] = useState(false);
  const [activeWorldIdx, setActiveWorldIdx] = useState(0);

  const isShattered = tapCount >= 4;
  const activeWorld = PORTAL_WORLDS[activeWorldIdx] ?? PORTAL_WORLDS[0];

  // Auto-cycle the revealed worlds smoothly once unsealed
  useEffect(() => {
    if (!isShattered) return;
    const id = window.setInterval(() => {
      setActiveWorldIdx((prev) => (prev + 1) % PORTAL_WORLDS.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, [isShattered]);

  // Subtle curved-glass optical highlight tracking cursor on desktop
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || window.innerWidth < 1024) return;

    const onMove = (e: PointerEvent) => {
      if (!rootRef.current || !specularRef.current || isShattered) return;
      const rect = rootRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 28;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 28;
      specularRef.current.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isShattered, reducedMotion]);

  const handleTapIce = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isShattered) return;

      const rect = e.currentTarget.getBoundingClientRect();
      const hasCoords = e.clientX > 0 || e.clientY > 0;
      const rawX = hasCoords
        ? ((e.clientX - rect.left) / Math.max(1, rect.width)) * 400
        : 200 + (tapCount - 1) * 34;
      const rawY = hasCoords
        ? ((e.clientY - rect.top) / Math.max(1, rect.height)) * 400
        : 192 + (tapCount % 2) * 30;

      const nextTap = tapCount + 1;
      setTapCount(nextTap);

      if (nextTap < 4) {
        const cracks = generateFineCrystalCracks(rawX, rawY, nextTap, nextTap * 23 + rawX);
        setClusters((prev) => [...prev, { id: nextTap, cx: rawX, cy: rawY, cracks }]);

        if (!reducedMotion) {
          setJoltKey((k) => k + 1);
        }

        if (nextTap === 1) {
          onStatusChange({
            badge: 'CRACK 01 / 04',
            tone: 'warn',
            text: '…Did you seriously just tap it? That took 400 years to freeze.',
          });
        } else if (nextTap === 2) {
          onStatusChange({
            badge: 'CRACK 02 / 04',
            tone: 'warn',
            text: 'Relax. Our studio insurance doesn’t cover curious clients.',
          });
        } else {
          onStatusChange({
            badge: 'FINAL WARNING',
            tone: 'warn',
            text: 'One more tap and you legally owe us a project inquiry.',
          });
        }
        return;
      }

      // 4th tap: SHATTER!
      const nextCycle = shatterCycles + 1;
      setShatterCycles(nextCycle);

      if (!reducedMotion) {
        const burst = buildShatterShards();
        setShards(burst);
        setShardsFlying(false);
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => setShardsFlying(true));
        });
        window.setTimeout(() => {
          setShards([]);
          setShardsFlying(false);
        }, 900);
      }

      onStatusChange({
        badge: nextCycle > 1 ? 'SHATTERED TWICE' : 'PORTAL UNSEALED',
        tone: 'open',
        text:
          nextCycle > 1
            ? 'Zero impulse control. Honestly, you’re our favorite kind of client.'
            : 'Great, you broke the glacier. Might as well explore what was inside.',
      });
    },
    [isShattered, onStatusChange, reducedMotion, shatterCycles, tapCount]
  );

  const handleRefreeze = useCallback(() => {
    setTapCount(0);
    setClusters([]);
    onStatusChange({
      badge: 'RE-SEALED',
      tone: 'ice',
      text: 'Apology accepted. Hands off the 400-year-old ice this time.',
    });
  }, [onStatusChange]);

  return (
    <div
      ref={rootRef}
      style={{
        left: `${portalBox.x}px`,
        top: `${portalBox.y}px`,
        width: `${portalBox.diameter}px`,
        height: `${portalBox.diameter}px`,
      }}
      className="pointer-events-auto absolute z-[12] -translate-x-1/2 -translate-y-1/2 select-none"
    >
      {/* Inner wrapper handles micro-shake independently so outer -translate-x-1/2 NEVER jumps! */}
      <div
        key={joltKey}
        className={`relative h-full w-full ${joltKey > 0 && !isShattered ? 'nf-ice-jolt' : ''}`}
      >
        <div className="relative h-full w-full overflow-hidden rounded-full shadow-[inset_0_0_44px_rgba(3,16,36,0.8)]">
          {/* =================================================================
              LAYER 1: PRE-STACKED WORLD PHOTOGRAPHY (Zero remount flicker, zero CSS blur hitch!)
             ================================================================= */}
          <div className="absolute inset-0 bg-[#04152D]">
            {PORTAL_WORLDS.map((w, idx) => {
              const isCurrent = idx === activeWorldIdx;
              return (
                <img
                  key={w.id}
                  src={w.image}
                  alt=""
                  aria-hidden="true"
                  className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
                    isShattered
                      ? isCurrent
                        ? 'opacity-100'
                        : 'opacity-0'
                      : idx === 0
                        ? 'opacity-30'
                        : 'opacity-0'
                  }`}
                />
              );
            })}

            {/* Clean dark vignette scrim */}
            <div
              aria-hidden="true"
              className={`absolute inset-0 transition-opacity duration-500 ${
                isShattered
                  ? 'bg-[radial-gradient(circle_at_50%_50%,rgba(3,16,36,0.56),rgba(3,16,36,0.82)_100%)]'
                  : 'bg-[radial-gradient(circle_at_50%_42%,rgba(142,224,255,0.22),rgba(4,22,48,0.88)_78%)]'
              }`}
            />
          </div>

          {/* =================================================================
              LAYER 2: SEALED CRYSTALLINE ICE DOME (Taps 0..3)
             ================================================================= */}
          {!isShattered ? (
            <button
              type="button"
              onClick={handleTapIce}
              data-cursor={tapCount === 0 ? 'TAP?' : 'CRACK'}
              style={{ touchAction: 'manipulation' }}
              aria-label={
                tapCount === 0
                  ? 'Fragile glacier glass — do not tap'
                  : `Cracked glacier glass (${tapCount} of 4 taps) — tap again`
              }
              className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-full text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9EDBFF]"
            >
              {/* Optical Crystal Dome Gradient */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_22%,rgba(255,255,255,0.34),rgba(170,228,255,0.14)_38%,rgba(22,88,142,0.22)_70%,rgba(3,16,36,0.62)_100%)]"
              />

              {/* Smooth cursor-reactive glass reflection */}
              <div
                ref={specularRef}
                aria-hidden="true"
                className="pointer-events-none absolute -left-[12%] -top-[12%] h-[70%] w-[70%] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.22),transparent_64%)] will-change-transform"
              />

              {/* Fine Organic Crystal Fractures SVG */}
              <svg
                viewBox="0 0 400 400"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <defs>
                  <radialGradient id="nfImpactFrost" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
                    <stop offset="40%" stopColor="#B8EAFF" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#B8EAFF" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Delicate optical inner rim */}
                <circle
                  cx="200"
                  cy="200"
                  r="191"
                  fill="none"
                  stroke="#E4F6FF"
                  strokeOpacity="0.28"
                  strokeWidth="1.2"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="164"
                  fill="none"
                  stroke="#BEE7FF"
                  strokeOpacity="0.11"
                  strokeWidth="0.75"
                />

                {/* Organic crystal fractures from each click */}
                {clusters.map((cluster) => (
                  <g key={cluster.id}>
                    <circle cx={cluster.cx} cy={cluster.cy} r="20" fill="url(#nfImpactFrost)" />
                    {cluster.cracks.map((c, idx) => (
                      <path
                        key={idx}
                        d={c.d}
                        fill="none"
                        stroke="#F2FBFF"
                        strokeOpacity={c.opacity}
                        strokeWidth={c.weight}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    ))}
                  </g>
                ))}
              </svg>

              {/* Sleek Pill-Shaped Frosted Glass Seal (Fits round portal harmoniously!) */}
              <div className="relative z-10 mx-3 flex flex-col items-center rounded-full border border-white/30 bg-[#041730]/68 px-4 py-2 shadow-[0_12px_32px_rgba(2,10,24,0.48)] transition-transform duration-300 group-hover:scale-[1.03] sm:mx-4 sm:px-6 sm:py-3">
                <span className="whitespace-nowrap font-mono text-[7px] tracking-[0.22em] text-[#9EDBFF] uppercase sm:text-[8.5px] sm:tracking-[0.26em]">
                  {tapCount === 0
                    ? '400-YR GLACIER SEAL'
                    : tapCount === 1
                      ? 'INTEGRITY · 72%'
                      : tapCount === 2
                        ? 'INTEGRITY · 34%'
                        : 'INTEGRITY · 04%'}
                </span>

                <span className="mt-0.5 whitespace-nowrap font-display text-[9.5px] font-bold tracking-[0.11em] text-white uppercase sm:text-[13px] sm:tracking-[0.14em]">
                  {tapCount === 0
                    ? 'Do Not Tap The Glass'
                    : tapCount === 1
                      ? 'Hey. Hands Off.'
                      : tapCount === 2
                        ? 'Seriously, Stop.'
                        : 'Don’t You Dare.'}
                </span>

                {/* Ultra-clean 4-dot fracture indicator */}
                <div className="mt-1.5 flex items-center gap-1.5" aria-hidden="true">
                  {[0, 1, 2, 3].map((step) => (
                    <span
                      key={step}
                      className={`h-1 w-1 rounded-full transition-all duration-300 ${
                        step < tapCount ? 'w-3 bg-[#9EDBFF]' : 'bg-white/30'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </button>
          ) : (
            /* =================================================================
               LAYER 3: UNSEALED LIVE PORTAL REEL (Clean, balanced, luxury)
               ================================================================= */
            <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-4 pb-5 pt-6 text-center sm:px-7 sm:pb-10 sm:pt-6">
              {/* Top Minimal Pill Switcher */}
              <div className="flex items-center gap-0.5 rounded-full border border-white/20 bg-[#04152D]/78 p-0.5 backdrop-blur-sm sm:gap-1 sm:p-1">
                {PORTAL_WORLDS.map((w, idx) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setActiveWorldIdx(idx)}
                    style={{ touchAction: 'manipulation' }}
                    className={`min-h-[22px] whitespace-nowrap rounded-full px-2 font-mono text-[7px] tracking-[0.11em] uppercase transition-colors sm:min-h-[28px] sm:px-3 sm:text-[9px] sm:tracking-[0.14em] ${
                      idx === activeWorldIdx
                        ? 'bg-white font-medium text-[#04152D]'
                        : 'text-[#CBE7FA]/85 hover:text-white'
                    }`}
                  >
                    {w.name}
                  </button>
                ))}
              </div>

              {/* Center Clean World Title & Action */}
              <div className="my-auto flex flex-col items-center">
                <span className="font-mono text-[8px] tracking-[0.26em] text-[#9EDBFF] uppercase sm:text-[9.5px]">
                  ROOM {activeWorld.code}
                </span>
                <p className="mt-0.5 font-display text-xl font-bold tracking-[0.06em] text-white uppercase sm:text-3xl">
                  {activeWorld.name}
                </p>
                <p className="font-serif text-xs italic text-[#D9EFFC] sm:text-[15px]">
                  {activeWorld.tag}
                </p>

                <button
                  type="button"
                  onClick={() => onJumpToProject(activeWorld.id)}
                  data-cursor="ENTER"
                  style={{ touchAction: 'manipulation' }}
                  className="mt-2.5 inline-flex min-h-[32px] items-center gap-1.5 rounded-full bg-white px-4 py-1 font-mono text-[8.5px] font-medium tracking-[0.18em] text-[#04152D] uppercase shadow-md transition-colors hover:bg-[#9EDBFF] sm:mt-3 sm:min-h-[36px] sm:px-5 sm:text-[9.5px]"
                >
                  <span>Enter World</span>
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              {/* Subtle Apologetic Refreeze Pill */}
              <button
                type="button"
                onClick={handleRefreeze}
                data-cursor="FREEZE"
                style={{ touchAction: 'manipulation' }}
                className="inline-flex min-h-[26px] items-center gap-1.5 rounded-full border border-white/20 bg-[#04152D]/75 px-3 py-0.5 font-mono text-[7.5px] tracking-[0.18em] text-[#CBE7FA] uppercase transition-colors hover:border-white/50 hover:text-white sm:min-h-[30px] sm:text-[8.5px]"
              >
                <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                <span>Refreeze (My Bad)</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* =================================================================
          EXPLODING CRYSTAL SHARDS OVERLAY (GPU transform only, 850ms)
         ================================================================= */}
      {shards.length > 0 ? (
        <svg
          viewBox="0 0 400 400"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
        >
          {shards.map((s) => (
            <polygon
              key={s.id}
              points={s.points}
              fill="rgba(210, 242, 255, 0.65)"
              stroke="#FFFFFF"
              strokeWidth="1.1"
              style={{
                transformOrigin: `${s.cx.toFixed(1)}px ${s.cy.toFixed(1)}px`,
                transform: shardsFlying
                  ? `translate3d(${s.dx.toFixed(1)}px, ${s.dy.toFixed(1)}px, 0) rotate(${s.rot}deg) scale(0.3)`
                  : 'translate3d(0, 0, 0) rotate(0deg) scale(1)',
                opacity: shardsFlying ? 0 : 0.9,
                transition:
                  'transform 840ms cubic-bezier(0.16, 0.84, 0.32, 1), opacity 780ms ease-out',
              }}
            />
          ))}
        </svg>
      ) : null}
    </div>
  );
}
