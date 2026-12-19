import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Monitor, Smartphone } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '@/config/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface AegeanWorldProps {
  onExploreLive: (project: ProjectItem) => void;
  onViewDetails: (project: ProjectItem) => void;
}

const ATMOSPHERE_FRAMES = [
  { src: '/media/aegean/octopus.jpg', label: 'CHARGRILLED OCTOPUS' },
  { src: '/media/aegean/terrace.jpg', label: 'COASTAL TERRACE' },
  { src: '/media/aegean/moussaka.jpg', label: 'HERITAGE KITCHEN' },
];

export function AegeanWorld({ onExploreLive, onViewDetails }: AegeanWorldProps) {
  const project = PROJECTS.aegean;
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const [desktopIndex, setDesktopIndex] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);

  const activeDesktop = project.desktopShots[desktopIndex] ?? project.desktopShots[0];
  const activeMobile = project.mobileShots[mobileIndex] ?? project.mobileShots[0];

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      gsap.fromTo(
        '.aegean-reveal',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
          },
        }
      );

      mm.add('(min-width: 1024px)', () => {
        gsap.to('.aegean-banner-img', {
          yPercent: 12,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: '.aegean-banner',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        });

        gsap.to('.aegean-mobile-float', {
          yPercent: -11,
          ease: 'none',
          scrollTrigger: {
            trigger: '.aegean-stage',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="project-aegean"
      ref={sectionRef}
      data-chapter="project-aegean"
      data-surface="dark"
      className="relative overflow-hidden bg-[#1B2520] text-[#F4F3ED]"
    >
      {/* Subtle forest-green ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_12%,rgba(38,61,50,0.85),transparent_52%),radial-gradient(circle_at_88%_78%,rgba(132,149,129,0.14),transparent_48%)]"
      />

      {/* Full-Bleed Architectural Opening Band */}
      <div className="aegean-banner relative min-h-[54svh] w-full overflow-hidden border-y border-[#F4F3ED]/12 sm:min-h-[62svh]">
        <img
          src="/media/aegean/hero.jpg"
          alt="AEGEAN Greek dining atmosphere with chargrilled octopus on dark stone"
          loading="lazy"
          className="aegean-banner-img absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#1B2520] via-[#1B2520]/55 to-[#080D2C]/80"
        />

        <div className="relative z-10 mx-auto flex min-h-[54svh] max-w-[1480px] flex-col justify-between px-5 pb-12 pt-24 sm:min-h-[62svh] sm:px-8 sm:pb-16 sm:pt-28">
          <div className="aegean-reveal flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="whitespace-nowrap border border-[#849581]/50 bg-[#1B2520]/70 px-3 py-1 font-mono text-[10px] tracking-[0.26em] text-[#849581] uppercase backdrop-blur-sm">
                PROJECT {project.number}
              </span>
              <span className="font-mono text-[10px] tracking-[0.24em] text-[#F4F3ED]/75 uppercase">
                {project.category}
              </span>
            </div>
            <span className="border border-[#F4F3ED]/20 bg-[#1B2520]/65 px-3 py-1 font-mono text-[10px] tracking-[0.22em] text-[#F4F3ED]/80 uppercase backdrop-blur-sm">
              {project.conceptBadge}
            </span>
          </div>

          <div className="aegean-reveal mt-16 max-w-4xl">
            <p className="font-serif text-lg italic text-[#849581] sm:text-2xl">
              {project.tagline}
            </p>
            <h2 className="mt-2 font-serif text-[clamp(3.6rem,13vw,9.5rem)] font-normal leading-[0.88] tracking-[0.04em] text-[#F4F3ED] uppercase">
              {project.name}
            </h2>
          </div>
        </div>
      </div>

      {/* Main Exhibition Stage — Layered Desktop + Mobile Real Screenshots */}
      <div className="aegean-stage relative z-10 mx-auto max-w-[1480px] px-5 py-14 sm:px-8 lg:py-24">
        {/* Editorial Intro & Actions Row */}
        <div className="aegean-reveal grid grid-cols-1 gap-8 border-b border-[#F4F3ED]/12 pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="font-mono text-[10px] tracking-[0.26em] text-[#849581] uppercase">
              PALETTE · FOREST GREEN / CHARCOAL STONE / MUTED SAGE
            </p>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#F4F3ED]/85 sm:text-lg">
              {project.shortDescription}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:col-span-6 lg:justify-end">
            <button
              type="button"
              onClick={() => onExploreLive(project)}
              data-cursor="LIVE"
              className="group inline-flex min-h-[50px] items-center justify-center gap-3 bg-[#F4F3ED] px-7 font-mono text-[11px] font-medium tracking-[0.22em] text-[#1B2520] uppercase transition-colors hover:bg-[#849581] hover:text-[#1B2520]"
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
              className="inline-flex min-h-[50px] items-center justify-center gap-3 border border-[#849581]/55 px-7 font-mono text-[11px] font-medium tracking-[0.22em] text-[#F4F3ED] uppercase transition-colors hover:border-[#F4F3ED] hover:bg-[#263D32]"
            >
              <span>Project Details</span>
            </button>
          </div>
        </div>

        {/* Layered Desktop + Overlapping Mobile Showcase */}
        <div className="mt-12 grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Primary Desktop Real Screenshot Stage */}
          <div className="aegean-reveal lg:col-span-8">
            <div className="border border-[#F4F3ED]/16 bg-[#252A26] shadow-[0_32px_90px_-30px_rgba(0,0,0,0.75)]">
              {/* Minimal Architectural Browser Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4F3ED]/12 bg-[#1D221E] px-4 py-3">
                <div className="flex items-center gap-2 text-[#849581]">
                  <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="font-mono text-[10px] tracking-[0.22em] uppercase">
                    DESKTOP VIEW · 1440 × 900
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="AEGEAN desktop screens">
                  {project.desktopShots.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === desktopIndex}
                      onClick={() => setDesktopIndex(idx)}
                      className={`min-h-[34px] px-2.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                        idx === desktopIndex
                          ? 'bg-[#849581] text-[#1B2520] font-medium'
                          : 'text-[#F4F3ED]/70 hover:bg-[#F4F3ED]/10 hover:text-[#F4F3ED]'
                      }`}
                    >
                      {shot.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Real Screenshot Frame — Pre-stacked for zero-flicker tab switching */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#252A26]">
                {project.desktopShots.map((shot, idx) => (
                  <img
                    key={shot.id}
                    src={shot.src}
                    alt={`AEGEAN desktop screenshot — ${shot.label}`}
                    loading="lazy"
                    aria-hidden={idx !== desktopIndex}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${
                      idx === desktopIndex ? 'z-10 opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-[#F4F3ED]/12 px-4 py-3 text-xs text-[#F4F3ED]/75">
                <p>{activeDesktop.caption}</p>
                <span className="shrink-0 font-mono text-[10px] tracking-[0.2em] text-[#849581]">
                  0{desktopIndex + 1} / 0{project.desktopShots.length}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Preview Column (Parallax on Desktop, Clean Stacked on Mobile) */}
          <div className="aegean-mobile-float aegean-reveal flex flex-col items-center lg:col-span-4 lg:mt-10 lg:items-end">
            <div className="w-full max-w-[300px] border border-[#849581]/40 bg-[#181E1A] p-2.5 shadow-[0_36px_80px_-25px_rgba(0,0,0,0.85)]">
              <div className="flex items-center justify-between px-2 pb-2.5 pt-1">
                <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.22em] text-[#849581] uppercase">
                  <Smartphone className="h-3 w-3" aria-hidden="true" />
                  390PX MOBILE
                </span>
                <div className="flex gap-1" role="tablist" aria-label="AEGEAN mobile screens">
                  {project.mobileShots.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === mobileIndex}
                      onClick={() => setMobileIndex(idx)}
                      className={`min-h-[28px] px-2 font-mono text-[9px] tracking-[0.16em] uppercase transition-colors ${
                        idx === mobileIndex
                          ? 'bg-[#F4F3ED] text-[#1B2520] font-medium'
                          : 'text-[#F4F3ED]/65 hover:text-[#F4F3ED]'
                      }`}
                    >
                      {idx === 0 ? 'Hero' : 'Menu'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative aspect-[390/844] w-full overflow-hidden border border-[#F4F3ED]/10 bg-[#252A26]">
                {project.mobileShots.map((shot, idx) => (
                  <img
                    key={shot.id}
                    src={shot.src}
                    alt={`AEGEAN mobile screenshot — ${shot.label}`}
                    loading="lazy"
                    aria-hidden={idx !== mobileIndex}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${
                      idx === mobileIndex ? 'z-10 opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="mt-4 max-w-[300px] text-center text-xs leading-relaxed text-[#F4F3ED]/70 lg:text-right">
              {activeMobile.caption}
            </p>
          </div>
        </div>

        {/* Photographic Material Strip & Identity Swatches */}
        <div className="aegean-reveal mt-14 grid grid-cols-1 gap-4 border-t border-[#F4F3ED]/12 pt-10 sm:grid-cols-3 lg:mt-20">
          {ATMOSPHERE_FRAMES.map((frame) => (
            <figure key={frame.label} className="group overflow-hidden border border-[#F4F3ED]/10 bg-[#263D32]/30">
              <div className="aspect-[16/10] overflow-hidden">
                <img
                  src={frame.src}
                  alt={`AEGEAN real photography — ${frame.label}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <figcaption className="flex items-center justify-between px-3.5 py-2.5 font-mono text-[10px] tracking-[0.22em] text-[#849581] uppercase">
                <span>{frame.label}</span>
                <span className="text-[#F4F3ED]/50">AEGEAN ARCHIVE</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
