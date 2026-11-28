import type { AssetRecord } from '../types/wrapped';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE_BYTES = 12 * 1024 * 1024; // 12 MB raw input limit

export interface ImageCropOptions {
  maxDimension?: number;
  quality?: number;
  cropMode?: 'none' | 'square' | 'portrait';
  offsetX?: number; // -0.5 to 0.5
  offsetY?: number; // -0.5 to 0.5
  zoom?: number; // 1 to 2.5
}

export function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return 'Format file tidak didukung. Gunakan JPG, JPEG, PNG, atau WebP.';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'Ukuran file terlalu besar (maksimal 12 MB).';
  }
  return null;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Gagal memuat gambar.'));
    img.src = src;
  });
}

/**
 * Compresses and optionally crops an image while preserving aspect ratio (never stretching faces).
 */
export async function processImageDataUrl(
  sourceDataUrl: string,
  options: ImageCropOptions = {},
): Promise<{ dataUrl: string; mimeType: string }> {
  const {
    maxDimension = 1200,
    quality = 0.86,
    cropMode = 'none',
    offsetX = 0,
    offsetY = 0,
    zoom = 1,
  } = options;

  const img = await loadImageElement(sourceDataUrl);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak tersedia di browser ini.');

  if (cropMode === 'none') {
    const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
    canvas.width = Math.max(1, Math.round(srcW * scale));
    canvas.height = Math.max(1, Math.round(srcH * scale));
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  } else {
    const targetAspect = cropMode === 'square' ? 1 : 3 / 4;
    const outW = cropMode === 'square' ? Math.min(900, maxDimension) : Math.min(900, maxDimension);
    const outH = Math.round(outW / targetAspect);
    canvas.width = outW;
    canvas.height = outH;

    // Cover-fit source rectangle without distortion
    const srcAspect = srcW / srcH;
    let baseW: number;
    let baseH: number;
    if (srcAspect > targetAspect) {
      baseH = srcH;
      baseW = srcH * targetAspect;
    } else {
      baseW = srcW;
      baseH = srcW / targetAspect;
    }

    const zoomedW = baseW / Math.max(1, zoom);
    const zoomedH = baseH / Math.max(1, zoom);

    const maxPanX = (srcW - zoomedW) / 2;
    const maxPanY = (srcH - zoomedH) / 2;

    const sx = Math.max(0, Math.min(srcW - zoomedW, (srcW - zoomedW) / 2 - offsetX * maxPanX * 2));
    const sy = Math.max(0, Math.min(srcH - zoomedH, (srcH - zoomedH) / 2 - offsetY * maxPanY * 2));

    ctx.drawImage(img, sx, sy, zoomedW, zoomedH, 0, 0, outW, outH);
  }

  // Prefer WebP for smaller IndexedDB footprint, fallback to PNG if alpha-like or JPEG
  const mimeType = sourceDataUrl.startsWith('data:image/png') ? 'image/png' : 'image/webp';
  const dataUrl = canvas.toDataURL(mimeType, quality);
  return { dataUrl, mimeType };
}

export async function createAssetFromFile(
  file: File,
  cropOptions?: ImageCropOptions,
): Promise<AssetRecord> {
  const err = validateImageFile(file);
  if (err) throw new Error(err);

  const rawDataUrl = await readFileAsDataUrl(file);
  const { dataUrl, mimeType } = await processImageDataUrl(rawDataUrl, cropOptions);

  return {
    id: generateId('asset'),
    fileName: file.name,
    mimeType,
    dataUrl,
    createdAt: new Date().toISOString(),
  };
}
