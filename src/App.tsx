import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminPortfolioDashboard } from './components/AdminPortfolioDashboard';
import { AdminProjectBar } from './components/AdminProjectBar';
import { ClientPortalEmptyState } from './components/ClientPortalEmptyState';
import { ClientReactionBar } from './components/ClientReactionBar';
import { DailyLogsSection } from './components/DailyLogsSection';
import { Header } from './components/Header';
import { HomeGalleryPage } from './components/HomeGalleryPage';
import { MascotBanner } from './components/MascotBanner';
import { MilestonesSection } from './components/MilestonesSection';
import { ProjectHeaderCard } from './components/ProjectHeaderCard';
import { ProjectScheduleChart } from './components/ProjectScheduleChart';
import { Toast } from './components/Toast';
import { AdminLoginModal } from './components/modals/AdminLoginModal';
import { AdminSettingsModal } from './components/modals/AdminSettingsModal';
import { DailyLogModal } from './components/modals/DailyLogModal';
import { GoogleWorkspaceModal } from './components/modals/GoogleWorkspaceModal';
import { LightboxModal } from './components/modals/LightboxModal';
import { MilestoneModal } from './components/modals/MilestoneModal';
import { ProjectModal } from './components/modals/ProjectModal';
import {
  DEFAULT_ADMIN_CREDS,
  DEFAULT_GITHUB_SYNC,
  DEFAULT_LOGS,
  DEFAULT_MILESTONES,
  DEFAULT_PROJECT,
  DEFAULT_PROJECT_CODE,
  DEFAULT_PROJECT_ID,
  DEFAULT_PROJECT_TYPE,
  DEFAULT_SITE_CONTENT,
  STORAGE_KEY_ADMIN_CREDS,
  STORAGE_KEY_ADMIN_SESSION,
  STORAGE_KEY_GITHUB_SYNC,
  STORAGE_KEY_PROJECTS_INDEX,
  STORAGE_KEY_PROJECTS_MAP,
  STORAGE_KEY_SITE_CONTENT,
} from './data/defaultData';
import { useLocalStorage } from './hooks/useLocalStorage';
import { exportProjectToPdf } from './services/exportProjectPdf';
import {
  deleteProjectFromGitHub,
  fetchProjectByIdFromGitHub,
  fetchProjectIndexFromGitHub,
  fetchSiteContentFromGitHub,
  saveProjectToGitHub,
  saveSiteContentToGitHub,
} from './services/githubDb';
import type {
  AdminCredentials,
  DailyLog,
  GitHubSyncConfig,
  Milestone,
  ProjectDocument,
  ProjectInfo,
  ProjectSummary,
  SiteContent,
  ToastState,
  ToastType,
  ViewMode,
} from './types';

function getUrlProjectId(): string | null {
  try {
    const raw = new URLSearchParams(window.location.search).get('project');
    return raw ? raw.trim().toLowerCase() : null;
  } catch {
    return null;
  }
}

function isUrlEmbedMode(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('embed') === '1';
  } catch {
    return false;
  }
}

function generateProjectId(): string {
  const year = new Date().getFullYear();
  const suffix = Math.random().toString(36).substring(2, 6);
  return `kr-${year}-${suffix}`;
}

