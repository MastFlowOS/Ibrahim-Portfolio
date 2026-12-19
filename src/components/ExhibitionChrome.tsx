import { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { CHAPTERS, STUDIO } from '@/config/studio';

interface ExhibitionChromeProps {
  activeChapterId: string;
  isLightSurface: boolean;
  progressBarRef: React.RefObject<HTMLDivElement | null>;
  onJumpTo: (sectionId: string) => void;
}

export function ExhibitionChrome({
  activeChapterId,
  isLightSurface,
  progressBarRef,
  onJumpTo,
}: ExhibitionChromeProps) {
  const [indexOpen, setIndexOpen] = useState(false);

  const currentChapter = CHAPTERS.find((c) => c.id === activeChapterId) ?? CHAPTERS[0];

  useEffect(() => {
    if (!indexOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIndexOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [indexOpen]);

  const handleNavigate = (id: string) => {
    setIndexOpen(false);
    onJumpTo(id);
  };

  return (
    <>
      {/* Top scroll progress glacier-ice hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-50 h-[2px] bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full origin-left bg-gradient-to-r from-[#7BD3FA] via-[#FFFFFF] to-[#C8A96A] will-change-transform"
          style={{ transform: 'scaleX(0.015)' }}
        />
      </div>

      {/* Minimal, borderless luxury architectural header */}
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-colors duration-500 ${
          isLightSurface ? 'text-[#0B223D]' : 'text-[#F5F9FC]'
        }`}
      >
        <div className="mx-auto flex max-w-[1480px] items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
          {/* Sculptural NORTHFRAME Polar Star Mark + Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('entrance')}
            data-cursor="TOP"
            className="group flex min-h-[42px] items-center gap-2.5 text-left"
            aria-label="NORTHFRAME DESIGNS — Back to entrance"
          >
            <img
              src="/media/brand/northframe-mark.png"
              alt=""
              aria-hidden="true"
              className={`h-7 w-7 shrink-0 object-contain transition-transform duration-500 group-hover:scale-110 sm:h-8 sm:w-8 ${
                isLightSurface
                  ? 'drop-shadow-[0_1px_4px_rgba(4,21,45,0.38)]'
                  : 'drop-shadow-[0_0_12px_rgba(200,169,106,0.3)]'
              }`}
            />
            <span className="font-display text-xs font-bold tracking-[0.28em] uppercase sm:text-[13px]">
              {STUDIO.shortName}
            </span>
          </button>

          {/* Center quiet room pill (desktop) */}
          <div
            aria-live="polite"
            className={`hidden items-center gap-2.5 rounded-full border px-4 py-1.5 transition-colors duration-500 md:flex lg:backdrop-blur-md ${
              isLightSurface
                ? 'border-[#0B223D]/12 bg-white/80 text-[#0B223D]'
                : 'border-white/14 bg-[#04152D]/50 text-[#F5F9FC]'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#7BD3FA]" aria-hidden="true" />
            <span
              className={`font-mono text-[9.5px] tracking-[0.24em] ${
                isLightSurface ? 'text-[#1D6FA5]' : 'text-[#9EDBFF]'
              }`}
            >
              {currentChapter.code}
            </span>
            <span className="h-2.5 w-px bg-current opacity-20" aria-hidden="true" />
            <span className="font-mono text-[9.5px] tracking-[0.24em] uppercase">
              {currentChapter.label}
            </span>
          </div>

          {/* Right sleek rounded Index pill */}
          <button
            type="button"
            onClick={() => setIndexOpen(true)}
            data-cursor="INDEX"
            aria-expanded={indexOpen}
            aria-controls="exhibition-index-drawer"
            className={`group flex min-h-[40px] items-center gap-2.5 rounded-full border px-4 py-1.5 transition-all duration-300 lg:backdrop-blur-md ${
              isLightSurface
                ? 'border-[#0B223D]/18 bg-white/88 text-[#0B223D] hover:border-[#0B223D] hover:bg-[#0B223D] hover:text-white'
                : 'border-white/18 bg-[#04152D]/65 text-[#F5F9FC] hover:border-[#9EDBFF] hover:text-[#9EDBFF]'
            }`}
          >
            <span className="font-mono text-[9.5px] font-medium tracking-[0.24em] uppercase">
              INDEX
            </span>
            <span className="flex flex-col gap-1" aria-hidden="true">
              <span className="block h-px w-3.5 bg-current transition-transform duration-300 group-hover:translate-x-0.5" />
              <span className="block h-px w-2 bg-current transition-all duration-300 group-hover:w-3.5" />
            </span>
          </button>
        </div>
      </header>

      {/* Full-screen Exhibition Index overlay */}
      {indexOpen ? (
        <div
          id="exhibition-index-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Exhibition Index"
          className="fixed inset-0 z-[70] flex flex-col justify-between overflow-y-auto bg-gradient-to-b from-[#04152D] via-[#071F3F] to-[#04152D] text-[#F5F9FC]"
        >
          <div className="nf-ice-grid pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between border-b border-white/12 px-5 py-5 sm:px-10">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] tracking-[0.28em] text-[#9EDBFF] uppercase">
                EXHIBITION DIRECTORY
              </span>
              <span className="hidden font-mono text-[10px] tracking-[0.22em] text-[#A9C4DC] sm:inline">
                / 06 ROOMS
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIndexOpen(false)}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-white/20 px-4 font-mono text-[10px] tracking-[0.24em] uppercase transition-colors hover:border-[#9EDBFF] hover:text-[#9EDBFF]"
            >
              <span>CLOSE</span>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Exhibition rooms"
            className="relative z-10 mx-auto my-auto w-full max-w-[1440px] px-5 py-8 sm:px-10"
          >
            <ol className="divide-y divide-white/10 border-y border-white/10">
              {CHAPTERS.map((chapter) => {
                const isCurrent = chapter.id === activeChapterId;
                return (
                  <li key={chapter.id}>
                    <button
                      type="button"
                      onClick={() => handleNavigate(chapter.id)}
                      className="group flex w-full items-baseline justify-between gap-4 py-5 text-left transition-colors hover:text-[#9EDBFF] sm:py-6"
                    >
                      <div className="flex items-baseline gap-4 sm:gap-8">
                        <span className="font-mono text-xs tracking-[0.24em] text-[#7BD3FA]">
                          {chapter.code}
                        </span>
                        <span className="font-display text-2xl font-bold tracking-[-0.02em] uppercase sm:text-5xl">
                          {chapter.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="hidden font-serif text-lg italic text-[#A9C4DC] transition-colors group-hover:text-white sm:inline">
                          {chapter.subtitle}
                        </span>
                        {isCurrent ? (
                          <span className="font-mono text-[10px] tracking-[0.22em] text-[#9EDBFF] uppercase">
                            HERE
                          </span>
                        ) : (
                          <ArrowUpRight
                            className="h-5 w-5 text-[#A9C4DC] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#9EDBFF]"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-white/12 px-5 py-5 sm:px-10">
            <p className="font-mono text-[10px] tracking-[0.24em] text-[#A9C4DC] uppercase">
              {STUDIO.descriptorTop} · {STUDIO.descriptorBottom}
            </p>
            <a
              href={STUDIO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-white uppercase transition-colors hover:text-[#9EDBFF]"
            >
              <span>INSTAGRAM {STUDIO.instagramHandle}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      ) : null}
    </>
  );
}
