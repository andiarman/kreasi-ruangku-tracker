import { useEffect, useState, type FormEvent } from 'react';
import type { ProjectInfo } from '../../types';

interface ProjectModalProps {
  isOpen: boolean;
  project: ProjectInfo;
  onClose: () => void;
  onSave: (updated: ProjectInfo) => void;
}

export function ProjectModal({
  isOpen,
  project,
  onClose,
  onSave,
}: ProjectModalProps) {
  const [form, setForm] = useState<ProjectInfo>(project);

  useEffect(() => {
    if (isOpen) {
      setForm(project);
    }
  }, [isOpen, project]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white neo-border rounded-3xl p-6 shadow-neo-lg max-w-md w-full space-y-4">
        <div className="flex justify-between items-center border-b-2 border-navyDark pb-2">
          <h3 className="font-cute text-xl font-bold">Edit Informasi Proyek</h3>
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
            <label className="font-bold block mb-1">Judul Proyek</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-xl font-semibold"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">Alamat Proyek</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-xl font-semibold"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="font-bold block mb-1">Tanggal Mulai</label>
              <input
                type="date"
                required
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
                className="w-full bg-creamBg neo-border-sm p-2 rounded-xl font-semibold"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Target Selesai</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full bg-creamBg neo-border-sm p-2 rounded-xl font-semibold"
              />
            </div>
          </div>
          <div>
            <label className="font-bold block mb-1">
              Penanggung Jawab (PM)
            </label>
            <input
              type="text"
              required
              value={form.pm}
              onChange={(e) => setForm({ ...form, pm: e.target.value })}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-xl font-semibold"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-slate-200 font-bold rounded-xl neo-border-sm cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-popYellow font-bold rounded-xl neo-border-sm shadow-neo-sm cursor-pointer"
            >
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
