import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProjectItem } from '@/config/projects';
import { ApertureCursor } from '@/components/ApertureCursor';
import { ExhibitionChrome } from '@/components/ExhibitionChrome';
import { GlacialCurtain } from '@/components/GlacialCurtain';
import { OpeningEntrance } from '@/components/OpeningEntrance';
import { AegeanWorld } from '@/components/worlds/AegeanWorld';
import { FornoWorld } from '@/components/worlds/FornoWorld';
import { CrumbWorld } from '@/components/worlds/CrumbWorld';
import { WorldBridge } from '@/components/WorldBridge';
import { StudioIdentity } from '@/components/StudioIdentity';
import { FinalScene } from '@/components/FinalScene';
import {
  ProjectDetailModal,
  type ProjectModalMode,
} from '@/components/ProjectDetailModal';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export function App() {
  const [activeChapterId, setActiveChapterId] = useState('entrance');
  const [isLightSurface, setIsLightSurface] = useState(false);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [entranceReady, setEntranceReady] = useState(false);
  const [modalProject, setModalProject] = useState<ProjectItem | null>(null);
  const [modalMode, setModalMode] = useState<ProjectModalMode>('details');

  // Track global scroll progress via direct DOM transform (zero React re-renders during scroll)
  useEffect(() => {
    let raf = 0;
    const updateProgress = () => {
      raf = 0;
      if (!progressBarRef.current) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.max(0.015, Math.min(1, window.scrollY / max)) : 0.015;
      progressBarRef.current.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    const isDesktop = window.innerWidth >= 1024;
    if (!isDesktop) {
      return () => {
        if (raf) window.cancelAnimationFrame(raf);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      };
    }

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-chapter]')
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        const topEntry = visible[0];
        if (!topEntry) return;

        const chapter = topEntry.target.getAttribute('data-chapter');
        const surface = topEntry.target.getAttribute('data-surface');
        if (chapter) setActiveChapterId(chapter);
        if (surface) setIsLightSurface(surface === 'light');
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0.05, 0.2, 0.45, 0.7],
      }
    );

    sections.forEach((s) => observer.observe(s));

    // Recalculate GSAP ScrollTrigger positions once fonts settle
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      observer.disconnect();
    };
  }, []);

  const jumpToSection = useCallback((sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleExploreLive = useCallback((project: ProjectItem) => {
    if (project.liveUrl) {
      window.open(project.liveUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setModalProject(project);
    setModalMode('preview');
  }, []);

  const handleViewDetails = useCallback((project: ProjectItem) => {
    setModalProject(project);
    setModalMode('details');
  }, []);

  return (
    <div className="min-h-screen bg-[#04152D] text-[#F5F9FC]">
      <a
        href="#main-exhibition"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-[#B99A60] focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:text-[#000435]"
      >
        Skip to exhibition
      </a>

      <GlacialCurtain onReady={() => setEntranceReady(true)} />

      <ApertureCursor />

      <ExhibitionChrome
        activeChapterId={activeChapterId}
        isLightSurface={isLightSurface}
        progressBarRef={progressBarRef}
        onJumpTo={jumpToSection}
      />

      <main id="main-exhibition" className="overflow-x-clip">
        <OpeningEntrance
          entranceReady={entranceReady}
          onEnterExhibition={() => jumpToSection('enter-northframe')}
          onJumpToProject={jumpToSection}
        />

        <WorldBridge
          fromBg="#CFE9F9"
          toBg="#1B2520"
          accentColor="#1B6FA8"
          textColor="#061A36"
          marqueeText="ENTERING ROOM 01 · AEGEAN · MEDITERRANEAN DINING ·"
          nextLabel="ROOM 01 · AEGEAN"
        />

        <AegeanWorld
          onExploreLive={handleExploreLive}
          onViewDetails={handleViewDetails}
        />

        <WorldBridge
          fromBg="#1B2520"
          toBg="#FBF7F0"
          accentColor="#C63D2F"
          textColor="#231F1E"
          marqueeText="ENTERING ROOM 02 · FORNO · WOOD-FIRED CRAFT ·"
          nextLabel="NEXT ROOM · 02 FORNO"
        />

        <FornoWorld
          onExploreLive={handleExploreLive}
          onViewDetails={handleViewDetails}
        />

        <WorldBridge
          fromBg="#FBF7F0"
          toBg="#F7DFE3"
          accentColor="#9A5824"
          textColor="#3A1F18"
          marqueeText="ENTERING ROOM 03 · CRUMB · SCROLL TO BAKE ·"
          nextLabel="NEXT ROOM · 03 CRUMB"
        />

        <CrumbWorld
          onExploreLive={handleExploreLive}
          onViewDetails={handleViewDetails}
        />

        <WorldBridge
          fromBg="#EED5C4"
          toBg="#F4FAFF"
          accentColor="#1B6FA8"
          textColor="#061A36"
          marqueeText="RETURNING TO NORTHFRAME · INDEPENDENT DIGITAL STUDIO ·"
          nextLabel="04 · STUDIO IDENTITY"
        />

        <StudioIdentity />
      </main>

      <FinalScene onBackToTop={() => jumpToSection('entrance')} />

      <ProjectDetailModal
        project={modalProject}
        mode={modalMode}
        onModeChange={setModalMode}
        onClose={() => setModalProject(null)}
      />
    </div>
  );
}

export default App;
