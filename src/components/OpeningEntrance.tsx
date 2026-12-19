import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, ShieldAlert, Sparkles } from 'lucide-react';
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
    y: 330,
    diameter: 360,
  });

  const [portalStatus, setPortalStatus] = useState<PortalStatusLine>({
    badge: 'EXHIBIT 00 · 400-YR GLACIER SEAL',
    tone: 'ice',
    text: 'Fragile pressurized arctic glass above. Whatever you do, please don’t tap it.',
  });

  // Sub-pixel lock: keeps PolarCompass concentrically inside the carved ice-and-gold ring across all viewports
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
          scale: 1.1,
          yPercent: -3,
          ease: 'none',
          scrollTrigger: {
            trigger: '#entrance',
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });

        const portalTl = gsap.timeline({
          scrollTrigger: {
            trigger: transitionRef.current,
            start: 'top 78%',
            end: 'top 18%',
            scrub: 0.6,
          },
        });

        portalTl
          .fromTo(
            '.nf-portal-word-left',
            { xPercent: 0, opacity: 0.12 },
            { xPercent: -18, opacity: 0.05, duration: 1, ease: 'none' },
            0
          )
          .fromTo(
            '.nf-portal-word-right',
            { xPercent: 0, opacity: 0.12 },
            { xPercent: 18, opacity: 0.05, duration: 1, ease: 'none' },
            0
          )
          .fromTo(
            '.nf-triptych-card',
            { y: 42, opacity: 0.15, scale: 0.96 },
            { y: 0, opacity: 1, scale: 1, stagger: 0.1, duration: 0.75, ease: 'power2.out' },
            0.1
          );
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div ref={rootRef}>
      {/* ================================================================
          ACT 00: THE ENTRANCE — SCULPTURAL GLACIER & ANTI-BORING COMPASS
         ================================================================ */}
      <section
        id="entrance"
        data-chapter="entrance"
        data-surface="dark"
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#031024] text-[#F5F9FC]"
      >
        {/* Top-Anchored Sculptural Ice Portal Stage + Concentric Interactive Compass */}
        <div
          ref={portalStageRef}
          className="nf-glacier-stage-wrap absolute inset-x-0 top-[44px] h-[51svh] overflow-hidden sm:top-[28px] sm:h-[58svh] lg:top-0 lg:h-[74%]"
        >
          <img
            src="/media/glacier/hero-portal.jpg"
            alt=""
            aria-hidden="true"
            fetchPriority="high"
            className="pointer-events-none h-full w-full object-cover object-center"
          />

          {/* Subtle luminous glacier-blue aurora sheen (desktop only) */}
          <div
            aria-hidden="true"
            className="nf-aurora-drift pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_50%_45%,rgba(130,214,255,0.20),transparent_56%)] lg:block"
          />

          {/* Seamless top & bottom melt into #031024 polar mirror water */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#031024] via-[#031024]/45 to-transparent lg:h-36"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#031024] via-[#031024]/75 to-transparent lg:h-36"
          />

          {/* Live Interactive Crack-and-Shatter Glacier Glass Lens inside the ring */}
          <GlacierPortalLens
            portalBox={portalBox}
            onStatusChange={setPortalStatus}
            onJumpToProject={onJumpToProject}
          />
        </div>

        {/* Desktop Drifting Arctic Snow */}
        <div className="pointer-events-none absolute inset-0 z-[5]">
          <GlacierAtmosphere snowCount={74} tone="dark" />
        </div>

        {/* Subtle grain overlay (desktop only) */}
        <div aria-hidden="true" className="nf-grain pointer-events-none absolute inset-0 z-[6]" />

        {/* Top Exhibition Coordinate Strip */}
        <div className="pointer-events-none relative z-20 mx-auto w-full max-w-[1480px] px-5 pt-20 sm:px-8 sm:pt-22">
          <div
            className={`flex items-center justify-between gap-4 pb-2.5 ${
              entranceReady ? 'nf-hero-rise-1' : 'opacity-0'
            }`}
          >
            <span className="font-mono text-[10px] tracking-[0.22em] text-[#BEE7FF] uppercase drop-shadow-sm sm:tracking-[0.28em]">
              NORTHFRAME DESIGNS — POLAR ARCHIVE
            </span>
            <span className="hidden font-mono text-[10px] tracking-[0.26em] text-[#D7EEFF]/80 uppercase sm:inline">
              03 WORLDS · AEGEAN / FORNO / CRUMB
            </span>
          </div>
          <div className="h-px w-full bg-gradient-to-r from-transparent via-[#BEE7FF]/40 to-transparent" />
        </div>

        {/* Unobstructed Central Window for the Interactive Polar Compass */}
        <div
          className="pointer-events-none relative z-10 min-h-[41svh] sm:min-h-[44svh] lg:min-h-[50svh]"
          aria-hidden="true"
        />

        {/* Lower Editorial Deck: Witty Compass Readout + Headline + Descriptor + Scroll Cue */}
        <div className="nf-hero-copy-block relative z-20 mx-auto w-full max-w-[1480px] px-5 pb-6 sm:px-8 sm:pb-8">
          {/* Live Interactive Glacier Seal Status Bar */}
          <div
            aria-live="polite"
            className={`mb-4 inline-flex max-w-full flex-wrap items-center gap-x-3 gap-y-1 border px-3.5 py-2 transition-colors duration-300 ${
              entranceReady ? 'nf-hero-rise-1' : 'opacity-0'
            } ${
              portalStatus.tone === 'warn'
                ? 'border-[#E6B26A]/65 bg-[#1C1613]/90 text-[#FCE6C4]'
                : portalStatus.tone === 'open'
                  ? 'border-[#8EE0FF]/70 bg-[#062244]/92 text-white'
                  : 'border-[#7BD3FA]/40 bg-[#061B38]/88 text-[#E6F5FF]'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-[9.5px] font-medium tracking-[0.2em] uppercase">
              {portalStatus.tone === 'open' ? (
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#8EE0FF]" aria-hidden="true" />
              ) : (
                <ShieldAlert
                  className={`h-3.5 w-3.5 shrink-0 ${
                    portalStatus.tone === 'warn' ? 'text-[#E6B26A]' : 'text-[#7BD3FA]'
                  }`}
                  aria-hidden="true"
                />
              )}
              <span
                className={
                  portalStatus.tone === 'warn'
                    ? 'text-[#E6B26A]'
                    : portalStatus.tone === 'open'
                      ? 'text-[#8EE0FF]'
                      : 'text-[#7BD3FA]'
                }
              >
                {portalStatus.badge}
              </span>
            </span>
            <span className="hidden h-3 w-px bg-current opacity-25 sm:inline-block" aria-hidden="true" />
            <span className="font-sans text-xs leading-snug text-white/90 sm:text-[13px]">
              {portalStatus.text}
            </span>
          </div>

          <div className="mb-4">
            <h1 className="font-display text-[clamp(1.7rem,4.3vw,3.95rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[#FFFFFF] uppercase drop-shadow-[0_10px_30px_rgba(3,16,36,0.9)]">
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
          </div>

          <div className="h-px w-full bg-gradient-to-r from-[#9EDBFF]/45 via-[#FFFFFF]/18 to-[#C8A96A]/45" />

          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            {/* Required Studio Descriptor */}
            <div className={`space-y-1 ${entranceReady ? 'nf-hero-rise-3' : 'opacity-0'}`}>
              <p className="font-mono text-[10.5px] font-medium tracking-[0.26em] text-[#FFFFFF] uppercase sm:text-[11px]">
                {STUDIO.descriptorTop}
              </p>
              <p className="font-mono text-[9.5px] tracking-[0.24em] text-[#B8D9F0] uppercase sm:text-[10px]">
                {STUDIO.descriptorBottom}
              </p>
            </div>

            {/* Glacial Scroll Invitation */}
            <button
              type="button"
              onClick={onEnterExhibition}
              data-cursor="ENTER"
              className={`group inline-flex min-h-[46px] items-center gap-4 self-start text-left sm:self-end ${
                entranceReady ? 'nf-hero-rise-3' : 'opacity-0'
              }`}
            >
              <span className="flex flex-col items-start sm:items-end">
                <span className="font-mono text-[10px] tracking-[0.28em] text-[#9EDBFF] uppercase transition-colors group-hover:text-white">
                  SCROLL TO ENTER
                </span>
                <span className="mt-0.5 font-serif text-base italic text-[#D5ECFA] transition-colors group-hover:text-white">
                  Step through the ice portal
                </span>
              </span>
              <span className="relative flex h-11 w-10 items-center justify-center overflow-hidden border border-[#9EDBFF]/55 bg-[#04152D]/75 transition-colors group-hover:border-[#C8A96A]">
                <span
                  aria-hidden="true"
                  className="nf-plumb-runner absolute inset-x-1/2 top-0 h-6 w-px bg-[#9EDBFF]"
                />
                <ArrowDown
                  className="relative z-10 h-4 w-4 text-white transition-transform duration-300 group-hover:translate-y-1"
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
        className="relative min-h-[88svh] overflow-hidden bg-gradient-to-b from-[#EBF6FD] via-[#DDF0FB] to-[#CFE9F9] text-[#071E3D] lg:min-h-[100svh]"
      >
        <img
          src="/media/glacier/studio-ice-field.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F4FAFF]/90 via-[#E7F4FC]/72 to-[#CFE9F9]/55"
        />

        <div className="pointer-events-none absolute inset-0 z-[2]">
          <GlacierAtmosphere snowCount={42} tone="light" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] hidden items-center justify-between px-10 lg:flex"
        >
          <span className="nf-portal-word-left font-display text-[9vw] font-extrabold tracking-[-0.04em] text-[#1A659E]/12 select-none">
            ENTER
          </span>
          <span className="nf-portal-word-right font-display text-[9vw] font-extrabold tracking-[-0.04em] text-[#1A659E]/12 select-none">
            NORTH
          </span>
        </div>

        <div className="nf-portal-frame relative z-10 mx-auto flex min-h-[88svh] max-w-[1480px] flex-col justify-between px-5 pb-16 pt-24 sm:px-8 sm:pt-28 lg:min-h-[100svh] lg:pb-20 lg:pt-28">
          <div className="flex flex-col justify-between gap-6 border-t border-[#1D6FA5]/25 pt-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-[10px] font-medium tracking-[0.28em] text-[#1B6FA8] uppercase">
                TRANSITION · ENTER NORTHFRAME
              </p>
              <h2 className="mt-3 max-w-[18ch] font-display text-3xl font-bold leading-[1.02] tracking-[-0.03em] text-[#061A36] uppercase sm:text-5xl lg:text-6xl">
                THREE WORLDS.{' '}
                <span className="font-serif font-normal italic text-[#1E79B8] normal-case">
                  Zero templates.
                </span>
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#244564] sm:text-base">
              Step past the glacial threshold into three distinct digital environments — from
              nocturnal Mediterranean dining to sunlit Italian craft to scroll-baked storytelling.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3 lg:mt-12 lg:gap-7">
            {PREVIEW_WORLDS.map((world, idx) => (
              <button
                key={world.id}
                type="button"
                onClick={() => onJumpToProject(world.id)}
                data-cursor={`ROOM ${world.number}`}
                className="nf-triptych-card nf-corner-marks group relative flex flex-col overflow-hidden border border-[#FFFFFF]/90 bg-white/88 text-left shadow-[0_24px_60px_-28px_rgba(7,30,61,0.28)] transition-all duration-500 hover:-translate-y-1 hover:border-[#5BB8E8] hover:shadow-[0_30px_70px_-25px_rgba(27,111,168,0.34)] lg:bg-white/75 lg:backdrop-blur-md"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden sm:aspect-[4/5]">
                  <img
                    src={world.image}
                    alt={`${world.name} — ${world.subtitle} preview`}
                    loading="eager"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#04152D]/85 via-[#04152D]/15 to-transparent opacity-75 transition-opacity duration-500 group-hover:opacity-55"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-3.5 top-3.5 border border-white/45 bg-white/85 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.24em] text-[#061A36] backdrop-blur-sm"
                  >
                    ROOM {world.number}
                  </span>
                </div>

                <div className="flex items-end justify-between gap-3 p-4 sm:p-5">
                  <div>
                    <span className="block font-display text-xl font-bold tracking-[0.04em] text-[#061A36] uppercase sm:text-2xl">
                      {world.name}
                    </span>
                    <span className="mt-1 block font-serif text-base italic text-[#31587A] transition-colors group-hover:text-[#061A36]">
                      {world.subtitle}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0"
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

          <div className="mt-10 flex items-center justify-between border-b border-[#1D6FA5]/20 pb-4 font-mono text-[10px] tracking-[0.24em] text-[#2B5378] uppercase">
            <span>EXHIBITION BEGINS BELOW</span>
            <span className="font-medium text-[#0A4D80]">01 / AEGEAN ↓</span>
          </div>
        </div>
      </section>
    </div>
  );
}
