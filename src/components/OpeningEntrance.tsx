import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { STUDIO } from '@/config/studio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GlacierAtmosphere } from '@/components/GlacierAtmosphere';
import {
  GlacierPortalLens,
  type PortalBox,
  type PortalStatusLine,
} from '@/components/GlacierPortalLens';

gsap.registerPlugin(ScrollTrigger);

interface OpeningEntranceProps {
  entranceReady: boolean;
  onEnterExhibition: () => void;
  onJumpToProject: (sectionId: string) => void;
}

const PREVIEW_WORLDS = [
  {
    id: 'project-aegean',
    number: '01',
    name: 'AEGEAN',
    subtitle: 'Mediterranean Dining',
    image: '/media/aegean/hero.jpg',
    tint: '#263D32',
  },
  {
    id: 'project-forno',
    number: '02',
    name: 'FORNO',
    subtitle: 'Wood-Fired Pizzeria',
    image: '/media/forno/margherita.webp',
    tint: '#C63D2F',
  },
  {
    id: 'project-crumb',
    number: '03',
    name: 'CRUMB',
    subtitle: 'Scroll-Driven Bakery',
    image: '/media/crumb/assembly-final-hero.webp',
    tint: '#C87D3B',
  },
];

// Measured normalized geometry of the inner gold bezel in hero-portal.jpg (1344 x 756)
const IMG_W = 1344;
const IMG_H = 756;
const PORTAL_CX = 0.4952;
const PORTAL_CY = 0.5165;
const PORTAL_DIAM_H = 0.5;

