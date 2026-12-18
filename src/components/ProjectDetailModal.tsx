import { useEffect, useState } from 'react';
import { ArrowUpRight, Monitor, Smartphone, X } from 'lucide-react';
import type { ProjectItem } from '@/config/projects';

export type ProjectModalMode = 'details' | 'preview';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  mode: ProjectModalMode;
  onModeChange: (mode: ProjectModalMode) => void;
  onClose: () => void;
}

export function ProjectDetailModal({
  project,
  mode,
  onModeChange,
  onClose,
}: ProjectDetailModalProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [shotIdx, setShotIdx] = useState(0);

  useEffect(() => {
    setDevice('desktop');
    setShotIdx(0);
  }, [project?.id, mode]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  if (!project) return null;

  const shots = device === 'desktop' ? project.desktopShots : project.mobileShots;
  const activeShot = shots[shotIdx] ?? shots[0];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.name} — ${mode === 'preview' ? 'Interactive Live Preview' : 'Project Details'}`}
      className="fixed inset-0 z-[85] flex items-center justify-center bg-[#031024]/85 p-2 backdrop-blur-md sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[94svh] w-full max-w-6xl flex-col overflow-hidden border border-[#9EDBFF]/40 bg-[#071E3D] text-[#F5F9FC] shadow-2xl">
        {/* Modal Top Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#BEE7FF]/14 bg-[#04152D] px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[10px] tracking-[0.26em] text-[#9EDBFF] uppercase">
              PROJECT {project.number}
            </span>
            <span className="h-3 w-px bg-[#F5F3EE]/20" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold tracking-[0.04em] uppercase sm:text-xl">
              {project.name}
            </h3>
            <span className="hidden border border-[#F5F3EE]/18 px-2 py-0.5 font-mono text-[9px] tracking-[0.2em] text-[#A6A8B3] uppercase sm:inline-block">
              {project.conceptBadge}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Switch between Details and Live Preview */}
            <div className="flex border border-[#F5F3EE]/18 bg-[#080D2C]" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'details'}
                onClick={() => onModeChange('details')}
                className={`min-h-[38px] px-3 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                  mode === 'details'
                    ? 'bg-[#B99A60] text-[#000435] font-medium'
                    : 'text-[#F5F3EE]/75 hover:text-[#F5F3EE]'
                }`}
              >
                Details
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'preview'}
                onClick={() => onModeChange('preview')}
                className={`min-h-[38px] px-3 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                  mode === 'preview'
                    ? 'bg-[#B99A60] text-[#000435] font-medium'
                    : 'text-[#F5F3EE]/75 hover:text-[#F5F3EE]'
                }`}
              >
                Preview
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center border border-[#F5F3EE]/20 text-[#F5F3EE] transition-colors hover:border-[#B99A60] hover:text-[#B99A60]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="overflow-y-auto p-5 sm:p-8">
          {mode === 'details' ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <p className="font-mono text-[10px] tracking-[0.26em] text-[#B99A60] uppercase">
                    {project.category} · {project.conceptBadge}
                  </p>
                  <p className="font-serif text-2xl italic text-[#F5F3EE] sm:text-3xl">
                    “{project.tagline}”
                  </p>
                  <p className="text-sm leading-relaxed text-[#F5F3EE]/85 sm:text-base">
                    {project.extendedStory}
                  </p>
                  <div className="border-l-2 border-[#B99A60]/70 pl-4">
                    <span className="block font-mono text-[10px] tracking-[0.22em] text-[#B99A60] uppercase">
                      DESIGN CHALLENGE
                    </span>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#A6A8B3]">
                      {project.challenge}
                    </p>
                  </div>
                </div>

                {/* Metadata & Palette Ledger */}
                <div className="space-y-6 border border-[#F5F3EE]/12 bg-[#000435]/70 p-5 lg:col-span-5">
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.22em] text-[#B99A60] uppercase">
                      DISCIPLINES
                    </span>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {project.role.map((item) => (
                        <span
                          key={item}
                          className="border border-[#F5F3EE]/16 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#F5F3EE]/85 uppercase"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.22em] text-[#B99A60] uppercase">
                      TYPOGRAPHY SYSTEM
                    </span>
                    <p className="mt-1.5 text-sm text-[#F5F3EE]/90">{project.typography}</p>
                  </div>

                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.22em] text-[#B99A60] uppercase">
                      COLOR PALETTE
                    </span>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                      {project.palette.map((swatch) => (
                        <div
                          key={swatch.hex}
                          className="flex items-center gap-2.5 border border-[#F5F3EE]/12 bg-[#080D2C] p-2"
                        >
                          <span
                            className="h-7 w-7 shrink-0 border border-[#F5F3EE]/25"
                            style={{ backgroundColor: swatch.hex }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <span className="block truncate text-xs text-[#F5F3EE]">
                              {swatch.name}
                            </span>
                            <span className="block font-mono text-[10px] text-[#A6A8B3]">
                              {swatch.hex}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Craft Highlights */}
              <div className="border-t border-[#F5F3EE]/12 pt-6">
                <span className="block font-mono text-[10px] tracking-[0.24em] text-[#B99A60] uppercase">
                  EXHIBITION CRAFT HIGHLIGHTS
                </span>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.craftHighlights.map((point, idx) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 border border-[#F5F3EE]/10 bg-[#000435]/50 p-3.5 text-sm text-[#F5F3EE]/85"
                    >
                      <span className="font-mono text-[10px] text-[#B99A60]">0{idx + 1}</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Footer */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F3EE]/12 pt-6">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#F5F3EE] px-6 font-mono text-[11px] font-medium tracking-[0.22em] text-[#000435] uppercase transition-colors hover:bg-[#B99A60]"
                  >
                    <span>Open Live Project</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onModeChange('preview')}
                    className="inline-flex min-h-[48px] items-center gap-2.5 bg-[#F5F3EE] px-6 font-mono text-[11px] font-medium tracking-[0.22em] text-[#000435] uppercase transition-colors hover:bg-[#B99A60]"
                  >
                    <span>Inspect Full Screen Previews</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                <p className="font-mono text-[10px] tracking-[0.16em] text-[#A6A8B3]">
                  {project.liveUrl
                    ? `Live URL configured via ${project.liveEnvKey}`
                    : `External live URL configurable via ${project.liveEnvKey} in src/config/projects.ts`}
                </p>
              </div>
            </div>
          ) : (
            /* Preview Inspector Mode */
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Desktop / Mobile Switcher */}
                <div className="inline-flex border border-[#F5F3EE]/20 bg-[#000435]">
                  <button
                    type="button"
                    onClick={() => {
                      setDevice('desktop');
                      setShotIdx(0);
                    }}
                    className={`inline-flex min-h-[42px] items-center gap-2 px-4 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors ${
                      device === 'desktop'
                        ? 'bg-[#F5F3EE] text-[#000435] font-medium'
                        : 'text-[#F5F3EE]/75 hover:text-[#F5F3EE]'
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Desktop ({project.desktopShots.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDevice('mobile');
                      setShotIdx(0);
                    }}
                    className={`inline-flex min-h-[42px] items-center gap-2 px-4 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors ${
                      device === 'mobile'
                        ? 'bg-[#F5F3EE] text-[#000435] font-medium'
                        : 'text-[#F5F3EE]/75 hover:text-[#F5F3EE]'
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Mobile ({project.mobileShots.length})</span>
                  </button>
                </div>

                {/* Screen tabs */}
                <div className="flex flex-wrap gap-1.5">
                  {shots.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      onClick={() => setShotIdx(idx)}
                      className={`min-h-[38px] border px-3 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                        idx === shotIdx
                          ? 'border-[#B99A60] bg-[#B99A60] text-[#000435] font-medium'
                          : 'border-[#F5F3EE]/18 text-[#F5F3EE]/75 hover:border-[#F5F3EE]'
                      }`}
                    >
                      {shot.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Framed Real Screenshot Display */}
              <div className="flex justify-center border border-[#F5F3EE]/14 bg-[#000435] p-3 sm:p-6">
                {activeShot ? (
                  <div
                    className={
                      device === 'mobile'
                        ? 'w-full max-w-[330px] border border-[#B99A60]/40 bg-[#080D2C] p-2'
                        : 'w-full border border-[#F5F3EE]/16 bg-[#080D2C]'
                    }
                  >
                    <img
                      key={activeShot.src}
                      src={activeShot.src}
                      alt={`${project.name} ${device} screenshot — ${activeShot.label}`}
                      className="h-auto w-full object-contain"
                    />
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5F3EE]/12 pt-4">
                <p className="text-sm text-[#A6A8B3]">{activeShot?.caption}</p>
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 bg-[#B99A60] px-5 font-mono text-[10px] font-medium tracking-[0.2em] text-[#000435] uppercase transition-colors hover:bg-[#F5F3EE]"
                  >
                    <span>Launch External Site</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#B99A60]">
                    Set {project.liveEnvKey} to link an external deployment
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
