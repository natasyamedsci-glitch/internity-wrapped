import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  Play,
  Plus,
  Trash2,
  UserPlus,
} from 'lucide-react';
import type {
  AssetRecord,
  Category,
  CategoryEntry,
  SlideTemplate,
  WrappedProject,
} from '../../types/wrapped';
import { generateId } from '../../utils/imageUtils';
import { ImageUploadCropper } from './ImageUploadCropper';

interface CategoriesManagerTabProps {
  project: WrappedProject;
  assets: Record<string, AssetRecord>;
  onChange: (updater: (prev: WrappedProject) => WrappedProject, undoLabel?: string) => void;
  onSaveAsset: (asset: AssetRecord) => Promise<void>;
  onPreviewCategory: (categoryId: string) => void;
}

const TEMPLATE_OPTIONS: { value: SlideTemplate; label: string; desc: string }[] = [
  { value: 'top_ranking', label: 'Top Ranking', desc: 'Juara #1 dalam bingkai kayu + daftar peringkat' },
  { value: 'hero_winner', label: 'Hero Winner', desc: 'Sorotan dramatis untuk 1 pemenang utama' },
  { value: 'sticker_board', label: 'Sticker Board', desc: 'Foto stiker miring ceria dengan label peringkat' },
  { value: 'team_spotlight', label: 'Team Spotlight', desc: 'Kartu khusus divisi, komisi, atau biro' },
  { value: 'memory_card', label: 'Memory Card', desc: 'Foto momen berkesan, kutipan, atau cerita' },
  { value: 'big_number', label: 'Big Number', desc: 'Angka statistik raksasa dengan animasi hitung' },
];

const EMOJI_PRESETS = ['🏆', '🤠', '⭐', '⚡', '🧩', '📸', '🚀', '💬', '🎉', '🔥', '💖', '👑'];
const COLOR_PRESETS = ['#D92B2B', '#FFD23F', '#4BA3E3', '#38B000', '#F97316', '#8B5CF6'];

