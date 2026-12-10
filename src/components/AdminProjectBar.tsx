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
      <section className="bg-emerald-50 border border-emerald-200 rounded-2xl px-4 py-3 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs md:text-sm font-semibold text-emerald-950 text-center sm:text-left">
          <span className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs shrink-0">
            <i className="fa-solid fa-eye" />
          </span>
          <span>
            Mode Preview Klien — Menampilkan tampilan klien untuk{' '}
            <span className="font-bold underline decoration-emerald-400">
              {activeProjectTitle}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCopyClientLink}
            className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition"
          >
            <i className="fa-solid fa-link text-amber-600" /> Salin Link Klien
          </button>
          <button
            type="button"
            onClick={onToggleClientPreview}
            className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition"
          >
            <i className="fa-solid fa-arrow-left" /> Kembali ke Edit Admin
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-neo flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-grow">
        <span className="font-semibold text-xs text-slate-600 flex items-center gap-1.5 shrink-0">
          <i className="fa-solid fa-folder-open text-indigo-600" /> Kelola
          Proyek ({projects.length}):
        </span>
        <select
          value={activeProjectId}
          onChange={(e) => onSelectProject(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 flex-grow max-w-md focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 cursor-pointer"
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
          className="bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm flex items-center gap-1.5 cursor-pointer transition"
        >
          <i className="fa-solid fa-plus" /> Proyek Baru
        </button>
        <button
          type="button"
          onClick={onToggleClientPreview}
          className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
          title="Lihat tampilan proyek ini persis seperti yang dilihat klien"
        >
          <i className="fa-solid fa-eye" /> Preview Klien
        </button>
        <button
          type="button"
          onClick={onCopyClientLink}
          className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
          title="Salin link khusus proyek ini untuk dibagikan ke klien"
        >
          <i className="fa-solid fa-link" /> Salin Link Klien
        </button>
        {projects.length > 1 && (
          <button
            type="button"
            onClick={onDeleteProject}
            className="bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-slate-600 border border-slate-200 px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
            title="Hapus proyek yang sedang dipilih"
          >
            <i className="fa-solid fa-trash" /> Hapus
          </button>
        )}
      </div>
    </section>
  );
}
