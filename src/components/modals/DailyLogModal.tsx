import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import type { DailyLog, Milestone, ToastType } from '../../types';
import { CameraCaptureModal } from './CameraCaptureModal';

interface DailyLogModalProps {
  isOpen: boolean;
  milestones: Milestone[];
  onClose: () => void;
  onSave: (log: DailyLog) => void;
  onShowToast: (message: string, type: ToastType) => void;
}

function buildTimestampLabel(dateStr: string): string {
  const now = new Date();
  const timePart = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const dateObj = dateStr ? new Date(`${dateStr}T12:00:00`) : now;
  const datePart = Number.isNaN(dateObj.getTime())
    ? dateStr
    : dateObj.toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
  return `📅 ${datePart} • ${timePart}`;
}

export function DailyLogModal({
  isOpen,
  milestones,
  onClose,
  onSave,
  onShowToast,
}: DailyLogModalProps) {
  const [date, setDate] = useState('');
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [addTimestamp, setAddTimestamp] = useState(true);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setDate(new Date().toISOString().split('T')[0]);
      const activeMs =
        milestones.find((m) => m.status === 'Dalam Proses') || milestones[0];
      setMilestoneTitle(activeMs ? activeMs.title : '');
      setTitle('');
      setDesc('');
      setImage(null);
      setAddTimestamp(true);
      setIsProcessingImage(false);
      setIsCameraModalOpen(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const drawTimestampOnCanvas = (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    label: string
  ) => {
    const fontSize = Math.max(16, Math.round(width * 0.026));
    ctx.font = `700 ${fontSize}px "Plus Jakarta Sans", Arial, sans-serif`;
    const paddingX = Math.round(fontSize * 0.7);
    const paddingY = Math.round(fontSize * 0.45);
    const margin = Math.round(fontSize * 0.8);

    const textMetrics = ctx.measureText(label);
    const boxWidth = textMetrics.width + paddingX * 2;
    const boxHeight = fontSize + paddingY * 2;
    const x = width - boxWidth - margin;
    const y = height - boxHeight - margin;
    const radius = Math.round(fontSize * 0.45);

    ctx.save();
    ctx.fillStyle = 'rgba(30, 41, 59, 0.82)';
    ctx.strokeStyle = '#FFDE59';
    ctx.lineWidth = Math.max(2, Math.round(fontSize * 0.1));

    ctx.beginPath();
    ctx.roundRect(x, y, boxWidth, boxHeight, radius);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + paddingX, y + boxHeight / 2);
    ctx.restore();
  };

  const compressAndStampDataUrl = (
    dataUrl: string,
    stampDate: string,
    withStamp: boolean
  ): Promise<string> =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        let width = img.width;
        let height = img.height;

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
        if (withStamp) {
          drawTimestampOnCanvas(ctx, width, height, buildTimestampLabel(stampDate));
        }
        resolve(canvas.toDataURL('image/jpeg', 0.84));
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
      const processed = await compressAndStampDataUrl(
        rawDataUrl,
        date,
        addTimestamp
      );
      setImage(processed);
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
      milestoneTitle: milestoneTitle || undefined,
    });
  };

  return (
    <>
      <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white neo-border rounded-md p-6 shadow-neo-lg max-w-md w-full space-y-4 my-auto">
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
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
              />
            </div>
            <div>
              <label className="font-bold block mb-1">
                Tahapan Pekerjaan Terkait
              </label>
              <select
                value={milestoneTitle}
                onChange={(e) => setMilestoneTitle(e.target.value)}
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
              >
                <option value="">Umum / Lintas Tahapan</option>
                {milestones.map((ms, idx) => (
                  <option key={`${ms.title}-${idx}`} value={ms.title}>
                    {ms.title} ({ms.status})
                  </option>
                ))}
              </select>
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
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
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
                className="w-full bg-creamBg neo-border-sm p-2 rounded-sm font-semibold"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="font-bold">Foto Dokumentasi Lapangan</label>
                <label className="flex items-center gap-1.5 text-[11px] font-bold text-navyDark cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={addTimestamp}
                    onChange={(e) => setAddTimestamp(e.target.checked)}
                    className="accent-popCoral"
                  />
                  Timestamp Tanggal
                </label>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-creamBg hover:bg-popYellow text-navyDark neo-border-sm py-2 px-3 rounded-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <i className="fa-solid fa-folder-open" /> Pilih File
                </button>
                <button
                  type="button"
                  onClick={() => setIsCameraModalOpen(true)}
                  className="bg-popMint hover:brightness-95 text-navyDark neo-border-sm py-2 px-3 rounded-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <i className="fa-solid fa-camera" /> Mode Kamera
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />

              <p className="text-[10px] text-slate-500">
                *Format JPG/PNG, maks 10MB. Timestamp tanggal &amp; jam otomatis
                ditempel di sudut kanan bawah foto.
              </p>
            </div>

            {image && (
              <div className="relative border-2 border-dashed border-navyDark p-2 rounded-sm text-center">
                <img
                  src={image}
                  alt="Preview"
                  className="max-h-40 mx-auto rounded-sm neo-border-sm"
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
                className="px-4 py-2 bg-slate-200 font-bold rounded-sm neo-border-sm cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isProcessingImage}
                className="px-4 py-2 bg-popCoral text-white font-bold rounded-sm neo-border-sm shadow-neo-sm cursor-pointer disabled:opacity-60"
              >
                {isProcessingImage ? 'Memproses Foto...' : 'Unggah Foto & Log'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <CameraCaptureModal
        isOpen={isCameraModalOpen}
        dateStr={date}
        initialTimestampEnabled={addTimestamp}
        onClose={() => setIsCameraModalOpen(false)}
        onConfirmPhoto={(dataUrl, stampEnabled) => {
          setImage(dataUrl);
          setAddTimestamp(stampEnabled);
          setIsCameraModalOpen(false);
          onShowToast('Foto kamera siap diunggah!', 'success');
        }}
      />
    </>
  );
}