export const CategoriesManagerTab: React.FC<CategoriesManagerTabProps> = ({
  project,
  assets,
  onChange,
  onSaveAsset,
  onPreviewCategory,
}) => {
  const sortedCategories = [...project.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const [selectedId, setSelectedId] = useState<string | null>(sortedCategories[0]?.id ?? null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [draggedCatId, setDraggedCatId] = useState<string | null>(null);

  const selected = sortedCategories.find((c) => c.id === selectedId) ?? null;

  const updateCategories = (next: Category[], undoLabel?: string) => {
    const normalized = next.map((c, idx) => ({ ...c, sortOrder: idx }));
    onChange((prev) => ({ ...prev, categories: normalized }), undoLabel);
  };

  const addCategory = () => {
    const created: Category = {
      id: generateId('cat'),
      title: 'Kategori Baru',
      subtitle: 'Deskripsi singkat kategori',
      type: 'ranking',
      template: 'top_ranking',
      icon: '🏆',
      accentColor: '#D92B2B',
      displayLimit: 3,
      showRanks: true,
      showDescriptions: true,
      isVisible: true,
      sortOrder: sortedCategories.length,
      revealStyle: 'toy_box',
      entries: [],
    };
    updateCategories([...sortedCategories, created]);
    setSelectedId(created.id);
  };

  const duplicateCategory = (cat: Category) => {
    const copy: Category = {
      ...cat,
      id: generateId('cat'),
      title: `${cat.title} (Salinan)`,
      entries: cat.entries.map((e) => ({ ...e, id: generateId('ent') })),
    };
    const idx = sortedCategories.findIndex((c) => c.id === cat.id);
    const next = [...sortedCategories];
    next.splice(idx + 1, 0, copy);
    updateCategories(next);
    setSelectedId(copy.id);
  };

  const deleteCategory = (id: string) => {
    const target = sortedCategories.find((c) => c.id === id);
    const next = sortedCategories.filter((c) => c.id !== id);
    updateCategories(next, target ? `Kategori "${target.title}" dihapus` : 'Kategori dihapus');
    setConfirmDeleteId(null);
    if (selectedId === id) {
      setSelectedId(next[0]?.id ?? null);
    }
  };

  const moveCategory = (id: string, dir: -1 | 1) => {
    const idx = sortedCategories.findIndex((c) => c.id === id);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= sortedCategories.length) return;
    const next = [...sortedCategories];
    const [moved] = next.splice(idx, 1);
    next.splice(targetIdx, 0, moved);
    updateCategories(next);
  };

  const updateSelected = (patch: Partial<Category>) => {
    if (!selected) return;
    updateCategories(sortedCategories.map((c) => (c.id === selected.id ? { ...c, ...patch } : c)));
  };

  const updateDisplayLimit = (nextLimit: number) => {
    if (!selected) return;
    const limit = Math.max(1, Math.min(50, Math.floor(nextLimit) || 1));
    const sorted = [...selected.entries].sort((a, b) => a.sortOrder - b.sortOrder);

    if (sorted.length < limit) {
      const additions: CategoryEntry[] = Array.from(
        { length: limit - sorted.length },
        (_, i) => ({
          id: generateId('ent'),
          customTitle: '',
          caption: '',
          description: '',
          sortOrder: sorted.length + i,
        }),
      );
      updateSelected({ displayLimit: limit, entries: [...sorted, ...additions] });
      return;
    }

    // Preserve existing entries when decreasing displayLimit
    updateSelected({ displayLimit: limit });
  };

  const addProfileEntry = (profileId: string) => {
    if (!selected || !profileId) return;
    const nextEntries: CategoryEntry[] = [
      ...selected.entries,
      {
        id: generateId('ent'),
        profileId,
        sortOrder: selected.entries.length,
      },
    ];
    updateSelected({ entries: nextEntries });
  };

  const addCustomEntry = () => {
    if (!selected) return;
    const nextEntries: CategoryEntry[] = [
      ...selected.entries,
      {
        id: generateId('ent'),
        customTitle:
          selected.template === 'big_number'
            ? '100'
            : selected.template === 'team_spotlight'
            ? 'Divisi / Tim Baru'
            : 'Entri Kustom Baru',
        caption: '',
        description: '',
        sortOrder: selected.entries.length,
      },
    ];
    updateSelected({ entries: nextEntries });
  };

  const updateEntry = (entryId: string, patch: Partial<CategoryEntry>) => {
    if (!selected) return;
    updateSelected({
      entries: selected.entries.map((e) => (e.id === entryId ? { ...e, ...patch } : e)),
    });
  };

  const moveEntry = (entryId: string, dir: -1 | 1) => {
    if (!selected) return;
    const sorted = [...selected.entries].sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = sorted.findIndex((e) => e.id === entryId);
    const targetIdx = idx + dir;
    if (idx < 0 || targetIdx < 0 || targetIdx >= sorted.length) return;
    const [moved] = sorted.splice(idx, 1);
    sorted.splice(targetIdx, 0, moved);
    updateSelected({ entries: sorted.map((e, i) => ({ ...e, sortOrder: i })) });
  };

  const removeEntry = (entryId: string) => {
    if (!selected) return;
    const next = selected.entries
      .filter((e) => e.id !== entryId)
      .map((e, i) => ({ ...e, sortOrder: i }));
    updateSelected({ entries: next });
  };

  const sortedEntries = selected
    ? [...selected.entries].sort((a, b) => a.sortOrder - b.sortOrder)
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Category List */}
      <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-4 shadow-sm flex flex-col gap-3 max-h-[78vh]">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              Kategori ({sortedCategories.length})
            </h2>
            <p className="text-[11px] text-slate-500">Urutkan slide dengan seret atau tombol panah.</p>
          </div>
          <button
            type="button"
            onClick={addCategory}
            className="inline-flex items-center gap-1 bg-[#D92B2B] text-white text-xs font-bold px-3 py-2 rounded-xl hover:brightness-110 transition"
          >
            <Plus className="w-4 h-4" /> Kategori
          </button>
        </div>

        <div className="overflow-y-auto space-y-2 pr-1 flex-1">
          {sortedCategories.map((cat, idx) => {
            const isSelected = cat.id === selectedId;
            return (
              <div
                key={cat.id}
                draggable
                onDragStart={() => setDraggedCatId(cat.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (!draggedCatId || draggedCatId === cat.id) return;
                  const fromIdx = sortedCategories.findIndex((c) => c.id === draggedCatId);
                  const toIdx = idx;
                  if (fromIdx < 0) return;
                  const next = [...sortedCategories];
                  const [moved] = next.splice(fromIdx, 1);
                  next.splice(toIdx, 0, moved);
                  updateCategories(next);
                  setDraggedCatId(null);
                }}
                onClick={() => setSelectedId(cat.id)}
                className={`p-3 rounded-2xl border-2 cursor-pointer transition ${
                  isSelected
                    ? 'border-[#4BA3E3] bg-sky-50'
                    : 'border-slate-100 hover:border-slate-200 bg-white'
                } ${!cat.isVisible ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-lg shrink-0">{cat.icon}</span>
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                        {cat.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Top {cat.displayLimit} • {cat.entries.length} entri
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => moveCategory(cat.id, -1)}
                      disabled={idx === 0}
                      aria-label="Naikkan urutan"
                      className="p-1 rounded-lg hover:bg-slate-200 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCategory(cat.id, 1)}
                      disabled={idx === sortedCategories.length - 1}
                      aria-label="Turunkan urutan"
                      className="p-1 rounded-lg hover:bg-slate-200 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Category & Ranking Editor */}
      <div className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-6">
        {selected ? (
          <>
            {/* Top Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{selected.icon}</span>
                <div>
                  <h3 className="font-display font-bold text-xl text-slate-900">{selected.title}</h3>
                  <p className="text-xs text-slate-500">Pengaturan kategori & daftar peringkat</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPreviewCategory(selected.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700"
                >
                  <Play className="w-3.5 h-3.5" /> Preview Slide
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ isVisible: !selected.isVisible })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
                >
                  {selected.isVisible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  {selected.isVisible ? 'Tampil' : 'Disembunyikan'}
                </button>
                <button
                  type="button"
                  onClick={() => duplicateCategory(selected)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold hover:bg-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" /> Duplikat
                </button>

                {confirmDeleteId === selected.id ? (
                  <div className="flex items-center gap-1 bg-red-50 border border-red-200 px-2 py-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => deleteCategory(selected.id)}
                      className="text-xs font-bold bg-red-600 text-white px-2 py-0.5 rounded-lg"
                    >
                      Hapus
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
                    className="p-1.5 rounded-xl text-red-600 hover:bg-red-50"
                    aria-label="Hapus kategori"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Metadata */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">Judul Kategori</span>
                <input
                  type="text"
                  value={selected.title}
                  onChange={(e) => updateSelected({ title: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">Subjudul / Deskripsi Singkat</span>
                <input
                  type="text"
                  value={selected.subtitle ?? ''}
                  onChange={(e) => updateSelected({ subtitle: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </label>

              {/* Icon Picker */}
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-700 block">Ikon / Stiker</span>
                <div className="flex flex-wrap gap-1.5">
                  {EMOJI_PRESETS.map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => updateSelected({ icon: em })}
                      className={`w-8 h-8 rounded-lg text-base border transition ${
                        selected.icon === em
                          ? 'border-sky-500 bg-sky-50 scale-110'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accent Color */}
              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-700 block">Warna Aksen</span>
                <div className="flex items-center gap-2">
                  {COLOR_PRESETS.map((col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => updateSelected({ accentColor: col })}
                      className={`w-7 h-7 rounded-full border-2 transition ${
                        selected.accentColor === col ? 'border-slate-900 scale-110' : 'border-white shadow'
                      }`}
                      style={{ backgroundColor: col }}
                      aria-label={`Pilih warna ${col}`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Template & Display Limit */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">Template Tampilan Slide</span>
                <select
                  value={selected.template}
                  onChange={(e) => updateSelected({ template: e.target.value as SlideTemplate })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                >
                  {TEMPLATE_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label} — {t.desc}
                    </option>
                  ))}
                </select>
              </label>

              <div className="space-y-1">
                <span className="text-xs font-bold text-slate-700 block">
                  Jumlah Hasil Ditampilkan (Top N)
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[1, 3, 5, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => updateDisplayLimit(n)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                        selected.displayLimit === n
                          ? 'bg-[#D92B2B] text-white border-[#D92B2B]'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      Top {n}
                    </button>
                  ))}
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={selected.displayLimit}
                    onChange={(e) => updateDisplayLimit(Number(e.target.value))}
                    className="w-20 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                    aria-label="Jumlah hasil kustom"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={selected.showRanks}
                    onChange={(e) => updateSelected({ showRanks: e.target.checked })}
                  />
                  Tampilkan Nomor Peringkat (#1, #2...)
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={selected.showDescriptions}
                    onChange={(e) => updateSelected({ showDescriptions: e.target.checked })}
                  />
                  Tampilkan Deskripsi / Kutipan
                </label>
              </div>
            </div>

            {/* Validation Warning */}
            {selected.displayLimit > selected.entries.length && (
              <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-3 text-xs">
                <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                <div>
                  <strong>Peringatan Jumlah Hasil:</strong> Kategori ini diatur untuk menampilkan{' '}
                  <strong>Top {selected.displayLimit}</strong>, tetapi baru memiliki{' '}
                  <strong>{selected.entries.length}</strong> entri. Tambahkan entri lagi atau kurangi
                  angka Top N.
                </div>
              </div>
            )}

            {/* Entries / Ranking Editor */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-display font-bold text-base text-slate-900">
                  Daftar Pemenang / Item ({sortedEntries.length})
                </h4>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value=""
                    onChange={(e) => {
                      if (e.target.value) addProfileEntry(e.target.value);
                    }}
                    className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700"
                  >
                    <option value="">+ Pilih dari Pustaka BPMates...</option>
                    {project.profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.fullName} {p.division ? `(${p.division})` : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={addCustomEntry}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-800 text-white text-xs font-bold hover:bg-slate-900"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Item Kustom
                  </button>
                </div>
              </div>

              {sortedEntries.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                  Belum ada pemenang atau item. Pilih BPMate dari dropdown di atas atau klik &ldquo;Item
                  Kustom&rdquo; untuk tim, kutipan, atau statistik.
                </div>
              ) : (
                <div className="space-y-3">
                  {sortedEntries.map((entry, idx) => {
                    const profile = entry.profileId
                      ? project.profiles.find((p) => p.id === entry.profileId)
                      : undefined;
                    const entryAssetId = entry.customImageAssetId || profile?.photoAssetId;
                    const isOutsideLimit = idx >= selected.displayLimit;
                    return (
                      <div
                        key={entry.id}
                        className={`rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3 ${
                          isOutsideLimit ? 'opacity-70' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="w-7 h-7 rounded-lg bg-[#FFD23F] text-slate-900 font-display font-bold text-xs flex items-center justify-center">
                              #{idx + 1}
                            </span>
                            <span className="font-bold text-sm text-slate-900">
                              {profile ? profile.fullName : entry.customTitle || `Slot Peringkat #${idx + 1}`}
                            </span>
                            {profile?.division && (
                              <span className="text-[11px] bg-sky-100 text-sky-800 font-semibold px-2 py-0.5 rounded-full">
                                {profile.division}
                              </span>
                            )}
                            {isOutsideLimit && (
                              <span className="text-[10px] bg-slate-200 text-slate-600 font-semibold px-2 py-0.5 rounded-full">
                                Tersimpan (di luar Top {selected.displayLimit})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => moveEntry(entry.id, -1)}
                              disabled={idx === 0}
                              className="p-1 rounded-lg hover:bg-slate-200 disabled:opacity-30"
                              aria-label="Naikkan peringkat"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveEntry(entry.id, 1)}
                              disabled={idx === sortedEntries.length - 1}
                              className="p-1 rounded-lg hover:bg-slate-200 disabled:opacity-30"
                              aria-label="Turunkan peringkat"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeEntry(entry.id)}
                              className="p-1 rounded-lg text-red-600 hover:bg-red-50"
                              aria-label="Hapus entri"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            value={entry.customTitle ?? ''}
                            onChange={(e) => updateEntry(entry.id, { customTitle: e.target.value })}
                            placeholder={
                              profile
                                ? `Nama tampil (default: ${profile.displayName || profile.fullName})`
                                : 'Judul / Nama Tim / Kutipan'
                            }
                            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            value={entry.rankLabel ?? ''}
                            onChange={(e) => updateEntry(entry.id, { rankLabel: e.target.value })}
                            placeholder={`Label peringkat (default: #${idx + 1})`}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            value={entry.caption ?? ''}
                            onChange={(e) => updateEntry(entry.id, { caption: e.target.value })}
                            placeholder="Subjudul / Caption singkat"
                            className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>

                        {selected.template === 'big_number' && (
                          <div className="grid grid-cols-2 gap-2.5">
                            <input
                              type="text"
                              value={entry.extraData?.statValue ?? ''}
                              onChange={(e) =>
                                updateEntry(entry.id, {
                                  extraData: { ...entry.extraData, statValue: e.target.value },
                                })
                              }
                              placeholder="Angka Utama (mis. 42)"
                              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                            />
                            <input
                              type="text"
                              value={entry.extraData?.statUnit ?? ''}
                              onChange={(e) =>
                                updateEntry(entry.id, {
                                  extraData: { ...entry.extraData, statUnit: e.target.value },
                                })
                              }
                              placeholder="Satuan (mis. +, Jam, Proker)"
                              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                            />
                          </div>
                        )}

                        <textarea
                          rows={2}
                          value={entry.description ?? ''}
                          onChange={(e) => updateEntry(entry.id, { description: e.target.value })}
                          placeholder="Deskripsi, alasan menang, atau cerita di balik momen ini..."
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />

                        <ImageUploadCropper
                          compact
                          label="Foto Khusus Entri Ini (Opsional)"
                          helperText="Menggantikan foto profil bawaan hanya di kategori ini."
                          defaultCropMode="none"
                          currentAsset={entryAssetId ? assets[entryAssetId] : undefined}
                          onSaveAsset={async (asset) => {
                            await onSaveAsset(asset);
                            updateEntry(entry.id, { customImageAssetId: asset.id });
                          }}
                          onRemoveAsset={() => updateEntry(entry.id, { customImageAssetId: undefined })}
                        />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="h-64 flex flex-col items-center justify-center text-center text-slate-500">
            <p className="font-display font-bold text-lg text-slate-700">Pilih atau Tambah Kategori</p>
            <p className="text-xs mt-1">Setiap kategori dapat memiliki template dan Top N sendiri.</p>
          </div>
        )}
      </div>
    </div>
  );
};
