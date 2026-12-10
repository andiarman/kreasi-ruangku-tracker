import { useCallback, useEffect, useRef, useState } from 'react';
import { ClientReactionBar } from './components/ClientReactionBar';
import { DailyLogsSection } from './components/DailyLogsSection';
import { Header } from './components/Header';
import { MascotBanner } from './components/MascotBanner';
import { MilestonesSection } from './components/MilestonesSection';
import { ProjectHeaderCard } from './components/ProjectHeaderCard';
import { Toast } from './components/Toast';
import { AdminLoginModal } from './components/modals/AdminLoginModal';
import { AdminSettingsModal } from './components/modals/AdminSettingsModal';
import { DailyLogModal } from './components/modals/DailyLogModal';
import { LightboxModal } from './components/modals/LightboxModal';
import { MilestoneModal } from './components/modals/MilestoneModal';
import { ProjectModal } from './components/modals/ProjectModal';
import {
  DEFAULT_ADMIN_CREDS,
  DEFAULT_GITHUB_SYNC,
  DEFAULT_LOGS,
  DEFAULT_MILESTONES,
  DEFAULT_PROJECT,
  INITIAL_MASCOT_MESSAGE,
  MASCOT_QUOTES,
  STORAGE_KEY_ADMIN_CREDS,
  STORAGE_KEY_ADMIN_SESSION,
  STORAGE_KEY_GITHUB_SYNC,
  STORAGE_KEY_LOGS,
  STORAGE_KEY_MILESTONES,
  STORAGE_KEY_PROJECT,
} from './data/defaultData';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  fetchDatabaseFromGitHub,
  saveDatabaseToGitHub,
} from './services/githubDb';
import type {
  AdminCredentials,
  DailyLog,
  DatabasePayload,
  GitHubSyncConfig,
  Milestone,
  ProjectInfo,
  ToastState,
  ToastType,
  ViewMode,
} from './types';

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
  const [project, setProject] = useLocalStorage<ProjectInfo>(
    STORAGE_KEY_PROJECT,
    DEFAULT_PROJECT
  );
  const [milestones, setMilestones] = useLocalStorage<Milestone[]>(
    STORAGE_KEY_MILESTONES,
    DEFAULT_MILESTONES
  );
  const [logs, setLogs] = useLocalStorage<DailyLog[]>(
    STORAGE_KEY_LOGS,
    DEFAULT_LOGS
  );

  const [isSyncing, setIsSyncing] = useState(false);
  const [mascotMessage, setMascotMessage] = useState(INITIAL_MASCOT_MESSAGE);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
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

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ visible: true, message, type });
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 3500);
  }, []);

  const loadFromGitHub = useCallback(
    async (notify = false) => {
      setIsSyncing(true);
      const remoteData = await fetchDatabaseFromGitHub(githubConfig);
      setIsSyncing(false);

      if (remoteData) {
        setProject(remoteData.project);
        setMilestones(remoteData.milestones);
        setLogs(remoteData.logs);
        if (notify) {
          showToast('Data terbaru berhasil dimuat dari GitHub!', 'success');
        }
      } else if (notify) {
        showToast('Gagal memuat dari GitHub. Menampilkan data lokal.', 'info');
      }
    },
    [githubConfig, setLogs, setMilestones, setProject, showToast]
  );

  useEffect(() => {
    void loadFromGitHub(false);
    // Only fetch once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncToGitHub = useCallback(
    async (
      payload: DatabasePayload,
      commitMessage: string,
      localSuccessMsg: string,
      configOverride?: GitHubSyncConfig
    ) => {
      const activeConfig = configOverride ?? githubConfig;
      if (!activeConfig.token) {
        showToast(
          `${localSuccessMsg} (Atur GitHub Token di Pengaturan agar tersinkron ke website)`,
          'info'
        );
        return;
      }

      setIsSyncing(true);
      const result = await saveDatabaseToGitHub(
        activeConfig,
        payload,
        commitMessage
      );
      setIsSyncing(false);

      if (result.ok) {
        showToast(`${localSuccessMsg} & tersinkron ke GitHub!`, 'success');
      } else {
        showToast(`Tersimpan lokal, tapi gagal sync GitHub: ${result.error}`, 'error');
      }
    },
    [githubConfig, showToast]
  );

  const canEdit = mode === 'admin' && isAdminLoggedIn;

  const handleModeChange = (nextMode: ViewMode) => {
    if (nextMode === 'client') {
      setMode('client');
      showToast('Beralih ke Mode Klien (Hanya Lihat)', 'info');
      return;
    }

    if (!isAdminLoggedIn) {
      setIsLoginModalOpen(true);
      return;
    }

    setMode('admin');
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
    try {
      sessionStorage.removeItem(STORAGE_KEY_ADMIN_SESSION);
    } catch {
      // Ignore sessionStorage error
    }
    setMode('client');
    setIsProjectModalOpen(false);
    setIsMilestoneModalOpen(false);
    setIsLogModalOpen(false);
    setIsSettingsModalOpen(false);
    showToast('Anda telah keluar dari Mode Admin.', 'info');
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
    if (syncNow) {
      await syncToGitHub(
        { project, milestones, logs },
        'Sync dashboard data from Admin Settings',
        'Pengaturan GitHub disimpan',
        nextConfig
      );
      setIsSettingsModalOpen(false);
    } else {
      setIsSettingsModalOpen(false);
      showToast('Pengaturan GitHub disimpan.', 'success');
    }
  };

  const handleNextMascotQuote = () => {
    const randomIndex = Math.floor(Math.random() * MASCOT_QUOTES.length);
    setMascotMessage(MASCOT_QUOTES[randomIndex]);
  };

  const handleSaveProject = (updated: ProjectInfo) => {
    if (!canEdit) return;
    setProject(updated);
    setIsProjectModalOpen(false);
    void syncToGitHub(
      { project: updated, milestones, logs },
      'Update project info via Admin',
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
    if (!canEdit) return;
    const isEdit = editingMilestoneIdx !== null;
    const nextMilestones = isEdit
      ? milestones.map((m, i) => (i === editingMilestoneIdx ? milestone : m))
      : [...milestones, milestone];

    setMilestones(nextMilestones);
    setIsMilestoneModalOpen(false);
    void syncToGitHub(
      { project, milestones: nextMilestones, logs },
      isEdit
        ? `Update milestone: ${milestone.title}`
        : `Add milestone: ${milestone.title}`,
      isEdit ? 'Tahapan berhasil diperbarui' : 'Tahapan baru ditambahkan'
    );
  };

  const handleDeleteMilestone = (index: number) => {
    if (!canEdit) return;
    if (window.confirm('Apakah Anda yakin ingin menghapus tahapan ini?')) {
      const nextMilestones = milestones.filter((_, i) => i !== index);
      setMilestones(nextMilestones);
      void syncToGitHub(
        { project, milestones: nextMilestones, logs },
        'Delete milestone via Admin',
        'Tahapan telah dihapus'
      );
    }
  };

  const handleSaveDailyLog = (newLog: DailyLog) => {
    if (!canEdit) return;
    const nextLogs = [...logs, newLog];
    setLogs(nextLogs);
    setIsLogModalOpen(false);
    void syncToGitHub(
      { project, milestones, logs: nextLogs },
      `Add daily log: ${newLog.title}`,
      'Dokumentasi harian berhasil diunggah'
    );
  };

  const handleDeleteDailyLog = (id: string) => {
    if (!canEdit) return;
    if (window.confirm('Hapus dokumentasi harian ini?')) {
      const nextLogs = logs.filter((l) => l.id !== id);
      setLogs(nextLogs);
      void syncToGitHub(
        { project, milestones, logs: nextLogs },
        'Delete daily log via Admin',
        'Dokumentasi dihapus'
      );
    }
  };

  const handleManualSyncToGitHub = () => {
    if (!canEdit) return;
    void syncToGitHub(
      { project, milestones, logs },
      'Manual update dashboard via Admin button',
      'Website berhasil diupdate'
    );
  };

  const isUsingDefaultCreds =
    adminCreds.username === DEFAULT_ADMIN_CREDS.username &&
    adminCreds.password === DEFAULT_ADMIN_CREDS.password;

  return (
    <>
      <Header
        mode={canEdit ? 'admin' : 'client'}
        isAdminLoggedIn={isAdminLoggedIn}
        isSyncing={isSyncing}
        hasGitHubToken={Boolean(githubConfig.token)}
        onModeChange={handleModeChange}
        onRefreshData={() => void loadFromGitHub(true)}
        onSyncToGitHub={handleManualSyncToGitHub}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onLogout={handleAdminLogout}
      />

      <main className="max-w-6xl mx-auto w-full flex-grow space-y-6">
        <ProjectHeaderCard
          project={project}
          milestones={milestones}
          mode={canEdit ? 'admin' : 'client'}
          onEditProject={() => {
            if (canEdit) setIsProjectModalOpen(true);
          }}
        />

        <MascotBanner
          message={mascotMessage}
          onNextQuote={handleNextMascotQuote}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <MilestonesSection
            milestones={milestones}
            mode={canEdit ? 'admin' : 'client'}
            onAdd={handleOpenAddMilestone}
            onEdit={handleOpenEditMilestone}
            onDelete={handleDeleteMilestone}
          />

          <DailyLogsSection
            logs={logs}
            mode={canEdit ? 'admin' : 'client'}
            onAddLog={() => {
              if (canEdit) setIsLogModalOpen(true);
            }}
            onDeleteLog={handleDeleteDailyLog}
            onOpenLightbox={(url, caption) => setLightbox({ url, caption })}
          />
        </div>

        <ClientReactionBar
          onReaction={(_type, msg) => showToast(msg, 'success')}
        />
      </main>

      <footer className="max-w-6xl mx-auto w-full mt-8 text-center text-xs text-slate-500 font-medium pb-4">
        <p>
          &copy; 2026 Studio Kreasi Ruangku &bull; Cute Vector Project Tracker
          Dashboard
        </p>
      </footer>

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
        isOpen={isProjectModalOpen && canEdit}
        project={project}
        onClose={() => setIsProjectModalOpen(false)}
        onSave={handleSaveProject}
      />

      <MilestoneModal
        isOpen={isMilestoneModalOpen && canEdit}
        editingMilestone={
          editingMilestoneIdx !== null ? milestones[editingMilestoneIdx] : null
        }
        onClose={() => setIsMilestoneModalOpen(false)}
        onSave={handleSaveMilestone}
      />

      <DailyLogModal
        isOpen={isLogModalOpen && canEdit}
        onClose={() => setIsLogModalOpen(false)}
        onSave={handleSaveDailyLog}
        onShowToast={showToast}
      />

      <LightboxModal
        imageUrl={lightbox.url}
        caption={lightbox.caption}
        onClose={() => setLightbox({ url: null, caption: '' })}
      />

      <Toast toast={toast} />
    </>
  );
}

export default App;
