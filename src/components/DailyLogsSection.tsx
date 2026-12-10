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
    <section className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-neo space-y-4">
      <div className="flex justify-between items-center border-b border-slate-200 pb-3.5">
        <div>
          <h3 className="font-cute text-xl font-bold text-slate-900 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center text-sm">
              <i className="fa-solid fa-camera" />
            </span>
            Dokumentasi Harian
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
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
            className="w-full bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm py-2.5 rounded-xl shadow-sm flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <i className="fa-solid fa-camera" /> + Unggah Dokumentasi Baru
          </button>
        </div>
      )}

      {/* Date Filter Input */}
      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 p-2 rounded-xl">
        <i className="fa-solid fa-filter text-slate-400 text-xs pl-1.5" />
        <span className="text-xs font-semibold text-slate-600">
          Filter Tanggal:
        </span>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 px-2 py-1 flex-grow focus:outline-none focus:border-indigo-400"
        />
        <button
          type="button"
          onClick={() => setDateFilter('')}
          className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 px-1.5 cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* Log Feed Container */}
      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-8 text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
            <span className="text-3xl block mb-1">📷</span>
            <p className="text-xs font-semibold">
              Belum ada foto/dokumentasi harian.
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-slate-50/70 border border-slate-200/90 p-4 rounded-2xl space-y-2.5 relative"
            >
              <div className="flex justify-between items-center border-b border-slate-200/80 pb-2">
                <span className="font-semibold text-xs bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                  📅 {formatDateNice(log.date)}
                </span>
                {mode === 'admin' && (
                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    className="text-[11px] bg-white hover:bg-rose-50 text-rose-600 border border-slate-200 hover:border-rose-200 px-2.5 py-0.5 rounded-lg font-semibold cursor-pointer transition"
                  >
                    Hapus
                  </button>
                )}
              </div>
              <h5 className="font-bold text-sm text-slate-900">{log.title}</h5>
              <p className="text-xs text-slate-600 leading-relaxed">
                {log.desc}
              </p>

              {log.image && (
                <div className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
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
                      className="bg-white/95 hover:bg-white text-slate-800 border border-slate-200 px-2.5 py-1 rounded-lg text-xs font-semibold shadow-sm flex items-center gap-1 backdrop-blur-xs"
                      title="Unduh Foto"
                    >
                      <i className="fa-solid fa-download" /> Unduh
                    </a>
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(log.image!, log.title)}
                      className="bg-white/95 hover:bg-white text-slate-800 border border-slate-200 px-2 py-1 rounded-lg text-xs font-semibold shadow-sm cursor-pointer backdrop-blur-xs"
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
