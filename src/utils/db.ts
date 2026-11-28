import type { AssetRecord, ProjectBackupBundle, WrappedProject } from '../types/wrapped';

const DB_NAME = 'internity-wrapped-db';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_ASSETS = 'assets';
const ACTIVE_PROJECT_ID = 'active-wrapped-project';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_ASSETS)) {
        db.createObjectStore(STORE_ASSETS, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('Gagal membuka IndexedDB'));
  });
}

export async function loadProjectFromDB(): Promise<WrappedProject | null> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const store = tx.objectStore(STORE_PROJECTS);
    const req = store.get(ACTIVE_PROJECT_ID);
    req.onsuccess = () => {
      const record = req.result as { id: string; data: WrappedProject } | undefined;
      resolve(record?.data ?? null);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveProjectToDB(project: WrappedProject): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    const store = tx.objectStore(STORE_PROJECTS);
    store.put({ id: ACTIVE_PROJECT_ID, data: project });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function saveAssetToDB(asset: AssetRecord): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ASSETS, 'readwrite');
    const store = tx.objectStore(STORE_ASSETS);
    store.put(asset);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function deleteAssetFromDB(assetId: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ASSETS, 'readwrite');
    const store = tx.objectStore(STORE_ASSETS);
    store.delete(assetId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadAllAssetsFromDB(): Promise<Record<string, AssetRecord>> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ASSETS, 'readonly');
    const store = tx.objectStore(STORE_ASSETS);
    const req = store.getAll();
    req.onsuccess = () => {
      const list = (req.result as AssetRecord[]) ?? [];
      const map: Record<string, AssetRecord> = {};
      for (const item of list) {
        map[item.id] = item;
      }
      resolve(map);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function clearAndRestoreAssets(assets: AssetRecord[]): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_ASSETS, 'readwrite');
    const store = tx.objectStore(STORE_ASSETS);
    store.clear();
    for (const asset of assets) {
      store.put(asset);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function validateBackupBundle(raw: unknown): raw is ProjectBackupBundle {
  if (!raw || typeof raw !== 'object') return false;
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) return false;
  if (!obj.project || typeof obj.project !== 'object') return false;
  const proj = obj.project as Record<string, unknown>;
  if (
    typeof proj.id !== 'string' ||
    typeof proj.title !== 'string' ||
    !Array.isArray(proj.categories) ||
    !Array.isArray(proj.profiles)
  ) {
    return false;
  }
  if (!Array.isArray(obj.assets)) return false;
  return true;
}
