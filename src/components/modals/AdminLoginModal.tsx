import {
  ArrowEnter20Regular,
  Eye20Regular,
  EyeOff20Regular,
  LockClosed20Regular,
} from '@fluentui/react-icons';
import { useEffect, useState, type FormEvent } from 'react';

interface AdminLoginModalProps {
  isOpen: boolean;
  isUsingDefaultCreds: boolean;
  onClose: () => void;
  onLogin: (username: string, password: string) => boolean;
}

export function AdminLoginModal({
  isOpen,
  isUsingDefaultCreds,
  onClose,
  onLogin,
}: AdminLoginModalProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setUsername('');
      setPassword('');
      setShowPassword(false);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const ok = onLogin(username.trim(), password);
    if (!ok) {
      setError('Username atau password salah. Silakan coba lagi.');
    }
  };

  return (
    <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white neo-border rounded-md p-5 sm:p-6 shadow-neo-lg max-w-sm w-full space-y-4 max-h-[90vh] overflow-y-auto my-auto">
        <div className="flex justify-between items-center border-b-2 border-navyDark pb-2">
          <h3 className="font-cute text-xl font-bold flex items-center gap-2">
            <LockClosed20Regular className="w-5 h-5 text-[#B8330A]" />
            <span>Login Kontraktor (Admin)</span>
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
          Masukkan username dan password admin untuk mengaktifkan akses edit
          proyek, tahapan, dan dokumentasi.
        </p>

        {isUsingDefaultCreds && (
          <div className="bg-popYellow/40 neo-border-sm rounded-sm p-2.5 text-[11px] text-navyDark font-semibold">
            💡 Akun default: <span className="font-bold">admin</span> /{' '}
            <span className="font-bold">password123</span> (segera ubah di
            Pengaturan Admin setelah masuk).
          </div>
        )}

        {error && (
          <div className="bg-popCoral/20 border-2 border-popCoral text-red-800 rounded-sm p-2.5 text-xs font-bold">
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-bold block mb-1">Username</label>
            <input
              type="text"
              required
              autoFocus
              placeholder="Masukkan username admin"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              className="w-full bg-creamBg neo-border-sm p-2.5 rounded-sm font-semibold focus:outline-none"
            />
          </div>

          <div>
            <label className="font-bold block mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="Masukkan password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                className="w-full bg-creamBg neo-border-sm p-2.5 pr-9 rounded-sm font-semibold focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-navyDark cursor-pointer"
                title={showPassword ? 'Sembunyikan' : 'Tampilkan'}
              >
                {showPassword ? (
                  <EyeOff20Regular className="w-4 h-4" />
                ) : (
                  <Eye20Regular className="w-4 h-4" />
                )}
              </button>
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
              className="px-4 py-2 bg-popCoral text-white font-bold rounded-sm neo-border-sm shadow-neo-sm cursor-pointer flex items-center gap-1.5"
            >
              <ArrowEnter20Regular className="w-4 h-4" /> Masuk Admin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
