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

    // 1. Primary live status message based on latest stage & progress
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

    // 2. Overall progress breakdown
    list.push(
      `Ringkasan progres "${project.title}": ${avgProg}% keseluruhan (${completed.length} tahapan selesai, ${inProgress.length} sedang berjalan, ${pending.length} belum dimulai).`
    );

    // 3. Active stage target detail (if any)
    if (latestActive) {
      list.push(
        `Fokus tahap berjalan: "${latestActive.title}" • Progres ${latestActive.progress}%${latestActive.target ? ` • Target: ${latestActive.target}` : ''}.`
      );
    }

    // 4. Latest field documentation (if any)
    if (latestLog) {
      list.push(
        `Dokumentasi lapangan terakhir (${formatDateNice(latestLog.date)}): "${latestLog.title}" — ${latestLog.desc}`
      );
    }

    return list;
  }, [project, milestones, logs]);

  // Reset back to primary live update whenever project/milestones/logs change
  useEffect(() => {
    setSummaryIndex(0);
  }, [project.title, milestones, logs]);

  const currentMessage = insights[summaryIndex % insights.length] || insights[0];

  const handleNextInsight = () => {
    setSummaryIndex((prev) => (prev + 1) % insights.length);
  };

  return (
    <section className="bg-gradient-to-r from-indigo-50 via-white to-slate-50 border border-indigo-200/80 rounded-3xl p-4 md:p-5 shadow-neo flex flex-col md:flex-row items-center gap-4 relative">
      <div className="w-14 h-14 md:w-16 md:h-16 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-2xl md:text-3xl shadow-sm shrink-0">
        🤖
      </div>
      <div className="flex-grow text-center md:text-left">
        <div className="inline-flex items-center gap-1.5 bg-indigo-100/80 border border-indigo-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-indigo-700 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
          Update Progres Terakhir
        </div>
        <p className="text-sm md:text-base text-slate-800 font-semibold leading-snug">
          &ldquo;{currentMessage}&rdquo;
        </p>
      </div>
      {insights.length > 1 && (
        <button
          type="button"
          onClick={handleNextInsight}
          className="bg-white hover:bg-indigo-600 hover:text-white text-slate-800 border border-slate-200 hover:border-indigo-600 px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm hover-bounce shrink-0 cursor-pointer transition"
        >
          📋 Detail Lainnya
        </button>
      )}
    </section>
  );
}
