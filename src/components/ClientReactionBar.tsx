interface ClientReactionBarProps {
  onReaction: (type: string, message: string) => void;
}

export function ClientReactionBar({ onReaction }: ClientReactionBarProps) {
  return (
    <section className="bg-popYellow neo-border rounded-3xl p-5 shadow-neo text-center space-y-3">
      <h4 className="font-cute text-xl font-bold text-navyDark">
        💬 Punya Pertanyaan atau Tanggapan untuk Tim Kontraktor?
      </h4>
      <p className="text-xs text-slate-700 max-w-lg mx-auto font-medium">
        Klik tanggapan cepat di bawah atau kirim pesan langsung ke penanggung
        jawab proyek Anda!
      </p>
      <div className="flex flex-wrap justify-center items-center gap-3 pt-1">
        <button
          type="button"
          onClick={() =>
            onReaction(
              'Mantap 👍',
              'Terima kasih atas tanggapannya! Tim tukang jadi makin semangat! 🚀'
            )
          }
          className="bg-white hover:bg-popMint neo-border px-4 py-2 rounded-xl font-cute font-bold text-sm shadow-neo-sm hover-bounce flex items-center gap-2 cursor-pointer"
        >
          <span>👍 Mantap! Pengerjaan Rapi</span>
        </button>
        <button
          type="button"
          onClick={() =>
            onReaction(
              'Request Diskusi 💬',
              'Pesan Anda tercatat! Penanggung jawab akan menghubungi Anda segera.'
            )
          }
          className="bg-white hover:bg-popBlue neo-border px-4 py-2 rounded-xl font-cute font-bold text-sm shadow-neo-sm hover-bounce flex items-center gap-2 cursor-pointer"
        >
          <span>💬 Tanya Sesuatu / Diskusi</span>
        </button>
        <button
          type="button"
          onClick={() =>
            onReaction(
              'Request Revisi 📝',
              'Catatan revisi diterima! Kami akan mengecek bagian yang dimaksud.'
            )
          }
          className="bg-white hover:bg-popCoral neo-border px-4 py-2 rounded-xl font-cute font-bold text-sm shadow-neo-sm hover-bounce flex items-center gap-2 cursor-pointer"
        >
          <span>📝 Request Penyesuaian</span>
        </button>
      </div>
    </section>
  );
}
