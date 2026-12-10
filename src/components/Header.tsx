import {
  ArrowSync20Regular,
  CloudArrowUp20Regular,
  Person20Regular,
  Settings20Regular,
  SignOut20Regular,
} from '@fluentui/react-icons';
import type { ViewMode } from '../types';

interface HeaderProps {
  mode: ViewMode;
  isAdminLoggedIn: boolean;
  isClientPreview: boolean;
  isSyncing: boolean;
  hasGitHubToken: boolean;
  onModeChange: (mode: ViewMode) => void;
  onRefreshData: () => void;
  onSyncToGitHub: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export function Header({
  mode,
  isAdminLoggedIn,
  isClientPreview,
  isSyncing,
  hasGitHubToken,
  onModeChange,
  onRefreshData,
  onSyncToGitHub,
  onOpenSettings,
  onLogout,
}: HeaderProps) {
  return (
    <header className="max-w-6xl mx-auto w-full mb-6">
      <div className="bg-white border border-[#E6DED5] px-4 py-3.5 md:px-6 md:py-4 rounded-md shadow-neo flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-center md:justify-start">
          <img
            src={`${import.meta.env.BASE_URL}logo-petative.svg`}
            alt="Petative Atelier"
            className="w-10 h-10 sm:w-11 sm:h-11 rounded-sm object-cover shadow-sm shrink-0"
          />
          <div>
            <h1 className="font-sans text-base sm:text-lg md:text-xl font-bold tracking-[0.04em] text-[#1E1E1E] leading-tight uppercase">
              PETATIVE ATELIER
            </h1>
            <p className="font-sans text-[11px] sm:text-xs font-medium tracking-[0.01em] text-[#57544F] text-left">
              Architecture &amp; Interior
            </p>
          </div>
        </div>

        {/* Mode Switcher (Admin / Client) + Sync & Admin Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={onRefreshData}
            disabled={isSyncing}
            className="bg-[#F6F4EF] hover:bg-[#F5DFD3] text-[#2E2D2C] border border-[#E6DED5] px-3 py-2 rounded-sm text-xs font-semibold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60"
            title="Muat ulang data terbaru dari GitHub"
          >
            <ArrowSync20Regular
              className={`w-4 h-4 ${isSyncing ? 'animate-spin text-[#B8330A]' : 'text-[#73706B]'}`}
            />
            <span>{isSyncing ? 'Sinkronisasi...' : 'Refresh'}</span>
          </button>

          {isAdminLoggedIn && !isClientPreview && (
            <div className="flex items-center gap-1 bg-[#F6F4EF] border border-[#E6DED5] p-1 rounded-sm">
              <span className="text-[11px] font-semibold px-2 text-[#73706B] hidden sm:inline">
                Mode:
              </span>
              <button
                type="button"
                onClick={() => onModeChange('client')}
                className={`px-3 py-1.5 rounded-sm text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                  mode === 'client'
                    ? 'bg-white text-[#B8330A] border border-[#E6DED5] shadow-sm'
                    : 'text-[#73706B] hover:text-[#2E2D2C]'
                }`}
              >
                <Person20Regular className="w-3.5 h-3.5" /> Mode Klien
              </button>
              <button
                type="button"
                onClick={() => onModeChange('admin')}
                className={`px-3 py-1.5 rounded-sm text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                  mode === 'admin'
                    ? 'bg-[#B8330A] text-white shadow-sm'
                    : 'text-[#73706B] hover:text-[#2E2D2C]'
                }`}
              >
                <Settings20Regular className="w-3.5 h-3.5" /> Mode Kontraktor (Admin)
              </button>
            </div>
          )}

          {isAdminLoggedIn && mode === 'admin' && !isClientPreview && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSyncToGitHub}
                disabled={isSyncing}
                className="bg-[#DD5B2B] hover:bg-[#B8330A] text-white px-3.5 py-2 rounded-sm text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60"
                title="Kirim & update semua perubahan ke website (GitHub)"
              >
                {isSyncing ? (
                  <ArrowSync20Regular className="w-4 h-4 animate-spin" />
                ) : (
                  <CloudArrowUp20Regular className="w-4 h-4" />
                )}
                <span>{isSyncing ? 'Mengupdate...' : 'Update Website'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="bg-white hover:bg-[#F6F4EF] text-[#2E2D2C] border border-[#E6DED5] px-3 py-2 rounded-sm text-xs font-semibold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition"
                title="Pengaturan Database GitHub & Akun Admin"
              >
                <Settings20Regular className="w-4 h-4 text-[#73706B]" /> Pengaturan
                {!hasGitHubToken && (
                  <span className="bg-[#B8330A] text-white text-[10px] px-1.5 py-0.2 rounded-full">
                    !
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="bg-white hover:bg-[#F5DFD3] hover:text-[#B8330A] text-[#73706B] border border-[#E6DED5] px-3 py-2 rounded-sm text-xs font-semibold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition"
                title="Keluar dari Mode Admin"
              >
                <SignOut20Regular className="w-4 h-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
