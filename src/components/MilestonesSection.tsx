import {
  Add16Regular,
  Delete16Regular,
  Edit16Regular,
  TaskListSquareLtr20Regular,
} from '@fluentui/react-icons';
import type { Milestone, ViewMode } from '../types';
import { renderMilestoneIcon } from '../utils/milestoneIcons';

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
    <section className="lg:col-span-7 bg-white border border-[#E6DED5] rounded-md p-5 md:p-6 shadow-neo space-y-4">
      <div className="flex justify-between items-center border-b border-[#E6DED5] pb-3.5">
        <div>
          <h3 className="font-cute text-xl sm:text-2xl font-bold text-[#B8330A] flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-sm bg-[#F5DFD3] text-[#B8330A] flex items-center justify-center shrink-0">
              <TaskListSquareLtr20Regular className="w-5 h-5" />
            </span>
            Tahapan &amp; Milestone
          </h3>
          <p className="text-xs text-[#73706B] font-medium mt-0.5">
            Lacak progres per divisi pengerjaan
          </p>
        </div>
        {mode === 'admin' && (
          <button
            type="button"
            onClick={onAdd}
            className="bg-[#B8330A] hover:bg-[#9A2A08] text-white font-semibold text-xs px-3.5 py-2 rounded-sm shadow-sm flex items-center gap-1.5 cursor-pointer transition shrink-0"
          >
            <Add16Regular className="w-4 h-4" /> Tambah Tahapan
          </button>
        )}
      </div>

      {/* Stages List Container */}
      <div className="space-y-3">
        {milestones.length === 0 ? (
          <p className="text-xs text-[#73706B] text-center py-6">
            Belum ada tahapan proyek.
          </p>
        ) : (
          milestones.map((ms, index) => {
            let badgeStyle =
              'bg-[#F5DFD3] text-[#8F2607] border border-[#E6C7B5]';
            let barColor = 'bg-[#D6CCC2]';
            if (ms.status === 'Selesai') {
              badgeStyle = 'bg-[#B8330A] text-white border border-[#B8330A]';
              barColor = 'bg-[#B8330A]';
            }
            if (ms.status === 'Dalam Proses') {
              badgeStyle = 'bg-[#DD5B2B] text-white border border-[#DD5B2B]';
              barColor = 'bg-[#DD5B2B]';
            }

            return (
              <div
                key={`${ms.title}-${index}`}
                className="bg-[#F6F4EF]/75 hover:bg-white border border-[#E6DED5] p-4 rounded-md space-y-2.5 hover-bounce"
              >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-sm bg-white border border-[#E6DED5] flex items-center justify-center shrink-0 shadow-xs">
                      {renderMilestoneIcon(ms.icon)}
                    </span>
                    <div>
                      <h4 className="font-bold text-sm md:text-base text-[#2E2D2C]">
                        {ms.title}
                      </h4>
                      <span className="text-[11px] font-medium text-[#73706B] block">
                        Target: {ms.target}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-1.5 shrink-0">
                    <span
                      className={`font-semibold text-[11px] px-2.5 py-1 rounded-sm ${badgeStyle}`}
                    >
                      {ms.status} ({ms.progress}%)
                    </span>
                    {mode === 'admin' && (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEdit(index)}
                          className="bg-white border border-[#E6DED5] p-1.5 rounded-sm hover:bg-[#F5DFD3] hover:border-[#E6C7B5] text-[#73706B] hover:text-[#B8330A] cursor-pointer transition"
                          title="Edit Tahapan"
                        >
                          <Edit16Regular className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(index)}
                          className="bg-white border border-[#E6DED5] p-1.5 rounded-sm hover:bg-[#F5DFD3] hover:border-[#E6C7B5] text-[#73706B] hover:text-[#B8330A] cursor-pointer transition"
                          title="Hapus Tahapan"
                        >
                          <Delete16Regular className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-xs text-[#57544F] leading-relaxed">
                  {ms.desc}
                </p>
                <div className="w-full bg-[#E6DED5]/60 h-2 rounded-sm overflow-hidden">
                  <div
                    className={`${barColor} h-full rounded-sm transition-all duration-500`}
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
