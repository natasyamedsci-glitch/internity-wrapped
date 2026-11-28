import React, { useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import JSZip from 'jszip';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileArchive,
  FileJson,
  Monitor,
  Play,
  Smartphone,
  Upload,
} from 'lucide-react';
import type {
  AssetRecord,
  ProjectBackupBundle,
  SlideDescriptor,
  WrappedProject,
} from '../../types/wrapped';
import { validateBackupBundle } from '../../utils/db';
import { buildSlidesList } from '../presentation/PresentationMode';
import { SlideRenderer } from '../presentation/SlideRenderer';

interface PreviewExportTabProps {
  project: WrappedProject;
  assets: Record<string, AssetRecord>;
  initialSlideId?: string | null;
  onStartPresentation: (slideIndex?: number) => void;
  onRestoreBackup: (bundle: ProjectBackupBundle) => Promise<void>;
}

async function waitForAssetsAndFonts(container: HTMLElement): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  const imgs = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    imgs.map((img) => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const done = () => resolve();
        img.addEventListener('load', done, { once: true });
        img.addEventListener('error', done, { once: true });
      });
    }),
  );
  // Allow one animation frame for layout paint
  await new Promise((r) => requestAnimationFrame(() => r(null)));
}

function triggerDownload(dataUrlOrBlob: string | Blob, fileName: string) {
  const url =
    typeof dataUrlOrBlob === 'string' ? dataUrlOrBlob : URL.createObjectURL(dataUrlOrBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof dataUrlOrBlob !== 'string') {
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
}

export const PreviewExportTab: React.FC<PreviewExportTabProps> = ({
  project,
  assets,
  initialSlideId,
  onStartPresentation,
  onRestoreBackup,
}) => {
  const slides = useMemo(() => buildSlidesList(project), [project]);
  const [selectedSlideIdx, setSelectedSlideIdx] = useState(() => {
    if (!initialSlideId) return 0;
    const found = slides.findIndex(
      (s) => s.id === initialSlideId || (s.kind === 'category' && s.category.id === initialSlideId),
    );
    return found >= 0 ? found : 0;
  });
  const [previewMode, setPreviewMode] = useState<'landscape' | 'portrait'>('landscape');
  const [exportState, setExportState] = useState<{
    busy: boolean;
    message: string | null;
    error: string | null;
  }>({ busy: false, message: null, error: null });

  const [pendingImport, setPendingImport] = useState<ProjectBackupBundle | null>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  // Off-screen exact-dimension export stage
  const exportStageRef = useRef<HTMLDivElement>(null);
  const [exportRenderTarget, setExportRenderTarget] = useState<{
    slide: SlideDescriptor;
    composition: 'landscape' | 'portrait';
  } | null>(null);

  const safeIdx = Math.min(selectedSlideIdx, Math.max(0, slides.length - 1));
  const currentSlide = slides[safeIdx];

  const slideName = (s: SlideDescriptor, idx: number) => {
    if (s.kind === 'intro') return `${idx + 1}. Pembukaan`;
    if (s.kind === 'stats') return `${idx + 1}. Statistik`;
    if (s.kind === 'closing') return `${idx + 1}. Penutup`;
    return `${idx + 1}. ${s.category.title}`;
  };

  const captureSlidePng = async (
    slide: SlideDescriptor,
    composition: 'landscape' | 'portrait',
  ): Promise<string> => {
    setExportRenderTarget({ slide, composition });
    // Wait for React to mount the export stage
    await new Promise((r) => setTimeout(r, 80));
    const el = exportStageRef.current;
    if (!el) throw new Error('Stage ekspor tidak siap.');
    await waitForAssetsAndFonts(el);

    const width = composition === 'landscape' ? 1920 : 1080;
    const height = composition === 'landscape' ? 1080 : 1920;

    return toPng(el, {
      width,
      height,
      pixelRatio: 1,
      cacheBust: true,
    });
  };

  const handleExportSinglePng = async (composition: 'landscape' | 'portrait') => {
    if (!currentSlide) return;
    setExportState({ busy: true, message: 'Menyiapkan gambar PNG...', error: null });
    try {
      const pngUrl = await captureSlidePng(currentSlide, composition);
      const dims = composition === 'landscape' ? '1920x1080' : '1080x1920';
      const slug =
        currentSlide.kind === 'category'
          ? currentSlide.category.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
          : currentSlide.kind;
      triggerDownload(pngUrl, `internity-wrapped-${slug}-${dims}.png`);
      setExportState({
        busy: false,
        message: `Berhasil mengunduh PNG (${dims}).`,
        error: null,
      });
    } catch (ex) {
      setExportState({
        busy: false,
        message: null,
        error: ex instanceof Error ? ex.message : 'Gagal mengekspor PNG.',
      });
    } finally {
      setExportRenderTarget(null);
    }
  };

  const handleExportAllZip = async (composition: 'landscape' | 'portrait') => {
    if (slides.length === 0) return;
    setExportState({
      busy: true,
      message: `Mengekspor ${slides.length} slide ke ZIP...`,
      error: null,
    });
    try {
      const zip = new JSZip();
      const dims = composition === 'landscape' ? '1920x1080' : '1080x1920';
      for (let i = 0; i < slides.length; i++) {
        const s = slides[i];
        setExportState({
          busy: true,
          message: `Merender slide ${i + 1} dari ${slides.length}...`,
          error: null,
        });
        const pngUrl = await captureSlidePng(s, composition);
        const base64 = pngUrl.split(',')[1];
        const slug =
          s.kind === 'category'
            ? s.category.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
            : s.kind;
        zip.file(`${String(i + 1).padStart(2, '0')}-${slug}-${dims}.png`, base64, {
          base64: true,
        });
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(blob, `internity-wrapped-slides-${dims}.zip`);
      setExportState({
        busy: false,
        message: `Berhasil mengunduh ZIP (${slides.length} slide ${dims}).`,
        error: null,
      });
    } catch (ex) {
      setExportState({
        busy: false,
        message: null,
        error: ex instanceof Error ? ex.message : 'Gagal membuat file ZIP.',
      });
    } finally {
      setExportRenderTarget(null);
    }
  };

  const handleExportJson = () => {
    const bundle: ProjectBackupBundle = {
      version: 1,
      exportedAt: new Date().toISOString(),
      project,
      assets: Object.values(assets),
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    triggerDownload(blob, `internity-wrapped-backup-${project.id}.json`);
    setExportState({
      busy: false,
      message: `Backup JSON berhasil diunduh (${bundle.assets.length} foto disertakan).`,
      error: null,
    });
  };

  const handleSelectImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setExportState({ busy: false, message: null, error: null });
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      if (!validateBackupBundle(parsed)) {
        throw new Error('Format file backup JSON tidak valid atau tidak kompatibel.');
      }
      setPendingImport(parsed);
    } catch (ex) {
      setExportState({
        busy: false,
        message: null,
        error: ex instanceof Error ? ex.message : 'Gagal membaca file backup JSON.',
      });
    }
  };

  const confirmRestore = async () => {
    if (!pendingImport) return;
    try {
      await onRestoreBackup(pendingImport);
      setPendingImport(null);
      setExportState({
        busy: false,
        message: 'Proyek dan seluruh foto berhasil dipulihkan dari backup!',
        error: null,
      });
    } catch (ex) {
      setExportState({
        busy: false,
        message: null,
        error: ex instanceof Error ? ex.message : 'Gagal memulihkan proyek.',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Preview Panel */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900">
              Pratinjau Responsif & Ekspor Slide
            </h2>
            <p className="text-xs text-slate-500">
              Uji komposisi Desktop (16:9) dan Mobile Story (9:16) sebelum presentasi atau ekspor.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
              <button
                type="button"
                onClick={() => setPreviewMode('landscape')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  previewMode === 'landscape'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" /> Desktop 16:9
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('portrait')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  previewMode === 'portrait'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" /> Mobile 9:16
              </button>
            </div>

            <button
              type="button"
              onClick={() => onStartPresentation(safeIdx)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D92B2B] text-white text-xs font-bold hover:brightness-110 shadow-sm"
            >
              <Play className="w-3.5 h-3.5" /> Putar dari Slide Ini
            </button>
          </div>
        </div>

        {/* Slide Selector */}
        {slides.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSlideIdx(idx)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  idx === safeIdx
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {slideName(s, idx)}
              </button>
            ))}
          </div>
        )}

        {/* Preview Stage */}
        <div className="bg-slate-900 rounded-3xl p-4 sm:p-6 flex items-center justify-center overflow-hidden">
          {currentSlide ? (
            <div
              className={`rounded-2xl overflow-hidden shadow-2xl border-2 border-white/15 transition-all ${
                previewMode === 'landscape'
                  ? 'w-full max-w-4xl aspect-video'
                  : 'w-full max-w-[340px] aspect-[9/16]'
              }`}
            >
              <SlideRenderer
                key={`${currentSlide.id}-${previewMode}`}
                slide={currentSlide}
                project={project}
                assets={assets}
                composition={previewMode}
                reduceMotion={project.themeSettings.reduceMotion}
              />
            </div>
          ) : (
            <div className="text-white/70 text-sm py-16">Tidak ada slide aktif untuk dipratinjau.</div>
          )}
        </div>

        {/* PNG & ZIP Export Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="font-display font-bold text-sm text-slate-900">
              Ekspor Slide Terpilih (PNG)
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={exportState.busy || !currentSlide}
                onClick={() => handleExportSinglePng('landscape')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-sky-500 text-xs font-bold text-slate-800 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-sky-600" /> 1920 × 1080 (Landscape)
              </button>
              <button
                type="button"
                disabled={exportState.busy || !currentSlide}
                onClick={() => handleExportSinglePng('portrait')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-sky-500 text-xs font-bold text-slate-800 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-red-600" /> 1080 × 1920 (IG Story)
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="font-display font-bold text-sm text-slate-900">
              Ekspor Semua Slide Sekaligus (ZIP)
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={exportState.busy || slides.length === 0}
                onClick={() => handleExportAllZip('landscape')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-50"
              >
                <FileArchive className="w-3.5 h-3.5 text-[#FFD23F]" /> ZIP Landscape (16:9)
              </button>
              <button
                type="button"
                disabled={exportState.busy || slides.length === 0}
                onClick={() => handleExportAllZip('portrait')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-50"
              >
                <FileArchive className="w-3.5 h-3.5 text-[#FFD23F]" /> ZIP Portrait (9:16)
              </button>
            </div>
          </div>
        </div>

        {/* Status Feedback */}
        {(exportState.message || exportState.error) && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-bold flex items-center gap-2 ${
              exportState.error
                ? 'bg-red-50 text-red-700 border border-red-200'
                : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}
          >
            {exportState.error ? (
              <AlertCircle className="w-4 h-4 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            )}
            <span>{exportState.error || exportState.message}</span>
          </div>
        )}
      </section>

      {/* JSON Project Backup & Restore */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h2 className="font-display font-bold text-xl text-slate-900">
            Cadangan & Pemulihan Data (JSON)
          </h2>
          <p className="text-xs text-slate-500">
            Semua perubahan tersimpan otomatis di browser ini (IndexedDB). Unduh file JSON untuk
            cadangan atau memindahkan proyek ke laptop panitia lain (termasuk seluruh foto yang
            diunggah).
          </p>
        </div>

        <input
          ref={importInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleSelectImportFile}
          className="hidden"
        />

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700"
          >
            <FileJson className="w-4 h-4" /> Unduh Backup Proyek (.json)
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-xs font-bold"
          >
            <Upload className="w-4 h-4" /> Impor Backup (.json)
          </button>
        </div>

        {pendingImport && (
          <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-4 space-y-3">
            <div className="text-xs text-amber-950">
              <strong>Konfirmasi Timpa Proyek:</strong> Anda akan memulihkan proyek{' '}
              <strong>&ldquo;{pendingImport.project.title}&rdquo;</strong> ({pendingImport.project.categories.length}{' '}
              kategori, {pendingImport.assets.length} foto). Data proyek yang sedang aktif saat ini
              akan digantikan.
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={confirmRestore}
                className="px-4 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700"
              >
                Ya, Pulihkan Sekarang
              </button>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-4 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold"
              >
                Batal
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Isolated Off-Screen Exact-Dimension PNG Render Stage */}
      {exportRenderTarget && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-99999px',
            top: 0,
            width: exportRenderTarget.composition === 'landscape' ? 1920 : 1080,
            height: exportRenderTarget.composition === 'landscape' ? 1080 : 1920,
            overflow: 'hidden',
            pointerEvents: 'none',
          }}
        >
          <div ref={exportStageRef} className="w-full h-full">
            <SlideRenderer
              slide={exportRenderTarget.slide}
              project={project}
              assets={assets}
              composition={exportRenderTarget.composition}
              isExport
              reduceMotion
            />
          </div>
        </div>
      )}
    </div>
  );
};
