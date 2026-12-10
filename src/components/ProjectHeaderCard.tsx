import {
  DataTrending20Regular,
  Edit16Regular,
  Location16Regular,
} from '@fluentui/react-icons';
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
    <section className="bg-white border border-[#E6DED5] rounded-md p-5 sm:p-6 md:p-7 shadow-neo relative overflow-hidden">
      {/* Top Terracotta Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#B8330A] via-[#DD5B2B] to-[#F5DFD3]" />

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2.5 flex-wrap">
            <span className="bg-[#F5DFD3] border border-[#E6C7B5] text-[#8F2607] font-semibold text-xs px-3 py-1 rounded-sm">
              {projectType}
            </span>
            <span className="bg-[#F6F4EF] border border-[#E6DED5] text-[#3F3F40] font-semibold text-xs px-3 py-1 rounded-sm">
              ID Proyek: {projectCode}
            </span>
          </div>
          <h2 className="font-cute text-2xl sm:text-3xl md:text-4xl font-bold text-[#B8330A] mb-1.5">
            {project.title}
          </h2>
          <p className="text-[#73706B] text-xs sm:text-sm flex items-center gap-1.5 font-medium">
            <Location16Regular className="w-4 h-4 text-[#DD5B2B] shrink-0" />
            <span>{project.address}</span>
          </p>
        </div>

        {/* Admin Edit Project Info Trigger */}
        {mode === 'admin' && (
          <div className="w-full lg:w-auto">
            <button
              type="button"
              onClick={onEditProject}
              className="w-full lg:w-auto justify-center bg-[#3F3F40] hover:bg-[#2E2D2C] text-white font-semibold text-xs px-4 py-2.5 rounded-sm shadow-sm flex items-center gap-2 cursor-pointer transition"
            >
              <Edit16Regular className="w-4 h-4" /> Edit Info Proyek
            </button>
          </div>
        )}
      </div>

      {/* Date Metadata Badges */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-[#F6F4EF] border border-[#E6DED5] p-3.5 rounded-md">
          <span className="text-[11px] font-semibold text-[#73706B] block uppercase tracking-wider mb-0.5">
            Tanggal Mulai
          </span>
          <span className="font-bold text-sm text-[#2E2D2C]">
            {formatDateNice(project.startDate)}
          </span>
        </div>
        <div className="bg-[#F6F4EF] border border-[#E6DED5] p-3.5 rounded-md">
          <span className="text-[11px] font-semibold text-[#73706B] block uppercase tracking-wider mb-0.5">
            Target Selesai
          </span>
          <span className="font-bold text-sm text-[#2E2D2C]">
            {formatDateNice(project.endDate)}
          </span>
        </div>
        <div className="bg-[#F6F4EF] border border-[#E6DED5] p-3.5 rounded-md">
          <span className="text-[11px] font-semibold text-[#73706B] block uppercase tracking-wider mb-0.5">
            Total Durasi
          </span>
          <span className="font-bold text-sm text-[#2E2D2C]">
            {durationDays} Hari
          </span>
        </div>
        <div className="bg-[#F6F4EF] border border-[#E6DED5] p-3.5 rounded-md">
          <span className="text-[11px] font-semibold text-[#73706B] block uppercase tracking-wider mb-0.5">
            Penanggung Jawab
          </span>
          <span className="font-bold text-sm text-[#2E2D2C]">
            {project.pm}
          </span>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="space-y-2.5">
        <div className="flex justify-between items-center">
          <span className="font-bold text-sm md:text-base text-[#2E2D2C] flex items-center gap-2">
            <DataTrending20Regular className="w-5 h-5 text-[#B8330A]" />
            <span>Progres Pengerjaan Keseluruhan</span>
          </span>
          <span className="font-cute text-xl md:text-2xl font-bold text-[#B8330A] bg-[#F5DFD3] border border-[#E6C7B5] px-3.5 py-0.5 rounded-sm">
            {avgProg}%
          </span>
        </div>
        <div className="w-full bg-[#F6F4EF] border border-[#E6DED5] h-4 rounded-sm overflow-hidden p-0.5">
          <div
            className="bg-gradient-to-r from-[#B8330A] to-[#DD5B2B] h-full rounded-sm transition-all duration-700 ease-out"
            style={{ width: `${avgProg}%` }}
          />
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-6">
        <div className="bg-[#B8330A] text-white p-2.5 sm:p-3.5 rounded-md text-center shadow-sm">
          <span className="font-cute text-xl sm:text-2xl md:text-3xl font-bold block">
            {completedCount}
          </span>
          <span className="text-[10px] sm:text-[11px] md:text-xs font-semibold text-white/90 uppercase tracking-wide leading-tight block mt-0.5">
            Tahapan Selesai
          </span>
        </div>
        <div className="bg-[#DD5B2B] text-white p-2.5 sm:p-3.5 rounded-md text-center shadow-sm">
          <span className="font-cute text-xl sm:text-2xl md:text-3xl font-bold block">
            {inProgressCount}
          </span>
          <span className="text-[10px] sm:text-[11px] md:text-xs font-semibold text-white/90 uppercase tracking-wide leading-tight block mt-0.5">
            Sedang Berjalan
          </span>
        </div>
        <div className="bg-[#F5DFD3] border border-[#E6C7B5] text-[#8F2607] p-2.5 sm:p-3.5 rounded-md text-center">
          <span className="font-cute text-xl sm:text-2xl md:text-3xl font-bold block">
            {pendingCount}
          </span>
          <span className="text-[10px] sm:text-[11px] md:text-xs font-semibold uppercase tracking-wide leading-tight block mt-0.5">
            Belum Dimulai
          </span>
        </div>
      </div>
    </section>
  );
}
