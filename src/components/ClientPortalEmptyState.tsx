import {
  Clock24Regular,
  LockClosed24Regular,
  Search24Regular,
} from '@fluentui/react-icons';
import { useState, type FormEvent } from 'react';

interface ClientPortalEmptyStateProps {
  invalidProjectId?: string | null;
  isLoading: boolean;
  onOpenProjectCode: (projectId: string) => void;
  onAdminLoginClick: () => void;
}

export function ClientPortalEmptyState({
  invalidProjectId,
  isLoading,
  onOpenProjectCode,
  onAdminLoginClick,
}: ClientPortalEmptyStateProps) {
  const [codeInput, setCodeInput] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = codeInput.trim().toLowerCase().replace(/^#/, '');
    if (cleaned) {
      onOpenProjectCode(cleaned);
    }
  };

  return (
    <section className="bg-white border border-[#E6DED5] rounded-md p-8 md:p-10 shadow-neo text-center max-w-xl mx-auto my-6 space-y-5">
      <div className="w-16 h-16 bg-[#F5DFD3] border border-[#E6C7B5] text-[#B8330A] rounded-md flex items-center justify-center shadow-sm mx-auto">
        {isLoading ? (
          <Clock24Regular className="w-8 h-8 animate-pulse" />
        ) : invalidProjectId ? (
          <Search24Regular className="w-8 h-8" />
        ) : (
          <LockClosed24Regular className="w-8 h-8" />
        )}
      </div>

      {isLoading ? (
        <>
          <h2 className="font-cute text-2xl font-bold text-[#B8330A]">
            Memuat Data Proyek...
          </h2>
          <p className="text-xs text-[#73706B] font-medium">
            Mohon tunggu sebentar, sedang mengambil progres terbaru.
          </p>
        </>
      ) : (
        <>
          <div className="space-y-2">
            <h2 className="font-cute text-2xl md:text-3xl font-bold text-[#B8330A]">
              {invalidProjectId
                ? 'Proyek Tidak Ditemukan'
                : 'Portal Progres Klien'}
            </h2>
            <p className="text-xs md:text-sm text-[#73706B] font-medium leading-relaxed">
              {invalidProjectId
                ? `Kode proyek "${invalidProjectId}" tidak ditemukan. Pastikan Anda menggunakan link lengkap dari kontraktor Anda.`
                : 'Demi privasi antar klien, setiap proyek hanya dapat diakses melalui link khusus atau Kode Proyek yang dibagikan oleh tim Petative Atelier.'}
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto pt-2"
          >
            <input
              type="text"
              placeholder="Masukkan ID Proyek (contoh: kr-2026-08)"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              className="flex-grow bg-[#F6F4EF] border border-[#E6DED5] px-3 py-2.5 rounded-sm text-xs font-semibold text-[#2E2D2C] focus:outline-none focus:border-[#B8330A]"
            />
            <button
              type="submit"
              className="bg-[#B8330A] hover:bg-[#9A2A08] text-white px-4 py-2.5 rounded-sm font-semibold text-xs shadow-sm cursor-pointer shrink-0 transition"
            >
              Buka Proyek &rarr;
            </button>
          </form>

          <div className="pt-3 border-t border-dashed border-[#E6DED5]">
            <button
              type="button"
              onClick={onAdminLoginClick}
              className="text-xs font-semibold text-[#73706B] hover:text-[#B8330A] underline cursor-pointer"
            >
              Anda Kontraktor / Admin? Masuk di sini
            </button>
          </div>
        </>
      )}
    </section>
  );
}
