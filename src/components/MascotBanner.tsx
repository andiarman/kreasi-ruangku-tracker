interface MascotBannerProps {
  message: string;
  onNextQuote: () => void;
}

export function MascotBanner({ message, onNextQuote }: MascotBannerProps) {
  return (
    <section className="bg-gradient-to-r from-indigo-50 via-white to-slate-50 border border-indigo-200/80 rounded-3xl p-4 md:p-5 shadow-neo flex flex-col md:flex-row items-center gap-4 relative">
      <div className="w-14 h-14 md:w-16 md:h-16 bg-indigo-600 text-white rounded-2xl flex items-center justify-center text-2xl md:text-3xl shadow-sm shrink-0">
        🤖
      </div>
      <div className="flex-grow text-center md:text-left">
        <div className="inline-flex items-center gap-1.5 bg-indigo-100/80 border border-indigo-200 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-indigo-700 mb-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
          Si Tukang Imut (Mascot Update)
        </div>
        <p className="text-sm md:text-base text-slate-800 font-semibold leading-snug">
          &ldquo;{message}&rdquo;
        </p>
      </div>
      <button
        type="button"
        onClick={onNextQuote}
        className="bg-white hover:bg-indigo-600 hover:text-white text-slate-800 border border-slate-200 hover:border-indigo-600 px-3.5 py-2 rounded-xl text-xs font-semibold shadow-sm hover-bounce shrink-0 cursor-pointer transition"
      >
        🎲 Tanya Mascot
      </button>
    </section>
  );
}
