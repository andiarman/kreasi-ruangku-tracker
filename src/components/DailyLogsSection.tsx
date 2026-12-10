import { useState } from 'react';
import type { DailyLog, ViewMode } from '../types';
import { formatDateNice } from '../utils/format';

interface DailyLogsSectionProps {
  logs: DailyLog[];
  mode: ViewMode;
  onAddLog: () => void;
  onDeleteLog: (id: string) => void;
  onOpenLightbox: (imageUrl: string, caption: string) => void;
}

export function DailyLogsSection({
  logs,
  mode,
  onAddLog,
  onDeleteLog,
  onOpenLightbox,
}: DailyLogsSectionProps) {
  const [dateFilter, setDateFilter] = useState('');

  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  const filteredLogs = dateFilter
    ? sortedLogs.filter((log) => log.date === dateFilter)
    : sortedLogs;

  return (
    <section className="lg:col-span-5 bg-white border border-[#E6DED5] rounded-3xl p-5 md:p-6 shadow-neo space-y-4">
      <div className="flex justify-between items-center border-b border-[#E6DED5] pb-3.5">
        <div>
          <h3 className="font-cute text-2xl font-bold text-[#B8330A] flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#F5DFD3] text-[#B8330A] flex items-center justify-center text-sm font-sans">
              <i className="fa-solid fa-camera" />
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
            className="w-full bg-[#B8330A] hover:bg-[#9A2A08] text-white font-semibold text-sm py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <i className="fa-solid fa-camera" /> + Unggah Dokumentasi Baru
          </button>
        </div>
      )}

      {/* Date Filter Input */}
      <div className="flex items-center gap-2 bg-[#F6F4EF] border border-[#E6DED5] p-2 rounded-xl">
        <i className="fa-solid fa-filter text-[#B8330A] text-xs pl-1.5" />
        <span className="text-xs font-semibold text-[#73706B]">
          Filter Tanggal:
        </span>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="bg-white border border-[#E6DED5] rounded-lg text-xs font-semibold text-[#2E2D2C] px-2 py-1 flex-grow focus:outline-none focus:border-[#B8330A]"
        />
        <button
          type="button"
          onClick={() => setDateFilter('')}
          className="text-[11px] font-semibold text-[#73706B] hover:text-[#B8330A] px-1.5 cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* Log Feed Container */}
      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-8 text-[#73706B] bg-[#F6F4EF] rounded-2xl border border-[#E6DED5]">
            <span className="text-3xl block mb-1">📷</span>
            <p className="text-xs font-semibold">
              Belum ada foto/dokumentasi harian.
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-[#F6F4EF]/75 border border-[#E6DED5] p-4 rounded-2xl space-y-2.5 relative"
            >
              <div className="flex justify-between items-center border-b border-[#E6DED5] pb-2">
                <span className="font-semibold text-xs bg-[#F5DFD3] text-[#8F2607] border border-[#E6C7B5] px-2.5 py-0.5 rounded-full">
                  📅 {formatDateNice(log.date)}
                </span>
                {mode === 'admin' && (
                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    className="text-[11px] bg-white hover:bg-[#F5DFD3] text-[#B8330A] border border-[#E6DED5] px-2.5 py-0.5 rounded-lg font-semibold cursor-pointer transition"
                  >
                    Hapus
                  </button>
                )}
              </div>
              <h5 className="font-bold text-sm text-[#2E2D2C]">{log.title}</h5>
              <p className="text-xs text-[#57544F] leading-relaxed">
                {log.desc}
              </p>

              {log.image && (
                <div className="relative group rounded-xl overflow-hidden border border-[#E6DED5] bg-[#EAE4DC]">
                  <img
                    src={log.image}
                    alt="Dokumentasi"
                    className="w-full h-48 object-cover cursor-pointer group-hover:scale-105 transition duration-300"
                    onClick={() => onOpenLightbox(log.image!, log.title)}
                  />
                  <div className="absolute bottom-2 right-2 flex gap-1.5">
                    <a
                      href={log.image}
                      download={`dokumentasi_${log.date}.jpg`}
                      className="bg-white/95 hover:bg-white text-[#2E2D2C] border border-[#E6DED5] px-2.5 py-1 rounded-lg text-xs font-semibold shadow-sm flex items-center gap-1 backdrop-blur-xs"
                      title="Unduh Foto"
                    >
                      <i className="fa-solid fa-download text-[#B8330A]" /> Unduh
                    </a>
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(log.image!, log.title)}
                      className="bg-white/95 hover:bg-white text-[#2E2D2C] border border-[#E6DED5] px-2 py-1 rounded-lg text-xs font-semibold shadow-sm cursor-pointer backdrop-blur-xs"
                    >
                      <i className="fa-solid fa-expand" />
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
