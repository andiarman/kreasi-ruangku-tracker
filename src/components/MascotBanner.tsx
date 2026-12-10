interface MascotBannerProps {
  message: string;
  onNextQuote: () => void;
}

export function MascotBanner({ message, onNextQuote }: MascotBannerProps) {
  return (
    <section className="bg-popPurple/20 neo-border rounded-3xl p-4 md:p-5 shadow-neo flex flex-col md:flex-row items-center gap-4 relative">
      <div className="w-16 h-16 md:w-20 md:h-20 bg-popYellow neo-border rounded-2xl flex items-center justify-center text-3xl md:text-4xl shadow-neo-sm shrink-0 animate-bounce">
        🤖
      </div>
      <div className="flex-grow text-center md:text-left">
        <div className="inline-block bg-white neo-border-sm px-2.5 py-0.5 rounded-md font-cute text-xs font-bold text-popPurple mb-1">
          Si Tukang Imut (Mascot Update)
        </div>
        <p className="font-cute text-base md:text-lg text-navyDark font-semibold">
          &ldquo;{message}&rdquo;
        </p>
      </div>
      <button
        type="button"
        onClick={onNextQuote}
        className="bg-white hover:bg-popYellow text-navyDark neo-border px-3 py-2 rounded-xl text-xs font-bold shadow-neo-sm hover-bounce shrink-0 cursor-pointer"
      >
        🎲 Tanya Mascot
      </button>
    </section>
  );
}
