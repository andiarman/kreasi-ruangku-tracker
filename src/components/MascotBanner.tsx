import { ClipboardTaskListLtr20Regular } from '@fluentui/react-icons';
import { useEffect, useMemo, useState } from 'react';
import type { DailyLog, Milestone, ProjectInfo } from '../types';
import { formatDateNice } from '../utils/format';

interface MascotBannerProps {
  project: ProjectInfo;
  milestones: Milestone[];
  logs: DailyLog[];
}

export function MascotBanner({
  project,
  milestones,
  logs,
}: MascotBannerProps) {
  const [summaryIndex, setSummaryIndex] = useState(0);

  const insights = useMemo(() => {
    const total = milestones.length;
    const completed = milestones.filter((m) => m.status === 'Selesai');
    const inProgress = milestones.filter((m) => m.status === 'Dalam Proses');
    const pending = milestones.filter((m) => m.status === 'Belum Dimulai');

    const avgProg =
      total > 0
        ? Math.round(
            milestones.reduce((sum, m) => sum + Number(m.progress || 0), 0) /
              total
          )
        : 0;

    const latestActive = inProgress[inProgress.length - 1] || inProgress[0];
    const lastCompleted = completed[completed.length - 1];
    const nextPending = pending[0];

    const sortedLogs = [...logs].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const latestLog = sortedLogs[0];

    const list: string[] = [];

    if (total > 0 && completed.length === total) {
      list.push(
        `Selamat! Seluruh ${total} tahapan proyek "${project.title}" telah selesai 100%! 🎉`
      );
    } else if (latestActive && latestLog) {
      list.push(
        `Update terbaru (${formatDateNice(latestLog.date)}): "${latestLog.title}". Saat ini tim fokus di tahapan "${latestActive.title}" (${latestActive.progress}%). 🛠️`
      );
    } else if (latestActive) {
      list.push(
        `Progres proyek saat ini ${avgProg}%. Tim sedang mengerjakan "${latestActive.title}" (${latestActive.progress}%)${latestActive.desc ? ` — ${latestActive.desc}` : '.'}`
      );
    } else if (lastCompleted && nextPending) {
      list.push(
        `Tahapan "${lastCompleted.title}" sudah selesai! Selanjutnya tim bersiap masuk ke "${nextPending.title}". 🚀`
      );
    } else if (latestLog) {
      list.push(
        `Update lapangan terbaru (${formatDateNice(latestLog.date)}): "${latestLog.title}" — ${latestLog.desc}`
      );
    } else {
      list.push(
        `Proyek "${project.title}" bersama ${project.pm} siap berjalan. Pantau terus progres setiap tahapannya di sini! 📋`
      );
    }

    list.push(
      `Ringkasan progres "${project.title}": ${avgProg}% keseluruhan (${completed.length} tahapan selesai, ${inProgress.length} sedang berjalan, ${pending.length} belum dimulai).`
    );

    if (latestActive) {
      list.push(
        `Fokus tahap berjalan: "${latestActive.title}" • Progres ${latestActive.progress}%${latestActive.target ? ` • Target: ${latestActive.target}` : ''}.`
      );
    }

    if (latestLog) {
      list.push(
        `Dokumentasi lapangan terakhir (${formatDateNice(latestLog.date)}): "${latestLog.title}" — ${latestLog.desc}`
      );
    }

    return list;
  }, [project, milestones, logs]);

  useEffect(() => {
    setSummaryIndex(0);
  }, [project.title, milestones, logs]);

  const currentMessage = insights[summaryIndex % insights.length] || insights[0];

  const handleNextInsight = () => {
    setSummaryIndex((prev) => (prev + 1) % insights.length);
  };

  return (
    <section className="bg-gradient-to-r from-[#F5DFD3]/60 via-white to-[#F6F4EF] border border-[#E6C7B5] rounded-md p-4 md:p-5 shadow-neo flex flex-col md:flex-row items-center gap-5 relative">
      {/* Mascot: Petative Atelier Logo + Frameless Glasses SVG + Squash-and-Stretch Jump */}
      <div className="relative flex flex-col items-center justify-end w-16 h-20 md:w-20 md:h-22 shrink-0 pt-3">
        <div className="relative w-14 h-14 md:w-16 md:h-16 animate-mascot-jump">
          <img
            src={`${import.meta.env.BASE_URL}logo-petative.svg`}
            alt="Mascot Petative Atelier"
            className="w-full h-full rounded-sm object-cover shadow-sm"
          />
          {/* Frameless (Rimless) Glasses SVG Overlay in Front of Logo */}
          <svg
            viewBox="0 0 100 40"
            className="absolute left-1/2 top-[30%] -translate-x-1/2 w-[92%] h-auto pointer-events-none drop-shadow-sm"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Left & Right Rimless Tinted Lenses (no outer frame) */}
            <rect
              x="6"
              y="6"
              width="36"
              height="24"
              rx="4"
              fill="rgba(255, 255, 255, 0.30)"
              stroke="rgba(255, 255, 255, 0.85)"
              strokeWidth="1.2"
            />
            <rect
              x="58"
              y="6"
              width="36"
              height="24"
              rx="4"
              fill="rgba(255, 255, 255, 0.30)"
              stroke="rgba(255, 255, 255, 0.85)"
              strokeWidth="1.2"
            />
            {/* Subtle Glass Reflections */}
            <path
              d="M12 11 L20 11 M12 15 L16 15"
              stroke="rgba(255, 255, 255, 0.9)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <path
              d="M64 11 L72 11 M64 15 L68 15"
              stroke="rgba(255, 255, 255, 0.9)"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {/* Minimalist Rimless Nose Bridge & Side Hinges */}
            <path
              d="M42 15 Q50 10 58 15"
              stroke="#2E2D2C"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <line
              x1="1"
              y1="14"
              x2="6"
              y2="14"
              stroke="#2E2D2C"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              x1="94"
              y1="14"
              x2="99"
              y2="14"
              stroke="#2E2D2C"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        {/* Ground Shadow */}
        <div className="w-11 h-2 bg-[#2E2D2C] rounded-full mt-1 animate-mascot-shadow" />
      </div>

      <div className="flex-grow text-center md:text-left">
        <div className="inline-flex items-center gap-1.5 bg-[#F5DFD3] border border-[#E6C7B5] px-2.5 py-0.5 rounded-sm text-[11px] font-bold text-[#8F2607] mb-1.5">
          <span className="w-1.5 h-1.5 bg-[#B8330A]" />
          Update Progres Terakhir
        </div>
        <p className="text-sm md:text-base text-[#2E2D2C] font-semibold leading-snug">
          &ldquo;{currentMessage}&rdquo;
        </p>
      </div>
      {insights.length > 1 && (
        <button
          type="button"
          onClick={handleNextInsight}
          className="bg-white hover:bg-[#B8330A] hover:text-white text-[#2E2D2C] border border-[#E6DED5] hover:border-[#B8330A] px-3.5 py-2 rounded-sm text-xs font-semibold shadow-sm hover-bounce shrink-0 cursor-pointer transition flex items-center gap-1.5"
        >
          <ClipboardTaskListLtr20Regular className="w-4 h-4" /> Detail Lainnya
        </button>
      )}
    </section>
  );
}
