import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, UserCheck } from 'lucide-react';
import type { AssetRecord, BPMateProfile, WrappedProject } from '../../types/wrapped';
import { generateId } from '../../utils/imageUtils';
import { DefaultBPMateAvatar } from '../toy/ToyDecorations';
import { ImageUploadCropper } from './ImageUploadCropper';

interface ProfilesManagerTabProps {
  project: WrappedProject;
  assets: Record<string, AssetRecord>;
  onChange: (updater: (prev: WrappedProject) => WrappedProject, undoLabel?: string) => void;
  onSaveAsset: (asset: AssetRecord) => Promise<void>;
}

export const ProfilesManagerTab: React.FC<ProfilesManagerTabProps> = ({
  project,
  assets,
  onChange,
  onSaveAsset,
}) => {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(project.profiles[0]?.id ?? null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return project.profiles;
    return project.profiles.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        (p.displayName ?? '').toLowerCase().includes(q) ||
        (p.division ?? '').toLowerCase().includes(q),
    );
  }, [project.profiles, search]);

  const selected = project.profiles.find((p) => p.id === selectedId) ?? null;

  const addProfile = () => {
    const created: BPMateProfile = {
      id: generateId('prof'),
      fullName: 'BPMate Baru',
      displayName: '',
      division: 'Komisi / Biro',
      bio: '',
      tags: [],
    };
    onChange((prev) => ({ ...prev, profiles: [created, ...prev.profiles] }));
    setSelectedId(created.id);
  };

  const updateProfile = (id: string, patch: Partial<BPMateProfile>) => {
    onChange((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const deleteProfile = (id: string) => {
    const target = project.profiles.find((p) => p.id === id);
    onChange(
      (prev) => ({
        ...prev,
        profiles: prev.profiles.filter((p) => p.id !== id),
      }),
      target ? `Profil "${target.fullName}" dihapus` : 'Profil dihapus',
    );
    setConfirmDeleteId(null);
    if (selectedId === id) {
      setSelectedId(project.profiles.find((p) => p.id !== id)?.id ?? null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left List */}
      <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex flex-col gap-3 max-h-[75vh]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              Pustaka BPMates ({project.profiles.length})
            </h2>
            <p className="text-xs text-slate-500">Satu profil dapat dipakai di banyak kategori.</p>
          </div>
          <button
            type="button"
            onClick={addProfile}
            className="inline-flex items-center gap-1 bg-[#D92B2B] text-white text-xs font-bold px-3 py-2 rounded-xl hover:brightness-110 transition"
          >
            <Plus className="w-4 h-4" /> Tambah
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau komisi/biro..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-400"
          />
        </div>

        <div className="overflow-y-auto space-y-2 pr-1 flex-1">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              Belum ada profil yang cocok. Klik &ldquo;Tambah&rdquo; untuk membuat profil BPMate.
            </div>
          ) : (
            filtered.map((prof) => {
              const photoUrl = prof.photoAssetId ? assets[prof.photoAssetId]?.dataUrl : undefined;
              const isSelected = prof.id === selectedId;
              return (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => setSelectedId(prof.id)}
                  className={`w-full text-left p-2.5 rounded-2xl border-2 flex items-center gap-3 transition ${
                    isSelected
                      ? 'border-[#4BA3E3] bg-sky-50'
                      : 'border-slate-100 hover:border-slate-200 bg-white'
                  }`}
                >
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={prof.fullName}
                      className="w-11 h-11 rounded-xl object-cover shrink-0 bg-slate-100"
                    />
                  ) : (
                    <DefaultBPMateAvatar
                      name={prof.displayName || prof.fullName}
                      className="w-11 h-11 rounded-xl text-sm shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-sm text-slate-900 truncate">{prof.fullName}</div>
                    <div className="text-xs text-slate-500 truncate">
                      {prof.division || 'Tanpa divisi'}
                      {prof.displayName ? ` • "${prof.displayName}"` : ''}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Detail Editor */}
      <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        {selected ? (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-sky-600" />
                <h3 className="font-display font-bold text-xl text-slate-900">Edit Profil BPMate</h3>
              </div>

              {confirmDeleteId === selected.id ? (
                <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 px-2.5 py-1 rounded-xl">
                  <span className="text-xs font-bold text-red-700">Hapus?</span>
                  <button
                    type="button"
                    onClick={() => deleteProfile(selected.id)}
                    className="text-xs font-bold bg-red-600 text-white px-2 py-0.5 rounded-lg"
                  >
                    Ya
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(null)}
                    className="text-xs font-bold bg-white text-slate-600 px-2 py-0.5 rounded-lg border"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selected.id)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-xl"
                >
                  <Trash2 className="w-4 h-4" /> Hapus Profil
                </button>
              )}
            </div>

            <ImageUploadCropper
              label="Foto Profil BPMate"
              defaultCropMode="square"
              currentAsset={selected.photoAssetId ? assets[selected.photoAssetId] : undefined}
              onSaveAsset={async (asset) => {
                await onSaveAsset(asset);
                updateProfile(selected.id, { photoAssetId: asset.id });
              }}
              onRemoveAsset={() => updateProfile(selected.id, { photoAssetId: undefined })}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">Nama Lengkap *</span>
                <input
                  type="text"
                  value={selected.fullName}
                  onChange={(e) => updateProfile(selected.id, { fullName: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">Nama Panggilan (Opsional)</span>
                <input
                  type="text"
                  value={selected.displayName ?? ''}
                  onChange={(e) => updateProfile(selected.id, { displayName: e.target.value })}
                  placeholder="Contoh: Nadia"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1 sm:col-span-2">
                <span className="text-xs font-bold text-slate-700">Komisi / Biro / Divisi</span>
                <input
                  type="text"
                  value={selected.division ?? ''}
                  onChange={(e) => updateProfile(selected.id, { division: e.target.value })}
                  placeholder="Contoh: KPSDM / Komisi I"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1 sm:col-span-2">
                <span className="text-xs font-bold text-slate-700">Bio Singkat / Fun Fact</span>
                <textarea
                  rows={2}
                  value={selected.bio ?? ''}
                  onChange={(e) => updateProfile(selected.id, { bio: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="block space-y-1 sm:col-span-2">
                <span className="text-xs font-bold text-slate-700">Tag (pisahkan dengan koma)</span>
                <input
                  type="text"
                  value={selected.tags.join(', ')}
                  onChange={(e) =>
                    updateProfile(selected.id, {
                      tags: e.target.value
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="Contoh: Energik, Solutif"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            </div>
          </div>
        ) : (
          <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500">
            <p className="font-display font-bold text-lg text-slate-700">Pilih atau Tambah Profil BPMate</p>
            <p className="text-xs mt-1">Foto dan data di sini bisa dipakai ulang di semua kategori.</p>
          </div>
        )}
      </div>
    </div>
  );
};
