import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { DailyLog, ToastType } from '../../types';

interface DailyLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (log: DailyLog) => void;
  onShowToast: (message: string, type: ToastType) => void;
}

export function DailyLogModal({
  isOpen,
  onClose,
  onSave,
  onShowToast,
}: DailyLogModalProps) {
  const [date, setDate] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setDate(new Date().toISOString().split('T')[0]);
      setTitle('');
      setDesc('');
      setImage(null);
      setIsProcessingImage(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const compressImage = (dataUrl: string): Promise<string> =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      onShowToast('Ukuran foto terlalu besar! Maksimal 10MB.', 'error');
      e.target.value = '';
      return;
    }

    setIsProcessingImage(true);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const rawDataUrl = (ev.target?.result as string) || null;
      if (!rawDataUrl) {
        setIsProcessingImage(false);
        return;
      }
      const compressed = await compressImage(rawDataUrl);
      setImage(compressed);
      setIsProcessingImage(false);
    };
    reader.onerror = () => {
      setIsProcessingImage(false);
      onShowToast('Gagal membaca file foto.', 'error');
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      id: `log-${Date.now()}`,
      date,
      title,
      desc,
      image,
    });
  };

  return (
    <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white neo-border rounded-3xl p-6 shadow-neo-lg max-w-md w-full space-y-4">
        <div className="flex justify-between items-center border-b-2 border-navyDark pb-2">
          <h3 className="font-cute text-xl font-bold">
            Unggah Dokumentasi Harian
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
            <label className="font-bold block mb-1">Tanggal Dokumentasi</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-xl font-semibold"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">
              Judul / Aktivitas Utama Hari Ini
            </label>
            <input
              type="text"
              required
              placeholder="misal: Pemasangan keramik lantai 2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-xl font-semibold"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">
              Catatan Pengerjaan &amp; Kendala
            </label>
            <textarea
              rows={3}
              required
              placeholder="Tuliskan progres tim tukang hari ini..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-xl font-semibold"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">
              Foto Dokumentasi Lapangan
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="w-full bg-creamBg neo-border-sm p-2 rounded-xl font-semibold"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              *Format JPG/PNG, maks 10MB.
            </p>
          </div>
          {image && (
            <div className="relative border-2 border-dashed border-navyDark p-2 rounded-xl text-center">
              <img
                src={image}
                alt="Preview"
                className="max-h-32 mx-auto rounded-lg neo-border-sm"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-1 right-1 bg-popCoral text-white w-6 h-6 rounded-full neo-border-sm font-bold text-xs flex items-center justify-center cursor-pointer"
              >
                &times;
              </button>
            </div>
          )}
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
              disabled={isProcessingImage}
              className="px-4 py-2 bg-popCoral text-white font-bold rounded-xl neo-border-sm shadow-neo-sm cursor-pointer disabled:opacity-60"
            >
              {isProcessingImage ? 'Memproses Foto...' : 'Unggah Foto & Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
