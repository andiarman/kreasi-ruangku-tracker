import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import type { DailyLog, ToastType } from '../../types';

interface DailyLogModalProps {
  isOpen: boolean;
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
  onClose,
  onSave,
  onShowToast,
}: DailyLogModalProps) {
  const [date, setDate] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const [addTimestamp, setAddTimestamp] = useState(true);
  const [isProcessingImage, setIsProcessingImage] = useState(false);

  // Camera state
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
    'environment'
  );
  const [cameraError, setCameraError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraOpen(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setDate(new Date().toISOString().split('T')[0]);
      setTitle('');
      setDesc('');
      setImage(null);
      setAddTimestamp(true);
      setIsProcessingImage(false);
      setCameraError('');
      stopCamera();
      if (fileInputRef.current) fileInputRef.current.value = '';
    } else {
      stopCamera();
    }
  }, [isOpen, stopCamera]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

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

  const processCanvasSource = (
    source: HTMLImageElement | HTMLVideoElement,
    srcWidth: number,
    srcHeight: number,
    stampDate: string,
    withStamp: boolean
  ): string => {
    const maxDim = 1400;
    let width = srcWidth;
    let height = srcHeight;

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
    if (!ctx) return '';

    ctx.drawImage(source, 0, 0, width, height);
    if (withStamp) {
      drawTimestampOnCanvas(ctx, width, height, buildTimestampLabel(stampDate));
    }
    return canvas.toDataURL('image/jpeg', 0.84);
  };

  const compressAndStampDataUrl = (
    dataUrl: string,
    stampDate: string,
    withStamp: boolean
  ): Promise<string> =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const result = processCanvasSource(
          img,
          img.width,
          img.height,
          stampDate,
          withStamp
        );
        resolve(result || dataUrl);
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });

  const startCamera = async (mode: 'environment' | 'user' = facingMode) => {
    setCameraError('');
    stopCamera();

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Browser ini tidak mendukung akses kamera langsung. Gunakan tombol Pilih File.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraOpen(true);

      // Attach stream after video element renders
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play();
        }
      });
    } catch {
      setCameraError(
        'Kamera tidak dapat diakses. Pastikan izin kamera di browser sudah diizinkan.'
      );
    }
  };

  const handleSwitchCamera = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    void startCamera(nextMode);
  };

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) {
      onShowToast('Kamera belum siap, coba beberapa detik lagi.', 'info');
      return;
    }

    const captured = processCanvasSource(
      video,
      video.videoWidth,
      video.videoHeight,
      date,
      addTimestamp
    );
    if (captured) {
      setImage(captured);
      stopCamera();
      onShowToast('Foto berhasil diambil dengan timestamp!', 'success');
    }
  };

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

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    stopCamera();
    onSave({
      id: `log-${Date.now()}`,
      date,
      title,
      desc,
      image,
    });
  };

  return (
    <div className="fixed inset-0 bg-navyDark/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white neo-border rounded-3xl p-6 shadow-neo-lg max-w-md w-full space-y-4 my-auto">
        <div className="flex justify-between items-center border-b-2 border-navyDark pb-2">
          <h3 className="font-cute text-xl font-bold">
            Unggah Dokumentasi Harian
          </h3>
          <button
            type="button"
            onClick={handleClose}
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

            {/* Action Buttons: Upload File or Take Camera Photo */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-creamBg hover:bg-popYellow text-navyDark neo-border-sm py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                <i className="fa-solid fa-folder-open" /> Pilih File
              </button>
              <button
                type="button"
                onClick={() => void startCamera()}
                className="bg-popMint hover:brightness-95 text-navyDark neo-border-sm py-2 px-3 rounded-xl font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                <i className="fa-solid fa-camera" /> Ambil dari Kamera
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

          {cameraError && (
            <div className="bg-popCoral/20 border-2 border-popCoral text-red-800 rounded-xl p-2 text-[11px] font-bold">
              ❌ {cameraError}
            </div>
          )}

          {/* Live Web Camera Preview */}
          {isCameraOpen && (
            <div className="border-2 border-navyDark rounded-2xl overflow-hidden bg-black space-y-2 p-2">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="w-full max-h-56 object-cover rounded-xl bg-black"
              />
              <div className="flex justify-between items-center gap-2">
                <button
                  type="button"
                  onClick={handleSwitchCamera}
                  className="bg-white text-navyDark px-3 py-1.5 rounded-lg neo-border-sm font-bold text-[11px] cursor-pointer"
                >
                  <i className="fa-solid fa-rotate mr-1" /> Putar
                </button>
                <button
                  type="button"
                  onClick={handleCapturePhoto}
                  className="bg-popYellow text-navyDark px-4 py-1.5 rounded-lg neo-border-sm font-bold text-xs cursor-pointer flex items-center gap-1.5"
                >
                  <i className="fa-solid fa-camera" /> Jepret Foto
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="bg-popCoral text-white px-3 py-1.5 rounded-lg neo-border-sm font-bold text-[11px] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          )}

          {image && !isCameraOpen && (
            <div className="relative border-2 border-dashed border-navyDark p-2 rounded-xl text-center">
              <img
                src={image}
                alt="Preview"
                className="max-h-40 mx-auto rounded-lg neo-border-sm"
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
              onClick={handleClose}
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
