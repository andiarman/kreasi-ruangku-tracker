import {
  ArrowRotateCounterclockwise20Regular,
  Camera20Regular,
  CameraSwitch20Regular,
  Checkmark20Regular,
  Clock20Regular,
  Grid20Regular,
} from '@fluentui/react-icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  buildPhotoTimestampLabel,
  renderStampedPhotoFromSource,
} from '../../utils/photoWatermark';

interface CameraCaptureModalProps {
  isOpen: boolean;
  dateStr: string;
  initialTimestampEnabled: boolean;
  onClose: () => void;
  onConfirmPhoto: (dataUrl: string, timestampEnabled: boolean) => void;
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
    buildPhotoTimestampLabel(dateStr, true)
  );
  const [capturedPreview, setCapturedPreview] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [isReady, setIsReady] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);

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
    setLiveTimeLabel(buildPhotoTimestampLabel(dateStr, true));
    const timer = window.setInterval(() => {
      setLiveTimeLabel(buildPhotoTimestampLabel(dateStr, true));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen, dateStr]);

  if (!isOpen) return null;

  const handleSnap = async () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || isCapturing) return;

    setIsCapturing(true);
    setIsFlashing(true);
    window.setTimeout(() => setIsFlashing(false), 180);

    const dataUrl = await renderStampedPhotoFromSource(
      video,
      video.videoWidth,
      video.videoHeight,
      dateStr,
      timestampEnabled
    );

    setIsCapturing(false);
    if (dataUrl) {
      setCapturedPreview(dataUrl);
      stopStream();
    }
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
      <div className="max-w-3xl w-full mx-auto bg-popYellow neo-border rounded-md px-4 py-2.5 shadow-neo flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <img
            src={`${import.meta.env.BASE_URL}logo-petative.svg`}
            alt="Petative Atelier"
            className="w-8 h-8 rounded-sm object-cover"
          />
          <div>
            <h4 className="font-cute font-bold text-sm text-navyDark leading-tight">
              Kamera Lapangan Petative Atelier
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
            className={`px-2.5 py-1.5 rounded-sm neo-border-sm text-xs font-bold cursor-pointer transition flex items-center gap-1 ${
              showGrid
                ? 'bg-popMint text-navyDark'
                : 'bg-white text-slate-600'
            }`}
            title="Tampilkan/Sembunyikan Grid 3x3"
          >
            <Grid20Regular className="w-4 h-4" /> Grid
          </button>
          <button
            type="button"
            onClick={() => setTimestampEnabled((prev) => !prev)}
            className={`px-2.5 py-1.5 rounded-sm neo-border-sm text-xs font-bold cursor-pointer transition flex items-center gap-1 ${
              timestampEnabled
                ? 'bg-popPurple text-white'
                : 'bg-white text-slate-600'
            }`}
            title="Aktifkan/Matikan Watermark Logo & Timestamp"
          >
            <Clock20Regular className="w-4 h-4" /> Watermark{' '}
            {timestampEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="bg-popCoral text-white px-3 py-1.5 rounded-sm neo-border-sm text-xs font-bold cursor-pointer"
          >
            ✕ Tutup
          </button>
        </div>
      </div>

      {/* Main Viewfinder Area */}
      <div className="max-w-3xl w-full mx-auto my-3 flex-grow flex items-center justify-center">
        <div className="relative w-full h-full max-h-[68vh] aspect-[4/3] bg-black neo-border rounded-md overflow-hidden shadow-neo-lg flex items-center justify-center">
          {cameraError ? (
            <div className="p-6 text-center space-y-3 max-w-sm">
              <div className="text-4xl">📵</div>
              <p className="text-white font-cute font-bold text-base">
                {cameraError}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="bg-popYellow text-navyDark px-4 py-2 rounded-sm neo-border-sm font-bold text-xs cursor-pointer"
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

              {/* Live Brand Logo + Timestamp Watermark Preview */}
              {timestampEnabled && (
                <div className="absolute bottom-3 right-3 pointer-events-none bg-[#2E2D2C]/85 border-2 border-[#DD5B2B] px-2.5 py-1.5 rounded-sm flex items-center gap-2 shadow-md">
                  <img
                    src={`${import.meta.env.BASE_URL}logo-petative.svg`}
                    alt=""
                    className="w-7 h-7 rounded-xs object-cover shrink-0"
                  />
                  <div className="leading-tight">
                    <div className="text-[10px] font-extrabold tracking-wider text-white">
                      PETATIVE ATELIER
                    </div>
                    <div className="text-[10px] font-semibold text-[#F5DFD3]">
                      {liveTimeLabel}
                    </div>
                  </div>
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
      <div className="max-w-3xl w-full mx-auto bg-creamBg neo-border rounded-md p-3 shadow-neo flex items-center justify-center gap-4">
        {capturedPreview ? (
          <>
            <button
              type="button"
              onClick={handleRetake}
              className="bg-white hover:bg-popYellow text-navyDark neo-border px-5 py-2.5 rounded-sm font-cute font-bold text-sm shadow-neo-sm cursor-pointer flex items-center gap-2"
            >
              <ArrowRotateCounterclockwise20Regular className="w-4 h-4" /> Foto
              Ulang
            </button>
            <button
              type="button"
              onClick={handleUsePhoto}
              className="bg-popMint hover:brightness-95 text-navyDark neo-border px-6 py-2.5 rounded-sm font-cute font-bold text-sm shadow-neo-sm cursor-pointer flex items-center gap-2"
            >
              <Checkmark20Regular className="w-4 h-4" /> Gunakan Foto Ini
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={handleSwitchCamera}
              disabled={Boolean(cameraError)}
              className="bg-white hover:bg-popBlue hover:text-white text-navyDark neo-border px-4 py-2.5 rounded-sm font-bold text-xs shadow-neo-sm cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <CameraSwitch20Regular className="w-4 h-4" /> Putar Kamera
            </button>

            <button
              type="button"
              onClick={() => void handleSnap()}
              disabled={!isReady || Boolean(cameraError) || isCapturing}
              className="w-14 h-14 rounded-md bg-popCoral hover:brightness-105 text-white neo-border shadow-neo flex items-center justify-center cursor-pointer disabled:opacity-50 active:translate-y-0.5 transition"
              title="Jepret Foto"
            >
              <Camera20Regular className="w-6 h-6" />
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
