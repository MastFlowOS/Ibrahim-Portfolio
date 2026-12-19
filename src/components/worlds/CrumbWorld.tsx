import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Monitor, Smartphone } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '@/config/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface CrumbWorldProps {
  onExploreLive: (project: ProjectItem) => void;
  onViewDetails: (project: ProjectItem) => void;
}

const BAKE_STAGES = [
  {
    index: 0,
    code: '01',
    label: 'The Base',
    targetProgress: 0.08,
    headline: 'It all starts with a little dough.',
    note: 'A little butter. A little love. Fresh butter, brown sugar, and real vanilla before oven heat enters the frame.',
  },
  {
    index: 1,
    code: '02',
    label: 'The Chocolate',
    targetProgress: 0.38,
    headline: 'Then comes the good stuff.',
    note: 'Big chunks of real dark chocolate converge along eased trajectories synced directly to scroll depth.',
  },
  {
    index: 2,
    code: '03',
    label: 'The Extras',
    targetProgress: 0.68,
    headline: 'Because more is more.',
    note: 'A golden caramel drizzle meets crisp-at-the-edges, soft-in-the-middle baked dough as you scroll.',
  },
  {
    index: 3,
    code: '04',
    label: 'The Final Reveal',
    targetProgress: 0.96,
    headline: 'Worth every crumb.',
    note: 'Flaky sea salt settles over the finished cookie before unlocking the interactive flavor lineup.',
  },
];

const FLOATING_CHUNKS = [
  { src: '/media/crumb/chunk-1.webp', x: 32, y: 31, fromX: -72, fromY: -78, rot: -45, size: 17 },
  { src: '/media/crumb/chunk-2.webp', x: 65, y: 33, fromX: 78, fromY: -70, rot: 54, size: 16 },
  { src: '/media/crumb/chunk-3.webp', x: 34, y: 65, fromX: -66, fromY: 68, rot: -60, size: 16 },
  { src: '/media/crumb/chunk-4.webp', x: 64, y: 62, fromX: 72, fromY: 64, rot: 48, size: 17 },
];

const SALT_FLAKES = [
  { src: '/media/crumb/salt-1.webp', x: 46, y: 40, fromY: -44, size: 11 },
  { src: '/media/crumb/salt-2.webp', x: 56, y: 50, fromY: -52, size: 10 },
  { src: '/media/crumb/salt-3.webp', x: 43, y: 58, fromY: -38, size: 11 },
];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const range = (v: number, min: number, max: number) => clamp01((v - min) / (max - min));

