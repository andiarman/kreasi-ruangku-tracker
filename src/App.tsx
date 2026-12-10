import { useCallback, useRef, useState } from 'react';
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
  DEFAULT_LOGS,
  DEFAULT_MILESTONES,
  DEFAULT_PROJECT,
  INITIAL_MASCOT_MESSAGE,
  MASCOT_QUOTES,
  STORAGE_KEY_ADMIN_CREDS,
  STORAGE_KEY_ADMIN_SESSION,
  STORAGE_KEY_LOGS,
  STORAGE_KEY_MILESTONES,
  STORAGE_KEY_PROJECT,
} from './data/defaultData';
import { useLocalStorage } from './hooks/useLocalStorage';
import type {
  AdminCredentials,
  DailyLog,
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
    }, 3000);
  }, []);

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
      showToast('Login berhasil! Akses edit admin aktif.', 'success');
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

  const handleNextMascotQuote = () => {
    const randomIndex = Math.floor(Math.random() * MASCOT_QUOTES.length);
    setMascotMessage(MASCOT_QUOTES[randomIndex]);
  };

  const handleSaveProject = (updated: ProjectInfo) => {
    if (!canEdit) return;
    setProject(updated);
    setIsProjectModalOpen(false);
    showToast('Informasi proyek diperbarui!', 'success');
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
    if (editingMilestoneIdx !== null) {
      setMilestones((prev) =>
        prev.map((m, i) => (i === editingMilestoneIdx ? milestone : m))
      );
      showToast('Tahapan berhasil diperbarui!', 'success');
    } else {
      setMilestones((prev) => [...prev, milestone]);
      showToast('Tahapan baru ditambahkan!', 'success');
    }
    setIsMilestoneModalOpen(false);
  };

  const handleDeleteMilestone = (index: number) => {
    if (!canEdit) return;
    if (window.confirm('Apakah Anda yakin ingin menghapus tahapan ini?')) {
      setMilestones((prev) => prev.filter((_, i) => i !== index));
      showToast('Tahapan telah dihapus', 'info');
    }
  };

  const handleSaveDailyLog = (newLog: DailyLog) => {
    if (!canEdit) return;
    setLogs((prev) => [...prev, newLog]);
    setIsLogModalOpen(false);
    showToast('Dokumentasi harian berhasil diunggah!', 'success');
  };

  const handleDeleteDailyLog = (id: string) => {
    if (!canEdit) return;
    if (window.confirm('Hapus dokumentasi harian ini?')) {
      setLogs((prev) => prev.filter((l) => l.id !== id));
      showToast('Dokumentasi dihapus', 'info');
    }
  };

  const isUsingDefaultCreds =
    adminCreds.username === DEFAULT_ADMIN_CREDS.username &&
    adminCreds.password === DEFAULT_ADMIN_CREDS.password;

  return (
    <>
      <Header
        mode={canEdit ? 'admin' : 'client'}
        isAdminLoggedIn={isAdminLoggedIn}
        onModeChange={handleModeChange}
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
        onClose={() => setIsSettingsModalOpen(false)}
        onSaveCredentials={handleSaveAdminCredentials}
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
