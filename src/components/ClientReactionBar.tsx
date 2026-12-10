interface ClientReactionBarProps {
  projectTitle?: string;
}

export function ClientReactionBar({ projectTitle }: ClientReactionBarProps) {
  const waText = encodeURIComponent(
    projectTitle
      ? `Halo Petative Atelier, saya ingin bertanya mengenai proyek "${projectTitle}".`
      : 'Halo Petative Atelier, saya ingin bertanya mengenai proyek saya.'
  );
  const whatsappUrl = `https://wa.me/6282237554346?text=${waText}`;
  const instagramUrl = 'https://www.instagram.com/petative_atelier/';

  return (
    <section className="bg-white border border-[#E6DED5] rounded-3xl p-6 shadow-neo text-center space-y-3">
      <h4 className="font-cute text-xl md:text-2xl font-bold text-[#B8330A]">
        💬 Punya Pertanyaan Terkait Proyek Anda?
      </h4>
      <p className="text-xs text-[#73706B] max-w-lg mx-auto font-medium">
        Hubungi tim <span className="font-semibold text-[#2E2D2C]">Petative Atelier</span> secara langsung melalui WhatsApp atau kunjungi Instagram kami.
      </p>
      <div className="flex flex-wrap justify-center items-center gap-3 pt-1">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#16A34A] hover:bg-[#15803D] text-white px-5 py-2.5 rounded-xl font-semibold text-xs md:text-sm shadow-xs hover-bounce flex items-center gap-2 transition"
        >
          <i className="fa-brands fa-whatsapp text-base" />
          <span>WhatsApp (+62 822-3755-4346)</span>
        </a>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-[#B8330A] hover:bg-[#9A2A08] text-white px-5 py-2.5 rounded-xl font-semibold text-xs md:text-sm shadow-xs hover-bounce flex items-center gap-2 transition"
        >
          <i className="fa-brands fa-instagram text-base" />
          <span>Instagram (@petative_atelier)</span>
        </a>
      </div>
    </section>
  );
}
