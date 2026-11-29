
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  FolderKanban,
  Loader2,
  Palette,
  Play,
  RotateCcw,
  Save,
  Settings,
  Users,
} from 'lucide-react';

import { useAuth } from './lib/AuthProvider';
import { saveWrappedToCloud } from './lib/wrappedService';

import type {
  AssetRecord,
  ProjectBackupBundle,
  WrappedProject,
} from './types/wrapped';

import { createDefaultProject } from './data/defaultProject';

import {
  clearAndRestoreAssets,
  loadAllAssetsFromDB,
  loadProjectFromDB,
  saveAssetToDB,
  saveProjectToDB,
} from './utils/db';

import { CustomCursor } from './components/toy/CustomCursor';
import { SheriffStarBadge } from './components/toy/ToyDecorations';

import { OverviewSettingsTab } from './components/editor/OverviewSettingsTab';
import { ProfilesManagerTab } from './components/editor/ProfilesManagerTab';
import { CategoriesManagerTab } from './components/editor/CategoriesManagerTab';
import { ThemeAssetsTab } from './components/editor/ThemeAssetsTab';
import { PreviewExportTab } from './components/editor/PreviewExportTab';

import {
  PresentationMode,
  buildSlidesList,
} from './components/presentation/PresentationMode';

type EditorTab = 'overview' | 'profiles' | 'categories' | 'theme' | 'preview';

