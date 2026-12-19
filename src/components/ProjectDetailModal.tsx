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
      <div className="relative flex max-h-[94svh] w-full max-w-6xl flex-col overflow-hidden border border-[#9EDBFF]/30 bg-[#071E3D] text-[#F5F9FC] shadow-2xl">
        {/* Modal Top Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 bg-[#04152D] px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-[10px] tracking-[0.26em] text-[#9EDBFF] uppercase">
              PROJECT {project.number}
            </span>
            <span className="h-3 w-px bg-white/20" aria-hidden="true" />
            <h3 className="font-display text-lg font-bold tracking-[0.04em] uppercase sm:text-xl">
              {project.name}
            </h3>
            <span className="hidden rounded-full border border-white/16 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.2em] text-[#B8D7EE] uppercase sm:inline-block">
              {project.conceptBadge}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* Switch between Details and Live Preview */}
            <div className="flex rounded-full border border-white/16 bg-[#071E3D] p-0.5" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'details'}
                onClick={() => onModeChange('details')}
                className={`min-h-[34px] rounded-full px-3.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                  mode === 'details'
                    ? 'bg-white font-medium text-[#04152D]'
                    : 'text-[#CBE4F8]/80 hover:text-white'
                }`}
              >
                Details
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'preview'}
                onClick={() => onModeChange('preview')}
                className={`min-h-[34px] rounded-full px-3.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                  mode === 'preview'
                    ? 'bg-white font-medium text-[#04152D]'
                    : 'text-[#CBE4F8]/80 hover:text-white'
                }`}
              >
                Preview
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-full border border-white/18 text-white transition-colors hover:border-[#9EDBFF] hover:text-[#9EDBFF]"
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
                  <p className="font-mono text-[10px] tracking-[0.26em] text-[#9EDBFF] uppercase">
                    {project.category} · {project.conceptBadge}
                  </p>
                  <p className="font-serif text-2xl italic text-white sm:text-3xl">
                    “{project.tagline}”
                  </p>
                  <p className="text-sm leading-relaxed text-[#E3F2FD]/90 sm:text-base">
                    {project.extendedStory}
                  </p>
                  <div className="border-l-2 border-[#9EDBFF]/60 pl-4">
                    <span className="block font-mono text-[10px] tracking-[0.22em] text-[#9EDBFF] uppercase">
                      DESIGN CHALLENGE
                    </span>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#B8D7EE]">
                      {project.challenge}
                    </p>
                  </div>
                </div>

                {/* Metadata & Palette Ledger */}
                <div className="space-y-6 border border-white/12 bg-[#04152D]/80 p-5 lg:col-span-5">
                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.22em] text-[#9EDBFF] uppercase">
                      DISCIPLINES
                    </span>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {project.role.map((item) => (
                        <span
                          key={item}
                          className="border border-white/15 px-2.5 py-1 font-mono text-[10px] tracking-[0.14em] text-[#E3F2FD]/90 uppercase"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.22em] text-[#9EDBFF] uppercase">
                      TYPOGRAPHY SYSTEM
                    </span>
                    <p className="mt-1.5 text-sm text-white/90">{project.typography}</p>
                  </div>

                  <div>
                    <span className="block font-mono text-[10px] tracking-[0.22em] text-[#9EDBFF] uppercase">
                      COLOR PALETTE
                    </span>
                    <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                      {project.palette.map((swatch) => (
                        <div
                          key={swatch.hex}
                          className="flex items-center gap-2.5 border border-white/12 bg-[#071E3D] p-2"
                        >
                          <span
                            className="h-7 w-7 shrink-0 border border-white/25"
                            style={{ backgroundColor: swatch.hex }}
                            aria-hidden="true"
                          />
                          <div className="min-w-0">
                            <span className="block truncate text-xs text-white">
                              {swatch.name}
                            </span>
                            <span className="block font-mono text-[10px] text-[#A9C4DC]">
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
              <div className="border-t border-white/12 pt-6">
                <span className="block font-mono text-[10px] tracking-[0.24em] text-[#9EDBFF] uppercase">
                  EXHIBITION CRAFT HIGHLIGHTS
                </span>
                <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {project.craftHighlights.map((point, idx) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 border border-white/10 bg-[#04152D]/60 p-3.5 text-sm text-[#E3F2FD]/90"
                    >
                      <span className="font-mono text-[10px] text-[#9EDBFF]">0{idx + 1}</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Footer */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-6">
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center gap-2.5 bg-white px-6 font-mono text-[11px] font-medium tracking-[0.22em] text-[#04152D] uppercase transition-colors hover:bg-[#9EDBFF]"
                  >
                    <span>Open Live Project</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => onModeChange('preview')}
                    className="inline-flex min-h-[48px] items-center gap-2.5 bg-white px-6 font-mono text-[11px] font-medium tracking-[0.22em] text-[#04152D] uppercase transition-colors hover:bg-[#9EDBFF]"
                  >
                    <span>Inspect Full Screen Previews</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}

                <p className="font-mono text-[10px] tracking-[0.16em] text-[#A9C4DC]">
                  {project.liveUrl
                    ? `Live URL configured via ${project.liveEnvKey}`
                    : `External live URL configurable via ${project.liveEnvKey}`}
                </p>
              </div>
            </div>
          ) : (
            /* Preview Inspector Mode */
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Desktop / Mobile Switcher */}
                <div className="inline-flex rounded-full border border-white/18 bg-[#04152D] p-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setDevice('desktop');
                      setShotIdx(0);
                    }}
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors ${
                      device === 'desktop'
                        ? 'bg-white font-medium text-[#04152D]'
                        : 'text-[#CBE4F8]/80 hover:text-white'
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
                    className={`inline-flex min-h-[38px] items-center gap-2 rounded-full px-4 font-mono text-[10px] tracking-[0.2em] uppercase transition-colors ${
                      device === 'mobile'
                        ? 'bg-white font-medium text-[#04152D]'
                        : 'text-[#CBE4F8]/80 hover:text-white'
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
                      className={`min-h-[36px] rounded-full border px-3.5 font-mono text-[10px] tracking-[0.18em] uppercase transition-colors ${
                        idx === shotIdx
                          ? 'border-[#9EDBFF] bg-[#9EDBFF] font-medium text-[#04152D]'
                          : 'border-white/18 text-white/80 hover:border-white'
                      }`}
                    >
                      {shot.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Framed Real Screenshot Display — Smooth crossfade */}
              <div className="flex justify-center border border-white/14 bg-[#04152D] p-3 sm:p-6">
                {activeShot ? (
                  <div
                    className={
                      device === 'mobile'
                        ? 'relative aspect-[390/844] w-full max-w-[330px] overflow-hidden border border-[#9EDBFF]/35 bg-[#071E3D]'
                        : 'relative aspect-[16/10] w-full overflow-hidden border border-white/16 bg-[#071E3D]'
                    }
                  >
                    {shots.map((shot, idx) => (
                      <img
                        key={shot.id}
                        src={shot.src}
                        alt={`${project.name} ${device} screenshot — ${shot.label}`}
                        aria-hidden={idx !== shotIdx}
                        className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-300 ${
                          idx === shotIdx ? 'z-10 opacity-100' : 'pointer-events-none opacity-0'
                        }`}
                      />
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-4">
                <p className="text-sm text-[#B8D7EE]">{activeShot?.caption}</p>
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 bg-[#9EDBFF] px-5 font-mono text-[10px] font-medium tracking-[0.2em] text-[#04152D] uppercase transition-colors hover:bg-white"
                  >
                    <span>Launch External Site</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="font-mono text-[10px] tracking-[0.16em] text-[#9EDBFF]">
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
