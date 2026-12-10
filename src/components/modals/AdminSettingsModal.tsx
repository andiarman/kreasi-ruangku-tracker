import {
  ArrowSync20Regular,
  CloudArrowUp20Regular,
  Database20Regular,
  Eye20Regular,
  EyeOff20Regular,
  Key20Regular,
  Settings20Regular,
} from '@fluentui/react-icons';
import { useEffect, useState, type FormEvent } from 'react';
import type { AdminCredentials, GitHubSyncConfig } from '../../types';

interface AdminSettingsModalProps {
  isOpen: boolean;
  currentCreds: AdminCredentials;
  githubConfig: GitHubSyncConfig;
  isSyncing: boolean;
  onClose: () => void;
  onSaveCredentials: (nextCreds: AdminCredentials) => void;
  onSaveGitHubConfig: (nextConfig: GitHubSyncConfig, syncNow: boolean) => void;
}

export function AdminSettingsModal({
  isOpen,
  currentCreds,
  githubConfig,
  isSyncing,
  onClose,
  onSaveCredentials,
  onSaveGitHubConfig,
}: AdminSettingsModalProps) {
  const [activeTab, setActiveTab] = useState<'github' | 'account'>('github');

  // GitHub Sync State
  const [owner, setOwner] = useState('');
  const [repo, setRepo] = useState('');
  const [branch, setBranch] = useState('');
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);

  // Account State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setOwner(githubConfig.owner);
      setRepo(githubConfig.repo);
      setBranch(githubConfig.branch);
      setToken(githubConfig.token);
      setShowToken(false);

      setCurrentPassword('');
      setNewUsername(currentCreds.username);
      setNewPassword('');
      setConfirmPassword('');
      setError('');
    }
  }, [isOpen, currentCreds.username, githubConfig]);

  if (!isOpen) return null;

  const handleSaveGitHub = (e: FormEvent, syncNow: boolean) => {
    e.preventDefault();
    onSaveGitHubConfig(
      {
        owner: owner.trim(),
        repo: repo.trim(),
        branch: branch.trim() || 'main',
        token: token.trim(),
      },
      syncNow
    );
  };

  const handleSaveAccount = (e: FormEvent) => {
    e.preventDefault();

    if (currentPassword !== currentCreds.password) {
      setError('Password saat ini tidak sesuai.');
      return;
    }

    const trimmedUser = newUsername.trim();
    if (trimmedUser.length < 3) {
      setError('Username minimal 3 karakter.');
      return;
    }

    if (newPassword && newPassword.length < 4) {
      setError('Password baru minimal 4 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Konfirmasi password baru tidak cocok.');
      return;
    }

    onSaveCredentials({
      username: trimmedUser,
      password: newPassword || currentCreds.password,
    });
  };

  return (
    <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white neo-border rounded-md p-5 sm:p-6 shadow-neo-lg max-w-md w-full space-y-4 max-h-[90vh] overflow-y-auto my-auto">
        <div className="flex justify-between items-center border-b-2 border-navyDark pb-2">
          <h3 className="font-cute text-xl font-bold flex items-center gap-2">
            <Settings20Regular className="w-5 h-5 text-[#B8330A]" />
            <span>Pengaturan Admin</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-navyDark font-bold text-lg cursor-pointer"
          >
            &times;
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2 bg-creamBg p-1.5 rounded-sm neo-border-sm text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setActiveTab('github');
              setError('');
            }}
            className={`py-2 rounded-sm transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'github'
                ? 'bg-popMint neo-border-sm shadow-neo-sm text-navyDark'
                : 'text-slate-500 hover:text-navyDark'
            }`}
          >
            <Database20Regular className="w-4 h-4" /> Database GitHub
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('account');
              setError('');
            }}
            className={`py-2 rounded-sm transition cursor-pointer flex items-center justify-center gap-1.5 ${
              activeTab === 'account'
                ? 'bg-popYellow neo-border-sm shadow-neo-sm text-navyDark'
                : 'text-slate-500 hover:text-navyDark'
            }`}
          >
            <Key20Regular className="w-4 h-4" /> Akun Login
          </button>
        </div>

        {activeTab === 'github' ? (
          <form
            onSubmit={(e) => handleSaveGitHub(e, true)}
            className="space-y-3 text-xs"
          >
            <div className="bg-popBlue/15 neo-border-sm rounded-sm p-2.5 text-[11px] text-navyDark font-medium space-y-1">
              <p>
                Setiap perubahan Admin akan otomatis di-commit ke{' '}
                <code className="bg-white px-1 rounded font-bold">
                  public/data.json
                </code>{' '}
                di repo GitHub Anda sehingga langsung tampil untuk semua klien.
              </p>
              <a
                href="https://github.com/settings/tokens/new?scopes=repo&description=KreasiRuangkuTracker"
                target="_blank"
                rel="noreferrer"
                className="inline-block font-bold text-blue-700 underline hover:text-blue-900"
              >
                🔑 Buat GitHub Token (pilih scope &ldquo;repo&rdquo;) &rarr;
              </a>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold block mb-1">Owner GitHub</label>
                <input
                  type="text"
                  required
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold focus:outline-none"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">Nama Repo</label>
                <input
                  type="text"
                  required
                  value={repo}
                  onChange={(e) => setRepo(e.target.value)}
                  className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold block mb-1">Branch</label>
              <input
                type="text"
                required
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold focus:outline-none"
              />
            </div>

            <div>
              <label className="font-bold block mb-1">
                GitHub Personal Access Token (PAT)
              </label>
              <div className="relative">
                <input
                  type={showToken ? 'text' : 'password'}
                  placeholder="ghp_xxxxxxxxxxxx atau github_pat_xxxx"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full bg-creamBg neo-border-sm p-2 pr-9 rounded-sm font-semibold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowToken((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-navyDark cursor-pointer"
                >
                  {showToken ? (
                    <EyeOff20Regular className="w-4 h-4" />
                  ) : (
                    <Eye20Regular className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-[10px] text-slate-500 mt-1">
                *Token disimpan aman di browser Admin Anda saja, tidak di-push ke
                repo.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-2 bg-slate-200 font-bold rounded-sm neo-border-sm cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSyncing}
                className="px-4 py-2 bg-popMint font-bold rounded-sm neo-border-sm shadow-neo-sm cursor-pointer disabled:opacity-60 flex items-center gap-1.5"
              >
                {isSyncing ? (
                  <ArrowSync20Regular className="w-4 h-4 animate-spin" />
                ) : (
                  <CloudArrowUp20Regular className="w-4 h-4" />
                )}
                {isSyncing ? 'Menyinkronkan...' : 'Simpan & Sinkronkan'}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSaveAccount} className="space-y-3 text-xs">
            <p className="text-xs text-slate-600 font-medium">
              Ubah username atau password admin untuk mengamankan akses edit
              dashboard.
            </p>

            {error && (
              <div className="bg-popCoral/20 border-2 border-popCoral text-red-800 rounded-sm p-2.5 text-xs font-bold">
                ❌ {error}
              </div>
            )}

            <div>
              <label className="font-bold block mb-1">Password Saat Ini</label>
              <input
                type="password"
                required
                placeholder="Konfirmasi password saat ini"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                  setError('');
                }}
                className="w-full bg-creamBg neo-border-sm p-2.5 rounded-sm font-semibold focus:outline-none"
              />
            </div>

            <div>
              <label className="font-bold block mb-1">
                Username Admin Baru
              </label>
              <input
                type="text"
                required
                value={newUsername}
                onChange={(e) => {
                  setNewUsername(e.target.value);
                  setError('');
                }}
                className="w-full bg-creamBg neo-border-sm p-2.5 rounded-sm font-semibold focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="font-bold block mb-1">
                  Password Baru (Opsional)
                </label>
                <input
                  type="password"
                  placeholder="Kosongkan jika tetap"
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value);
                    setError('');
                  }}
                  className="w-full bg-creamBg neo-border-sm p-2.5 rounded-sm font-semibold focus:outline-none"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">
                  Konfirmasi Password
                </label>
                <input
                  type="password"
                  placeholder="Ulangi password baru"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError('');
                  }}
                  className="w-full bg-creamBg neo-border-sm p-2.5 rounded-sm font-semibold focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-slate-200 font-bold rounded-sm neo-border-sm cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-popYellow font-bold rounded-sm neo-border-sm shadow-neo-sm cursor-pointer"
              >
                Simpan Akun
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
