
import { supabase } from './supabase';
import type {
  AssetRecord,
  WrappedProject,
} from '../types/wrapped';

const BUCKET_NAME = 'wrapped-assets';

interface CloudAssetManifest {
  id: string;
  fileName: string;
  mimeType: string;
  createdAt: string;
  path: string;
}

interface CloudWrappedPayload {
  project: WrappedProject;
  assets: CloudAssetManifest[];
}

export interface WrappedLibraryItem {
  id: string;
  project_id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

function getReferencedAssetIds(project: WrappedProject): string[] {
  const ids = new Set<string>();

  if (project.logoAssetId) ids.add(project.logoAssetId);
  if (project.groupPhotoAssetId) ids.add(project.groupPhotoAssetId);

  for (const profile of project.profiles) {
    if (profile.photoAssetId) ids.add(profile.photoAssetId);
  }

  for (const category of project.categories) {
    if (category.coverAssetId) ids.add(category.coverAssetId);

    for (const entry of category.entries) {
      if (entry.customImageAssetId) {
        ids.add(entry.customImageAssetId);
      }
    }
  }

  return [...ids];
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');

  if (!header || !base64) {
    throw new Error('Format gambar tidak valid.');
  }

  const mimeType =
    header.match(/data:(.*?);base64/)?.[1] ?? 'application/octet-stream';

  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);

  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new Blob([bytes], { type: mimeType });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca gambar dari cloud.'));
      }
    };

    reader.onerror = () => {
      reject(reader.error ?? new Error('Gagal membaca file.'));
    };

    reader.readAsDataURL(blob);
  });
}

function getFileExtension(mimeType: string): string {
  const extensions: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/jpg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
  };

  return extensions[mimeType] ?? 'bin';
}

/**
 * Menyimpan project dan gambar-gambar yang digunakan ke Supabase.
 */
export async function saveWrappedToCloud(
  project: WrappedProject,
  assets: Record<string, AssetRecord>,
  userId: string,
): Promise<void> {
  const referencedIds = getReferencedAssetIds(project);
  const manifest: CloudAssetManifest[] = [];

  for (const assetId of referencedIds) {
    const asset = assets[assetId];

    if (!asset) {
      throw new Error(
        `Gambar dengan ID ${assetId} tidak ditemukan di penyimpanan lokal.`,
      );
    }

    const extension = getFileExtension(asset.mimeType);
    const path = `${userId}/${project.id}/${asset.id}.${extension}`;
    const blob = dataUrlToBlob(asset.dataUrl);

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(path, blob, {
        upsert: true,
        contentType: asset.mimeType,
      });

    if (uploadError) throw uploadError;

    manifest.push({
      id: asset.id,
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      createdAt: asset.createdAt,
      path,
    });
  }

  const payload: CloudWrappedPayload = {
    project,
    assets: manifest,
  };

  const { error } = await supabase
    .from('internity_wrapped')
    .upsert(
      {
        user_id: userId,
        project_id: project.id,
        title: project.title,
        wrapped_data: payload,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'user_id,project_id',
      },
    );

  if (error) throw error;
}

/**
 * Mengambil daftar project Wrapped milik pengguna.
 */
export async function loadWrappedLibrary(
  userId: string,
): Promise<WrappedLibraryItem[]> {
  const { data, error } = await supabase
    .from('internity_wrapped')
    .select('id, project_id, title, created_at, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });

  if (error) throw error;

  return (data ?? []) as WrappedLibraryItem[];
}

/**
 * Membuka satu project dari cloud beserta gambar-gambarnya.
 */
export async function loadWrappedFromCloud(
  projectId: string,
  userId: string,
): Promise<{
  project: WrappedProject;
  assets: Record<string, AssetRecord>;
}> {
  const { data, error } = await supabase
    .from('internity_wrapped')
    .select('wrapped_data')
    .eq('user_id', userId)
    .eq('project_id', projectId)
    .single();

  if (error) throw error;

  const payload = data.wrapped_data as CloudWrappedPayload;

  if (!payload?.project || !Array.isArray(payload.assets)) {
    throw new Error('Data Wrapped di cloud tidak valid.');
  }

  const assetMap: Record<string, AssetRecord> = {};

  for (const item of payload.assets) {
    const { data: blob, error: downloadError } = await supabase.storage
      .from(BUCKET_NAME)
      .download(item.path);

    if (downloadError) throw downloadError;

    assetMap[item.id] = {
      id: item.id,
      fileName: item.fileName,
      mimeType: item.mimeType,
      createdAt: item.createdAt,
      dataUrl: await blobToDataUrl(blob),
    };
  }

  return {
    project: payload.project,
    assets: assetMap,
  };
}

/**
 * Menghapus satu project dan file gambar miliknya dari cloud.
 */
export async function deleteWrappedFromCloud(
  projectId: string,
  userId: string,
): Promise<void> {
  const { data, error } = await supabase
    .from('internity_wrapped')
    .select('wrapped_data')
    .eq('user_id', userId)
    .eq('project_id', projectId)
    .single();

  if (error) throw error;

  const payload = data.wrapped_data as CloudWrappedPayload;
  const paths = (payload.assets ?? []).map((asset) => asset.path);

  if (paths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove(paths);

    if (storageError) throw storageError;
  }

  const { error: deleteError } = await supabase
    .from('internity_wrapped')
    .delete()
    .eq('user_id', userId)
    .eq('project_id', projectId);

  if (deleteError) throw deleteError;
}
