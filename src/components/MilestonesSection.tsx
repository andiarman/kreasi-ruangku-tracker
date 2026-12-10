import type { Milestone, ViewMode } from '../types';

interface MilestonesSectionProps {
  milestones: Milestone[];
  mode: ViewMode;
  onAdd: () => void;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
}

export function MilestonesSection({
  milestones,
  mode,
  onAdd,
  onEdit,
  onDelete,
}: MilestonesSectionProps) {
  return (
    <section className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-5 md:p-6 shadow-neo space-y-4">
      <div className="flex justify-between items-center border-b border-slate-200 pb-3.5">
        <div>
          <h3 className="font-cute text-xl font-bold text-slate-900 flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-sm">
              <i className="fa-solid fa-list-check" />
            </span>
            Tahapan &amp; Milestone
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Lacak progres per divisi pengerjaan
          </p>
        </div>
        {mode === 'admin' && (
          <button
            type="button"
            onClick={onAdd}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl shadow-sm flex items-center gap-1.5 cursor-pointer transition"
          >
            <i className="fa-solid fa-plus" /> Tambah Tahapan
          </button>
        )}
      </div>

      {/* Stages List Container */}
      <div className="space-y-3">
        {milestones.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">
            Belum ada tahapan proyek.
          </p>
        ) : (
          milestones.map((ms, index) => {
            let badgeStyle =
              'bg-slate-100 text-slate-600 border border-slate-200';
            let barColor = 'bg-slate-400';
            if (ms.status === 'Selesai') {
              badgeStyle =
                'bg-emerald-50 text-emerald-700 border border-emerald-200';
              barColor = 'bg-emerald-500';
            }
            if (ms.status === 'Dalam Proses') {
              badgeStyle =
                'bg-amber-50 text-amber-800 border border-amber-200';
              barColor = 'bg-amber-500';
            }

            return (
              <div
                key={`${ms.title}-${index}`}
                className="bg-slate-50/70 hover:bg-white border border-slate-200/90 p-4 rounded-2xl space-y-2.5 hover-bounce"
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-lg shrink-0 shadow-xs">
                      {ms.icon || '🛠️'}
                    </span>
                    <div>
                      <h4 className="font-bold text-sm md:text-base text-slate-900">
                        {ms.title}
                      </h4>
                      <span className="text-[11px] font-medium text-slate-500 block">
                        Target: {ms.target}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`font-semibold text-[11px] px-2.5 py-1 rounded-full ${badgeStyle}`}
                    >
                      {ms.status} ({ms.progress}%)
                    </span>
                    {mode === 'admin' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit(index)}
                          className="text-xs bg-white border border-slate-200 p-1.5 rounded-lg hover:bg-amber-50 hover:border-amber-200 text-slate-600 hover:text-amber-700 cursor-pointer transition"
                          title="Edit Tahapan"
                        >
                          <i className="fa-solid fa-pen" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(index)}
                          className="text-xs bg-white border border-slate-200 p-1.5 rounded-lg hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-rose-600 cursor-pointer transition"
                          title="Hapus Tahapan"
                        >
                          <i className="fa-solid fa-trash" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {ms.desc}
                </p>
                <div className="w-full bg-slate-200/70 h-2 rounded-full overflow-hidden">
                  <div
                    className={`${barColor} h-full rounded-full transition-all duration-500`}
                    style={{ width: `${ms.progress}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
