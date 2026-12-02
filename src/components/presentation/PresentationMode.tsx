import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AssetRecord, SlideDescriptor, WrappedProject } from '../../types/wrapped';
import { SlideRenderer } from './SlideRenderer';
import { playToySound } from '../../utils/soundEffects';

interface PresentationModeProps {
  project: WrappedProject;
  assets: Record<string, AssetRecord>;
  initialSlideIndex?: number;
  onExit: () => void;
  onToggleSound: () => void;
  onToggleReduceMotion: () => void;
}

export function buildSlidesList(project: WrappedProject): SlideDescriptor[] {
  const slides: SlideDescriptor[] = [];
  if (project.presentationSettings.includeIntro) {
    slides.push({ kind: 'intro', id: 'slide_intro' });
  }
  if (project.presentationSettings.includeStats) {
    slides.push({ kind: 'stats', id: 'slide_stats' });
  }
  const visibleCats = [...project.categories]
    .filter((c) => c.isVisible)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  for (const cat of visibleCats) {
    slides.push({ kind: 'category', id: `slide_cat_${cat.id}`, category: cat });
  }
  if (project.presentationSettings.includeClosing) {
    slides.push({ kind: 'closing', id: 'slide_closing' });
  }
  return slides;
}

export const PresentationMode: React.FC<PresentationModeProps> = ({
  project,
  assets,
  initialSlideIndex = 0,
  onExit,
  onToggleSound,
  onToggleReduceMotion,
}) => {
  const slides = useMemo(() => buildSlidesList(project), [project]);
  const [currentIndex, setCurrentIndex] = useState(() =>
    Math.min(Math.max(0, initialSlideIndex), Math.max(0, slides.length - 1)),
  );
  const [isPlaying, setIsPlaying] = useState(project.presentationSettings.autoPlayDefault);
  const [showOverview, setShowOverview] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [composition, setComposition] = useState<'landscape' | 'portrait'>(() =>
    typeof window !== 'undefined' && window.innerWidth >= 768 && window.innerWidth / window.innerHeight >= 1
      ? 'landscape'
      : 'portrait',
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const intervalMs = Math.max(2500, project.presentationSettings.autoplayIntervalMs || 7000);

  // Responsive composition listener (adapts on resize & orientation change without losing progress)
  useEffect(() => {
    const updateLayout = () => {
      const w = window.innerWidth;
      const h = window.innerHeight || 1;
      setComposition(w >= 768 && w / h >= 1 ? 'landscape' : 'portrait');
    };
    updateLayout();
    window.addEventListener('resize', updateLayout);
    window.addEventListener('orientationchange', updateLayout);
    return () => {
      window.removeEventListener('resize', updateLayout);
      window.removeEventListener('orientationchange', updateLayout);
    };
  }, []);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => {
      if (prev + 1 < slides.length) {
        playToySound('chime', project.themeSettings.soundEnabled);
        return prev + 1;
      }
      setIsPlaying(false);
      return prev;
    });
  }, [slides.length, project.themeSettings.soundEnabled]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => {
      if (prev > 0) {
        playToySound('pop', project.themeSettings.soundEnabled);
        return prev - 1;
      }
      return prev;
    });
  }, [project.themeSettings.soundEnabled]);

  // Autoplay timer — cleanly resets on slide change or pause
  useEffect(() => {
    if (!isPlaying || showOverview || slides.length <= 1) return;
    if (currentIndex >= slides.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      goNext();
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, currentIndex, intervalMs, goNext, showOverview, slides.length]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      } else if (e.key === 'Escape') {
        if (showOverview) {
          setShowOverview(false);
        } else if (!document.fullscreenElement) {
          onExit();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, onExit, showOverview]);

  // Fullscreen sync
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen blocked
    }
  };

  if (slides.length === 0) {
    return (
      <div className="fixed inset-0 z-50 bg-andys-sky flex flex-col items-center justify-center p-6 text-center">
        <div className="paper-card rounded-3xl p-8 max-w-md">
          <h2 className="font-display font-bold text-2xl text-slate-900">Belum Ada Slide Aktif</h2>
          <p className="text-slate-600 mt-2 text-sm">
            Aktifkan minimal satu bagian atau kategori di Mode Editor untuk memulai presentasi.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="mt-5 toy-btn bg-[#D92B2B] text-white font-display font-bold px-6 py-2.5 rounded-xl shadow"
          >
            Kembali ke Editor
          </button>
        </div>
      </div>
    );
  }

  const currentSlide = slides[currentIndex];
  const slideLabel = (s: SlideDescriptor) => {
    if (s.kind === 'intro') return 'Pembukaan';
    if (s.kind === 'stats') return project.presentationSettings.statsTitle;
    if (s.kind === 'closing') return 'Penutup';
    return s.category.title;
  };

  return (
    <div
      ref={stageRef}
      className="fixed inset-0 z-50 bg-[#0B142E] flex flex-col overflow-hidden"
      role="region"
      aria-label="Presentasi Internity Wrapped"
    >
      {/* Top Story Progress Bar */}
      <div className="absolute top-0 inset-x-0 z-30 px-3 sm:px-6 pt-3 pb-2 bg-gradient-to-b from-[#0B142E]/55 to-transparent pointer-events-auto">
        <div className="flex items-center gap-1.5 max-w-6xl mx-auto">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setCurrentIndex(idx);
                playToySound('pop', project.themeSettings.soundEnabled);
              }}
              aria-label={`Lompat ke slide ${idx + 1}: ${slideLabel(s)}`}
              className="flex-1 h-1.5 sm:h-2 rounded-full bg-[#FFF2DC]/30 overflow-hidden cursor-pointer hover:bg-[#FFF2DC]/50 transition"
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  idx < currentIndex
                    ? 'w-full bg-[#F6B45F]'
                    : idx === currentIndex
                    ? 'w-full bg-[#FFF2DC]'
                    : 'w-0'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Main Responsive Stage */}
      <div className="relative flex-1 w-full h-full">
        <SlideRenderer
          key={currentSlide.id}
          slide={currentSlide}
          project={project}
          assets={assets}
          composition={composition}
          reduceMotion={project.themeSettings.reduceMotion}
        />

        {/* Mobile/Touch Tap Zones (left/right edges) */}
        <button
          type="button"
          onClick={goPrev}
          disabled={currentIndex === 0}
          aria-label="Slide Sebelumnya"
          className="md:hidden absolute inset-y-16 left-0 w-1/5 z-20 opacity-0 cursor-pointer disabled:pointer-events-none"
        />
        <button
          type="button"
          onClick={goNext}
          disabled={currentIndex === slides.length - 1}
          aria-label="Slide Berikutnya"
          className="md:hidden absolute inset-y-16 right-0 w-1/5 z-20 opacity-0 cursor-pointer disabled:pointer-events-none"
        />
      </div>

      {/* Discreet Bottom Control Bar */}
      <div className="absolute bottom-3 sm:bottom-5 inset-x-0 z-30 flex justify-center px-3 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 bg-[#17264F]/90 backdrop-blur-md text-[#FFF2DC] px-3 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-2xl border border-[#F6B45F]/35">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentIndex === 0}
            aria-label="Slide sebelumnya"
            className="p-2 rounded-full hover:bg-white/15 disabled:opacity-35 transition"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Jeda slideshow' : 'Putar slideshow'}
            className="inline-flex items-center gap-1.5 bg-[#FFD23F] text-slate-900 font-display font-bold text-xs sm:text-sm px-3.5 py-1.5 rounded-full hover:brightness-105 transition"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span className="hidden sm:inline">{isPlaying ? 'Jeda' : 'Putar'}</span>
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={currentIndex === slides.length - 1}
            aria-label="Slide berikutnya"
            className="p-2 rounded-full hover:bg-white/15 disabled:opacity-35 transition"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <span className="text-xs font-semibold text-white/80 px-1.5 tabular-nums">
            {currentIndex + 1} / {slides.length}
          </span>

          <div className="w-px h-5 bg-white/20 mx-0.5" />

          <button
            type="button"
            onClick={() => setShowOverview((v) => !v)}
            aria-label="Daftar slide"
            title="Daftar slide"
            className="p-2 rounded-full hover:bg-white/15 transition"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={project.themeSettings.soundEnabled ? 'Matikan suara' : 'Nyalakan suara'}
            title="Efek suara"
            className="p-2 rounded-full hover:bg-white/15 transition"
          >
            {project.themeSettings.soundEnabled ? (
              <Volume2 className="w-4 h-4 text-[#FFD23F]" />
            ) : (
              <VolumeX className="w-4 h-4 text-white/60" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleReduceMotion}
            aria-label="Kurangi animasi"
            title={project.themeSettings.reduceMotion ? 'Animasi dikurangi' : 'Animasi aktif'}
            className={`p-2 rounded-full hover:bg-white/15 transition ${
              project.themeSettings.reduceMotion ? 'text-[#FFD23F]' : 'text-white/75'
            }`}
          >
            <Sparkles className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
            className="hidden sm:inline-flex p-2 rounded-full hover:bg-white/15 transition"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onExit}
            aria-label="Keluar dari mode presentasi"
            title="Kembali ke Editor"
            className="p-2 rounded-full bg-red-500/80 hover:bg-red-500 text-white transition ml-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Slide Overview Drawer */}
      {showOverview && (
        <div className="fixed inset-0 z-40 bg-[#0B142E]/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="toy-paper-label rounded-3xl p-5 sm:p-6 w-full max-w-lg max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-xl text-[#17264F]">Daftar Slide</h3>
              <button
                type="button"
                onClick={() => setShowOverview(false)}
                className="p-1.5 rounded-full hover:bg-slate-200 text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-2 pr-1">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setShowOverview(false);
                  }}
                  className={`w-full text-left px-4 py-3 rounded-2xl border-2 flex items-center justify-between transition ${
                    idx === currentIndex
                      ? 'bg-sky-50 border-[#4BA3E3] text-slate-900 font-bold'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <span className="flex items-center gap-3 truncate">
                    <span className="w-7 h-7 rounded-lg bg-[#FFD23F] text-slate-900 font-display font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="truncate">{slideLabel(s)}</span>
                  </span>
                  {idx === currentIndex && (
                    <span className="text-xs font-bold text-[#2D7EC4]">Aktif</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