export function App() {
  const [adminCreds, setAdminCreds] = useLocalStorage<AdminCredentials>(
    STORAGE_KEY_ADMIN_CREDS,
    DEFAULT_ADMIN_CREDS
  );
  const [githubConfig, setGithubConfig] = useLocalStorage<GitHubSyncConfig>(
    STORAGE_KEY_GITHUB_SYNC,
    DEFAULT_GITHUB_SYNC
  );
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEY_ADMIN_SESSION) === 'true';
    } catch {
      return false;
    }
  });

  const [mode, setMode] = useState<ViewMode>(() =>
    isAdminLoggedIn ? 'admin' : 'client'
  );

  // Admin-only project index & local cache map
  const [projectsIndex, setProjectsIndex] = useLocalStorage<ProjectSummary[]>(
    STORAGE_KEY_PROJECTS_INDEX,
    [
      {
        id: DEFAULT_PROJECT_ID,
        code: DEFAULT_PROJECT_CODE,
        type: DEFAULT_PROJECT_TYPE,
        title: DEFAULT_PROJECT.title,
        pm: DEFAULT_PROJECT.pm,
        updatedAt: new Date().toISOString(),
      },
    ]
  );
  const [projectsCache, setProjectsCache] = useLocalStorage<
    Record<string, ProjectDocument>
  >(STORAGE_KEY_PROJECTS_MAP, {});
  const [siteContent, setSiteContent] = useLocalStorage<SiteContent>(
    STORAGE_KEY_SITE_CONTENT,
    DEFAULT_SITE_CONTENT
  );

  const [urlProjectId, setUrlProjectId] = useState<string | null>(() =>
    getUrlProjectId()
  );
  const [showPortalModal, setShowPortalModal] = useState(false);
  const [isHomeGalleryView, setIsHomeGalleryView] = useState(false);
  const [activeProjectId, setActiveProjectId] = useState<string>(
    () => getUrlProjectId() || DEFAULT_PROJECT_ID
  );
  const [activeDoc, setActiveDoc] = useState<ProjectDocument | null>(null);
  const [notFoundProjectId, setNotFoundProjectId] = useState<string | null>(
    null
  );

  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoadingAllProjects, setIsLoadingAllProjects] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isClientPreview, setIsClientPreview] = useState(false);
  const [isPortfolioView, setIsPortfolioView] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isGoogleWorkspaceModalOpen, setIsGoogleWorkspaceModalOpen] =
    useState(false);
  const [projectModalState, setProjectModalState] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
  }>({ open: false, mode: 'edit' });
  const [isMilestoneModalOpen, setIsMilestoneModalOpen] = useState(false);
  const [editingMilestoneIdx, setEditingMilestoneIdx] = useState<number | null>(
    null
  );
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{
    url: string | null;
    caption: string;
  }>({ url: null, caption: '' });

  const [toast, setToast] = useState<ToastState>({
    visible: false,
    message: '',
    type: 'success',
  });
  const toastTimerRef = useRef<number | null>(null);

  const canEdit = mode === 'admin' && isAdminLoggedIn;
  const effectiveViewMode: ViewMode =
    canEdit && !isClientPreview ? 'admin' : 'client';
  const isEmbedView = isUrlEmbedMode() && !canEdit;

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ visible: true, message, type });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3500);
  }, []);

  const loadSingleProject = useCallback(
    async (projectId: string, notify = false) => {
      setIsSyncing(true);
      setNotFoundProjectId(null);

      const remoteDoc = await fetchProjectByIdFromGitHub(
        githubConfig,
        projectId
      );
      setIsSyncing(false);

      if (remoteDoc) {
        setActiveDoc(remoteDoc);
        setProjectsCache((prev) => ({ ...prev, [projectId]: remoteDoc }));
        if (notify) {
          showToast('Data proyek terbaru dimuat dari GitHub!', 'success');
        }
        return true;
      }

      const cached = projectsCache[projectId];
      if (cached) {
        setActiveDoc(cached);
        if (notify) {
          showToast('Menampilkan data proyek tersimpan lokal.', 'info');
        }
        return true;
      }

      setActiveDoc(null);
      setNotFoundProjectId(projectId);
      if (notify) {
        showToast(`Proyek "${projectId}" tidak ditemukan.`, 'error');
      }
      return false;
    },
    [githubConfig, projectsCache, setProjectsCache, showToast]
  );

  const loadAdminWorkspace = useCallback(
    async (preferredProjectId?: string, notify = false) => {
      setIsSyncing(true);
      const remoteIndex = await fetchProjectIndexFromGitHub(githubConfig);
      const nextIndex =
        remoteIndex && remoteIndex.length > 0 ? remoteIndex : projectsIndex;

      if (remoteIndex && remoteIndex.length > 0) {
        setProjectsIndex(remoteIndex);
      }

      const targetId =
        preferredProjectId &&
        nextIndex.some((p) => p.id === preferredProjectId)
          ? preferredProjectId
          : nextIndex[0]?.id || DEFAULT_PROJECT_ID;

      setActiveProjectId(targetId);
      setIsSyncing(false);
      await loadSingleProject(targetId, notify);
    },
    [
      githubConfig,
      loadSingleProject,
      projectsIndex,
      setProjectsIndex,
    ]
  );

  // Initial load on mount
  useEffect(() => {
    void fetchSiteContentFromGitHub(githubConfig).then((remoteSite) => {
      if (remoteSite) setSiteContent(remoteSite);
    });
    if (canEdit) {
      void loadAdminWorkspace(urlProjectId || undefined, false);
    } else if (urlProjectId) {
      void loadSingleProject(urlProjectId, false);
    }
    // Run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncProjectDoc = useCallback(
    async (
      nextDoc: ProjectDocument,
      nextIndex: ProjectSummary[],
      commitMessage: string,
      localSuccessMsg: string,
      configOverride?: GitHubSyncConfig
    ) => {
      setActiveDoc(nextDoc);
      setProjectsIndex(nextIndex);
      setProjectsCache((prev) => ({ ...prev, [nextDoc.id]: nextDoc }));

      const activeConfig = configOverride ?? githubConfig;
      if (!activeConfig.token) {
        showToast(
          `${localSuccessMsg} (Atur GitHub Token di Pengaturan agar tersinkron ke website)`,
          'info'
        );
        return;
      }

      setIsSyncing(true);
      const result = await saveProjectToGitHub(
        activeConfig,
        nextDoc,
        nextIndex,
        commitMessage
      );
      setIsSyncing(false);

      if (result.ok) {
        showToast(`${localSuccessMsg} & tersinkron ke GitHub!`, 'success');
      } else {
        showToast(
          `Tersimpan lokal, tapi gagal sync GitHub: ${result.error}`,
          'error'
        );
      }
    },
    [githubConfig, setProjectsCache, setProjectsIndex, showToast]
  );

  const buildUpdatedIndex = (
    doc: ProjectDocument,
    currentIndex: ProjectSummary[]
  ): ProjectSummary[] => {
    const summary: ProjectSummary = {
      id: doc.id,
      code: doc.code,
      type: doc.type,
      title: doc.project.title,
      pm: doc.project.pm,
      updatedAt: new Date().toISOString(),
    };
    const exists = currentIndex.some((p) => p.id === doc.id);
    if (exists) {
      return currentIndex.map((p) => (p.id === doc.id ? summary : p));
    }
    return [...currentIndex, summary];
  };

  const handleModeChange = (nextMode: ViewMode) => {
    if (nextMode === 'client') {
      setMode('client');
      if (!urlProjectId) {
        setActiveDoc(null);
      } else {
        void loadSingleProject(urlProjectId, false);
      }
      showToast('Beralih ke Mode Klien (Hanya Lihat)', 'info');
      return;
    }

    if (!isAdminLoggedIn) {
      setIsLoginModalOpen(true);
      return;
    }

    setMode('admin');
    void loadAdminWorkspace(activeProjectId, false);
    showToast('Beralih ke Mode Kontraktor/Admin (Akses Edit)', 'info');
  };

  const handleAdminLogin = (username: string, password: string): boolean => {
    if (username === adminCreds.username && password === adminCreds.password) {
      setIsAdminLoggedIn(true);
      try {
        sessionStorage.setItem(STORAGE_KEY_ADMIN_SESSION, 'true');
      } catch {
        // Ignore sessionStorage error
      }
      setIsLoginModalOpen(false);
      setMode('admin');
      void loadAdminWorkspace(urlProjectId || activeProjectId, false);
      if (!githubConfig.token) {
        showToast(
          'Login berhasil! Buka Pengaturan untuk menghubungkan GitHub Token.',
          'info'
        );
      } else {
        showToast('Login berhasil! Akses edit admin aktif.', 'success');
      }
      return true;
    }
    return false;
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setIsClientPreview(false);
    setIsPortfolioView(false);
    try {
      sessionStorage.removeItem(STORAGE_KEY_ADMIN_SESSION);
    } catch {
      // Ignore sessionStorage error
    }
    setMode('client');
    setProjectModalState({ open: false, mode: 'edit' });
    setIsMilestoneModalOpen(false);
    setIsLogModalOpen(false);
    setIsSettingsModalOpen(false);

    if (!urlProjectId) {
      setActiveDoc(null);
    } else {
      void loadSingleProject(urlProjectId, false);
    }
    showToast('Anda telah keluar dari Mode Admin.', 'info');
  };

  const handleOpenClientProjectCode = (projectId: string) => {
    const nextUrl = `${window.location.pathname}?project=${encodeURIComponent(projectId)}`;
    window.history.replaceState({}, '', nextUrl);
    setUrlProjectId(projectId);
    setActiveProjectId(projectId);
    setShowPortalModal(false);
    void loadSingleProject(projectId, true);
  };

  const handleUpdateSiteContent = async (
    nextContent: SiteContent,
    commitMsg: string
  ) => {
    setSiteContent(nextContent);
    if (!githubConfig.token) {
      showToast(
        'Tersimpan lokal. Atur GitHub Token di Pengaturan agar tersinkron ke website.',
        'info'
      );
      return;
    }
    setIsSyncing(true);
    const res = await saveSiteContentToGitHub(
      githubConfig,
      nextContent,
      commitMsg
    );
    setIsSyncing(false);
    if (res.ok) {
      showToast('Galeri & Tentang Kami tersinkron ke GitHub!', 'success');
    } else {
      showToast(`Tersimpan lokal, gagal sync GitHub: ${res.error}`, 'error');
    }
  };

  const handleSelectAdminProject = (projectId: string) => {
    setActiveProjectId(projectId);
    setIsPortfolioView(false);
    void loadSingleProject(projectId, false);
  };

  const handleLoadAllProjectsForPortfolio = useCallback(
    async (forceRefresh = false) => {
      setIsLoadingAllProjects(true);
      const remoteIndex = await fetchProjectIndexFromGitHub(githubConfig);
      const list =
        remoteIndex && remoteIndex.length > 0 ? remoteIndex : projectsIndex;
      if (remoteIndex && remoteIndex.length > 0) {
        setProjectsIndex(remoteIndex);
      }

      const targets = forceRefresh
        ? list
        : list.filter((p) => !projectsCache[p.id]);

      if (targets.length > 0) {
        const fetched = await Promise.all(
          targets.map((p) => fetchProjectByIdFromGitHub(githubConfig, p.id))
        );
        setProjectsCache((prev) => {
          const next = { ...prev };
          fetched.forEach((doc) => {
            if (doc) next[doc.id] = doc;
          });
          return next;
        });
      }
      setIsLoadingAllProjects(false);
    },
    [githubConfig, projectsCache, projectsIndex, setProjectsCache, setProjectsIndex]
  );

  const handleTogglePortfolioView = () => {
    setIsPortfolioView((prev) => {
      const next = !prev;
      if (next) {
        void handleLoadAllProjectsForPortfolio(false);
      }
      return next;
    });
  };

  const handleCopyClientLink = async () => {
    if (!activeDoc) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}?project=${encodeURIComponent(activeDoc.id)}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(`Link klien untuk "${activeDoc.project.title}" disalin!`, 'success');
    } catch {
      window.prompt('Salin link khusus klien berikut:', shareUrl);
    }
  };

  const handleDeleteCurrentProject = async () => {
    if (!canEdit || !activeDoc || projectsIndex.length <= 1) return;
    if (
      !window.confirm(
        `Hapus proyek "${activeDoc.project.title}" secara permanen?`
      )
    ) {
      return;
    }

    const deletedId = activeDoc.id;
    const nextIndex = projectsIndex.filter((p) => p.id !== deletedId);
    setProjectsIndex(nextIndex);
    setProjectsCache((prev) => {
      const copy = { ...prev };
      delete copy[deletedId];
      return copy;
    });

    if (githubConfig.token) {
      setIsSyncing(true);
      const res = await deleteProjectFromGitHub(
        githubConfig,
        deletedId,
        nextIndex
      );
      setIsSyncing(false);
      if (res.ok) {
        showToast('Proyek dihapus & disinkronkan ke GitHub.', 'info');
      } else {
        showToast(`Dihapus lokal, gagal hapus di GitHub: ${res.error}`, 'error');
      }
    } else {
      showToast('Proyek dihapus dari daftar lokal.', 'info');
    }

    const nextId = nextIndex[0].id;
    setActiveProjectId(nextId);
    void loadSingleProject(nextId, false);
  };

  const handleSaveAdminCredentials = (nextCreds: AdminCredentials) => {
    setAdminCreds(nextCreds);
    setIsSettingsModalOpen(false);
    showToast('Pengaturan akun admin berhasil diperbarui!', 'success');
  };

  const handleSaveGitHubConfig = async (
    nextConfig: GitHubSyncConfig,
    syncNow: boolean
  ) => {
    setGithubConfig(nextConfig);
    if (syncNow && activeDoc) {
      const nextIndex = buildUpdatedIndex(activeDoc, projectsIndex);
      await syncProjectDoc(
        activeDoc,
        nextIndex,
        `Sync project ${activeDoc.id} from Admin Settings`,
        'Pengaturan GitHub disimpan',
        nextConfig
      );
      setIsSettingsModalOpen(false);
    } else {
      setIsSettingsModalOpen(false);
      showToast('Pengaturan GitHub disimpan.', 'success');
    }
  };

  const handleSaveProjectModal = (
    updatedInfo: ProjectInfo,
    projectType: string
  ) => {
    if (!canEdit) return;

    if (projectModalState.mode === 'create') {
      const newId = generateProjectId();
      const newDoc: ProjectDocument = {
        id: newId,
        code: `#${newId.toUpperCase()}`,
        type: projectType,
        project: updatedInfo,
        milestones: DEFAULT_MILESTONES.map((m) => ({
          ...m,
          status: 'Belum Dimulai',
          progress: 0,
        })),
        logs: [],
      };
      const nextIndex = buildUpdatedIndex(newDoc, projectsIndex);
      setActiveProjectId(newId);
      setProjectModalState({ open: false, mode: 'edit' });
      void syncProjectDoc(
        newDoc,
        nextIndex,
        `Create new project: ${updatedInfo.title}`,
        `Proyek "${updatedInfo.title}" dibuat`
      );
      return;
    }

    if (!activeDoc) return;
    const nextDoc: ProjectDocument = {
      ...activeDoc,
      type: projectType,
      project: updatedInfo,
    };
    const nextIndex = buildUpdatedIndex(nextDoc, projectsIndex);
    setProjectModalState({ open: false, mode: 'edit' });
    void syncProjectDoc(
      nextDoc,
      nextIndex,
      `Update project info: ${updatedInfo.title}`,
      'Informasi proyek diperbarui'
    );
  };

  const handleOpenAddMilestone = () => {
    if (!canEdit) return;
    setEditingMilestoneIdx(null);
    setIsMilestoneModalOpen(true);
  };

  const handleOpenEditMilestone = (index: number) => {
    if (!canEdit) return;
    setEditingMilestoneIdx(index);
    setIsMilestoneModalOpen(true);
  };

  const handleSaveMilestone = (milestone: Milestone) => {
    if (!canEdit || !activeDoc) return;
    const isEdit = editingMilestoneIdx !== null;
    const nextMilestones = isEdit
      ? activeDoc.milestones.map((m, i) =>
          i === editingMilestoneIdx ? milestone : m
        )
      : [...activeDoc.milestones, milestone];

    const nextDoc: ProjectDocument = {
      ...activeDoc,
      milestones: nextMilestones,
    };
    const nextIndex = buildUpdatedIndex(nextDoc, projectsIndex);
    setIsMilestoneModalOpen(false);
    void syncProjectDoc(
      nextDoc,
      nextIndex,
      isEdit
        ? `Update milestone (${activeDoc.id}): ${milestone.title}`
        : `Add milestone (${activeDoc.id}): ${milestone.title}`,
      isEdit ? 'Tahapan berhasil diperbarui' : 'Tahapan baru ditambahkan'
    );
  };

  const handleDeleteMilestone = (index: number) => {
    if (!canEdit || !activeDoc) return;
    if (window.confirm('Apakah Anda yakin ingin menghapus tahapan ini?')) {
      const nextMilestones = activeDoc.milestones.filter((_, i) => i !== index);
      const nextDoc: ProjectDocument = {
        ...activeDoc,
        milestones: nextMilestones,
      };
      const nextIndex = buildUpdatedIndex(nextDoc, projectsIndex);
      void syncProjectDoc(
        nextDoc,
        nextIndex,
        `Delete milestone (${activeDoc.id})`,
        'Tahapan telah dihapus'
      );
    }
  };

  const handleSaveDailyLog = (newLog: DailyLog) => {
    if (!canEdit || !activeDoc) return;
    const nextLogs = [...activeDoc.logs, newLog];
    const nextDoc: ProjectDocument = {
      ...activeDoc,
      logs: nextLogs,
    };
    const nextIndex = buildUpdatedIndex(nextDoc, projectsIndex);
    setIsLogModalOpen(false);
    void syncProjectDoc(
      nextDoc,
      nextIndex,
      `Add daily log (${activeDoc.id}): ${newLog.title}`,
      'Dokumentasi harian berhasil diunggah'
    );
  };

  const handleDeleteDailyLog = (id: string) => {
    if (!canEdit || !activeDoc) return;
    if (window.confirm('Hapus dokumentasi harian ini?')) {
      const nextLogs = activeDoc.logs.filter((l) => l.id !== id);
      const nextDoc: ProjectDocument = {
        ...activeDoc,
        logs: nextLogs,
      };
      const nextIndex = buildUpdatedIndex(nextDoc, projectsIndex);
      void syncProjectDoc(
        nextDoc,
        nextIndex,
        `Delete daily log (${activeDoc.id})`,
        'Dokumentasi dihapus'
      );
    }
  };

  const handleManualSyncToGitHub = () => {
    if (!canEdit || !activeDoc) return;
    const nextIndex = buildUpdatedIndex(activeDoc, projectsIndex);
    void syncProjectDoc(
      activeDoc,
      nextIndex,
      `Manual update project ${activeDoc.id}`,
      'Website berhasil diupdate'
    );
  };

  const handleExportPdf = async () => {
    if (!canEdit || !activeDoc) return;
    setIsExportingPdf(true);
    try {
      await exportProjectToPdf(activeDoc);
      showToast('PDF arsip proyek berhasil diunduh!', 'success');
    } catch {
      showToast('Gagal membuat file PDF proyek.', 'error');
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleRefresh = () => {
    if (canEdit) {
      void loadAdminWorkspace(activeProjectId, true);
    } else if (urlProjectId) {
      void loadSingleProject(urlProjectId, true);
    }
  };

  const isUsingDefaultCreds =
    adminCreds.username === DEFAULT_ADMIN_CREDS.username &&
    adminCreds.password === DEFAULT_ADMIN_CREDS.password;

  const fallbackProject = activeDoc?.project || DEFAULT_PROJECT;
  const fallbackMilestones = activeDoc?.milestones || DEFAULT_MILESTONES;
  const fallbackLogs = activeDoc?.logs || DEFAULT_LOGS;

  return (
    <div className="relative min-h-screen flex flex-col justify-between">
      {/* Subtle Zoomed Architectural Logo Watermark Background */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none overflow-hidden z-0 select-none"
      >
        <img
          src={`${import.meta.env.BASE_URL}logo-watermark.svg`}
          alt=""
          className="absolute -bottom-32 -right-32 md:-bottom-48 md:-right-40 w-[560px] md:w-[860px] lg:w-[1020px] h-auto opacity-[0.06]"
        />
      </div>

      <div className="relative z-10 flex flex-col justify-between flex-grow">
      {!isEmbedView && (
        <Header
          mode={canEdit ? 'admin' : 'client'}
          isAdminLoggedIn={isAdminLoggedIn}
          isClientPreview={isClientPreview}
          isSyncing={isSyncing}
          hasGitHubToken={Boolean(githubConfig.token)}
          onModeChange={handleModeChange}
          onRefreshData={handleRefresh}
          onSyncToGitHub={handleManualSyncToGitHub}
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onLogout={handleAdminLogout}
        />
      )}

      <main className="max-w-6xl mx-auto w-full flex-grow space-y-6">
        {canEdit && (
          <AdminProjectBar
            projects={projectsIndex}
            activeProjectId={activeProjectId}
            activeProjectTitle={fallbackProject.title}
            isClientPreview={isClientPreview}
            isPortfolioView={isPortfolioView}
            isExportingPdf={isExportingPdf}
            onSelectProject={(id) => {
              setIsHomeGalleryView(false);
              handleSelectAdminProject(id);
            }}
            onNewProject={() =>
              setProjectModalState({ open: true, mode: 'create' })
            }
            onCopyClientLink={() => void handleCopyClientLink()}
            onExportPdf={() => void handleExportPdf()}
            onOpenGoogleWorkspace={() => setIsGoogleWorkspaceModalOpen(true)}
            onToggleClientPreview={() => {
              setIsPortfolioView(false);
              setIsHomeGalleryView(false);
              setIsClientPreview((prev) => !prev);
            }}
            onTogglePortfolioView={() => {
              setIsHomeGalleryView(false);
              handleTogglePortfolioView();
            }}
            onDeleteProject={() => void handleDeleteCurrentProject()}
          />
        )}

        {canEdit && !isClientPreview && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setIsPortfolioView(false);
                setIsHomeGalleryView((prev) => !prev);
              }}
              className="text-xs font-semibold px-3 py-1.5 rounded-sm border border-[#E6DED5] bg-white hover:bg-[#F5DFD3] text-[#2E2D2C] cursor-pointer transition"
            >
              {isHomeGalleryView
                ? '← Kembali ke Editor Proyek'
                : '🖼️ Kelola Galeri Depan, About & Tim'}
            </button>
          </div>
        )}

        {canEdit && isHomeGalleryView && !isClientPreview ? (
          <HomeGalleryPage
            siteContent={siteContent}
            isAdmin={true}
            onOpenClientPortal={() => setShowPortalModal(true)}
            onUpdateSiteContent={(next, msg) =>
              void handleUpdateSiteContent(next, msg)
            }
          />
        ) : canEdit && isPortfolioView && !isClientPreview ? (
          <AdminPortfolioDashboard
            projectsIndex={projectsIndex}
            projectsMap={projectsCache}
            activeProjectId={activeProjectId}
            isLoadingAll={isLoadingAllProjects}
            onSelectProject={handleSelectAdminProject}
            onRefreshAll={() => void handleLoadAllProjectsForPortfolio(true)}
          />
        ) : !activeDoc ? (
          notFoundProjectId || isSyncing ? (
            <ClientPortalEmptyState
              invalidProjectId={notFoundProjectId}
              isLoading={isSyncing}
              onOpenProjectCode={handleOpenClientProjectCode}
              onAdminLoginClick={() => setIsLoginModalOpen(true)}
            />
          ) : (
            <HomeGalleryPage
              siteContent={siteContent}
              isAdmin={false}
              onOpenClientPortal={() => setShowPortalModal(true)}
              onUpdateSiteContent={(next, msg) =>
                void handleUpdateSiteContent(next, msg)
              }
            />
          )
        ) : (
          <>
            <ProjectHeaderCard
              projectCode={activeDoc.code}
              projectType={activeDoc.type}
              project={fallbackProject}
              milestones={fallbackMilestones}
              mode={effectiveViewMode}
              onEditProject={() => {
                if (canEdit && !isClientPreview)
                  setProjectModalState({ open: true, mode: 'edit' });
              }}
            />

            <MascotBanner
              project={fallbackProject}
              milestones={fallbackMilestones}
              logs={fallbackLogs}
            />

            <ProjectScheduleChart
              project={fallbackProject}
              milestones={fallbackMilestones}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <MilestonesSection
                milestones={fallbackMilestones}
                mode={effectiveViewMode}
                onAdd={handleOpenAddMilestone}
                onEdit={handleOpenEditMilestone}
                onDelete={handleDeleteMilestone}
              />

              <DailyLogsSection
                logs={fallbackLogs}
                milestones={fallbackMilestones}
                mode={effectiveViewMode}
                onAddLog={() => {
                  if (canEdit && !isClientPreview) setIsLogModalOpen(true);
                }}
                onDeleteLog={handleDeleteDailyLog}
                onOpenLightbox={(url, caption) => setLightbox({ url, caption })}
              />
            </div>

            {!isEmbedView && (
              <ClientReactionBar
                projectTitle={fallbackProject.title}
                pmName={fallbackProject.pm}
                pmPhone={fallbackProject.pmPhone}
              />
            )}
          </>
        )}
      </main>

      {!isEmbedView && (
        <footer className="max-w-6xl mx-auto w-full mt-8 text-center text-xs text-[#73706B] font-medium pb-4">
          <p>
            &copy; 2026 Petative Atelier &bull; Architecture &amp; Interior
            Project Tracker
            {!isAdminLoggedIn && (
              <>
                {' '}
                &bull;{' '}
                <button
                  type="button"
                  onClick={() => setIsLoginModalOpen(true)}
                  className="underline hover:text-[#B8330A] cursor-pointer"
                >
                  Admin
                </button>
              </>
            )}
          </p>
        </footer>
      )}

      <AdminLoginModal
        isOpen={isLoginModalOpen}
        isUsingDefaultCreds={isUsingDefaultCreds}
        onClose={() => setIsLoginModalOpen(false)}
        onLogin={handleAdminLogin}
      />

      <AdminSettingsModal
        isOpen={isSettingsModalOpen}
        currentCreds={adminCreds}
        githubConfig={githubConfig}
        isSyncing={isSyncing}
        onClose={() => setIsSettingsModalOpen(false)}
        onSaveCredentials={handleSaveAdminCredentials}
        onSaveGitHubConfig={(cfg, syncNow) =>
          void handleSaveGitHubConfig(cfg, syncNow)
        }
      />

      <ProjectModal
        isOpen={projectModalState.open && canEdit}
        mode={projectModalState.mode}
        projectType={activeDoc?.type || DEFAULT_PROJECT_TYPE}
        project={fallbackProject}
        onClose={() => setProjectModalState({ open: false, mode: 'edit' })}
        onSave={handleSaveProjectModal}
      />

      <MilestoneModal
        isOpen={isMilestoneModalOpen && canEdit}
        editingMilestone={
          editingMilestoneIdx !== null
            ? fallbackMilestones[editingMilestoneIdx]
            : null
        }
        onClose={() => setIsMilestoneModalOpen(false)}
        onSave={handleSaveMilestone}
      />

      <DailyLogModal
        isOpen={isLogModalOpen && canEdit}
        milestones={fallbackMilestones}
        onClose={() => setIsLogModalOpen(false)}
        onSave={handleSaveDailyLog}
        onShowToast={showToast}
      />

      <GoogleWorkspaceModal
        isOpen={isGoogleWorkspaceModalOpen && canEdit}
        projectId={activeProjectId}
        projectTitle={fallbackProject.title}
        githubConfig={githubConfig}
        onClose={() => setIsGoogleWorkspaceModalOpen(false)}
        onShowToast={(msg) => showToast(msg, 'success')}
      />

      {showPortalModal && (
        <div
          className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowPortalModal(false)}
        >
          <div
            className="max-w-xl w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowPortalModal(false)}
              className="absolute top-3 right-3 z-10 bg-[#F6F4EF] border border-[#E6DED5] text-[#2E2D2C] w-8 h-8 rounded-sm font-bold text-lg cursor-pointer"
            >
              &times;
            </button>
            <ClientPortalEmptyState
              invalidProjectId={notFoundProjectId}
              isLoading={isSyncing}
              onOpenProjectCode={handleOpenClientProjectCode}
              onAdminLoginClick={() => {
                setShowPortalModal(false);
                setIsLoginModalOpen(true);
              }}
            />
          </div>
        </div>
      )}

      <LightboxModal
        imageUrl={lightbox.url}
        caption={lightbox.caption}
        onClose={() => setLightbox({ url: null, caption: '' })}
      />

      <Toast toast={toast} />
      </div>
    </div>
  );
}

export default App;
