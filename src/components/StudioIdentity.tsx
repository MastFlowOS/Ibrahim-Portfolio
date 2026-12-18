import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GlacierAtmosphere } from '@/components/GlacierAtmosphere';

gsap.registerPlugin(ScrollTrigger);

const PRINCIPLES = [
  {
    code: '01',
    title: 'DIRECTION',
    body: 'Every site starts with a clear visual world — palette, typography, and rhythm shaped around the brand instead of a template.',
  },
  {
    code: '02',
    title: 'INTERACTION',
    body: 'Motion should explain, invite, and reward curiosity. From tactile menus to scroll-driven scenes, every movement has a reason.',
  },
  {
    code: '03',
    title: 'CRAFT',
    body: 'Clean frontend engineering, responsive mobile-first layouts, and real performance so bold ideas feel effortless on every screen.',
  },
];

export function StudioIdentity() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.studio-reveal',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="studio"
      ref={sectionRef}
      data-chapter="studio"
      data-surface="light"
      className="relative overflow-hidden bg-gradient-to-b from-[#F4FAFF] via-[#E4F3FC] to-[#CFE9F9] text-[#061A36]"
    >
      {/* Luminous White & Glacier-Blue Ice Field Backdrop */}
      <img
        src="/media/glacier/studio-ice-field.jpg"
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom opacity-85"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F5FAFF]/92 via-[#E7F4FD]/68 to-[#D2ECFA]/35"
      />

      {/* Light frost motes drifting across the sunlit glacier vista */}
      <div className="pointer-events-none absolute inset-0 z-[2]">
        <GlacierAtmosphere snowCount={38} tone="light" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1480px] px-5 pb-28 pt-24 sm:px-8 sm:pt-28 lg:pb-40 lg:pt-36">
        <div className="studio-reveal flex items-center justify-between gap-4 border-t border-[#1D6FA5]/30 pt-6">
          <span className="font-mono text-[10px] font-medium tracking-[0.28em] text-[#15639B] uppercase">
            04 · STUDIO IDENTITY
          </span>
          <span className="font-mono text-[10px] tracking-[0.24em] text-[#2F597D] uppercase">
            NORTHFRAME DESIGNS
          </span>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-12 lg:items-end">
          <div className="studio-reveal lg:col-span-8">
            <h2 className="max-w-[15ch] font-display text-[clamp(2.35rem,7.2vw,5.4rem)] font-bold leading-[0.96] tracking-[-0.03em] text-[#061A36] uppercase">
              WE BELIEVE THE INTERNET CAN BE{' '}
              <em className="font-serif font-normal italic text-[#1B75B4] normal-case">
                More Interesting.
              </em>
            </h2>
          </div>

          <div className="studio-reveal space-y-4 lg:col-span-4">
            <p className="text-base leading-relaxed font-medium text-[#0B2647] sm:text-lg">
              Northframe is an independent digital studio building thoughtful websites and
              interactive digital experiences.
            </p>
            <p className="text-sm leading-relaxed text-[#274B6E] sm:text-base">
              Most websites look like they came off the same conveyor belt. We take the slower
              route — pairing distinctive art direction with responsive, well-engineered code so a
              brand actually stays in someone’s mind after they close the tab.
            </p>
          </div>
        </div>

        {/* Frosted Crystalline Architectural Ledger */}
        <div className="mt-16 grid grid-cols-1 divide-y divide-[#1D6FA5]/20 border-y border-[#1D6FA5]/25 bg-white/88 lg:bg-white/62 lg:backdrop-blur-md md:grid-cols-3 md:divide-x md:divide-y-0 lg:mt-24">
          {PRINCIPLES.map((item) => (
            <div key={item.code} className="studio-reveal p-7 sm:p-9">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium tracking-[0.26em] text-[#1B75B4]">
                  {item.code}
                </span>
                <span className="h-px w-10 bg-[#1B75B4]/40" aria-hidden="true" />
              </div>
              <h3 className="mt-6 font-display text-xl font-bold tracking-[0.06em] text-[#061A36] uppercase">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#25496B] sm:text-base">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
