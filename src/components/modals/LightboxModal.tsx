interface LightboxModalProps {
  imageUrl: string | null;
  caption: string;
  onClose: () => void;
}

export function LightboxModal({
  imageUrl,
  caption,
  onClose,
}: LightboxModalProps) {
  if (!imageUrl) return null;

  return (
    <div
      className="fixed inset-0 bg-navyDark/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-3xl w-full text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <img
          src={imageUrl}
          alt="Zoom Photo"
          className="max-h-[80vh] mx-auto rounded-2xl neo-border shadow-neo-lg bg-white"
        />
        <p className="text-white font-cute text-lg font-bold mt-3">{caption}</p>
        <button
          type="button"
          onClick={onClose}
          className="absolute -top-4 -right-4 bg-popCoral text-white w-10 h-10 rounded-full neo-border font-bold text-lg shadow-neo-sm cursor-pointer"
        >
          &times;
        </button>
      </div>
    </div>
  );
}