export function OpeningEntrance({
  entranceReady,
  onEnterExhibition,
  onJumpToProject,
}: OpeningEntranceProps) {
  const reducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const portalStageRef = useRef<HTMLDivElement>(null);
  const transitionRef = useRef<HTMLElement>(null);

  const [portalBox, setPortalBox] = useState<PortalBox>({
    x: 713,
    y: 345,
    diameter: 370,
  });

  const [portalStatus, setPortalStatus] = useState<PortalStatusLine>({
    badge: 'EXHIBIT 00',
    tone: 'ice',
    text: 'Fragile pressurized arctic glass above — whatever you do, please don’t tap it.',
  });

  // Sub-pixel lock: keeps GlacierPortalLens concentrically inside the carved ice-and-gold ring
  useEffect(() => {
    const stage = portalStageRef.current;
    if (!stage) return;

    const computeBox = () => {
      const rect = stage.getBoundingClientRect();
      const sw = Math.max(1, rect.width);
      const sh = Math.max(1, rect.height);
      const scale = Math.max(sw / IMG_W, sh / IMG_H);
      const rw = IMG_W * scale;
      const rh = IMG_H * scale;
      const ox = (sw - rw) * 0.5;
      const oy = (sh - rh) * 0.5;

      setPortalBox({
        x: ox + PORTAL_CX * rw,
        y: oy + PORTAL_CY * rh,
        diameter: PORTAL_DIAM_H * rh,
      });
    };

    computeBox();
    const ro = new ResizeObserver(computeBox);
    ro.observe(stage);
    window.addEventListener('resize', computeBox);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', computeBox);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !rootRef.current || window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 1024px)', () => {
        if (!transitionRef.current) return;

        gsap.to('.nf-glacier-stage-wrap', {
          scale: 1.08,
          yPercent: -2.5,
          ease: 'none',
          scrollTrigger: {
            trigger: '#entrance',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });

        gsap.fromTo(
          '.nf-triptych-card',
          { y: 36, opacity: 0.2 },
          {
            y: 0,
            opacity: 1,
            stagger: 0.1,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: transitionRef.current,
              start: 'top 76%',
              end: 'top 22%',
              scrub: 0.6,
            },
          }
        );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={rootRef}>
      {/* ================================================================
          ACT 00: THE ENTRANCE — SERENE GLACIER PORTAL & EDITORIAL STAGE
         ================================================================ */}
      <section
        id="entrance"
        data-chapter="entrance"
        data-surface="dark"
        className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden bg-[#031024] text-[#F5F9FC]"
      >
        {/* Full-Bleed Sculptural Ice Portal Stage + Concentric Interactive Glass Lens */}
        <div
          ref={portalStageRef}
          className="nf-glacier-stage-wrap absolute inset-x-0 top-0 z-10 h-[64svh] overflow-hidden sm:h-[68svh] lg:inset-0 lg:h-full"
        >
          <img
            src="/media/glacier/hero-portal.jpg"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="pointer-events-none h-full w-full object-cover object-center"
          />

          {/* Soft top & bottom atmospheric blend into #031024 polar twilight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#031024]/70 via-[#031024]/20 to-transparent lg:h-36"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#031024] via-[#031024]/55 to-transparent lg:h-64"
          />

          {/* Interactive Crack-and-Shatter Glacier Glass Lens */}
          <GlacierPortalLens
            portalBox={portalBox}
            onStatusChange={setPortalStatus}
            onJumpToProject={onJumpToProject}
          />
        </div>

        {/* Subtle Desktop Arctic Snow */}
        <div className="pointer-events-none absolute inset-0 z-[15]">
          <GlacierAtmosphere snowCount={56} tone="dark" />
        </div>

        {/* Clean Lower Editorial Stage — pointer-events-none so it NEVER blocks clicks on the glass */}
        <div className="nf-hero-copy-block pointer-events-none relative z-20 mx-auto mt-auto w-full max-w-[1480px] px-5 pb-7 pt-6 sm:px-8 sm:pb-9">
          {/* Quiet, borderless editorial dialogue whisper */}
          <div
            aria-live="polite"
            className={`mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 ${
              entranceReady ? 'nf-hero-rise-1' : 'opacity-0'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300 ${
                portalStatus.tone === 'warn'
                  ? 'bg-[#E6B26A]'
                  : portalStatus.tone === 'open'
                    ? 'bg-[#8EE0FF]'
                    : 'bg-[#7BD3FA]'
              }`}
              aria-hidden="true"
            />
            <span
              className={`font-mono text-[9.5px] font-medium tracking-[0.24em] uppercase transition-colors duration-300 ${
                portalStatus.tone === 'warn'
                  ? 'text-[#E6B26A]'
                  : portalStatus.tone === 'open'
                    ? 'text-[#8EE0FF]'
                    : 'text-[#9EDBFF]'
              }`}
            >
              {portalStatus.badge}
            </span>
            <span className="text-white/25" aria-hidden="true">
              —
            </span>
            <span className="font-serif text-[15px] italic text-[#DCEFFC] sm:text-[17px]">
              {portalStatus.text}
            </span>
          </div>

          <h1 className="font-display text-[clamp(1.75rem,4.3vw,3.9rem)] font-bold leading-[1.02] tracking-[-0.03em] text-white uppercase">
            <span className={`block ${entranceReady ? 'nf-hero-rise-1' : 'opacity-0'}`}>
              WE MAKE THE DIGITAL
            </span>
            <span
              className={`flex flex-wrap items-baseline gap-x-[0.2em] ${
                entranceReady ? 'nf-hero-rise-2' : 'opacity-0'
              }`}
            >
              <span>WORLD FEEL</span>
              <em className="font-serif text-[1.15em] font-normal italic tracking-[-0.01em] text-[#9EDBFF] lowercase first-letter:uppercase">
                Different.
              </em>
            </span>
          </h1>

          <div className="mt-5 h-px w-full bg-white/14" />

          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            {/* Required Studio Descriptor */}
            <div className={`space-y-1 ${entranceReady ? 'nf-hero-rise-3' : 'opacity-0'}`}>
              <p className="font-mono text-[10.5px] font-medium tracking-[0.26em] text-white/95 uppercase sm:text-[11px]">
                {STUDIO.descriptorTop}
              </p>
              <p className="font-mono text-[9.5px] tracking-[0.24em] text-[#9DC0DC] uppercase sm:text-[10px]">
                {STUDIO.descriptorBottom}
              </p>
            </div>

            {/* Clean Scroll Invitation */}
            <button
              type="button"
              onClick={onEnterExhibition}
              data-cursor="ENTER"
              className={`pointer-events-auto group inline-flex min-h-[44px] items-center gap-3.5 self-start text-left sm:self-end ${
                entranceReady ? 'nf-hero-rise-3' : 'opacity-0'
              }`}
            >
              <span className="flex flex-col items-start sm:items-end">
                <span className="font-mono text-[9.5px] tracking-[0.26em] text-[#9EDBFF] uppercase transition-colors group-hover:text-white">
                  SCROLL TO ENTER
                </span>
                <span className="font-serif text-sm italic text-[#C5E2F7] transition-colors group-hover:text-white sm:text-[15px]">
                  Explore the three worlds
                </span>
              </span>
              <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/22 bg-white/[0.04] transition-colors group-hover:border-[#9EDBFF]">
                <ArrowDown
                  className="h-3.5 w-3.5 text-white transition-transform duration-300 group-hover:translate-y-0.5"
                  aria-hidden="true"
                />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================
          ACT 01: ENTER NORTHFRAME — FROSTED WHITE & GLACIER BLUE ATRIUM
         ================================================================ */}
      <section
        id="enter-northframe"
        ref={transitionRef}
        data-chapter="entrance"
        data-surface="light"
        className="relative overflow-hidden bg-gradient-to-b from-[#EDF7FD] via-[#E1F2FC] to-[#D4ECFA] text-[#071E3D]"
      >
        <img
          src="/media/glacier/studio-ice-field.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F5FAFF]/92 via-[#E9F5FD]/76 to-[#D4ECFA]/60"
        />

        <div className="relative z-10 mx-auto flex max-w-[1480px] flex-col justify-between px-5 py-20 sm:px-8 sm:py-24 lg:py-32">
          <div className="flex flex-col justify-between gap-6 border-t border-[#1D6FA5]/20 pt-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[10px] font-medium tracking-[0.28em] text-[#1B6FA8] uppercase">
                SELECTED EXHIBITION · 03 PROJECTS
              </p>
              <h2 className="mt-3 max-w-[18ch] font-display text-3xl font-bold leading-[1.02] tracking-[-0.03em] text-[#061A36] uppercase sm:text-5xl lg:text-6xl">
                THREE WORLDS.{' '}
                <span className="font-serif font-normal italic text-[#1E79B8] normal-case">
                  Zero templates.
                </span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#244564] sm:text-base">
              Each project below was built from scratch with its own visual identity — from
              nocturnal Mediterranean dining to sunlit Italian craft to scroll-baked storytelling.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3 lg:mt-16 lg:gap-8">
            {PREVIEW_WORLDS.map((world, idx) => (
              <button
                key={world.id}
                type="button"
                onClick={() => onJumpToProject(world.id)}
                data-cursor={`ROOM ${world.number}`}
                className="nf-triptych-card group relative flex flex-col overflow-hidden border border-white bg-white/90 text-left shadow-[0_22px_54px_-28px_rgba(7,30,61,0.22)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_68px_-24px_rgba(27,111,168,0.3)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[4/5]">
                  <img
                    src={world.image}
                    alt={`${world.name} — ${world.subtitle} preview`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#04152D]/70 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-45"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-3.5 top-3.5 rounded-full bg-white/92 px-3 py-1 font-mono text-[9.5px] font-medium tracking-[0.22em] text-[#061A36]"
                  >
                    {world.number}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-3 p-5">
                  <div>
                    <span className="block font-display text-xl font-bold tracking-[0.03em] text-[#061A36] uppercase sm:text-2xl">
                      {world.name}
                    </span>
                    <span className="mt-0.5 block font-serif text-base italic text-[#31587A]">
                      {world.subtitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: world.tint }}
                      aria-hidden="true"
                    />
                    <ArrowUpRight
                      className="h-4 w-4 text-[#1B6FA8] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </div>
                <span className="sr-only">Jump to project {idx + 1}: {world.name}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
