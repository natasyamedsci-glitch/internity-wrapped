import React, { useRef, useState } from 'react';
import { ImagePlus, Trash2, Upload, ZoomIn } from 'lucide-react';
import type { AssetRecord } from '../../types/wrapped';
import {
  generateId,
  processImageDataUrl,
  readFileAsDataUrl,
  validateImageFile,
} from '../../utils/imageUtils';

interface ImageUploadCropperProps {
  currentAsset?: AssetRecord;
  onSaveAsset: (asset: AssetRecord) => Promise<void>;
  onRemoveAsset?: () => void;
  defaultCropMode?: 'none' | 'square' | 'portrait';
  label?: string;
  helperText?: string;
  compact?: boolean;
}

export const ImageUploadCropper: React.FC<ImageUploadCropperProps> = ({
  currentAsset,
  onSaveAsset,
  onRemoveAsset,
  defaultCropMode = 'square',
  label = 'Foto Profil',
  helperText = 'Format JPG, PNG, atau WebP (maks. 12 MB)',
  compact = false,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [rawSrc, setRawSrc] = useState<string | null>(null);
  const [rawName, setRawName] = useState<string>('photo.webp');
  const [cropMode, setCropMode] = useState<'none' | 'square' | 'portrait'>(defaultCropMode);
  const [zoom, setZoom] = useState(1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    const err = validateImageFile(file);
    if (err) {
      setError(err);
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setRawSrc(dataUrl);
      setRawName(file.name);
      setZoom(1);
      setOffsetX(0);
      setOffsetY(0);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Gagal membaca gambar.');
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmCrop = async () => {
    if (!rawSrc) return;
    setSaving(true);
    setError(null);
    try {
      const { dataUrl, mimeType } = await processImageDataUrl(rawSrc, {
        cropMode,
        zoom,
        offsetX,
        offsetY,
        maxDimension: 1200,
        quality: 0.86,
      });
      const asset: AssetRecord = {
        id: generateId('asset'),
        fileName: rawName,
        mimeType,
        dataUrl,
        createdAt: new Date().toISOString(),
      };
      await onSaveAsset(asset);
      setRawSrc(null);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : 'Gagal memproses gambar.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-slate-700">{label}</span>
        {currentAsset && onRemoveAsset && !rawSrc && (
          <button
            type="button"
            onClick={onRemoveAsset}
            className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-3.5 h-3.5" /> Hapus
          </button>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {rawSrc ? (
        <div className="rounded-2xl border-2 border-sky-300 bg-sky-50/70 p-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-sky-900">Atur Posisi & Potong</span>
            <div className="flex gap-1">
              {(['square', 'portrait', 'none'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setCropMode(mode)}
                  className={`px-2 py-0.5 rounded-lg text-[11px] font-bold border ${
                    cropMode === mode
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {mode === 'square' ? '1:1' : mode === 'portrait' ? '3:4' : 'Asli'}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`mx-auto overflow-hidden rounded-xl border-2 border-white shadow bg-slate-200 relative ${
              cropMode === 'portrait' ? 'w-36 aspect-[3/4]' : 'w-36 aspect-square'
            }`}
          >
            <img
              src={rawSrc}
              alt="Preview crop"
              className="w-full h-full object-cover transition-transform"
              style={{
                transform: `scale(${zoom}) translate(${offsetX * 30}%, ${offsetY * 30}%)`,
              }}
            />
          </div>

          {cropMode !== 'none' && (
            <div className="space-y-1.5 text-[11px] text-slate-600">
              <label className="flex items-center gap-2">
                <ZoomIn className="w-3.5 h-3.5 shrink-0" />
                <span className="w-12">Zoom</span>
                <input
                  type="range"
                  min={1}
                  max={2.4}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="flex-1"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-16 pl-5">Geser X</span>
                <input
                  type="range"
                  min={-0.5}
                  max={0.5}
                  step={0.02}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="flex-1"
                />
              </label>
              <label className="flex items-center gap-2">
                <span className="w-16 pl-5">Geser Y</span>
                <input
                  type="range"
                  min={-0.5}
                  max={0.5}
                  step={0.02}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="flex-1"
                />
              </label>
            </div>
          )}

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setRawSrc(null)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleConfirmCrop}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Foto'}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          {currentAsset ? (
            <img
              src={currentAsset.dataUrl}
              alt={label}
              className={`${compact ? 'w-14 h-14' : 'w-20 h-20'} rounded-2xl object-cover border-2 border-amber-300 shadow-sm bg-white shrink-0`}
            />
          ) : (
            <div
              className={`${compact ? 'w-14 h-14' : 'w-20 h-20'} rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-slate-400 shrink-0`}
            >
              <ImagePlus className="w-6 h-6" />
            </div>
          )}

          <div className="space-y-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-300 hover:border-sky-400 text-xs font-bold text-slate-700 shadow-sm transition"
            >
              <Upload className="w-3.5 h-3.5" />
              {currentAsset ? 'Ganti Foto' : 'Unggah Foto'}
            </button>
            <p className="text-[11px] text-slate-500">{helperText}</p>
          </div>
        </div>
      )}

      {error && (
        <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-1.5">
          {error}
        </p>
      )}
    </div>
  );
};
