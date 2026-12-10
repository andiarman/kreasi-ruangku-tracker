interface ClientReactionBarProps {
  onReaction: (type: string, message: string) => void;
}

export function ClientReactionBar({ onReaction }: ClientReactionBarProps) {
  return (
    <section className="bg-white border border-slate-200 rounded-3xl p-6 shadow-neo text-center space-y-3">
      <h4 className="font-cute text-lg md:text-xl font-bold text-slate-900">
        💬 Punya Pertanyaan atau Tanggapan untuk Tim Kontraktor?
      </h4>
      <p className="text-xs text-slate-500 max-w-lg mx-auto font-medium">
        Klik tanggapan cepat di bawah atau kirim pesan langsung ke penanggung
        jawab proyek Anda.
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
          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm shadow-xs hover-bounce flex items-center gap-2 cursor-pointer"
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
          className="bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm shadow-xs hover-bounce flex items-center gap-2 cursor-pointer"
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
          className="bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm shadow-xs hover-bounce flex items-center gap-2 cursor-pointer"
        >
          <span>📝 Request Penyesuaian</span>
        </button>
      </div>
    </section>
  );
}
