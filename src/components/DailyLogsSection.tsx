import {
  ArrowDownload16Regular,
  Calendar16Regular,
  Camera20Regular,
  Filter16Regular,
  Flowchart16Regular,
  Maximize16Regular,
  TaskListSquareLtr16Regular,
} from '@fluentui/react-icons';
import { useState } from 'react';
import type { DailyLog, Milestone, ViewMode } from '../types';
import { formatDateNice } from '../utils/format';

interface DailyLogsSectionProps {
  logs: DailyLog[];
  milestones: Milestone[];
  mode: ViewMode;
  onAddLog: () => void;
  onDeleteLog: (id: string) => void;
  onOpenLightbox: (imageUrl: string, caption: string) => void;
}

export function DailyLogsSection({
  logs,
  milestones,
  mode,
  onAddLog,
  onDeleteLog,
  onOpenLightbox,
}: DailyLogsSectionProps) {
  const [dateFilter, setDateFilter] = useState('');
  const [milestoneFilter, setMilestoneFilter] = useState('');

  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const filteredLogs = sortedLogs.filter((log) => {
    if (dateFilter && log.date !== dateFilter) return false;
    if (milestoneFilter && log.milestoneTitle !== milestoneFilter) return false;
    return true;
  });

  const hasFilter = Boolean(dateFilter || milestoneFilter);

  return (
    <section className="lg:col-span-5 bg-white border border-[#E6DED5] rounded-md p-5 md:p-6 shadow-neo space-y-4">
      <div className="flex justify-between items-center border-b border-[#E6DED5] pb-3.5">
        <div>
          <h3 className="font-cute text-xl sm:text-2xl font-bold text-[#B8330A] flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-sm bg-[#F5DFD3] text-[#B8330A] flex items-center justify-center shrink-0">
              <Camera20Regular className="w-5 h-5" />
            </span>
            Dokumentasi Harian
          </h3>
          <p className="text-xs text-[#73706B] font-medium mt-0.5">
            Foto &amp; catatan langsung dari lapangan
          </p>
        </div>
      </div>

      {/* Admin Upload New Log Button */}
      {mode === 'admin' && (
        <div>
          <button
            type="button"
            onClick={onAddLog}
            className="w-full bg-[#B8330A] hover:bg-[#9A2A08] text-white font-semibold text-sm py-2.5 rounded-sm shadow-sm flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Camera20Regular className="w-4 h-4" /> + Unggah Dokumentasi Baru
          </button>
        </div>
      )}

      {/* Date & Stage Filter Inputs */}
      <div className="bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-sm space-y-2">
        <div className="flex items-center gap-2">
          <Filter16Regular className="w-4 h-4 text-[#B8330A] ml-1 shrink-0" />
          <span className="text-xs font-semibold text-[#73706B] shrink-0">
            Tanggal:
          </span>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="bg-white border border-[#E6DED5] rounded-sm text-xs font-semibold text-[#2E2D2C] px-2 py-1 flex-grow focus:outline-none focus:border-[#B8330A]"
          />
          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                setDateFilter('');
                setMilestoneFilter('');
              }}
              className="text-[11px] font-semibold text-[#B8330A] hover:underline px-1.5 cursor-pointer shrink-0"
            >
              Reset
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <TaskListSquareLtr16Regular className="w-4 h-4 text-[#B8330A] ml-1 shrink-0" />
          <span className="text-xs font-semibold text-[#73706B] shrink-0">
            Tahapan:
          </span>
          <select
            value={milestoneFilter}
            onChange={(e) => setMilestoneFilter(e.target.value)}
            className="bg-white border border-[#E6DED5] rounded-sm text-xs font-semibold text-[#2E2D2C] px-2 py-1 flex-grow min-w-0 focus:outline-none focus:border-[#B8330A] cursor-pointer"
          >
            <option value="">Semua Tahapan</option>
            {milestones.map((ms, idx) => (
              <option key={`filter-${ms.title}-${idx}`} value={ms.title}>
                {ms.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Log Feed Container */}
      <div className="space-y-4 lg:max-h-[600px] lg:overflow-y-auto lg:pr-1">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-8 text-[#73706B] bg-[#F6F4EF] rounded-md border border-[#E6DED5]">
            <Camera20Regular className="w-8 h-8 mx-auto mb-1.5 text-[#B8330A]/60" />
            <p className="text-xs font-semibold">
              Belum ada foto/dokumentasi harian.
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-[#F6F4EF]/75 border border-[#E6DED5] p-4 rounded-md space-y-2.5 relative"
            >
              <div className="flex justify-between items-center gap-2 border-b border-[#E6DED5] pb-2">
                <span className="font-semibold text-xs bg-[#F5DFD3] text-[#8F2607] border border-[#E6C7B5] px-2.5 py-0.5 rounded-sm inline-flex items-center gap-1.5">
                  <Calendar16Regular className="w-3.5 h-3.5" />
                  {formatDateNice(log.date)}
                </span>
                {mode === 'admin' && (
                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    className="text-[11px] bg-white hover:bg-[#F5DFD3] text-[#B8330A] border border-[#E6DED5] px-2.5 py-0.5 rounded-sm font-semibold cursor-pointer transition"
                  >
                    Hapus
                  </button>
                )}
              </div>

              {log.milestoneTitle && (
                <div className="inline-flex items-center gap-1.5 bg-white border border-[#E6DED5] text-[#3F3F40] px-2 py-0.5 rounded-sm text-[11px] font-semibold">
                  <Flowchart16Regular className="w-3.5 h-3.5 text-[#B8330A] shrink-0" />
                  <span>{log.milestoneTitle}</span>
                </div>
              )}

              <h5 className="font-bold text-sm text-[#2E2D2C]">{log.title}</h5>
              <p className="text-xs text-[#57544F] leading-relaxed">
                {log.desc}
              </p>

              {log.image && (
                <div className="relative group rounded-sm overflow-hidden border border-[#E6DED5] bg-[#EAE4DC]">
                  <img
                    src={log.image}
                    alt="Dokumentasi"
                    className="w-full h-48 object-cover cursor-pointer group-hover:scale-105 transition duration-300"
                    onClick={() => onOpenLightbox(log.image!, log.title)}
                  />
                  <div className="absolute bottom-2 right-2 flex gap-1.5">
                    <a
                      href={log.image}
                      download={`dokumentasi_${log.date}.${log.image.startsWith('data:image/webp') ? 'webp' : 'jpg'}`}
                      className="bg-white/95 hover:bg-white text-[#2E2D2C] border border-[#E6DED5] px-3 py-1.5 rounded-sm text-xs font-semibold shadow-sm flex items-center gap-1 backdrop-blur-xs"
                      title="Unduh Foto"
                    >
                      <ArrowDownload16Regular className="w-3.5 h-3.5 text-[#B8330A]" />{' '}
                      Unduh
                    </a>
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(log.image!, log.title)}
                      className="bg-white/95 hover:bg-white text-[#2E2D2C] border border-[#E6DED5] px-2.5 py-1.5 rounded-sm text-xs font-semibold shadow-sm cursor-pointer backdrop-blur-xs flex items-center"
                    >
                      <Maximize16Regular className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
