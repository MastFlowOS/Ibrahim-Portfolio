import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp, ArrowUpRight, Check, Copy, Instagram, MessageSquare, X } from 'lucide-react';
import { STUDIO } from '@/config/studio';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { GlacierAtmosphere } from '@/components/GlacierAtmosphere';

gsap.registerPlugin(ScrollTrigger);

interface FinalSceneProps {
  onBackToTop: () => void;
}

const PROJECT_TYPES = [
  'Interactive Website',
  'Brand Experience',
  'Restaurant / Hospitality',
  'Product Launch',
];

export function FinalScene({ onBackToTop }: FinalSceneProps) {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedType, setSelectedType] = useState(PROJECT_TYPES[0]);
  const [senderName, setSenderName] = useState('');
  const [ideaNote, setIdeaNote] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current || window.innerWidth < 1024) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.finale-reveal',
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const formattedBrief = `Hi Northframe — ${senderName.trim() ? `I'm ${senderName.trim()}. ` : ''}I'm interested in a ${selectedType}.${ideaNote.trim() ? `\n\nProject note: ${ideaNote.trim()}` : ''}`;

  const handleCopyBrief = async () => {
    try {
      await navigator.clipboard.writeText(formattedBrief);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const mailtoHref = STUDIO.contactEmail
    ? `mailto:${STUDIO.contactEmail}?subject=${encodeURIComponent(`NORTHFRAME Inquiry — ${selectedType}`)}&body=${encodeURIComponent(formattedBrief)}`
    : null;

  return (
    <footer
      id="finale"
      ref={sectionRef}
      data-chapter="finale"
      data-surface="dark"
      className="relative flex min-h-[94svh] flex-col justify-between overflow-hidden bg-[#04152D] text-[#F5F9FC]"
    >
      {/* Full-Bleed Sculptural Glacial Canyon & Mirror Horizon Backdrop */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img
          src="/media/glacier/finale-horizon.jpg"
          alt=""
          loading="lazy"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#04152D]/78 via-[#04152D]/42 to-[#031024]/92" />
      </div>

      {/* Drifting Arctic Snow Motes */}
      <div className="pointer-events-none absolute inset-0 z-[3]">
        <GlacierAtmosphere snowCount={64} tone="dark" />
      </div>
      <div aria-hidden="true" className="nf-grain pointer-events-none absolute inset-0 z-[4]" />

      {/* Top Curtain Coordinate Strip */}
      <div className="relative z-10 mx-auto w-full max-w-[1480px] px-5 pt-22 sm:px-8 sm:pt-24">
        <div className="finale-reveal flex items-center justify-between gap-4 border-t border-[#9EDBFF]/35 pt-5 font-mono text-[10px] tracking-[0.28em] uppercase">
          <span className="text-[#9EDBFF]">05 · FINAL SCENE</span>
          <span className="text-[#C7E4F8]">ARCTIC HORIZON</span>
        </div>
      </div>

      {/* Monumental Closing Composition */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[1480px] px-5 py-14 sm:px-8 lg:py-20">
        <div className="mx-auto max-w-5xl text-center">
          <p className="finale-reveal font-serif text-lg italic text-[#B8E6FF] sm:text-2xl">
            Ready when you are.
          </p>
          <h2 className="finale-reveal mt-4 font-display text-[clamp(2.45rem,8.5vw,6.4rem)] font-bold leading-[0.94] tracking-[-0.035em] text-white uppercase drop-shadow-[0_14px_40px_rgba(3,16,36,0.75)]">
            LET’S MAKE SOMETHING THAT{' '}
            <em className="font-serif font-normal italic text-[#9EDBFF] normal-case">
              Stands Out.
            </em>
          </h2>
          <p className="finale-reveal mx-auto mt-6 max-w-xl text-sm leading-relaxed text-[#D8EEFC] sm:text-base">
            Available for select websites, interactive brand experiences, and art-directed digital
            launches. Reach out directly on Instagram or compose a quick project note.
          </p>

          {/* Two Clear, Memorable Closing Actions */}
          <div className="finale-reveal mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <a
              href={STUDIO.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="INSTAGRAM"
              className="group inline-flex min-h-[56px] w-full items-center justify-center gap-3 bg-[#FFFFFF] px-8 font-mono text-[11px] font-medium tracking-[0.22em] text-[#04152D] uppercase transition-colors hover:bg-[#9EDBFF] sm:w-auto"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
              <span>{STUDIO.instagramHandle}</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </a>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              data-cursor="INQUIRE"
              className="inline-flex min-h-[56px] w-full items-center justify-center gap-3 border border-[#9EDBFF]/65 bg-[#04152D]/60 px-8 font-mono text-[11px] font-medium tracking-[0.22em] text-white uppercase backdrop-blur-md transition-colors hover:border-white hover:bg-white/15 sm:w-auto"
            >
              <MessageSquare className="h-4 w-4 text-[#9EDBFF]" aria-hidden="true" />
              <span>Start a Project</span>
            </button>
          </div>
        </div>
      </div>

      {/* Closing Colophon Bar */}
      <div className="relative z-10 mx-auto w-full max-w-[1480px] px-5 pb-8 sm:px-8 sm:pb-10">
        <div className="flex flex-col items-start justify-between gap-4 border-t border-[#BEE7FF]/18 pt-6 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="font-mono text-[10px] tracking-[0.24em] text-white uppercase">
              {STUDIO.name}
            </p>
            <p className="font-mono text-[10px] tracking-[0.18em] text-[#B8D7EE]">
              AEGEAN, FORNO & CRUMB are exhibited concept projects crafted by Northframe.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToTop}
            data-cursor="TOP"
            className="inline-flex min-h-[44px] items-center gap-2 border border-[#BEE7FF]/28 bg-[#04152D]/55 px-4 font-mono text-[10px] tracking-[0.24em] text-white uppercase backdrop-blur-sm transition-colors hover:border-[#9EDBFF] hover:text-[#9EDBFF]"
          >
            <span>Return to Entrance</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Art-Directed Frosted Glacier Project Brief Composer Drawer */}
      {drawerOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Start a Project with Northframe"
          className="fixed inset-0 z-[80] flex items-end justify-center bg-[#031024]/80 p-0 backdrop-blur-md sm:items-center sm:p-6"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="nf-corner-marks w-full max-w-xl border border-[#9EDBFF]/45 bg-[#071E3D] p-6 text-[#F5F9FC] shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-[#BEE7FF]/16 pb-4">
              <div>
                <span className="font-mono text-[10px] tracking-[0.26em] text-[#9EDBFF] uppercase">
                  PROJECT BRIEF COMPOSER
                </span>
                <h3 className="mt-1 font-display text-2xl font-bold uppercase">
                  Tell Northframe what you’re building
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close project brief composer"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center border border-[#BEE7FF]/25 text-white transition-colors hover:border-[#9EDBFF] hover:text-[#9EDBFF]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <span className="block font-mono text-[10px] tracking-[0.22em] text-[#B8D7EE] uppercase">
                  01 · What are we creating?
                </span>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {PROJECT_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`min-h-[44px] border px-3 py-2 text-left font-mono text-[10px] tracking-[0.14em] uppercase transition-colors ${
                        selectedType === type
                          ? 'border-[#9EDBFF] bg-[#9EDBFF] text-[#04152D] font-medium'
                          : 'border-[#BEE7FF]/20 bg-[#04152D]/60 text-white hover:border-[#9EDBFF]/60'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="nf-sender-name"
                  className="block font-mono text-[10px] tracking-[0.22em] text-[#B8D7EE] uppercase"
                >
                  02 · Your Name or Brand (Optional)
                </label>
                <input
                  id="nf-sender-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="e.g. Elena / Atelier Sol"
                  className="mt-2 h-12 w-full border border-[#BEE7FF]/22 bg-[#04152D] px-4 text-base text-white placeholder:text-[#A9C4DC]/55 focus:border-[#9EDBFF] focus:outline-none sm:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="nf-idea-note"
                  className="block font-mono text-[10px] tracking-[0.22em] text-[#B8D7EE] uppercase"
                >
                  03 · A quick note on the vision
                </label>
                <textarea
                  id="nf-idea-note"
                  rows={3}
                  value={ideaNote}
                  onChange={(e) => setIdeaNote(e.target.value)}
                  placeholder="Timeline, goals, or the feeling you want the site to evoke..."
                  className="mt-2 w-full border border-[#BEE7FF]/22 bg-[#04152D] p-4 text-base text-white placeholder:text-[#A9C4DC]/55 focus:border-[#9EDBFF] focus:outline-none sm:text-sm"
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleCopyBrief}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 border border-[#BEE7FF]/28 px-4 font-mono text-[10px] tracking-[0.2em] text-white uppercase transition-colors hover:border-[#9EDBFF] hover:text-[#9EDBFF]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-[#9EDBFF]" aria-hidden="true" />
                      <span>Brief Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy Brief</span>
                    </>
                  )}
                </button>

                {mailtoHref ? (
                  <a
                    href={mailtoHref}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-[#9EDBFF] px-4 font-mono text-[10px] font-medium tracking-[0.2em] text-[#04152D] uppercase transition-colors hover:bg-white"
                  >
                    <span>Send via Email</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <a
                    href={STUDIO.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 bg-white px-4 font-mono text-[10px] font-medium tracking-[0.2em] text-[#04152D] uppercase transition-colors hover:bg-[#9EDBFF]"
                  >
                    <Instagram className="h-4 w-4" aria-hidden="true" />
                    <span>DM on Instagram</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </footer>
  );
}
