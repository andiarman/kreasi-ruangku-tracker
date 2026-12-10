import { useEffect, useState, type FormEvent } from 'react';
import type { Milestone, MilestoneStatus } from '../../types';
import {
  MILESTONE_ICON_OPTIONS,
  normalizeMilestoneIconId,
} from '../../utils/milestoneIcons';

interface MilestoneModalProps {
  isOpen: boolean;
  editingMilestone: Milestone | null;
  onClose: () => void;
  onSave: (milestone: Milestone) => void;
}

const emptyMilestone: Milestone = {
  icon: 'ruler',
  title: '',
  status: 'Selesai',
  progress: 0,
  target: '',
  desc: '',
};

export function MilestoneModal({
  isOpen,
  editingMilestone,
  onClose,
  onSave,
}: MilestoneModalProps) {
  const [form, setForm] = useState<Milestone>(emptyMilestone);

  useEffect(() => {
    if (isOpen) {
      if (editingMilestone) {
        setForm({
          ...editingMilestone,
          icon: normalizeMilestoneIconId(editingMilestone.icon),
        });
      } else {
        setForm(emptyMilestone);
      }
    }
  }, [isOpen, editingMilestone]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      ...form,
      icon: form.icon || 'wrench',
      progress: Number(form.progress) || 0,
    });
  };

  return (
    <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white neo-border rounded-md p-5 sm:p-6 shadow-neo-lg max-w-md w-full space-y-4 max-h-[90vh] overflow-y-auto my-auto">
        <div className="flex justify-between items-center border-b-2 border-navyDark pb-2">
          <h3 className="font-cute text-xl font-bold">
            {editingMilestone ? 'Edit Tahapan Proyek' : 'Tambah Tahapan Baru'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-navyDark font-bold text-lg cursor-pointer"
          >
            &times;
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="font-bold block mb-1.5">
              Pilih Icon Tahapan (Fluent UI)
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 bg-creamBg neo-border-sm p-2 rounded-sm">
              {MILESTONE_ICON_OPTIONS.map((opt) => {
                const isSelected = form.icon === opt.id;
                const IconComp = opt.Icon;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setForm({ ...form, icon: opt.id })}
                    title={opt.label}
                    className={`h-9 rounded-sm flex items-center justify-center cursor-pointer transition border ${
                      isSelected
                        ? 'bg-[#B8330A] text-white border-[#B8330A] shadow-xs'
                        : 'bg-white text-[#2E2D2C] border-[#E6DED5] hover:bg-[#F5DFD3] hover:text-[#B8330A]'
                    }`}
                  >
                    <IconComp className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="font-bold block mb-1">Nama Tahapan</label>
            <input
              type="text"
              required
              placeholder="misal: Pengecatan Dinding & Finishing"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold block mb-1">Status Tahapan</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    status: e.target.value as MilestoneStatus,
                  })
                }
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
              >
                <option value="Selesai">Selesai</option>
                <option value="Dalam Proses">Dalam Proses</option>
                <option value="Belum Dimulai">Belum Dimulai</option>
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">Persentase (%)</label>
              <input
                type="number"
                min={0}
                max={100}
                required
                value={form.progress}
                onChange={(e) =>
                  setForm({ ...form, progress: Number(e.target.value) })
                }
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
              />
            </div>
          </div>
          <div>
            <label className="font-bold block mb-1">Target Pengerjaan</label>
            <input
              type="text"
              placeholder="misal: 10 Feb - 25 Feb"
              value={form.target}
              onChange={(e) => setForm({ ...form, target: e.target.value })}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">
              Rincian Deskripsi Singkat
            </label>
            <textarea
              rows={2}
              placeholder="Detail bagian pengerjaan..."
              value={form.desc}
              onChange={(e) => setForm({ ...form, desc: e.target.value })}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 font-bold rounded-sm neo-border-sm cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-popMint font-bold rounded-sm neo-border-sm shadow-neo-sm cursor-pointer"
            >
              Simpan Tahapan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
