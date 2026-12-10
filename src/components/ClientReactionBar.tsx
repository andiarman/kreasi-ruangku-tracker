interface ClientReactionBarProps {
  onReaction: (type: string, message: string) => void;
}

export function ClientReactionBar({ onReaction }: ClientReactionBarProps) {
  return (
    <section className="bg-white border border-[#E6DED5] rounded-3xl p-6 shadow-neo text-center space-y-3">
      <h4 className="font-cute text-xl md:text-2xl font-bold text-[#B8330A]">
        💬 Punya Pertanyaan atau Tanggapan untuk Tim Kontraktor?
      </h4>
      <p className="text-xs text-[#73706B] max-w-lg mx-auto font-medium">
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
          className="bg-[#B8330A] hover:bg-[#9A2A08] text-white px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm shadow-xs hover-bounce flex items-center gap-2 cursor-pointer"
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
          className="bg-[#DD5B2B] hover:bg-[#B8330A] text-white px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm shadow-xs hover-bounce flex items-center gap-2 cursor-pointer"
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
          className="bg-[#F5DFD3] hover:bg-[#EED0C0] text-[#8F2607] border border-[#E6C7B5] px-4 py-2.5 rounded-xl font-semibold text-xs md:text-sm shadow-xs hover-bounce flex items-center gap-2 cursor-pointer"
        >
          <span>📝 Request Penyesuaian</span>
        </button>
      </div>
    </section>
  );
}
