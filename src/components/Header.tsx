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
      <div className="bg-popYellow neo-border p-4 rounded-2xl shadow-neo flex flex-col md:flex-row justify-between items-center gap-4">
        {/* Logo & Brand */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-popCoral neo-border rounded-xl flex items-center justify-center text-2xl shadow-neo-sm transform -rotate-3">
            🏠
          </div>
          <div>
            <h1 className="font-cute text-2xl font-bold tracking-wide text-navyDark">
              KREASI RUANGKU
            </h1>
            <p className="text-xs font-semibold text-slate-700">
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
            className="bg-white hover:bg-popBlue hover:text-white text-navyDark neo-border px-3 py-2 rounded-xl text-xs font-bold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60"
            title="Muat ulang data terbaru dari GitHub"
          >
            <i
              className={`fa-solid ${isSyncing ? 'fa-spinner fa-spin' : 'fa-rotate'}`}
            />
            <span className="hidden sm:inline">
              {isSyncing ? 'Sinkronisasi...' : 'Refresh'}
            </span>
          </button>

          <div className="flex items-center gap-2 bg-white neo-border p-1.5 rounded-xl shadow-neo-sm">
            <span className="text-xs font-bold px-2 text-slate-600 hidden sm:inline">
              Mode Tampilan:
            </span>
            <button
              type="button"
              onClick={() => onModeChange('client')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                mode === 'client'
                  ? 'neo-border-sm bg-popMint shadow-neo-sm text-navyDark'
                  : 'bg-slate-100 text-slate-500 hover:bg-popMint hover:text-navyDark'
              }`}
            >
              <i className="fa-solid fa-user text-xs" /> Mode Klien
            </button>
            <button
              type="button"
              onClick={() => onModeChange('admin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                mode === 'admin'
                  ? 'neo-border-sm bg-popCoral text-white shadow-neo-sm'
                  : 'bg-slate-100 text-slate-500 hover:bg-popCoral hover:text-navyDark'
              }`}
            >
              <i
                className={`fa-solid ${
                  isAdminLoggedIn ? 'fa-user-gear' : 'fa-lock'
                } text-xs`}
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
                className="bg-popMint hover:brightness-95 text-navyDark neo-border px-3 py-2 rounded-xl text-xs font-bold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition disabled:opacity-60"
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
                className={`neo-border px-3 py-2 rounded-xl text-xs font-bold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition ${
                  hasGitHubToken
                    ? 'bg-white text-navyDark hover:bg-popPurple hover:text-white'
                    : 'bg-white text-navyDark hover:bg-popPurple hover:text-white'
                }`}
                title="Pengaturan Database GitHub & Akun Admin"
              >
                <i className="fa-solid fa-gear" /> Pengaturan
                {!hasGitHubToken && (
                  <span className="bg-popCoral text-white text-[10px] px-1.5 py-0.2 rounded-full">
                    !
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="bg-navyDark hover:bg-popCoral text-white neo-border px-3 py-2 rounded-xl text-xs font-bold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition"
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
