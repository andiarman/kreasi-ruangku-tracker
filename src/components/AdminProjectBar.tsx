import {
  Add20Regular,
  ArrowLeft20Regular,
  ArrowSync20Regular,
  DataTrending20Regular,
  Delete20Regular,
  DocumentPdf20Regular,
  Eye20Regular,
  FolderOpen20Regular,
  Link20Regular,
  Table20Regular,
} from '@fluentui/react-icons';
import type { ProjectSummary } from '../types';

interface AdminProjectBarProps {
  projects: ProjectSummary[];
  activeProjectId: string;
  activeProjectTitle: string;
  isClientPreview: boolean;
  isPortfolioView: boolean;
  isExportingPdf: boolean;
  onSelectProject: (projectId: string) => void;
  onNewProject: () => void;
  onCopyClientLink: () => void;
  onExportPdf: () => void;
  onOpenGoogleWorkspace: () => void;
  onToggleClientPreview: () => void;
  onTogglePortfolioView: () => void;
  onDeleteProject: () => void;
}

export function AdminProjectBar({
  projects,
  activeProjectId,
  activeProjectTitle,
  isClientPreview,
  isPortfolioView,
  isExportingPdf,
  onSelectProject,
  onNewProject,
  onCopyClientLink,
  onExportPdf,
  onOpenGoogleWorkspace,
  onToggleClientPreview,
  onTogglePortfolioView,
  onDeleteProject,
}: AdminProjectBarProps) {
  if (isClientPreview) {
    return (
      <section className="bg-[#F5DFD3]/70 border border-[#E6C7B5] rounded-md px-4 py-3 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs md:text-sm font-semibold text-[#2E2D2C] text-center sm:text-left">
          <span className="w-7 h-7 rounded-sm bg-[#B8330A] text-white flex items-center justify-center shrink-0">
            <Eye20Regular className="w-4 h-4" />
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
            <Link20Regular className="w-4 h-4 text-[#B8330A]" /> Salin Link Klien
          </button>
          <button
            type="button"
            onClick={onToggleClientPreview}
            className="bg-[#3F3F40] hover:bg-[#2E2D2C] text-white px-3.5 py-2 rounded-sm text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition"
          >
            <ArrowLeft20Regular className="w-4 h-4" /> Kembali ke Edit Admin
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white border border-[#E6DED5] rounded-md px-4 py-3 shadow-neo flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-grow min-w-0">
        <span className="font-semibold text-xs text-[#73706B] flex items-center gap-1.5 shrink-0">
          <FolderOpen20Regular className="w-4 h-4 text-[#B8330A]" /> Kelola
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
          onClick={onTogglePortfolioView}
          className={`px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition border ${
            isPortfolioView
              ? 'bg-[#2E2D2C] text-white border-[#2E2D2C]'
              : 'bg-[#F5DFD3] hover:bg-[#EED0C0] text-[#8F2607] border-[#E6C7B5]'
          }`}
          title="Lihat dashboard perkembangan semua proyek dengan grafik Kurva-S"
        >
          <DataTrending20Regular className="w-4 h-4" />
          <span>{isPortfolioView ? 'Kembali ke Editor' : 'Dashboard Proyek'}</span>
        </button>
        <button
          type="button"
          onClick={onNewProject}
          className="bg-[#B8330A] hover:bg-[#9A2A08] text-white px-3 py-2 rounded-sm text-xs font-semibold shadow-sm flex items-center justify-center gap-1.5 cursor-pointer transition"
        >
          <Add20Regular className="w-4 h-4" /> Proyek Baru
        </button>
        <button
          type="button"
          onClick={onToggleClientPreview}
          className="bg-[#3F3F40] hover:bg-[#2E2D2C] text-white px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
          title="Lihat tampilan proyek ini persis seperti yang dilihat klien"
        >
          <Eye20Regular className="w-4 h-4" /> Preview Klien
        </button>
        <button
          type="button"
          onClick={onCopyClientLink}
          className="bg-[#F5DFD3] hover:bg-[#EED0C0] text-[#8F2607] border border-[#E6C7B5] px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
          title="Salin link khusus proyek ini untuk dibagikan ke klien"
        >
          <Link20Regular className="w-4 h-4" /> Salin Link
        </button>
        <button
          type="button"
          onClick={onExportPdf}
          disabled={isExportingPdf}
          className="bg-white hover:bg-[#F6F4EF] text-[#2E2D2C] border border-[#E6DED5] px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition disabled:opacity-60"
          title="Unduh arsip proyek menjadi PDF interaktif sebelum dihapus"
        >
          {isExportingPdf ? (
            <ArrowSync20Regular className="w-4 h-4 animate-spin text-[#B8330A]" />
          ) : (
            <DocumentPdf20Regular className="w-4 h-4 text-[#B8330A]" />
          )}
          <span>{isExportingPdf ? 'Membuat PDF...' : 'Export PDF'}</span>
        </button>
        <button
          type="button"
          onClick={onOpenGoogleWorkspace}
          className="bg-white hover:bg-[#F5DFD3] text-[#2E2D2C] border border-[#E6DED5] px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
          title="Live sync ke Google Sheets, Docs, Slides & Link Embed"
        >
          <Table20Regular className="w-4 h-4 text-[#16A34A]" />
          <span>Google / Embed</span>
        </button>
        {projects.length > 1 && (
          <button
            type="button"
            onClick={onDeleteProject}
            className="col-span-2 sm:col-span-1 bg-white hover:bg-[#F5DFD3] hover:text-[#B8330A] text-[#73706B] border border-[#E6DED5] px-3 py-2 rounded-sm text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition"
            title="Hapus proyek yang sedang dipilih"
          >
            <Delete20Regular className="w-4 h-4" /> Hapus
          </button>
        )}
      </div>
    </section>
  );
}
