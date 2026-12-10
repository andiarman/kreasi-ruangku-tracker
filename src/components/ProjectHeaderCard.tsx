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
    <section className="bg-white border border-slate-200 rounded-3xl p-6 md:p-7 shadow-neo relative overflow-hidden">
      {/* Subtle Top Accent Bar */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-400 via-emerald-500 to-indigo-600" />

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2.5 flex-wrap">
            <span className="bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold text-xs px-3 py-1 rounded-full">
              {projectType}
            </span>
            <span className="bg-slate-100 border border-slate-200 text-slate-700 font-semibold text-xs px-3 py-1 rounded-full">
              ID Proyek: {projectCode}
            </span>
          </div>
          <h2 className="font-cute text-2xl md:text-3xl font-extrabold text-slate-900 mb-1.5">
            {project.title}
          </h2>
          <p className="text-slate-500 text-sm flex items-center gap-2 font-medium">
            <i className="fa-solid fa-location-dot text-rose-500" />{' '}
            {project.address}
          </p>
        </div>

        {/* Admin Edit Project Info Trigger */}
        {mode === 'admin' && (
          <div>
            <button
              type="button"
              onClick={onEditProject}
              className="bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs px-4 py-2.5 rounded-xl shadow-sm flex items-center gap-2 cursor-pointer transition"
            >
              <i className="fa-solid fa-pen-to-square" /> Edit Info Proyek
            </button>
          </div>
        )}
      </div>

      {/* Date Metadata Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-2xl">
          <span className="text-[11px] font-semibold text-slate-400 block uppercase tracking-wider mb-0.5">
            Tanggal Mulai
          </span>
          <span className="font-bold text-sm text-slate-800">
            {formatDateNice(project.startDate)}
          </span>
        </div>
        <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-2xl">
          <span className="text-[11px] font-semibold text-slate-400 block uppercase tracking-wider mb-0.5">
            Target Selesai
          </span>
          <span className="font-bold text-sm text-slate-800">
            {formatDateNice(project.endDate)}
          </span>
        </div>
        <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-2xl">
          <span className="text-[11px] font-semibold text-slate-400 block uppercase tracking-wider mb-0.5">
            Total Durasi
          </span>
          <span className="font-bold text-sm text-slate-800">
            {durationDays} Hari
          </span>
        </div>
        <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-2xl">
          <span className="text-[11px] font-semibold text-slate-400 block uppercase tracking-wider mb-0.5">
            Penanggung Jawab
          </span>
          <span className="font-bold text-sm text-slate-800">
            {project.pm}
          </span>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="space-y-2.5">
        <div className="flex justify-between items-center">
          <span className="font-bold text-sm md:text-base text-slate-800 flex items-center gap-2">
            <i className="fa-solid fa-chart-line text-indigo-600" />
            <span>Progres Pengerjaan Keseluruhan</span>
          </span>
          <span className="text-lg md:text-xl font-extrabold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3 py-0.5 rounded-xl">
            {avgProg}%
          </span>
        </div>
        <div className="w-full bg-slate-100 border border-slate-200 h-4 rounded-full overflow-hidden p-0.5">
          <div
            className="bg-gradient-to-r from-indigo-600 via-blue-500 to-emerald-500 h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${avgProg}%` }}
          />
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mt-6">
        <div className="bg-emerald-50/70 border border-emerald-200/80 p-3.5 rounded-2xl text-center">
          <span className="text-2xl md:text-3xl font-extrabold text-emerald-700 block">
            {completedCount}
          </span>
          <span className="text-[11px] md:text-xs font-semibold text-emerald-900/80 uppercase tracking-wide">
            Tahapan Selesai
          </span>
        </div>
        <div className="bg-amber-50/70 border border-amber-200/80 p-3.5 rounded-2xl text-center">
          <span className="text-2xl md:text-3xl font-extrabold text-amber-700 block">
            {inProgressCount}
          </span>
          <span className="text-[11px] md:text-xs font-semibold text-amber-900/80 uppercase tracking-wide">
            Sedang Berjalan
          </span>
        </div>
        <div className="bg-slate-50 border border-slate-200/80 p-3.5 rounded-2xl text-center">
          <span className="text-2xl md:text-3xl font-extrabold text-slate-600 block">
            {pendingCount}
          </span>
          <span className="text-[11px] md:text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Belum Dimulai
          </span>
        </div>
      </div>
    </section>
  );
}
