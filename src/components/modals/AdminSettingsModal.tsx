import { useEffect, useState, type FormEvent } from 'react';
import type { AdminCredentials } from '../../types';

interface AdminSettingsModalProps {
  isOpen: boolean;
  currentCreds: AdminCredentials;
  onClose: () => void;
  onSaveCredentials: (nextCreds: AdminCredentials) => void;
}

export function AdminSettingsModal({
  isOpen,
  currentCreds,
  onClose,
  onSaveCredentials,
}: AdminSettingsModalProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCurrentPassword('');
      setNewUsername(currentCreds.username);
      setNewPassword('');
      setConfirmPassword('');
      setError('');
    }
  }, [isOpen, currentCreds.username]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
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
    <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white neo-border rounded-3xl p-6 shadow-neo-lg max-w-md w-full space-y-4">
        <div className="flex justify-between items-center border-b-2 border-navyDark pb-2">
          <h3 className="font-cute text-xl font-bold flex items-center gap-2">
            <span>⚙️</span> Pengaturan Akun Admin
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-navyDark font-bold text-lg cursor-pointer"
          >
            &times;
          </button>
        </div>

        <p className="text-xs text-slate-600 font-medium">
          Ubah username atau password admin untuk mengamankan akses edit
          dashboard.
        </p>

        {error && (
          <div className="bg-popCoral/20 border-2 border-popCoral text-red-800 rounded-xl p-2.5 text-xs font-bold">
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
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
              className="w-full bg-creamBg neo-border-sm p-2.5 rounded-xl font-semibold focus:outline-none"
            />
          </div>

          <div>
            <label className="font-bold block mb-1">Username Admin Baru</label>
            <input
              type="text"
              required
              value={newUsername}
              onChange={(e) => {
                setNewUsername(e.target.value);
                setError('');
              }}
              className="w-full bg-creamBg neo-border-sm p-2.5 rounded-xl font-semibold focus:outline-none"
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
                className="w-full bg-creamBg neo-border-sm p-2.5 rounded-xl font-semibold focus:outline-none"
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
                className="w-full bg-creamBg neo-border-sm p-2.5 rounded-xl font-semibold focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 font-bold rounded-xl neo-border-sm cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-popMint font-bold rounded-xl neo-border-sm shadow-neo-sm cursor-pointer"
            >
              Simpan Pengaturan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
