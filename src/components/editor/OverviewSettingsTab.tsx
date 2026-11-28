import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { AssetRecord, StatItem, WrappedProject } from '../../types/wrapped';
import { generateId } from '../../utils/imageUtils';
import { ImageUploadCropper } from './ImageUploadCropper';

interface OverviewSettingsTabProps {
  project: WrappedProject;
  assets: Record<string, AssetRecord>;
  onChange: (updater: (prev: WrappedProject) => WrappedProject) => void;
  onSaveAsset: (asset: AssetRecord) => Promise<void>;
}

export const OverviewSettingsTab: React.FC<OverviewSettingsTabProps> = ({
  project,
  assets,
  onChange,
  onSaveAsset,
}) => {
  const updateField = <K extends keyof WrappedProject>(key: K, value: WrappedProject[K]) => {
    onChange((prev) => ({ ...prev, [key]: value }));
  };

  const updatePres = <K extends keyof WrappedProject['presentationSettings']>(
    key: K,
    value: WrappedProject['presentationSettings'][K],
  ) => {
    onChange((prev) => ({
      ...prev,
      presentationSettings: { ...prev.presentationSettings, [key]: value },
    }));
  };

  const addStat = () => {
    const newStat: StatItem = {
      id: generateId('stat'),
      label: 'Statistik Baru',
      value: 10,
      icon: '⭐',
    };
    updatePres('statsItems', [...project.presentationSettings.statsItems, newStat]);
  };

  const updateStat = (id: string, patch: Partial<StatItem>) => {
    updatePres(
      'statsItems',
      project.presentationSettings.statsItems.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    );
  };

  const removeStat = (id: string) => {
    updatePres(
      'statsItems',
      project.presentationSettings.statsItems.filter((s) => s.id !== id),
    );
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Main Event Info */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-900">Identitas Wrapped</h2>
            <p className="text-xs text-slate-500">
              Atur judul utama, periode magang, serta pesan pembuka dan penutup.
            </p>
          </div>
          <select
            value={project.status}
            onChange={(e) => updateField('status', e.target.value as 'draft' | 'published')}
            className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 bg-slate-50"
          >
            <option value="draft">Status: Draft</option>
            <option value="published">Status: Final / Siap Tayang</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-bold text-slate-700">Judul Acara</span>
            <input
              type="text"
              value={project.title}
              onChange={(e) => updateField('title', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold text-slate-700">Subjudul</span>
            <input
              type="text"
              value={project.subtitle}
              onChange={(e) => updateField('subtitle', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold text-slate-700">Periode / Tahun Magang</span>
            <input
              type="text"
              value={project.internshipPeriod}
              onChange={(e) => updateField('internshipPeriod', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold text-slate-700">Nama Organisasi</span>
            <input
              type="text"
              value={project.organizationName}
              onChange={(e) => updateField('organizationName', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <ImageUploadCropper
            label="Logo Organisasi (Opsional)"
            compact
            defaultCropMode="square"
            currentAsset={project.logoAssetId ? assets[project.logoAssetId] : undefined}
            onSaveAsset={async (asset) => {
              await onSaveAsset(asset);
              updateField('logoAssetId', asset.id);
            }}
            onRemoveAsset={() => updateField('logoAssetId', undefined)}
          />
          <ImageUploadCropper
            label="Foto Bersama BPMates (Slide Penutup)"
            compact
            defaultCropMode="none"
            currentAsset={project.groupPhotoAssetId ? assets[project.groupPhotoAssetId] : undefined}
            onSaveAsset={async (asset) => {
              await onSaveAsset(asset);
              updateField('groupPhotoAssetId', asset.id);
            }}
            onRemoveAsset={() => updateField('groupPhotoAssetId', undefined)}
          />
        </div>
      </section>

      {/* Opening & Closing Messages */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="font-display font-bold text-xl text-slate-900">Alur Pembukaan & Penutup</h2>

        <div className="flex flex-wrap gap-4">
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={project.presentationSettings.includeIntro}
              onChange={(e) => updatePres('includeIntro', e.target.checked)}
              className="rounded text-sky-600"
            />
            Tampilkan Slide Pembuka
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={project.presentationSettings.includeStats}
              onChange={(e) => updatePres('includeStats', e.target.checked)}
              className="rounded text-sky-600"
            />
            Tampilkan Slide Statistik
          </label>
          <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={project.presentationSettings.includeClosing}
              onChange={(e) => updatePres('includeClosing', e.target.checked)}
              className="rounded text-sky-600"
            />
            Tampilkan Slide Penutup
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-bold text-slate-700">Pesan Pembuka</span>
          <textarea
            rows={2}
            value={project.openingMessage}
            onChange={(e) => updateField('openingMessage', e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="text-xs font-bold text-slate-700">Judul Slide Penutup</span>
            <input
              type="text"
              value={project.closingTitle}
              onChange={(e) => updateField('closingTitle', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-bold text-slate-700">Durasi Autoplay per Slide (detik)</span>
            <input
              type="number"
              min={3}
              max={30}
              value={Math.round(project.presentationSettings.autoplayIntervalMs / 1000)}
              onChange={(e) =>
                updatePres('autoplayIntervalMs', Math.max(3, Number(e.target.value)) * 1000)
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-xs font-bold text-slate-700">Pesan Penutup</span>
          <textarea
            rows={2}
            value={project.closingMessage}
            onChange={(e) => updateField('closingMessage', e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </label>
      </section>

      {/* Recap Stats Editor */}
      {project.presentationSettings.includeStats && (
        <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-xl text-slate-900">Statistik Kilas Balik</h2>
              <p className="text-xs text-slate-500">Angka ringkasan kegiatan magang BPM FF UI.</p>
            </div>
            <button
              type="button"
              onClick={addStat}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700"
            >
              <Plus className="w-4 h-4" /> Tambah Angka
            </button>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-slate-700">Judul Slide Statistik</span>
            <input
              type="text"
              value={project.presentationSettings.statsTitle}
              onChange={(e) => updatePres('statsTitle', e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {project.presentationSettings.statsItems.map((st) => (
              <div
                key={st.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-3 flex items-center gap-2.5"
              >
                <input
                  type="text"
                  value={st.icon}
                  onChange={(e) => updateStat(st.id, { icon: e.target.value })}
                  className="w-11 text-center rounded-xl border border-slate-300 bg-white py-1.5 text-lg"
                  title="Emoji/Ikon"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <input
                    type="text"
                    value={st.label}
                    onChange={(e) => updateStat(st.id, { label: e.target.value })}
                    placeholder="Label statistik"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold"
                  />
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      value={st.value}
                      onChange={(e) => updateStat(st.id, { value: Number(e.target.value) || 0 })}
                      className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                    />
                    <input
                      type="text"
                      value={st.suffix ?? ''}
                      onChange={(e) => updateStat(st.id, { suffix: e.target.value })}
                      placeholder="Akhiran (+, h)"
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeStat(st.id)}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                  aria-label="Hapus statistik"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
