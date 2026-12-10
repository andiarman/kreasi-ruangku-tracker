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
    <section className="lg:col-span-5 bg-white neo-border rounded-3xl p-5 md:p-6 shadow-neo space-y-4">
      <div className="flex justify-between items-center border-b-2 border-navyDark pb-3">
        <div>
          <h3 className="font-cute text-2xl font-bold text-navyDark flex items-center gap-2">
            📸 Dokumentasi Harian
          </h3>
          <p className="text-xs text-slate-500 font-medium">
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
            className="w-full bg-popCoral text-white font-cute font-bold text-sm py-2.5 rounded-xl neo-border shadow-neo-sm hover:brightness-105 flex items-center justify-center gap-2 cursor-pointer"
          >
            <i className="fa-solid fa-camera" /> + Unggah Dokumentasi Baru
          </button>
        </div>
      )}

      {/* Date Filter Input */}
      <div className="flex items-center gap-2 bg-creamBg p-2 rounded-xl neo-border-sm">
        <i className="fa-solid fa-filter text-popCoral text-xs pl-1" />
        <span className="text-xs font-bold text-slate-600">
          Filter Tanggal:
        </span>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="bg-white neo-border-sm rounded-lg text-xs font-bold px-2 py-1 flex-grow focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setDateFilter('')}
          className="text-[11px] font-bold text-slate-500 hover:text-popCoral underline px-1 cursor-pointer"
        >
          Reset
        </button>
      </div>

      {/* Log Feed Container */}
      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-8 text-slate-400 bg-creamBg rounded-2xl neo-border-sm">
            <span className="text-3xl block mb-1">📷</span>
            <p className="text-xs font-bold">
              Belum ada foto/dokumentasi harian.
            </p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="bg-creamBg neo-border-sm p-4 rounded-2xl space-y-3 relative"
            >
              <div className="flex justify-between items-center border-b border-slate-300 pb-2">
                <span className="font-cute font-bold text-xs bg-popYellow px-2.5 py-0.5 rounded-full neo-border-sm">
                  📅 {formatDateNice(log.date)}
                </span>
                {mode === 'admin' && (
                  <button
                    type="button"
                    onClick={() => onDeleteLog(log.id)}
                    className="text-xs bg-popCoral text-white px-2 py-0.5 rounded-lg neo-border-sm font-bold cursor-pointer"
                  >
                    Hapus
                  </button>
                )}
              </div>
              <h5 className="font-cute font-bold text-sm text-navyDark">
                {log.title}
              </h5>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                {log.desc}
              </p>

              {log.image && (
                <div className="relative group rounded-xl overflow-hidden neo-border-sm bg-black/5">
                  <img
                    src={log.image}
                    alt="Dokumentasi"
                    className="w-full h-48 object-cover cursor-pointer hover:scale-105 transition duration-300"
                    onClick={() => onOpenLightbox(log.image!, log.title)}
                  />
                  <div className="absolute bottom-2 right-2 flex gap-2">
                    <a
                      href={log.image}
                      download={`dokumentasi_${log.date}.jpg`}
                      className="bg-white hover:bg-popMint text-navyDark neo-border-sm px-2.5 py-1 rounded-lg text-xs font-bold shadow-neo-sm flex items-center gap-1"
                      title="Unduh Foto"
                    >
                      <i className="fa-solid fa-download" /> Unduh
                    </a>
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(log.image!, log.title)}
                      className="bg-white hover:bg-popYellow text-navyDark neo-border-sm px-2 py-1 rounded-lg text-xs font-bold shadow-neo-sm cursor-pointer"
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
