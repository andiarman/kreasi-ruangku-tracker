import { useEffect, useState, type FormEvent } from 'react';
import type { ProjectInfo } from '../../types';

interface ProjectModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  projectType: string;
  project: ProjectInfo;
  onClose: () => void;
  onSave: (updated: ProjectInfo, projectType: string) => void;
}

const emptyProject: ProjectInfo = {
  title: '',
  address: '',
  startDate: '',
  endDate: '',
  pm: '',
  pmPhone: '+62 822-3755-4346',
};

export function ProjectModal({
  isOpen,
  mode,
  projectType,
  project,
  onClose,
  onSave,
}: ProjectModalProps) {
  const [form, setForm] = useState<ProjectInfo>(project);
  const [typeLabel, setTypeLabel] = useState(projectType);

  useEffect(() => {
    if (isOpen) {
      if (mode === 'create') {
        const today = new Date().toISOString().split('T')[0];
        setForm({ ...emptyProject, startDate: today, endDate: today });
        setTypeLabel('🔨 Renovasi Total & Interior');
      } else {
        setForm(project);
        setTypeLabel(projectType);
      }
    }
  }, [isOpen, mode, project, projectType]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(form, typeLabel.trim() || '🔨 Renovasi Total & Interior');
  };

  return (
    <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white neo-border rounded-md p-5 sm:p-6 shadow-neo-lg max-w-md w-full space-y-4 max-h-[90vh] overflow-y-auto my-auto">
        <div className="flex justify-between items-center border-b-2 border-navyDark pb-2">
          <h3 className="font-cute text-xl font-bold">
            {mode === 'create' ? 'Buat Proyek Baru' : 'Edit Informasi Proyek'}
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
            <label className="font-bold block mb-1">Kategori / Jenis Proyek</label>
            <input
              type="text"
              required
              placeholder="misal: 🔨 Renovasi Total & Interior"
              value={typeLabel}
              onChange={(e) => setTypeLabel(e.target.value)}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">Judul Proyek</label>
            <input
              type="text"
              required
              placeholder="misal: Renovasi Rumah - Ibu Sari"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">Alamat Proyek</label>
            <input
              type="text"
              required
              placeholder="Alamat lengkap lokasi proyek"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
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
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">Target Selesai</label>
              <input
                type="date"
                required
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="font-bold block mb-1">
                Penanggung Jawab (PM)
              </label>
              <input
                type="text"
                required
                placeholder="Nama Project Manager"
                value={form.pm}
                onChange={(e) => setForm({ ...form, pm: e.target.value })}
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">
                No. WhatsApp PM
              </label>
              <input
                type="text"
                placeholder="misal: +62 822-3755-4346"
                value={form.pmPhone || ''}
                onChange={(e) => setForm({ ...form, pmPhone: e.target.value })}
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
              />
            </div>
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
              className="px-4 py-2 bg-popYellow font-bold rounded-sm neo-border-sm shadow-neo-sm cursor-pointer"
            >
              {mode === 'create' ? 'Buat Proyek' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
