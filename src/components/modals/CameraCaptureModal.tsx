import { useCallback, useEffect, useRef, useState } from 'react';

interface CameraCaptureModalProps {
  isOpen: boolean;
  dateStr: string;
  initialTimestampEnabled: boolean;
  onClose: () => void;
  onConfirmPhoto: (dataUrl: string, timestampEnabled: boolean) => void;
}

function formatLiveTimestamp(dateStr: string): string {
  const now = new Date();
  const timePart = now.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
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

export function CameraCaptureModal({
  isOpen,
  dateStr,
  initialTimestampEnabled,
  onClose,
  onConfirmPhoto,
}: CameraCaptureModalProps) {
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>(
    'environment'
  );
  const [showGrid, setShowGrid] = useState(true);
  const [timestampEnabled, setTimestampEnabled] = useState(
    initialTimestampEnabled
  );
  const [liveTimeLabel, setLiveTimeLabel] = useState(() =>
    formatLiveTimestamp(dateStr)
  );
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [isReady, setIsReady] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsReady(false);
  }, []);

  const startStream = useCallback(
    async (mode: 'environment' | 'user') => {
      setCameraError('');
      setIsReady(false);
      stopStream();

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(
          'Browser ini tidak mendukung akses kamera web. Gunakan tombol Pilih File.'
        );
        return;
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: mode,
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch {
          // Fallback for desktop webcams that reject facingMode/resolution constraints
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          try {
            await videoRef.current.play();
          } catch {
            // Autoplay with muted+playsInline may still start via onLoadedMetadata
          }
          setIsReady(true);
        }
      } catch (err) {
        const msg =
          err instanceof Error && err.name === 'NotAllowedError'
            ? 'Izin kamera ditolak. Klik ikon gembok/kamera di address bar browser lalu izinkan kamera.'
            : 'Kamera tidak terdeteksi atau sedang dipakai aplikasi lain.';
        setCameraError(msg);
      }
    },
    [stopStream]
  );

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      setCapturedPreview(null);
      return;
    }

    setTimestampEnabled(initialTimestampEnabled);
    setCapturedPreview(null);
    void startStream(facingMode);

    return () => {
      stopStream();
    };
  }, [isOpen, initialTimestampEnabled, facingMode, startStream, stopStream]);

  useEffect(() => {
    if (!isOpen) return;
    setLiveTimeLabel(formatLiveTimestamp(dateStr));
    const timer = window.setInterval(() => {
      setLiveTimeLabel(formatLiveTimestamp(dateStr));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, dateStr]);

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
    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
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

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    setIsFlashing(true);
    window.setTimeout(() => setIsFlashing(false), 180);

    const maxDim = 1400;
    let width = video.videoWidth;
    let height = video.videoHeight;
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
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, width, height);
    if (timestampEnabled) {
      drawTimestampOnCanvas(ctx, width, height, formatLiveTimestamp(dateStr));
    }

    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
    setCapturedPreview(dataUrl);
    stopStream();
  };

  const handleRetake = () => {
    setCapturedPreview(null);
    void startStream(facingMode);
  };

  const handleSwitchCamera = () => {
    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'));
  };

  const handleUsePhoto = () => {
    if (!capturedPreview) return;
    onConfirmPhoto(capturedPreview, timestampEnabled);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-navyDark/95 backdrop-blur-md flex flex-col justify-between p-3 md:p-6">
      {/* Top Camera Toolbar */}
      <div className="max-w-3xl w-full mx-auto bg-popYellow neo-border rounded-2xl px-4 py-2.5 shadow-neo flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 bg-popCoral neo-border-sm rounded-lg flex items-center justify-center text-sm text-white">
            📷
          </span>
          <div>
            <h4 className="font-cute font-bold text-sm text-navyDark leading-tight">
              Kamera Lapangan Kreasi Ruangku
            </h4>
            <p className="text-[11px] font-bold text-slate-700">
              {capturedPreview
                ? 'Pratinjau Hasil Foto'
                : isReady
                  ? 'Kamera Aktif • Siap Memotret'
                  : 'Menyiapkan Kamera...'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowGrid((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded-xl neo-border-sm text-xs font-bold cursor-pointer transition ${
              showGrid
                ? 'bg-popMint text-navyDark'
                : 'bg-white text-slate-600'
            }`}
            title="Tampilkan/Sembunyikan Grid 3x3"
          >
            <i className="fa-solid fa-border-all mr-1" /> Grid
          </button>
          <button
            type="button"
            onClick={() => setTimestampEnabled((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded-xl neo-border-sm text-xs font-bold cursor-pointer transition ${
              timestampEnabled
                ? 'bg-popPurple text-white'
                : 'bg-white text-slate-600'
            }`}
            title="Aktifkan/Matikan Timestamp di Foto"
          >
            <i className="fa-solid fa-clock mr-1" /> Stamp{' '}
            {timestampEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-popCoral text-white px-3 py-1.5 rounded-xl neo-border-sm text-xs font-bold cursor-pointer"
          >
            ✕ Tutup
          </button>
        </div>
      </div>

      {/* Main Viewfinder Area */}
      <div className="max-w-3xl w-full mx-auto my-3 flex-grow flex items-center justify-center">
        <div className="relative w-full h-full max-h-[68vh] aspect-[4/3] bg-black neo-border rounded-3xl overflow-hidden shadow-neo-lg flex items-center justify-center">
          {cameraError ? (
            <div className="p-6 text-center space-y-3 max-w-sm">
              <div className="text-4xl">📵</div>
              <p className="text-white font-cute font-bold text-base">
                {cameraError}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="bg-popYellow text-navyDark px-4 py-2 rounded-xl neo-border-sm font-bold text-xs cursor-pointer"
              >
                Kembali ke Form
              </button>
            </div>
          ) : capturedPreview ? (
            <img
              src={capturedPreview}
              alt="Hasil Jepretan"
              className="w-full h-full object-contain bg-black"
            />
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                onLoadedMetadata={() => setIsReady(true)}
                onCanPlay={() => setIsReady(true)}
                className="w-full h-full object-cover"
              />

              {/* 3x3 Rule of Thirds Grid Overlay */}
              {showGrid && (
                <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3">
                  <div className="border-r border-b border-white/25" />
                  <div className="border-r border-b border-white/25" />
                  <div className="border-b border-white/25" />
                  <div className="border-r border-b border-white/25" />
                  <div className="border-r border-b border-white/25" />
                  <div className="border-b border-white/25" />
                  <div className="border-r border-white/25" />
                  <div className="border-r border-white/25" />
                  <div />
                </div>
              )}

              {/* Live Timestamp Watermark Preview */}
              {timestampEnabled && (
                <div className="absolute bottom-3 right-3 pointer-events-none bg-navyDark/85 border-2 border-popYellow text-white px-3 py-1 rounded-xl text-xs font-bold shadow-md">
                  {liveTimeLabel}
                </div>
              )}

              {/* Shutter Flash Effect */}
              {isFlashing && (
                <div className="absolute inset-0 bg-white/90 pointer-events-none transition-opacity" />
              )}
            </>
          )}
        </div>
      </div>

      {/* Bottom Camera Controls */}
      <div className="max-w-3xl w-full mx-auto bg-creamBg neo-border rounded-2xl p-3 shadow-neo flex items-center justify-center gap-4">
        {capturedPreview ? (
          <>
            <button
              type="button"
              onClick={handleRetake}
              className="bg-white hover:bg-popYellow text-navyDark neo-border px-5 py-2.5 rounded-xl font-cute font-bold text-sm shadow-neo-sm cursor-pointer flex items-center gap-2"
            >
              <i className="fa-solid fa-rotate-left" /> Foto Ulang
            </button>
            <button
              type="button"
              onClick={handleUsePhoto}
              className="bg-popMint hover:brightness-95 text-navyDark neo-border px-6 py-2.5 rounded-xl font-cute font-bold text-sm shadow-neo-sm cursor-pointer flex items-center gap-2"
            >
              <i className="fa-solid fa-check" /> Gunakan Foto Ini
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleSwitchCamera}
              disabled={Boolean(cameraError)}
              className="bg-white hover:bg-popBlue hover:text-white text-navyDark neo-border px-4 py-2.5 rounded-xl font-bold text-xs shadow-neo-sm cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <i className="fa-solid fa-camera-rotate" /> Putar Kamera
            </button>

            <button
              type="button"
              onClick={handleSnap}
              disabled={!isReady || Boolean(cameraError)}
              className="w-16 h-16 rounded-full bg-popCoral hover:brightness-105 text-white neo-border shadow-neo flex items-center justify-center text-2xl cursor-pointer disabled:opacity-50 active:translate-y-0.5 transition"
              title="Jepret Foto"
            >
              <i className="fa-solid fa-camera" />
            </button>

            <div className="text-[11px] font-bold text-slate-600 hidden sm:block max-w-[140px]">
              {facingMode === 'environment'
                ? 'Mode: Kamera Belakang'
                : 'Mode: Kamera Depan'}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
