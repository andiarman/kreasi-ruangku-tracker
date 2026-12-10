import type { ProjectSummary } from '../types';

interface AdminProjectBarProps {
  projects: ProjectSummary[];
  activeProjectId: string;
  activeProjectTitle: string;
  isClientPreview: boolean;
  isExportingPdf: boolean;
  onSelectProject: (projectId: string) => void;
  onNewProject: () => void;
  onCopyClientLink: () => void;
  onExportPdf: () => void;
  onToggleClientPreview: () => void;
  onDeleteProject: () => void;
}

export function AdminProjectBar({
  projects,
  activeProjectId,
  activeProjectTitle,
  isClientPreview,
  isExportingPdf,
  onSelectProject,
  onNewProject,
  onCopyClientLink,
  onExportPdf,
  onToggleClientPreview,
  onDeleteProject,
}: AdminProjectBarProps) {
  if (isClientPreview) {
    return (
      <section className="bg-[#F5DFD3]/70 border border-[#E6C7B5] rounded-md px-4 py-3 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs md:text-sm font-semibold text-[#2E2D2C] text-center sm:text-left">
          <span className="w-7 h-7 rounded-sm bg-[#B8330A] text-white flex items-center justify-center text-xs shrink-0">
            <i className="fa-solid fa-eye" />
          </span>
          <span>
            Mode Preview Klien — Menampilkan tampilan klien untuk{' '}
            <span className="font-bold underline decoration-[#B8330A]">
              {activeProjectTitle}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCopyClientLink}
            className="bg-white hover:bg-[#F6F4EF] text-[#2E2D2C] border border-[#E6DED5] px-3 py-2 rounded-sm text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition"
          >
            <i className="fa-solid fa-link text-[#B8330A]" /> Salin Link Klien
          </button>
          <button
            type="button"
            onClick={onToggleClientPreview}
            className="bg-[#3F3F40] hover:bg-[#2E2D2C] text-white px-3.5 py-2 rounded-sm text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition"
          >
            <i className="fa-solid fa-arrow-left" /> Kembali ke Edit Admin
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white border border-[#E6DED5] rounded-md px-4 py-3 shadow-neo flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-grow min-w-0">
        <span className="font-semibold text-xs text-[#73706B] flex items-center gap-1.5 shrink-0">
          <i className="fa-solid fa-folder-open text-[#B8330A]" /> Kelola
          Proyek ({projects.length}):
        </span>
        <select
          value={activeProjectId}
          onChange={(e) => onSelectProject(e.target.value)}
          className="bg-[#F6F4EF] border border-[#E6DED5] rounded-sm px-3 py-2 text-xs font-semibold text-[#2E2D2C] flex-grow min-w-0 lg:max-w-xs focus:outline-none focus:border-[#B8330A] cursor-pointer"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.code} — {p.title}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onNewProject}
          className="bg-[#B8330A] hover:bg-[#9A2A08] text-white px-3 py-2 rounded-sm text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition"
        >
          <i className="fa-solid fa-plus" /> Proyek Baru
        </button>
        <button
          type="button"
          onClick={onToggleClientPreview}
          className="bg-[#3F3F40] hover:bg-[#2E2D2C] text-white px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
          title="Lihat tampilan proyek ini persis seperti yang dilihat klien"
        >
          <i className="fa-solid fa-eye" /> Preview Klien
        </button>
        <button
          type="button"
          onClick={onCopyClientLink}
          className="bg-[#F5DFD3] hover:bg-[#EED0C0] text-[#8F2607] border border-[#E6C7B5] px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
          title="Salin link khusus proyek ini untuk dibagikan ke klien"
        >
          <i className="fa-solid fa-link" /> Salin Link
        </button>
        <button
          type="button"
          onClick={onExportPdf}
          disabled={isExportingPdf}
          className="bg-white hover:bg-[#F6F4EF] text-[#2E2D2C] border border-[#E6DED5] px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-60"
          title="Unduh arsip proyek menjadi PDF interaktif sebelum dihapus"
        >
          <i
            className={`fa-solid ${isExportingPdf ? 'fa-spinner fa-spin text-[#B8330A]' : 'fa-file-pdf text-[#B8330A]'}`}
          />{' '}
          {isExportingPdf ? 'Membuat PDF...' : 'Export PDF'}
        </button>
        {projects.length > 1 && (
          <button
            type="button"
            onClick={onDeleteProject}
            className="col-span-2 sm:col-span-1 bg-white hover:bg-[#F5DFD3] hover:text-[#B8330A] text-[#73706B] border border-[#E6DED5] px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
            title="Hapus proyek yang sedang dipilih"
          >
            <i className="fa-solid fa-trash" /> Hapus
          </button>
        )}
      </div>
    </section>
  );
}
