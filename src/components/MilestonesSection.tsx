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
    <section className="lg:col-span-7 bg-white neo-border rounded-3xl p-5 md:p-6 shadow-neo space-y-4">
      <div className="flex justify-between items-center border-b-2 border-navyDark pb-3">
        <div>
          <h3 className="font-cute text-2xl font-bold text-navyDark flex items-center gap-2">
            📋 Tahapan &amp; Milestone
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Lacak progres per divisi pengerjaan
          </p>
        </div>
        {mode === 'admin' && (
          <button
            type="button"
            onClick={onAdd}
            className="bg-popMint text-navyDark font-bold text-xs px-3 py-2 rounded-xl neo-border shadow-neo-sm hover:brightness-105 flex items-center gap-1.5 cursor-pointer"
          >
            <i className="fa-solid fa-plus" /> Tambah Tahapan
          </button>
        )}
      </div>

      {/* Stages List Container */}
      <div className="space-y-3">
        {milestones.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">
            Belum ada tahapan proyek.
          </p>
        ) : (
          milestones.map((ms, index) => {
            let badgeStyle = 'bg-slate-100 text-slate-600';
            if (ms.status === 'Selesai')
              badgeStyle = 'bg-popMint text-navyDark';
            if (ms.status === 'Dalam Proses')
              badgeStyle = 'bg-popYellow text-navyDark';

            return (
              <div
                key={`${ms.title}-${index}`}
                className="bg-creamBg neo-border-sm p-4 rounded-2xl space-y-2 hover-bounce transition"
              >
                <div className="flex justify-between items-start gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{ms.icon || '🛠️'}</span>
                    <div>
                      <h4 className="font-cute font-bold text-base text-navyDark">
                        {ms.title}
                      </h4>
                      <span className="text-[11px] font-semibold text-slate-500 block">
                        Target: {ms.target}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`font-cute font-bold text-xs px-2.5 py-1 rounded-full neo-border-sm ${badgeStyle}`}
                    >
                      {ms.status} ({ms.progress}%)
                    </span>
                    {mode === 'admin' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit(index)}
                          className="text-xs bg-white p-1.5 rounded-lg neo-border-sm hover:bg-popYellow cursor-pointer"
                          title="Edit Tahapan"
                        >
                          <i className="fa-solid fa-pen text-navyDark" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(index)}
                          className="text-xs bg-white p-1.5 rounded-lg neo-border-sm hover:bg-popCoral hover:text-white cursor-pointer"
                          title="Hapus Tahapan"
                        >
                          <i className="fa-solid fa-trash" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                <p className="text-xs text-slate-600 font-medium">{ms.desc}</p>
                <div className="w-full bg-white neo-border-sm h-3 rounded-full overflow-hidden p-0.5">
                  <div
                    className="bg-popPurple h-full rounded-full transition-all duration-500"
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
