import type { ViewMode } from '../types';

interface HeaderProps {
  mode: ViewMode;
  isAdminLoggedIn: boolean;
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
      <div className="bg-white border border-slate-200/90 px-4 py-3.5 md:px-6 md:py-4 rounded-2xl shadow-neo flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 bg-slate-900 text-amber-400 rounded-xl flex items-center justify-center text-xl shadow-sm">
            🏠
          </div>
          <div>
            <h1 className="font-cute text-xl md:text-2xl font-extrabold tracking-tight text-slate-900">
              KREASI RUANGKU
            </h1>
            <p className="text-xs font-medium text-slate-500">
              Interior &amp; Home Renovation Studio
            </p>
          </div>
        </div>

        {/* Mode Switcher (Admin / Client) + Sync & Admin Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onRefreshData}
            disabled={isSyncing}
            className="bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60"
            title="Muat ulang data terbaru dari GitHub"
          >
            <i
              className={`fa-solid ${isSyncing ? 'fa-spinner fa-spin text-blue-600' : 'fa-rotate text-slate-500'}`}
            />
            <span className="hidden sm:inline">
              {isSyncing ? 'Sinkronisasi...' : 'Refresh'}
            </span>
          </button>

          <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 p-1 rounded-xl">
            <span className="text-[11px] font-semibold px-2 text-slate-500 hidden sm:inline">
              Mode:
            </span>
            <button
              type="button"
              onClick={() => onModeChange('client')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                mode === 'client'
                  ? 'bg-white text-emerald-700 border border-slate-200 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <i className="fa-solid fa-user text-[11px]" /> Mode Klien
            </button>
            <button
              type="button"
              onClick={() => onModeChange('admin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                mode === 'admin'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <i
                className={`fa-solid ${
                  isAdminLoggedIn ? 'fa-user-gear' : 'fa-lock'
                } text-[11px]`}
              />{' '}
              Mode Kontraktor (Admin)
            </button>
          </div>

          {isAdminLoggedIn && mode === 'admin' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSyncToGitHub}
                disabled={isSyncing}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60"
                title="Kirim & update semua perubahan ke website (GitHub)"
              >
                <i
                  className={`fa-solid ${isSyncing ? 'fa-spinner fa-spin' : 'fa-cloud-arrow-up'}`}
                />
                <span>{isSyncing ? 'Mengupdate...' : 'Update Website'}</span>
              </button>
              <button
                type="button"
                onClick={onOpenSettings}
                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition"
                title="Pengaturan Database GitHub & Akun Admin"
              >
                <i className="fa-solid fa-gear text-slate-500" /> Pengaturan
                {!hasGitHubToken && (
                  <span className="bg-rose-600 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                    !
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-600 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition"
                title="Keluar dari Mode Admin"
              >
                <i className="fa-solid fa-right-from-bracket" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
