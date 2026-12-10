import type { Milestone, ProjectInfo, ViewMode } from '../types';
import { calculateDurationDays, formatDateNice } from '../utils/format';

interface ProjectHeaderCardProps {
  projectCode: string;
  projectType: string;
  project: ProjectInfo;
  milestones: Milestone[];
  mode: ViewMode;
  onEditProject: () => void;
}

export function ProjectHeaderCard({
  projectCode,
  projectType,
  project,
  milestones,
  mode,
  onEditProject,
}: ProjectHeaderCardProps) {
  const durationDays = calculateDurationDays(project.startDate, project.endDate);

  let totalProg = 0;
  let completedCount = 0;
  let inProgressCount = 0;
  let pendingCount = 0;

  milestones.forEach((ms) => {
    totalProg += Number(ms.progress || 0);
    if (ms.status === 'Selesai') completedCount += 1;
    else if (ms.status === 'Dalam Proses') inProgressCount += 1;
    else pendingCount += 1;
  });

  const avgProg =
    milestones.length > 0 ? Math.round(totalProg / milestones.length) : 0;

  return (
    <section className="bg-white neo-border rounded-3xl p-6 shadow-neo relative overflow-hidden">
      {/* Decorative Vector Elements */}
      <div className="absolute -top-3 -right-3 w-16 h-16 bg-popPurple neo-border rounded-full flex items-center justify-center text-2xl rotate-12 opacity-80 pointer-events-none">
        ✨
      </div>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="bg-popMint neo-border-sm text-navyDark font-cute font-bold text-xs px-3 py-1 rounded-full shadow-neo-sm">
              {projectType}
            </span>
            <span className="bg-popBlue/20 text-navyDark font-semibold text-xs px-3 py-1 rounded-full neo-border-sm">
              ID Proyek: {projectCode}
            </span>
          </div>
          <h2 className="font-cute text-3xl md:text-4xl font-bold text-navyDark mb-1">
            {project.title}
          </h2>
          <p className="text-slate-600 text-sm flex items-center gap-2 font-medium">
            <i className="fa-solid fa-location-dot text-popCoral" />{' '}
            {project.address}
          </p>
        </div>

        {/* Admin Edit Project Info Trigger */}
        {mode === 'admin' && (
          <div>
            <button
              type="button"
              onClick={onEditProject}
              className="bg-popPurple text-navyDark font-bold text-xs px-4 py-2.5 rounded-xl neo-border shadow-neo-sm hover:brightness-105 flex items-center gap-2 cursor-pointer"
            >
              <i className="fa-solid fa-pen-to-square" /> Edit Info Proyek
            </button>
          </div>
        )}
      </div>

      {/* Date Metadata Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-creamBg neo-border-sm p-3 rounded-xl">
          <span className="text-[11px] font-bold text-slate-500 block uppercase">
            Tanggal Mulai
          </span>
          <span className="font-cute font-bold text-sm text-navyDark">
            {formatDateNice(project.startDate)}
          </span>
        </div>
        <div className="bg-creamBg neo-border-sm p-3 rounded-xl">
          <span className="text-[11px] font-bold text-slate-500 block uppercase">
            Target Selesai
          </span>
          <span className="font-cute font-bold text-sm text-navyDark">
            {formatDateNice(project.endDate)}
          </span>
        </div>
        <div className="bg-creamBg neo-border-sm p-3 rounded-xl">
          <span className="text-[11px] font-bold text-slate-500 block uppercase">
            Total Durasi
          </span>
          <span className="font-cute font-bold text-sm text-navyDark">
            {durationDays} Hari
          </span>
        </div>
        <div className="bg-creamBg neo-border-sm p-3 rounded-xl">
          <span className="text-[11px] font-bold text-slate-500 block uppercase">
            Penanggung Jawab
          </span>
          <span className="font-cute font-bold text-sm text-navyDark">
            {project.pm}
          </span>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center font-cute">
          <span className="font-bold text-lg text-navyDark flex items-center gap-2">
            <span>⚡ Progres Pengerjaan Keseluruhan:</span>
          </span>
          <span className="text-2xl font-bold text-popCoral bg-popYellow neo-border-sm px-3 py-0.5 rounded-xl shadow-neo-sm">
            {avgProg}%
          </span>
        </div>
        <div className="w-full bg-slate-100 neo-border h-7 rounded-2xl overflow-hidden p-1 relative">
          <div
            className="bg-gradient-to-r from-popYellow via-popMint to-popBlue h-full rounded-xl neo-border-sm transition-all duration-700 ease-out"
            style={{ width: `${avgProg}%` }}
          />
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mt-6">
        <div className="bg-popMint/30 neo-border-sm p-3 rounded-2xl text-center">
          <span className="font-cute text-2xl md:text-3xl font-bold text-emerald-800 block">
            {completedCount}
          </span>
          <span className="text-[11px] md:text-xs font-bold text-slate-700 uppercase">
            Tahapan Selesai
          </span>
        </div>
        <div className="bg-popYellow/40 neo-border-sm p-3 rounded-2xl text-center">
          <span className="font-cute text-2xl md:text-3xl font-bold text-amber-800 block">
            {inProgressCount}
          </span>
          <span className="text-[11px] md:text-xs font-bold text-slate-700 uppercase">
            Sedang Berjalan
          </span>
        </div>
        <div className="bg-slate-100 neo-border-sm p-3 rounded-2xl text-center">
          <span className="font-cute text-2xl md:text-3xl font-bold text-slate-600 block">
            {pendingCount}
          </span>
          <span className="text-[11px] md:text-xs font-bold text-slate-700 uppercase">
            Belum Dimulai
          </span>
        </div>
      </div>
    </section>
  );
}
