import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Minus, Plus, ShoppingBag } from 'lucide-react';
import { PROJECTS, type ProjectItem } from '@/config/projects';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface FornoWorldProps {
  onExploreLive: (project: ProjectItem) => void;
  onViewDetails: (project: ProjectItem) => void;
}

interface FornoSamplePie {
  id: string;
  name: string;
  italianNote: string;
  ingredients: string;
  priceMedium: number;
  priceLarge: number;
  image: string;
}

const FORNO_PIES: FornoSamplePie[] = [
  {
    id: 'margherita',
    name: 'Margherita',
    italianNote: 'A timeless classic',
    ingredients: 'San Marzano tomato, fresh mozzarella, basil, extra virgin olive oil',
    priceMedium: 14,
    priceLarge: 19,
    image: '/media/forno/margherita.webp',
  },
  {
    id: 'diavola',
    name: 'Diavola',
    italianNote: 'A little heat',
    ingredients: 'Tomato sauce, mozzarella, spicy salami, finishing drizzle of chili oil',
    priceMedium: 18,
    priceLarge: 23,
    image: '/media/forno/diavola.webp',
  },
  {
    id: 'formaggi',
    name: 'Quattro Formaggi',
    italianNote: 'Cheese lovers, rejoice',
    ingredients: 'Mozzarella, gorgonzola, parmesan, fontina — rich, creamy and golden',
    priceMedium: 19,
    priceLarge: 24,
    image: '/media/forno/formaggi.webp',
  },
  {
    id: 'prosciutto',
    name: 'Prosciutto e Funghi',
    italianNote: 'A match made in Italy',
    ingredients: 'Mozzarella, delicate prosciutto, earthy mushrooms, fresh herbs',
    priceMedium: 19,
    priceLarge: 24,
    image: '/media/forno/prosciutto.webp',
  },
];

