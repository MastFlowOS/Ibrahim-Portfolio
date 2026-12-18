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

      {/* Persistent minimal architectural chrome */}
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-colors duration-500 ${
          isLightSurface
            ? 'text-[#0B223D]'
            : 'text-[#F5F9FC]'
        }`}
      >
        <div className="mx-auto flex max-w-[1480px] items-center justify-between px-4 py-4 sm:px-8 sm:py-5">
          {/* Geometric NORTHFRAME Monogram */}
          <button
            type="button"
            onClick={() => handleNavigate('entrance')}
            data-cursor="TOP"
            className="group flex min-h-[44px] items-center gap-3 text-left focus-visible:outline-[#7BD3FA]"
            aria-label="NORTHFRAME DESIGNS — Back to entrance"
          >
            <span
              className={`relative flex h-8 w-8 items-center justify-center border backdrop-blur-md transition-colors duration-500 ${
                isLightSurface
                  ? 'border-[#0B223D]/25 bg-white/75'
                  : 'border-[#B8E6FF]/40 bg-[#04152D]/55'
              }`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-500 group-hover:scale-105"
              >
                <path
                  d="M6 19V5L18 19V5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-xs font-bold tracking-[0.26em] uppercase sm:text-[13px]">
                {STUDIO.shortName}
              </span>
              <span
                className={`mt-1 hidden font-mono text-[9px] tracking-[0.22em] uppercase sm:inline-block ${
                  isLightSurface ? 'text-[#0B223D]/60' : 'text-[#A9C4DC]'
                }`}
              >
                EXHIBITION 2026
              </span>
            </span>
          </button>

          {/* Center live act indicator (desktop) */}
          <div
            aria-live="polite"
            className={`hidden items-center gap-3 border px-4 py-1.5 backdrop-blur-md transition-colors duration-500 md:flex ${
              isLightSurface
                ? 'border-[#0B223D]/15 bg-white/75 text-[#0B223D]'
                : 'border-[#B8E6FF]/22 bg-[#04152D]/55 text-[#F5F9FC]'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#7BD3FA]" aria-hidden="true" />
            <span
              className={`font-mono text-[10px] tracking-[0.24em] ${
                isLightSurface ? 'text-[#1D6FA5]' : 'text-[#7BD3FA]'
              }`}
            >
              {currentChapter.code}
            </span>
            <span className="h-3 w-px bg-current opacity-20" aria-hidden="true" />
            <span className="font-mono text-[10px] tracking-[0.24em] uppercase">
              {currentChapter.label}
            </span>
          </div>

          {/* Right navigation action: Exhibition Index */}
          <button
            type="button"
            onClick={() => setIndexOpen(true)}
            data-cursor="INDEX"
            aria-expanded={indexOpen}
            aria-controls="exhibition-index-drawer"
            className={`group flex min-h-[44px] items-center gap-3 border px-3.5 py-2 transition-all duration-300 sm:px-4 lg:backdrop-blur-md ${
              isLightSurface
                ? 'border-[#0B223D]/22 bg-white/92 text-[#0B223D] hover:border-[#0B223D] hover:bg-[#0B223D] hover:text-white lg:bg-white/75'
                : 'border-[#B8E6FF]/25 bg-[#04152D]/88 text-[#F5F9FC] hover:border-[#7BD3FA] hover:text-[#7BD3FA] lg:bg-[#04152D]/55'
            }`}
          >
            <span className="font-mono text-[10px] font-medium tracking-[0.24em] uppercase">
              INDEX
            </span>
            <span className="flex flex-col gap-1" aria-hidden="true">
              <span className="block h-px w-4 bg-current transition-transform duration-300 group-hover:translate-x-0.5" />
              <span className="block h-px w-2.5 bg-current transition-all duration-300 group-hover:w-4" />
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
          <div className="nf-ice-grid pointer-events-none absolute inset-0 opacity-65" aria-hidden="true" />

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between border-b border-[#F5F3EE]/12 px-5 py-5 sm:px-10">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] tracking-[0.28em] text-[#B99A60] uppercase">
                EXHIBITION DIRECTORY
              </span>
              <span className="hidden font-mono text-[10px] tracking-[0.22em] text-[#A6A8B3] sm:inline">
                / 06 ROOMS
              </span>
            </div>
            <button
              type="button"
              onClick={() => setIndexOpen(false)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 border border-[#F5F3EE]/20 px-4 font-mono text-[10px] tracking-[0.24em] uppercase transition-colors hover:border-[#B99A60] hover:text-[#B99A60]"
            >
              <span>CLOSE</span>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav
            aria-label="Exhibition rooms"
            className="relative z-10 mx-auto my-auto w-full max-w-[1440px] px-5 py-8 sm:px-10"
          >
            <ol className="divide-y divide-[#F5F3EE]/12 border-y border-[#F5F3EE]/12">
              {CHAPTERS.map((chapter) => {
                const isCurrent = chapter.id === activeChapterId;
                return (
                  <li key={chapter.id}>
                    <button
                      type="button"
                      onClick={() => handleNavigate(chapter.id)}
                      className="group flex w-full items-baseline justify-between gap-4 py-5 text-left transition-colors hover:text-[#B99A60] sm:py-6"
                    >
                      <div className="flex items-baseline gap-4 sm:gap-8">
                        <span className="font-mono text-xs tracking-[0.24em] text-[#B99A60]">
                          {chapter.code}
                        </span>
                        <span className="font-display text-2xl font-bold tracking-[-0.02em] uppercase sm:text-5xl">
                          {chapter.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="hidden font-serif text-lg italic text-[#A6A8B3] transition-colors group-hover:text-[#F5F3EE] sm:inline">
                          {chapter.subtitle}
                        </span>
                        {isCurrent ? (
                          <span className="font-mono text-[10px] tracking-[0.22em] text-[#B99A60] uppercase">
                            HERE
                          </span>
                        ) : (
                          <ArrowUpRight
                            className="h-5 w-5 text-[#A6A8B3] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#B99A60]"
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

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-[#F5F3EE]/12 px-5 py-5 sm:px-10">
            <p className="font-mono text-[10px] tracking-[0.24em] text-[#A6A8B3] uppercase">
              {STUDIO.descriptorTop} · {STUDIO.descriptorBottom}
            </p>
            <a
              href={STUDIO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-[#F5F3EE] uppercase transition-colors hover:text-[#B99A60]"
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
