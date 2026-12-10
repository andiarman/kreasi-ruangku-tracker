import type { ProjectSummary } from '../types';

interface AdminProjectBarProps {
  projects: ProjectSummary[];
  activeProjectId: string;
  activeProjectTitle: string;
  isClientPreview: boolean;
  onSelectProject: (projectId: string) => void;
  onNewProject: () => void;
  onCopyClientLink: () => void;
  onToggleClientPreview: () => void;
  onDeleteProject: () => void;
}

export function AdminProjectBar({
  projects,
  activeProjectId,
  activeProjectTitle,
  isClientPreview,
  onSelectProject,
  onNewProject,
  onCopyClientLink,
  onToggleClientPreview,
  onDeleteProject,
}: AdminProjectBarProps) {
  if (isClientPreview) {
    return (
      <section className="bg-popMint/50 neo-border rounded-2xl p-3 md:p-4 shadow-neo flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs md:text-sm font-bold text-navyDark text-center sm:text-left">
          <span className="text-lg">👁️</span>
          <span>
            Mode Preview Klien — Menampilkan tampilan yang dilihat klien untuk{' '}
            <span className="underline">{activeProjectTitle}</span>
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCopyClientLink}
            className="bg-popYellow hover:brightness-95 text-navyDark neo-border-sm px-3 py-2 rounded-xl text-xs font-bold shadow-neo-sm flex items-center gap-1.5 cursor-pointer"
          >
            <i className="fa-solid fa-link" /> Salin Link Klien
          </button>
          <button
            type="button"
            onClick={onToggleClientPreview}
            className="bg-navyDark hover:bg-popCoral text-white neo-border-sm px-3.5 py-2 rounded-xl text-xs font-bold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition"
          >
            <i className="fa-solid fa-arrow-left" /> Kembali ke Edit Admin
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-popBlue/20 neo-border rounded-2xl p-3 md:p-4 shadow-neo flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-grow">
        <span className="font-cute font-bold text-xs md:text-sm text-navyDark flex items-center gap-1.5 shrink-0">
          <span>📁</span> Kelola Proyek ({projects.length}):
        </span>
        <select
          value={activeProjectId}
          onChange={(e) => onSelectProject(e.target.value)}
          className="bg-white neo-border-sm rounded-xl px-3 py-2 text-xs font-bold text-navyDark flex-grow max-w-md focus:outline-none cursor-pointer"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.code} — {p.title}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onNewProject}
          className="bg-popMint hover:brightness-95 text-navyDark neo-border-sm px-3 py-2 rounded-xl text-xs font-bold shadow-neo-sm flex items-center gap-1.5 cursor-pointer"
        >
          <i className="fa-solid fa-plus" /> Proyek Baru
        </button>
        <button
          type="button"
          onClick={onToggleClientPreview}
          className="bg-popPurple text-white hover:brightness-95 neo-border-sm px-3 py-2 rounded-xl text-xs font-bold shadow-neo-sm flex items-center gap-1.5 cursor-pointer"
          title="Lihat tampilan proyek ini persis seperti yang dilihat klien"
        >
          <i className="fa-solid fa-eye" /> Preview Klien
        </button>
        <button
          type="button"
          onClick={onCopyClientLink}
          className="bg-popYellow hover:brightness-95 text-navyDark neo-border-sm px-3 py-2 rounded-xl text-xs font-bold shadow-neo-sm flex items-center gap-1.5 cursor-pointer"
          title="Salin link khusus proyek ini untuk dibagikan ke klien"
        >
          <i className="fa-solid fa-link" /> Salin Link Klien
        </button>
        {projects.length > 1 && (
          <button
            type="button"
            onClick={onDeleteProject}
            className="bg-white hover:bg-popCoral hover:text-white text-navyDark neo-border-sm px-3 py-2 rounded-xl text-xs font-bold shadow-neo-sm flex items-center gap-1.5 cursor-pointer transition"
            title="Hapus proyek yang sedang dipilih"
          >
            <i className="fa-solid fa-trash" /> Hapus
          </button>
        )}
      </div>
    </section>
  );
}