export function FornoWorld({ onExploreLive, onViewDetails }: FornoWorldProps) {
  const project = PROJECTS.forno;
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const [shotIndex, setShotIndex] = useState(0);
  const [selectedPieIndex, setSelectedPieIndex] = useState(0);
  const [pieSize, setPieSize] = useState<'M' | 'L'>('M');
  const [demoBag, setDemoBag] = useState<Record<string, number>>({ margherita: 1 });

  const activeShot = project.desktopShots[shotIndex] ?? project.desktopShots[0];
  const selectedPie = FORNO_PIES[selectedPieIndex] ?? FORNO_PIES[0];

  const adjustBag = (pieId: string, delta: number) => {
    setDemoBag((prev) => {
      const next = Math.max(0, (prev[pieId] ?? 0) + delta);
      if (next === 0) {
        const copy = { ...prev };
        delete copy[pieId];
        return copy;
      }
      return { ...prev, [pieId]: next };
    });
  };

  const bagCount = Object.values(demoBag).reduce((sum, n) => sum + n, 0);
  const bagSubtotal = FORNO_PIES.reduce((sum, pie) => {
    const qty = demoBag[pie.id] ?? 0;
    const unit = pieSize === 'M' ? pie.priceMedium : pie.priceLarge;
    return sum + qty * unit;
  }, 0);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.forno-reveal',
        { y: 32, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="project-forno"
      ref={sectionRef}
      data-chapter="project-forno"
      data-surface="light"
      className="relative overflow-hidden bg-[#FBF7F0] text-[#231F1E]"
    >
      {/* Crisp Italian Broadsheet Top Rule */}
      <div className="h-1.5 w-full bg-gradient-to-r from-[#2E5E44] via-[#FBF7F0] to-[#C63D2F]" aria-hidden="true" />

      <div className="mx-auto max-w-[1480px] px-5 pb-16 pt-24 sm:px-8 sm:pt-28 lg:pb-28 lg:pt-32">
        {/* Broadsheet Masthead Header */}
        <div className="forno-reveal border-y-2 border-[#231F1E] py-4">
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] tracking-[0.24em] uppercase">
            <div className="flex items-center gap-3">
              <span className="bg-[#C63D2F] px-2.5 py-1 font-medium text-[#FBF7F0]">
                PROJECT {project.number}
              </span>
              <span className="text-[#2E5E44] font-medium">{project.category}</span>
            </div>
            <span className="border border-[#231F1E]/25 px-2.5 py-1 text-[#231F1E]/75">
              {project.conceptBadge}
            </span>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-6">
              <h2 className="font-display text-[clamp(3rem,7.2vw,6.2rem)] font-extrabold leading-[0.88] tracking-[-0.04em] text-[#231F1E] uppercase">
                {project.name}
                <span className="text-[#C63D2F]">.</span>
              </h2>
            </div>
            <div className="lg:col-span-6 lg:pb-1">
              <p className="font-serif text-xl italic text-[#2E5E44] sm:text-2xl">
                “{project.tagline}”
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#231F1E]/80 sm:text-base">
                {project.shortDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Primary Visual Stage: Real Website Screenshots + Mobile Preview */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Desktop Real Screenshots with Italian Editorial Tabs */}
          <div className="forno-reveal lg:col-span-8">
            <div className="border-2 border-[#231F1E] bg-[#FFFFFF] shadow-[10px_10px_0_0_#2E5E44]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#231F1E]/15 bg-[#F4EDE1] px-4 py-3">
                <span className="font-mono text-[10px] font-medium tracking-[0.22em] text-[#2E5E44] uppercase">
                  LIVE SITE CAPTURE · DESKTOP
                </span>
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="FORNO desktop views">
                  {project.desktopShots.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === shotIndex}
                      onClick={() => setShotIndex(idx)}
                      className={`min-h-[34px] px-2.5 font-mono text-[10px] tracking-[0.16em] uppercase transition-colors ${
                        idx === shotIndex
                          ? 'bg-[#C63D2F] text-[#FBF7F0] font-medium'
                          : 'text-[#231F1E]/75 hover:bg-[#231F1E]/10'
                      }`}
                    >
                      {shot.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#FBF7F0]">
                {project.desktopShots.map((shot, idx) => (
                  <img
                    key={shot.id}
                    src={shot.src}
                    alt={`FORNO website screenshot — ${shot.label}`}
                    loading="lazy"
                    aria-hidden={idx !== shotIndex}
                    className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${
                      idx === shotIndex ? 'z-10 opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-[#231F1E]/15 px-4 py-3 text-xs text-[#231F1E]/80">
                <p>{activeShot.caption}</p>
                <span className="shrink-0 font-mono text-[10px] font-medium tracking-[0.2em] text-[#C63D2F]">
                  {shotIndex + 1}/{project.desktopShots.length}
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Real Screenshot Frame + Actions */}
          <div className="forno-reveal flex flex-col justify-between gap-6 lg:col-span-4">
            <div className="mx-auto w-full max-w-[290px] border-2 border-[#231F1E] bg-[#231F1E] p-2 shadow-[8px_8px_0_0_#C63D2F]">
              <div className="flex items-center justify-between px-2 pb-2 pt-1 font-mono text-[9px] tracking-[0.22em] text-[#FBF7F0]/80 uppercase">
                <span>FORNO MOBILE</span>
                <span className="text-[#FBF7F0]">390PX</span>
              </div>
              <div className="aspect-[390/844] overflow-hidden bg-[#FBF7F0]">
                <img
                  src={project.mobileShots[0]?.src}
                  alt="FORNO mobile website hero and ordering layout"
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onExploreLive(project)}
                data-cursor="LIVE"
                className="group inline-flex min-h-[52px] w-full items-center justify-center gap-3 bg-[#2E5E44] px-6 font-mono text-[11px] font-medium tracking-[0.22em] text-[#FBF7F0] uppercase transition-colors hover:bg-[#C63D2F]"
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
                className="inline-flex min-h-[52px] w-full items-center justify-center gap-3 border-2 border-[#231F1E] bg-transparent px-6 font-mono text-[11px] font-medium tracking-[0.22em] text-[#231F1E] uppercase transition-colors hover:bg-[#231F1E] hover:text-[#FBF7F0]"
              >
                <span>Project Details</span>
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Menu & Ordering Demonstration Strip */}
        <div className="forno-reveal mt-16 border-2 border-[#231F1E] bg-[#FFFFFF] p-5 sm:p-8 lg:mt-20">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#231F1E]/15 pb-5">
            <div>
              <p className="font-mono text-[10px] font-medium tracking-[0.24em] text-[#C63D2F] uppercase">
                INTERACTION STUDY · CIRCULAR MENU & DEMO BAG
              </p>
              <h3 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-[#231F1E] uppercase sm:text-3xl">
                Try FORNO’s Menu & Ordering Flow
              </h3>
            </div>
            <div className="flex items-center gap-3 border border-[#2E5E44]/35 bg-[#F4EDE1] px-4 py-2">
              <ShoppingBag className="h-4 w-4 text-[#2E5E44]" aria-hidden="true" />
              <span className="font-mono text-xs font-medium tracking-[0.14em] text-[#231F1E]">
                {bagCount} {bagCount === 1 ? 'PIE' : 'PIES'} · ${bagSubtotal}
              </span>
              <span className="font-mono text-[9px] tracking-[0.18em] text-[#2E5E44] uppercase">
                DEMO
              </span>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Circular Wood-Fired Pizza Visual */}
            <div className="flex flex-col items-center lg:col-span-5">
              <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-dashed border-[#2E5E44]/40"
                />
                {FORNO_PIES.map((pie, idx) => (
                  <img
                    key={pie.id}
                    src={pie.image}
                    alt={`${pie.name} overhead pizza photography`}
                    loading="lazy"
                    aria-hidden={idx !== selectedPieIndex}
                    className={`absolute h-56 w-56 rounded-full object-cover shadow-[0_24px_45px_-20px_rgba(35,31,30,0.45)] transition-all duration-500 sm:h-64 sm:w-64 ${
                      idx === selectedPieIndex
                        ? 'z-10 rotate-0 scale-100 opacity-100'
                        : 'pointer-events-none -rotate-6 scale-95 opacity-0'
                    }`}
                  />
                ))}
              </div>
              <span className="mt-3 font-serif text-lg italic text-[#C63D2F]">
                {selectedPie.italianNote}
              </span>
            </div>

            {/* Selector + Live Quantity Control */}
            <div className="lg:col-span-7">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {FORNO_PIES.map((pie, idx) => (
                  <button
                    key={pie.id}
                    type="button"
                    onClick={() => setSelectedPieIndex(idx)}
                    className={`min-h-[44px] border px-3 py-2 text-left font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                      idx === selectedPieIndex
                        ? 'border-[#C63D2F] bg-[#C63D2F] text-[#FBF7F0] font-medium'
                        : 'border-[#231F1E]/20 bg-[#FBF7F0] text-[#231F1E] hover:border-[#231F1E]'
                    }`}
                  >
                    {pie.name.split(' ')[0]}
                  </button>
                ))}
              </div>

              <div className="mt-6 border-t border-[#231F1E]/15 pt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="font-display text-2xl font-bold uppercase text-[#231F1E]">
                    {selectedPie.name}
                  </h4>
                  <span className="font-mono text-lg font-medium text-[#2E5E44]">
                    ${pieSize === 'M' ? selectedPie.priceMedium : selectedPie.priceLarge}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#231F1E]/75">
                  {selectedPie.ingredients}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-4">
                  {/* Size toggle */}
                  <div className="inline-flex border border-[#231F1E]/25 bg-[#FBF7F0]" role="group" aria-label="Pizza size">
                    {(['M', 'L'] as const).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setPieSize(sz)}
                        aria-pressed={pieSize === sz}
                        className={`min-h-[44px] px-4 font-mono text-xs tracking-[0.18em] uppercase transition-colors ${
                          pieSize === sz
                            ? 'bg-[#231F1E] text-[#FBF7F0]'
                            : 'text-[#231F1E] hover:bg-[#231F1E]/10'
                        }`}
                      >
                        {sz === 'M' ? '12" Medium' : '16" Large'}
                      </button>
                    ))}
                  </div>

                  {/* Quantity stepper */}
                  <div className="inline-flex items-center border border-[#231F1E]/25 bg-[#FBF7F0]">
                    <button
                      type="button"
                      onClick={() => adjustBag(selectedPie.id, -1)}
                      aria-label={`Remove one ${selectedPie.name}`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center text-[#231F1E] transition-colors hover:bg-[#231F1E] hover:text-[#FBF7F0]"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-[40px] text-center font-mono text-sm font-medium">
                      {demoBag[selectedPie.id] ?? 0}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustBag(selectedPie.id, 1)}
                      aria-label={`Add one ${selectedPie.name}`}
                      className="flex min-h-[44px] min-w-[44px] items-center justify-center bg-[#2E5E44] text-[#FBF7F0] transition-colors hover:bg-[#C63D2F]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <p className="mt-4 font-mono text-[10px] tracking-[0.18em] text-[#231F1E]/55 uppercase">
                  Sample interaction preview · Fictional concept pizzeria, no real orders placed.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
