import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, RotateCcw, Sparkles } from 'lucide-react';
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

interface CrackCluster {
  id: number;
  cx: number; // 0..400 SVG space
  cy: number;
  paths: string[];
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

const PORTAL_WORLDS = [
  {
    id: 'project-aegean',
    code: '01',
    name: 'AEGEAN',
    tag: 'Mediterranean Dining',
    image: '/screenshots/aegean-desktop-hero.webp',
    accent: '#849581',
  },
  {
    id: 'project-forno',
    code: '02',
    name: 'FORNO',
    tag: 'Wood-Fired Pizzeria',
    image: '/screenshots/forno-desktop-hero.webp',
    accent: '#E05A47',
  },
  {
    id: 'project-crumb',
    code: '03',
    name: 'CRUMB',
    tag: 'Scroll-Baked Cookies',
    image: '/screenshots/crumb-desktop-hero.webp',
    accent: '#E3A66F',
  },
];

// Deterministic jagged ice-fracture generator radiating from exact click point (cx, cy in 0..400 space)
function generateCrackPaths(cx: number, cy: number, intensity: number, seedBase: number): string[] {
  const paths: string[] = [];
  const rayCount = 5 + intensity * 2;

  const pseudo = (n: number) => {
    const s = Math.sin(seedBase * 97.13 + n * 43.71) * 43758.5453;
    return s - Math.floor(s);
  };

  for (let r = 0; r < rayCount; r++) {
    let angle = (r / rayCount) * Math.PI * 2 + (pseudo(r) - 0.5) * 0.45;
    let x = cx;
    let y = cy;
    let d = `M ${x.toFixed(1)} ${y.toFixed(1)}`;
    const steps = 4 + intensity;
    const stepLen = 22 + intensity * 11;

    for (let s = 1; s <= steps; s++) {
      angle += (pseudo(r * 13 + s) - 0.5) * 0.55;
      const len = stepLen * (0.7 + pseudo(r * 7 + s * 3) * 0.65);
      x += Math.cos(angle) * len;
      y += Math.sin(angle) * len;

      // Clamp gently inside the 194px radius circle centered at (200, 200)
      const dist = Math.hypot(x - 200, y - 200);
      if (dist > 192) {
        const k = 192 / dist;
        x = 200 + (x - 200) * k;
        y = 200 + (y - 200) * k;
        d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
        break;
      }
      d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;

      // Occasional forked sub-branch crack
      if (s === 2 && r % 2 === 0) {
        const branchAngle = angle + (r % 4 === 0 ? 0.68 : -0.68);
        const bx = x + Math.cos(branchAngle) * (len * 0.85);
        const by = y + Math.sin(branchAngle) * (len * 0.85);
        if (Math.hypot(bx - 200, by - 200) < 190) {
          paths.push(`M ${x.toFixed(1)} ${y.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`);
        }
      }
    }
    paths.push(d);
  }

  return paths;
}

function buildShatterShards(): FlyingShard[] {
  const shards: FlyingShard[] = [];
  const rings = [
    { rIn: 0, rOut: 78, slices: 7 },
    { rIn: 78, rOut: 145, slices: 10 },
    { rIn: 145, rOut: 194, slices: 11 },
  ];
  let id = 1;
  for (const ring of rings) {
    for (let i = 0; i < ring.slices; i++) {
      const a1 = (i / ring.slices) * Math.PI * 2 + ring.rIn * 0.01;
      const a2 = ((i + 1) / ring.slices) * Math.PI * 2 + ring.rIn * 0.01;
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
      const speed = 125 + ((id * 37) % 110);

      shards.push({
        id: id++,
        points:
          ring.rIn === 0
            ? `200,200 ${p2x.toFixed(1)},${p2y.toFixed(1)} ${p3x.toFixed(1)},${p3y.toFixed(1)}`
            : `${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)} ${p3x.toFixed(1)},${p3y.toFixed(1)} ${p4x.toFixed(1)},${p4y.toFixed(1)}`,
        cx,
        cy,
        dx: Math.cos(mid) * speed,
        dy: Math.sin(mid) * speed + 70,
        rot: ((id % 2 === 0 ? 1 : -1) * (35 + ((id * 19) % 75))),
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
  const [cracks, setCracks] = useState<CrackCluster[]>([]);
  const [shaking, setShaking] = useState(false);
  const [shards, setShards] = useState<FlyingShard[]>([]);
  const [shardsFlying, setShardsFlying] = useState(false);
  const [activeWorldIdx, setActiveWorldIdx] = useState(0);

  const isShattered = tapCount >= 4;
  const activeWorld = PORTAL_WORLDS[activeWorldIdx] ?? PORTAL_WORLDS[0];

  // Auto-cycle the revealed worlds gently once the ice is shattered
  useEffect(() => {
    if (!isShattered) return;
    const id = window.setInterval(() => {
      setActiveWorldIdx((prev) => (prev + 1) % PORTAL_WORLDS.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [isShattered]);

  // Subtle curved-glass specular reflection following cursor on desktop
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || window.innerWidth < 1024) return;

    const onMove = (e: PointerEvent) => {
      if (!rootRef.current || !specularRef.current || isShattered) return;
      const rect = rootRef.current.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 34;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 34;
      specularRef.current.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [isShattered, reducedMotion]);

  const handleTapIce = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (isShattered) return;

      const rect = e.currentTarget.getBoundingClientRect();
      // Map click coordinates into 400x400 SVG coordinate space (fallback to slight offset from center for keyboard Enter)
      const hasCoords = e.clientX > 0 || e.clientY > 0;
      const rawX = hasCoords ? ((e.clientX - rect.left) / Math.max(1, rect.width)) * 400 : 200 + (tapCount - 1) * 36;
      const rawY = hasCoords ? ((e.clientY - rect.top) / Math.max(1, rect.height)) * 400 : 190 + (tapCount % 2) * 32;

      const nextTap = tapCount + 1;
      setTapCount(nextTap);

      if (nextTap < 4) {
        const paths = generateCrackPaths(rawX, rawY, nextTap, nextTap * 17 + rawX);
        setCracks((prev) => [...prev, { id: Date.now() + nextTap, cx: rawX, cy: rawY, paths }]);

        if (!reducedMotion) {
          setShaking(true);
          window.setTimeout(() => setShaking(false), 320);
        }

        if (nextTap === 1) {
          onStatusChange({
            badge: 'FRACTURE 01 / 04',
            tone: 'warn',
            text: '…Did you seriously just tap it? That took 400 years to freeze.',
          });
        } else if (nextTap === 2) {
          onStatusChange({
            badge: 'FRACTURE 02 / 04',
            tone: 'warn',
            text: 'Bro, relax. Our studio insurance doesn’t cover curious clients.',
          });
        } else {
          onStatusChange({
            badge: 'CRITICAL ICE FAILURE',
            tone: 'warn',
            text: 'One more tap and you legally owe us a project inquiry.',
          });
        }
        return;
      }

      // 4th tap: SHATTER THE GLACIER SEAL!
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
        }, 950);
      }

      onStatusChange({
        badge: nextCycle > 1 ? 'BROKEN TWICE · NEW RECORD' : 'GLACIER SEAL SHATTERED',
        tone: 'open',
        text:
          nextCycle > 1
            ? 'Zero impulse control. Honestly, you’re our favorite kind of client.'
            : 'Great. You broke the glacier. Might as well explore what was hiding inside ↓',
      });
    },
    [isShattered, onStatusChange, reducedMotion, shatterCycles, tapCount]
  );

  const handleRefreeze = useCallback(() => {
    setTapCount(0);
    setCracks([]);
    onStatusChange({
      badge: 'GLACIER RE-SEALED',
      tone: 'ice',
      text: 'Apology accepted. Please keep your hands off the 400-year-old ice this time.',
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
      className={`pointer-events-auto absolute z-[12] -translate-x-1/2 -translate-y-1/2 select-none ${
        shaking ? 'nf-ice-jolt' : ''
      }`}
    >
      {/* Circular Clip Container Fitting Concentrically Inside the Gold Bezel */}
      <div className="relative h-full w-full overflow-hidden rounded-full shadow-[inset_0_0_50px_rgba(4,21,45,0.75)]">
        {/* =================================================================
            LAYER 1: THE LIVING WORLD BEHIND THE ICE
            (Dreamy blurred preview when sealed -> razor-sharp portal when shattered!)
           ================================================================= */}
        <div
          className={`absolute inset-0 transition-all duration-700 ease-out ${
            isShattered
              ? 'scale-100 opacity-100 blur-0'
              : tapCount === 3
                ? 'scale-105 opacity-70 blur-[5px]'
                : tapCount === 2
                  ? 'scale-108 opacity-55 blur-[9px]'
                  : tapCount === 1
                    ? 'scale-110 opacity-45 blur-[13px]'
                    : 'scale-112 opacity-35 blur-[16px]'
          }`}
        >
          <img
            key={activeWorld.image}
            src={activeWorld.image}
            alt={`${activeWorld.name} preview inside portal`}
            className="h-full w-full object-cover object-top transition-opacity duration-500"
          />
          <div
            aria-hidden="true"
            className={`absolute inset-0 transition-opacity duration-700 ${
              isShattered
                ? 'bg-[radial-gradient(circle_at_50%_50%,rgba(3,16,36,0.74),rgba(3,16,36,0.42)_56%,rgba(3,16,36,0.88)_100%)]'
                : 'bg-[radial-gradient(circle_at_50%_45%,rgba(123,211,250,0.38),rgba(5,24,52,0.78)_75%)]'
            }`}
          />
        </div>

        {/* =================================================================
            LAYER 2: SEALED CRYSTALLINE GLACIER GLASS SHEET (Taps 0..3)
           ================================================================= */}
        {!isShattered ? (
          <button
            type="button"
            onClick={handleTapIce}
            data-cursor={tapCount === 0 ? 'TAP?' : 'CRACK!'}
            style={{ touchAction: 'manipulation' }}
            aria-label={
              tapCount === 0
                ? 'Fragile glacier glass — do not tap'
                : `Cracked glacier glass (${tapCount} of 4 taps) — tap again to shatter`
            }
            className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-full text-center focus-visible:outline-[#7BD3FA]"
          >
            {/* Translucent Sculpted Ice Refraction Surface */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_32%_24%,rgba(255,255,255,0.42),rgba(162,226,255,0.20)_36%,rgba(34,116,176,0.24)_68%,rgba(4,21,45,0.58)_100%)]"
            />

            {/* Cursor-reactive curved glass specular sheen */}
            <div
              ref={specularRef}
              aria-hidden="true"
              className="pointer-events-none absolute -left-[15%] -top-[15%] h-[75%] w-[75%] rounded-full bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.28),transparent_65%)] transition-transform duration-150 ease-out"
            />

            {/* Natural crystalline frost facets & rim veins */}
            <svg
              viewBox="0 0 400 400"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <defs>
                <radialGradient id="nfCrackGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#8EE0FF" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#8EE0FF" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Subtle crystalline frost rim geometry */}
              <circle
                cx="200"
                cy="200"
                r="192"
                fill="none"
                stroke="#E4F6FF"
                strokeOpacity="0.4"
                strokeWidth="2"
              />
              <path
                d="M 48 118 L 88 142 L 72 174 M 346 108 L 308 134 L 328 166 M 84 316 L 122 288 L 146 318 M 312 312 L 282 280 L 258 320"
                fill="none"
                stroke="#D8F3FF"
                strokeOpacity="0.22"
                strokeWidth="1.1"
              />

              {/* Procedural spiderweb fractures radiating from every user click! */}
              {cracks.map((cluster) => (
                <g key={cluster.id}>
                  <circle cx={cluster.cx} cy={cluster.cy} r="24" fill="url(#nfCrackGlow)" />
                  {cluster.paths.map((d, idx) => (
                    <g key={idx}>
                      {/* Warm inner light leaking through deep fractures on taps 2 & 3 */}
                      {tapCount >= 2 ? (
                        <path
                          d={d}
                          fill="none"
                          stroke="#F6D08A"
                          strokeOpacity={tapCount === 3 ? 0.55 : 0.3}
                          strokeWidth={tapCount === 3 ? 4.2 : 2.8}
                          strokeLinecap="round"
                        />
                      ) : null}
                      {/* Razor-sharp white/cyan ice fracture line */}
                      <path
                        d={d}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeOpacity="0.95"
                        strokeWidth={idx === 0 ? 2.1 : 1.35}
                        strokeLinecap="round"
                        strokeLinejoin="bevel"
                      />
                    </g>
                  ))}
                </g>
              ))}
            </svg>

            {/* Playful Museum Warning Plaque Centered on the Ice Glass */}
            <div
              className={`relative z-10 mx-4 flex flex-col items-center rounded-sm border px-3.5 py-2.5 shadow-[0_14px_38px_rgba(3,16,36,0.55)] transition-all duration-300 group-hover:scale-[1.04] sm:px-5 sm:py-3.5 ${
                tapCount === 0
                  ? 'border-white/50 bg-[#041833]/72 text-white'
                  : tapCount === 1
                    ? 'border-[#9EDBFF]/75 bg-[#061F40]/82 text-white'
                    : tapCount === 2
                      ? 'border-[#E6B26A]/80 bg-[#1B181A]/84 text-[#FFF3DF]'
                      : 'border-[#F29B76] bg-[#261419]/88 text-[#FFE8DF]'
              }`}
            >
              <span className="font-mono text-[8px] tracking-[0.24em] text-[#9EDBFF] uppercase sm:text-[9px]">
                {tapCount === 0
                  ? 'EXHIBIT 00 · PRESSURIZED ICE'
                  : tapCount === 1
                    ? 'STRUCTURAL INTEGRITY · 72%'
                    : tapCount === 2
                      ? 'STRUCTURAL INTEGRITY · 34%'
                      : '⚠ IMMINENT SHATTER · 04%'}
              </span>

              <span className="mt-1 font-display text-xs font-bold tracking-[0.12em] uppercase sm:text-[15px]">
                {tapCount === 0
                  ? 'DO NOT TAP THE GLASS'
                  : tapCount === 1
                    ? 'HEY. HANDS OFF.'
                    : tapCount === 2
                      ? 'SERIOUSLY, STOP.'
                      : 'DON’T YOU DARE.'}
              </span>

              {/* 4-segment fracture meter */}
              <div className="mt-2 flex items-center gap-1.5" aria-hidden="true">
                {[0, 1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={`h-1 w-4 transition-colors sm:w-5 ${
                      step < tapCount
                        ? tapCount === 3
                          ? 'bg-[#F29B76]'
                          : 'bg-[#E6B26A]'
                        : 'bg-white/25'
                    }`}
                  />
                ))}
              </div>
            </div>
          </button>
        ) : (
          /* =================================================================
             LAYER 3: SHATTERED OPEN — LIVE INTERACTIVE WORLD REEL INSIDE RING
             ================================================================= */
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-between px-4 py-3.5 text-center sm:px-8 sm:py-7">
            {/* Top Mini World Switcher */}
            <div className="flex items-center gap-0.5 rounded-full border border-white/25 bg-[#04152D]/88 p-0.5 shadow-lg sm:gap-1 sm:p-1">
              {PORTAL_WORLDS.map((w, idx) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setActiveWorldIdx(idx)}
                  style={{ touchAction: 'manipulation' }}
                  className={`min-h-[24px] whitespace-nowrap rounded-full px-2 font-mono text-[7.5px] tracking-[0.12em] uppercase transition-colors sm:min-h-[30px] sm:px-3 sm:text-[9.5px] sm:tracking-[0.16em] ${
                    idx === activeWorldIdx
                      ? 'bg-white font-medium text-[#04152D]'
                      : 'text-[#CBE7FA] hover:text-white'
                  }`}
                >
                  {w.name}
                </button>
              ))}
            </div>

            {/* Center Unlocked World Callout */}
            <div className="my-auto flex flex-col items-center">
              <span className="inline-flex items-center gap-1 font-mono text-[8.5px] tracking-[0.24em] text-[#9EDBFF] uppercase sm:text-[10px]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                <span>UNSEALED · ROOM {activeWorld.code}</span>
              </span>
              <p className="mt-0.5 font-display text-xl font-extrabold tracking-[0.04em] text-white uppercase drop-shadow-[0_6px_18px_rgba(0,0,0,0.85)] sm:text-3xl">
                {activeWorld.name}
              </p>
              <p className="font-serif text-xs italic text-[#E2F3FF] sm:text-base">
                {activeWorld.tag}
              </p>

              <button
                type="button"
                onClick={() => onJumpToProject(activeWorld.id)}
                data-cursor="VISIT"
                style={{ touchAction: 'manipulation' }}
                className="mt-2.5 inline-flex min-h-[34px] items-center gap-1.5 bg-white px-3.5 py-1.5 font-mono text-[9px] font-medium tracking-[0.2em] text-[#04152D] uppercase shadow-lg transition-colors hover:bg-[#9EDBFF] sm:mt-3.5 sm:min-h-[40px] sm:px-5 sm:text-[10px]"
              >
                <span>Enter {activeWorld.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Apologetic Refreeze Button */}
            <button
              type="button"
              onClick={handleRefreeze}
              data-cursor="FREEZE"
              style={{ touchAction: 'manipulation' }}
              className="inline-flex min-h-[28px] items-center gap-1.5 rounded-full border border-[#9EDBFF]/40 bg-[#04152D]/85 px-3 py-1 font-mono text-[8px] tracking-[0.18em] text-[#BEE7FF] uppercase transition-colors hover:border-white hover:text-white sm:min-h-[32px] sm:text-[9px]"
            >
              <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
              <span>Refreeze (My Bad)</span>
            </button>
          </div>
        )}
      </div>

      {/* =================================================================
          EXPLODING 3D CRYSTAL ICE SHARDS OVERLAY (Plays for 900ms on Shatter!)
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
              fill="rgba(205, 240, 255, 0.72)"
              stroke="#FFFFFF"
              strokeWidth="1.4"
              style={{
                transformOrigin: `${s.cx.toFixed(1)}px ${s.cy.toFixed(1)}px`,
                transform: shardsFlying
                  ? `translate3d(${s.dx.toFixed(1)}px, ${s.dy.toFixed(1)}px, 0) rotate(${s.rot}deg) scale(0.35)`
                  : 'translate3d(0, 0, 0) rotate(0deg) scale(1)',
                opacity: shardsFlying ? 0 : 0.95,
                transition:
                  'transform 880ms cubic-bezier(0.16, 0.84, 0.32, 1), opacity 820ms ease-out',
              }}
            />
          ))}
        </svg>
      ) : null}
    </div>
  );
}