export function CrumbWorld({ onExploreLive, onViewDetails }: CrumbWorldProps) {
  const project = PROJECTS.crumb;
  const reducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLElement>(null);
  const kineticTrackRef = useRef<HTMLDivElement>(null);

  const [scrollProgress, setScrollProgress] = useState(0.96);
  const [manualOverride, setManualOverride] = useState<number | null>(null);
  const [desktopIndex, setDesktopIndex] = useState(0);

  const isMobileViewport = typeof window !== 'undefined' && window.innerWidth < 1024;
  const progress =
    manualOverride !== null
      ? manualOverride
      : reducedMotion || isMobileViewport
        ? 0.96
        : scrollProgress;

  // Compute active stage (0..3)
  const activeStageIndex =
    progress < 0.26 ? 0 : progress < 0.54 ? 1 : progress < 0.8 ? 2 : 3;
  const activeStage = BAKE_STAGES[activeStageIndex];
  const activeDesktop = project.desktopShots[desktopIndex] ?? project.desktopShots[0];

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || !kineticTrackRef.current || window.innerWidth < 1024) {
      return;
    }

    const ctx = gsap.context(() => {
      let lastBucket = -1;
      ScrollTrigger.create({
        trigger: kineticTrackRef.current,
        start: 'top 75%',
        end: 'bottom 35%',
        scrub: 0.4,
        onUpdate: (self) => {
          // Quantize to ~2% steps so mobile scroll doesn't flood React with 60fps re-renders
          const bucket = Math.round(self.progress * 50);
          if (bucket !== lastBucket) {
            lastBucket = bucket;
            setScrollProgress(bucket / 50);
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Layer blends derived directly from progress (0..1)
  const bakedOpacity = range(progress, 0.16, 0.36);
  const chunkEnter = range(progress, 0.22, 0.48);
  const chunkFadeOut = 1 - range(progress, 0.62, 0.78);
  const caramelOpacity = range(progress, 0.48, 0.72);
  const finalOpacity = range(progress, 0.74, 0.94);
  const saltEnter = range(progress, 0.72, 0.95);
  const cookieScale = 0.92 + progress * 0.1;
  const cookieRotate = -10 + progress * 14;

  const handleSelectStage = (target: number) => {
    setManualOverride(target);
  };

  return (
    <section
      id="project-crumb"
      ref={sectionRef}
      data-chapter="project-crumb"
      data-surface="light"
      className="relative overflow-hidden bg-gradient-to-b from-[#F7DFE3] via-[#F5E9DC] to-[#EED5C4] text-[#3A1F18]"
    >
      {/* Subtle warm confectionary ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_20%,rgba(200,125,59,0.16),transparent_48%),radial-gradient(circle_at_14%_72%,rgba(247,223,227,0.85),transparent_50%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1480px] px-5 pb-16 pt-24 sm:px-8 sm:pt-28 lg:pb-28 lg:pt-32">
        {/* Header Band */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3A1F18]/18 pb-5">
          <div className="flex items-center gap-3">
            <span className="whitespace-nowrap bg-[#3A1F18] px-3 py-1 font-mono text-[10px] tracking-[0.26em] text-[#F5E9DC] uppercase">
              PROJECT {project.number}
            </span>
            <span className="font-mono text-[10px] font-medium tracking-[0.22em] text-[#9A5824] uppercase">
              {project.category}
            </span>
          </div>
          <span className="border border-[#3A1F18]/25 bg-[#F5E9DC]/70 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#3A1F18]/80 uppercase">
            {project.conceptBadge}
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-serif text-xl italic text-[#9A5824] sm:text-2xl">
              {project.tagline}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(3.2rem,13vw,9.5rem)] font-semibold leading-[0.92] tracking-[-0.03em] text-[#3A1F18] uppercase">
              {project.name}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-base leading-relaxed text-[#3A1F18]/85 sm:text-lg">
              {project.shortDescription}
            </p>
          </div>
        </div>

        {/* ============================================================
            SIGNATURE DEMONSTRATION: LIVE SCROLL-DRIVEN COOKIE ASSEMBLY
           ============================================================ */}
        <div
          ref={kineticTrackRef}
          className="mt-12 border border-[#3A1F18]/20 bg-[#FDF7F2]/95 p-5 shadow-[0_32px_90px_-40px_rgba(58,31,24,0.35)] sm:p-8 lg:mt-16 lg:bg-[#FDF7F2]/80 lg:p-10 lg:backdrop-blur-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#3A1F18]/14 pb-5">
            <div>
              <p className="font-mono text-[10px] font-medium tracking-[0.24em] text-[#9A5824] uppercase">
                SCROLL ANIMATION DEMONSTRATION · LIVE COMPOSITE
              </p>
              <h3 className="mt-1 font-serif text-2xl font-medium text-[#3A1F18] sm:text-3xl">
                Scroll down — or scrub the timeline — to bake the cookie
              </h3>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs font-medium tracking-[0.18em] text-[#3A1F18]">
                {Math.round(progress * 100)}%
              </span>
              {manualOverride !== null ? (
                <button
                  type="button"
                  onClick={() => setManualOverride(null)}
                  className="min-h-[36px] border border-[#3A1F18]/30 px-3 font-mono text-[10px] tracking-[0.18em] text-[#3A1F18] uppercase transition-colors hover:bg-[#3A1F18] hover:text-[#F5E9DC]"
                >
                  Sync to Scroll
                </button>
              ) : (
                <span className="border border-[#C87D3B]/45 bg-[#F7DFE3]/70 px-3 py-1.5 font-mono text-[10px] tracking-[0.18em] text-[#3A1F18] uppercase">
                  {reducedMotion ? 'Manual Mode' : 'Scroll-Linked'}
                </span>
              )}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            {/* Layered Photographic Cookie Stage */}
            <div className="flex flex-col items-center lg:col-span-6">
              <div
                data-cursor="SCRUB"
                className="relative flex aspect-square w-full max-w-[420px] items-center justify-center overflow-hidden rounded-full border border-[#3A1F18]/12 bg-[radial-gradient(circle_at_center,#F7DFE3_0%,#F5E9DC_62%,#E8CDBB_100%)]"
              >
                {/* Decorative orbit ring */}
                <svg
                  viewBox="0 0 400 400"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 h-[calc(100%-2rem)] w-[calc(100%-2rem)] text-[#C87D3B]/35"
                  fill="none"
                >
                  <circle
                    cx="200"
                    cy="200"
                    r="184"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="4 8"
                    style={{
                      transformOrigin: 'center',
                      transform: `rotate(${progress * 90}deg)`,
                    }}
                  />
                </svg>

                {/* Base Cookie Assembly Stack */}
                <div
                  className="relative h-[78%] w-[78%] will-change-transform"
                  style={{
                    transform: `scale(${cookieScale.toFixed(3)}) rotate(${cookieRotate.toFixed(2)}deg)`,
                  }}
                >
                  <img
                    src="/media/crumb/assembly-raw-dough.webp"
                    alt="CRUMB stage 1: chilled brown-butter cookie dough"
                    className="absolute inset-0 h-full w-full object-contain drop-shadow-[0_24px_32px_rgba(58,31,24,0.22)]"
                  />
                  <img
                    src="/media/crumb/assembly-baked-base.webp"
                    alt=""
                    aria-hidden="true"
                    style={{ opacity: bakedOpacity }}
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                  <img
                    src="/media/crumb/assembly-caramel-drizzle.webp"
                    alt=""
                    aria-hidden="true"
                    style={{ opacity: caramelOpacity }}
                    className="absolute inset-0 h-full w-full object-contain"
                  />
                  <img
                    src="/media/crumb/assembly-final-hero.webp"
                    alt=""
                    aria-hidden="true"
                    style={{ opacity: finalOpacity }}
                    className="absolute inset-0 h-full w-full object-contain"
                  />

                  {/* Converging Belgian Chocolate Chunks */}
                  {FLOATING_CHUNKS.map((chunk, i) => {
                    const inv = 1 - chunkEnter;
                    const opacity = chunkEnter > 0.02 ? Math.min(1, chunkEnter * 1.6) * chunkFadeOut : 0;
                    return (
                      <img
                        key={i}
                        src={chunk.src}
                        alt=""
                        aria-hidden="true"
                        style={{
                          left: `${chunk.x}%`,
                          top: `${chunk.y}%`,
                          width: `${chunk.size}%`,
                          opacity,
                          transform: `translate(-50%, -50%) translate(${(chunk.fromX * inv).toFixed(1)}px, ${(chunk.fromY * inv).toFixed(1)}px) rotate(${(chunk.rot * inv).toFixed(1)}deg) scale(${(1.22 - chunkEnter * 0.22).toFixed(3)})`,
                        }}
                        className="pointer-events-none absolute object-contain drop-shadow-md"
                      />
                    );
                  })}

                  {/* Flaky Sea Salt Finish */}
                  {SALT_FLAKES.map((flake, i) => {
                    const inv = 1 - saltEnter;
                    return (
                      <img
                        key={i}
                        src={flake.src}
                        alt=""
                        aria-hidden="true"
                        style={{
                          left: `${flake.x}%`,
                          top: `${flake.y}%`,
                          width: `${flake.size}%`,
                          opacity: saltEnter,
                          transform: `translate(-50%, -50%) translateY(${(flake.fromY * inv).toFixed(1)}px)`,
                        }}
                        className="pointer-events-none absolute object-contain"
                      />
                    );
                  })}
                </div>
              </div>

              {/* Interactive Timeline Scrubber */}
              <div className="mt-6 w-full max-w-[420px]">
                <label
                  htmlFor="crumb-bake-scrubber"
                  className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-[#3A1F18]/70 uppercase"
                >
                  <span>TIMELINE SCRUBBER</span>
                  <span>STAGE {activeStage.code} / 04</span>
                </label>
                <input
                  id="crumb-bake-scrubber"
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(progress * 100)}
                  onChange={(e) => setManualOverride(Number(e.target.value) / 100)}
                  className="h-2 w-full cursor-pointer appearance-none rounded-none bg-[#3A1F18]/18 accent-[#C87D3B]"
                />
              </div>
            </div>

            {/* 4-Stage Choreography Ledger */}
            <div className="lg:col-span-6">
              <div className="mb-6 border-l-2 border-[#C87D3B] pl-5">
                <span className="font-mono text-[10px] tracking-[0.24em] text-[#9A5824] uppercase">
                  ACTIVE FRAME · {activeStage.code} / {activeStage.label}
                </span>
                <h4 className="mt-1 font-serif text-2xl font-medium text-[#3A1F18] sm:text-3xl">
                  {activeStage.headline}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#3A1F18]/80 sm:text-base">
                  {activeStage.note}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {BAKE_STAGES.map((stage) => {
                  const isCurrent = stage.index === activeStageIndex;
                  return (
                    <button
                      key={stage.code}
                      type="button"
                      onClick={() => handleSelectStage(stage.targetProgress)}
                      className={`min-h-[60px] border p-3.5 text-left transition-colors ${
                        isCurrent
                          ? 'border-[#3A1F18] bg-[#3A1F18] text-[#F5E9DC]'
                          : 'border-[#3A1F18]/18 bg-[#F5E9DC]/60 text-[#3A1F18] hover:border-[#3A1F18]'
                      }`}
                    >
                      <span
                        className={`block font-mono text-[10px] tracking-[0.22em] ${
                          isCurrent ? 'text-[#E3A66F]' : 'text-[#9A5824]'
                        }`}
                      >
                        STAGE {stage.code}
                      </span>
                      <span className="mt-1 block font-serif text-lg font-medium">
                        {stage.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => onExploreLive(project)}
                  data-cursor="LIVE"
                  className="group inline-flex min-h-[52px] flex-1 items-center justify-center gap-3 bg-[#3A1F18] px-6 font-mono text-[11px] font-medium tracking-[0.22em] text-[#F5E9DC] uppercase transition-colors hover:bg-[#9A5824]"
                >
                  <span>{project.liveUrl ? 'Explore Live Site' : 'Explore Live Preview'}</span>
                  <ArrowUpRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onViewDetails(project)}
                  data-cursor="DETAILS"
                  className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-3 border border-[#3A1F18] bg-transparent px-6 font-mono text-[11px] font-medium tracking-[0.22em] text-[#3A1F18] uppercase transition-colors hover:bg-[#3A1F18] hover:text-[#F5E9DC]"
                >
                  <span>Project Details</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Real Website Captures — Desktop & Mobile Context */}
        <div className="mt-14 grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="border border-[#3A1F18]/22 bg-[#FDF7F2] shadow-[0_24px_70px_-30px_rgba(58,31,24,0.3)]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3A1F18]/14 bg-[#F7DFE3]/65 px-4 py-3">
                <span className="flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.22em] text-[#3A1F18] uppercase">
                  <Monitor className="h-3.5 w-3.5 text-[#9A5824]" aria-hidden="true" />
                  ACTUAL WEBSITE SCREENS · DESKTOP
                </span>
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="CRUMB website screenshots">
                  {project.desktopShots.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === desktopIndex}
                      onClick={() => setDesktopIndex(idx)}
                      className={`min-h-[34px] px-2.5 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors ${
                        idx === desktopIndex
                          ? 'bg-[#3A1F18] text-[#F5E9DC]'
                          : 'text-[#3A1F18]/75 hover:bg-[#3A1F18]/10'
                      }`}
                    >
                      {shot.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7DFE3]">
                {project.desktopShots.map((shot, idx) => (
                  <img
                    key={shot.id}
                    src={shot.src}
                    alt={`CRUMB website screenshot — ${shot.label}`}
                    loading="lazy"
                    aria-hidden={idx !== desktopIndex}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${
                      idx === desktopIndex ? 'z-10 opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-[#3A1F18]/14 px-4 py-3 text-xs text-[#3A1F18]/80">
                <p>{activeDesktop.caption}</p>
                <span className="shrink-0 font-mono text-[10px] tracking-[0.2em] text-[#9A5824]">
                  0{desktopIndex + 1} / 0{project.desktopShots.length}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center lg:col-span-4 lg:items-end">
            <div className="w-full max-w-[290px] border border-[#3A1F18]/30 bg-[#3A1F18] p-2.5 shadow-[0_28px_70px_-28px_rgba(58,31,24,0.55)]">
              <div className="flex items-center justify-between px-2 pb-2 pt-1 font-mono text-[9px] tracking-[0.22em] text-[#F7DFE3]/80 uppercase">
                <span className="flex items-center gap-1.5">
                  <Smartphone className="h-3 w-3 text-[#E3A66F]" aria-hidden="true" />
                  CRUMB MOBILE
                </span>
                <span>390PX</span>
              </div>
              <div className="aspect-[390/844] overflow-hidden bg-[#F7DFE3]">
                <img
                  src={project.mobileShots[0]?.src}
                  alt="CRUMB mobile scroll experience screenshot"
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>
            <p className="mt-4 max-w-[290px] text-center text-xs leading-relaxed text-[#3A1F18]/75 lg:text-right">
              {project.mobileShots[0]?.caption}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