export function App() {
  const { user, loading: authLoading } = useAuth();

  const [project, setProject] = useState<WrappedProject | null>(null);
  const [assets, setAssets] = useState<Record<string, AssetRecord>>({});
  const [loading, setLoading] = useState(true);

  const [mode, setMode] = useState<'editor' | 'presentation'>('editor');
  const [activeTab, setActiveTab] = useState<EditorTab>('overview');

  const [presentationStartIdx, setPresentationStartIdx] = useState(0);
  const [previewTargetCatId, setPreviewTargetCatId] = useState<string | null>(null);

  const [saveStatus, setSaveStatus] = useState<
    'saved' | 'saving' | 'unsaved'
  >('saved');

  const [undoSnapshot, setUndoSnapshot] = useState<{
    project: WrappedProject;
    label: string;
  } | null>(null);

  const autosaveTimer = useRef<number | null>(null);

  // Initial load from IndexedDB
  useEffect(() => {
    if (authLoading) return;

    let mounted = true;

    (async () => {
      try {
        const [savedProj, savedAssets] = await Promise.all([
          loadProjectFromDB(),
          loadAllAssetsFromDB(),
        ]);

        if (!mounted) return;

        if (savedProj) {
          setProject(savedProj);
        } else {
          const def = createDefaultProject();
          setProject(def);
          await saveProjectToDB(def);
        }

        setAssets(savedAssets);
      } catch (error) {
        console.error('Gagal memuat project lokal:', error);

        if (mounted) {
          setProject(createDefaultProject());
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [authLoading]);

  // Warn before leaving if unsaved changes remain
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveStatus === 'unsaved' || saveStatus === 'saving') {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', onBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', onBeforeUnload);
    };
  }, [saveStatus]);

  // Save project locally and synchronize with Supabase
  const persistProject = useCallback(
    async (proj: WrappedProject) => {
      setSaveStatus('saving');

      try {
        // 1. Save project to local IndexedDB
        await saveProjectToDB(proj);

        // 2. Synchronize project to Supabase
        if (user?.id) {
          const allAssets = await loadAllAssetsFromDB();

          await saveWrappedToCloud(
            proj,
            allAssets,
            user.id,
          );
        } else {
          throw new Error(
            'User belum memiliki session Supabase. Silakan refresh aplikasi.',
          );
        }

        console.log('Wrapped berhasil disimpan ke cloud.');

        setSaveStatus('saved');
      } catch (error: any) {
        console.error('GAGAL MENYIMPAN WRAPPED:', {
          message: error?.message,
          code: error?.code,
          details: error?.details,
          hint: error?.hint,
          status: error?.status,
          fullError: error,
        });

        setSaveStatus('unsaved');
      }
    },
    [user?.id],
  );

  // Handle project changes and autosave
  const handleProjectChange = useCallback(
    (
      updater: (prev: WrappedProject) => WrappedProject,
      undoLabel?: string,
    ) => {
      setProject((prev) => {
        if (!prev) return prev;

        if (undoLabel) {
          setUndoSnapshot({
            project: prev,
            label: undoLabel,
          });
        }

        const next = {
          ...updater(prev),
          updatedAt: new Date().toISOString(),
        };

        setSaveStatus('unsaved');

        if (autosaveTimer.current) {
          window.clearTimeout(autosaveTimer.current);
        }

        autosaveTimer.current = window.setTimeout(() => {
          persistProject(next);
        }, 750);

        return next;
      });
    },
    [persistProject],
  );

  // Save uploaded assets locally
  const handleSaveAsset = useCallback(async (asset: AssetRecord) => {
    await saveAssetToDB(asset);

    setAssets((prev) => ({
      ...prev,
      [asset.id]: asset,
    }));
  }, []);

  // Undo project changes
  const handleUndo = () => {
    if (!undoSnapshot) return;

    const restored = undoSnapshot.project;

    setProject(restored);
    setUndoSnapshot(null);

    persistProject(restored);
  };

  // Restore backup
  const handleRestoreBackup = async (bundle: ProjectBackupBundle) => {
    try {
      await clearAndRestoreAssets(bundle.assets);

      const assetMap: Record<string, AssetRecord> = {};

      for (const asset of bundle.assets) {
        assetMap[asset.id] = asset;
      }

      setAssets(assetMap);
      setProject(bundle.project);

      await persistProject(bundle.project);
    } catch (error: any) {
      console.error('GAGAL RESTORE BACKUP:', {
        message: error?.message,
        code: error?.code,
        details: error?.details,
        hint: error?.hint,
        fullError: error,
      });

      setSaveStatus('unsaved');
    }
  };

  // Start presentation
  const startPresentation = (slideIndex = 0) => {
    setPresentationStartIdx(slideIndex);
    setMode('presentation');
  };

  // Preview selected category
  const handlePreviewCategory = (categoryId: string) => {
    if (!project) return;

    const slides = buildSlidesList(project);

    const idx = slides.findIndex(
      (slide) =>
        slide.kind === 'category' &&
        slide.category.id === categoryId,
    );

    setPreviewTargetCatId(categoryId);

    if (idx >= 0) {
      setActiveTab('preview');
    } else {
      setActiveTab('preview');
    }
  };

  // Loading screen
  if (loading || !project) {
    return (
      <div className="min-h-screen bg-andys-sky flex flex-col items-center justify-center p-6 text-white">
        <SheriffStarBadge
          size={56}
          className="animate-spin mb-3"
        />

        <p className="font-display font-bold text-xl">
          Membuka Kotak Mainan Internity Wrapped...
        </p>
      </div>
    );
  }

  const navTabs: {
    id: EditorTab;
    label: string;
    icon: React.ReactNode;
  }[] = [
      {
        id: 'overview',
        label: 'Proyek',
        icon: <Settings className="w-4 h-4" />,
      },
      {
        id: 'profiles',
        label: 'BPMates',
        icon: <Users className="w-4 h-4" />,
      },
      {
        id: 'categories',
        label: 'Kategori',
        icon: <FolderKanban className="w-4 h-4" />,
      },
      {
        id: 'theme',
        label: 'Tema & Efek',
        icon: <Palette className="w-4 h-4" />,
      },
      {
        id: 'preview',
        label: 'Pratinjau & Ekspor',
        icon: <Download className="w-4 h-4" />,
      },
    ];

  return (
    <div
      className={
        project.themeSettings.reduceMotion
          ? 'reduce-motion'
          : ''
      }
    >
      <CustomCursor
        enabled={project.themeSettings.showCustomCursor}
        sparkleTrail={project.themeSettings.showSparkleTrail}
        reduceMotion={project.themeSettings.reduceMotion}
      />

      {mode === 'presentation' ? (
        <PresentationMode
          project={project}
          assets={assets}
          initialSlideIndex={presentationStartIdx}
          onExit={() => setMode('editor')}
          onToggleSound={() =>
            handleProjectChange((prev) => ({
              ...prev,
              themeSettings: {
                ...prev.themeSettings,
                soundEnabled: !prev.themeSettings.soundEnabled,
              },
            }))
          }
          onToggleReduceMotion={() =>
            handleProjectChange((prev) => ({
              ...prev,
              themeSettings: {
                ...prev.themeSettings,
                reduceMotion: !prev.themeSettings.reduceMotion,
              },
            }))
          }
        />
      ) : (
        <div className="min-h-screen bg-slate-100 flex flex-col">
          {/* Top Editor Header */}
          <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <SheriffStarBadge
                  size={32}
                  className="shrink-0"
                />

                <div className="min-w-0">
                  <h1 className="font-display font-bold text-base sm:text-lg text-slate-900 truncate">
                    {project.title}{' '}
                    <span className="text-sky-600">
                      Editor
                    </span>
                  </h1>

                  <p className="text-[11px] text-slate-500 truncate">
                    {project.organizationName} • {project.internshipPeriod}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Save Status Button */}
                <button
                  type="button"
                  onClick={() => persistProject(project)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700"
                  title="Simpan sekarang"
                >
                  {saveStatus === 'saving' ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600" />
                      <span className="hidden sm:inline">
                        Menyimpan...
                      </span>
                    </>
                  ) : saveStatus === 'saved' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="hidden sm:inline">
                        Tersimpan
                      </span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5 text-amber-600" />
                      <span className="hidden sm:inline">
                        Simpan
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => startPresentation(0)}
                  className="toy-btn inline-flex items-center gap-1.5 bg-[#D92B2B] text-white font-display font-bold text-xs sm:text-sm px-4 py-2 rounded-xl shadow-md"
                >
                  <Play className="w-4 h-4" />
                  <span>Mulai Presentasi</span>
                </button>
              </div>
            </div>

            {/* Sub-navigation Tabs */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto border-t border-slate-100 py-1.5">
              {navTabs.map((tab) => {
                const active = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${active
                        ? 'bg-sky-600 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100'
                      }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </header>

          {/* Undo Toast */}
          {undoSnapshot && (
            <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-4">
              <div className="bg-slate-900 text-white rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs shadow-lg">
                <span>{undoSnapshot.label}</span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="inline-flex items-center gap-1 bg-[#FFD23F] text-slate-900 font-bold px-3 py-1 rounded-lg"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Urungkan
                  </button>

                  <button
                    type="button"
                    onClick={() => setUndoSnapshot(null)}
                    className="text-white/60 hover:text-white px-1.5"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Editor Body */}
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
            {activeTab === 'overview' && (
              <OverviewSettingsTab
                project={project}
                assets={assets}
                onChange={handleProjectChange}
                onSaveAsset={handleSaveAsset}
              />
            )}

            {activeTab === 'profiles' && (
              <ProfilesManagerTab
                project={project}
                assets={assets}
                onChange={handleProjectChange}
                onSaveAsset={handleSaveAsset}
              />
            )}

            {activeTab === 'categories' && (
              <CategoriesManagerTab
                project={project}
                assets={assets}
                onChange={handleProjectChange}
                onSaveAsset={handleSaveAsset}
                onPreviewCategory={handlePreviewCategory}
              />
            )}

            {activeTab === 'theme' && (
              <ThemeAssetsTab
                project={project}
                onChange={handleProjectChange}
              />
            )}

            {activeTab === 'preview' && (
              <PreviewExportTab
                project={project}
                assets={assets}
                initialSlideId={previewTargetCatId}
                onStartPresentation={startPresentation}
                onRestoreBackup={handleRestoreBackup}
              />
            )}
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
