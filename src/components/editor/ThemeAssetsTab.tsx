import React from 'react';
import { MousePointer, Sparkles, Volume2 } from 'lucide-react';
import type { BackgroundPreset, WrappedProject } from '../../types/wrapped';

interface ThemeAssetsTabProps {
  project: WrappedProject;
  onChange: (updater: (prev: WrappedProject) => WrappedProject) => void;
}

const PRESETS: { id: BackgroundPreset; title: string; desc: string; previewClass: string }[] = [
  {
    id: 'andys_room',
    title: "Andy's Room Sky & Wood",
    desc: 'Langit biru berawan lembut dengan lantai kayu hangat dan balok mainan.',
    previewClass: 'bg-andys-sky',
  },
  {
    id: 'checkerboard',
    title: 'Red Checkerboard Scrapbook',
    desc: 'Pola kotak-kotak merah putih klasik ala scrapbook koboi.',
    previewClass: 'bg-checkerboard',
  },
  {
    id: 'toy_box_sky',
    title: 'Toy Box Mix',
    desc: 'Perpaduan dinding awan biru dengan aksen kotak-kotak merah di bagian bawah.',
    previewClass: 'bg-andys-sky border-b-8 border-[#D92B2B]',
  },
];

export const ThemeAssetsTab: React.FC<ThemeAssetsTabProps> = ({ project, onChange }) => {
  const { themeSettings } = project;

  const updateTheme = <K extends keyof WrappedProject['themeSettings']>(
    key: K,
    value: WrappedProject['themeSettings'][K],
  ) => {
    onChange((prev) => ({
      ...prev,
      themeSettings: { ...prev.themeSettings, [key]: value },
    }));
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h2 className="font-display font-bold text-xl text-slate-900">Tema Latar Dunia Mainan</h2>
          <p className="text-xs text-slate-500">
            Pilih suasana latar yang terinspirasi dari kamar Andy dan bingkai scrapbook.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {PRESETS.map((preset) => {
            const active = themeSettings.backgroundPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => updateTheme('backgroundPreset', preset.id)}
                className={`text-left rounded-2xl border-2 overflow-hidden transition ${
                  active ? 'border-[#D92B2B] ring-2 ring-red-200' : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className={`h-24 w-full ${preset.previewClass}`} />
                <div className="p-3 bg-white">
                  <div className="font-display font-bold text-sm text-slate-900">{preset.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{preset.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="font-display font-bold text-xl text-slate-900">Interaksi, Kursor & Aksesibilitas</h2>

        <div className="space-y-3">
          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl border border-slate-200 bg-slate-50">
            <div className="flex items-center gap-3">
              <MousePointer className="w-5 h-5 text-amber-500 shrink-0" />
              <div>
                <div className="font-bold text-sm text-slate-900">Kursor Bintang Sheriff (Desktop)</div>
                <div className="text-xs text-slate-500">
                  Hanya aktif di perangkat mouse/trackpad; perangkat sentuh tetap memakai sentuhan standar.
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={themeSettings.showCustomCursor}
              onChange={(e) => updateTheme('showCustomCursor', e.target.checked)}
              className="w-5 h-5 accent-[#D92B2B]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl border border-slate-200 bg-slate-50">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-sky-500 shrink-0" />
              <div>
                <div className="font-bold text-sm text-slate-900">Jejak Kilau Bintang (Sparkle Trail)</div>
                <div className="text-xs text-slate-500">
                  Partikel kilau ringan yang mengikuti gerakan kursor di desktop.
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={themeSettings.showSparkleTrail}
              onChange={(e) => updateTheme('showSparkleTrail', e.target.checked)}
              className="w-5 h-5 accent-[#D92B2B]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl border border-slate-200 bg-slate-50">
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div>
                <div className="font-bold text-sm text-slate-900">Efek Suara Mainan (Opsional)</div>
                <div className="text-xs text-slate-500">
                  Nonaktif secara bawaan. Memberikan bunyi lembut saat berpindah slide.
                </div>
              </div>
            </div>
            <input
              type="checkbox"
              checked={themeSettings.soundEnabled}
              onChange={(e) => updateTheme('soundEnabled', e.target.checked)}
              className="w-5 h-5 accent-[#D92B2B]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 p-3.5 rounded-2xl border border-slate-200 bg-slate-50">
            <div>
              <div className="font-bold text-sm text-slate-900">Kurangi Animasi (Reduce Motion)</div>
              <div className="text-xs text-slate-500">
                Menonaktifkan animasi transisi berlebih untuk kenyamanan visual.
              </div>
            </div>
            <input
              type="checkbox"
              checked={themeSettings.reduceMotion}
              onChange={(e) => updateTheme('reduceMotion', e.target.checked)}
              className="w-5 h-5 accent-[#D92B2B]"
            />
          </label>
        </div>
      </section>
    </div>
  );
};
