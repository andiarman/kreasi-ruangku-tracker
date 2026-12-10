interface ClientReactionBarProps {
  projectTitle?: string;
  pmName?: string;
  pmPhone?: string;
}

const FALLBACK_PHONE = '+62 822-3755-4346';

function normalizeWhatsAppDigits(rawPhone?: string): string {
  const digits = (rawPhone || FALLBACK_PHONE).replace(/\D/g, '');
  if (!digits) return '6282237554346';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

export function ClientReactionBar({
  projectTitle,
  pmName,
  pmPhone,
}: ClientReactionBarProps) {
  const displayPhone = pmPhone?.trim() || FALLBACK_PHONE;
  const waDigits = normalizeWhatsAppDigits(displayPhone);
  const picLabel = pmName?.trim() || 'Tim Petative Atelier';

  const waText = encodeURIComponent(
    projectTitle
      ? `Halo ${picLabel} (Petative Atelier), saya ingin bertanya mengenai proyek "${projectTitle}".`
      : `Halo ${picLabel} (Petative Atelier), saya ingin bertanya mengenai proyek saya.`
  );
  const whatsappUrl = `https://wa.me/${waDigits}?text=${waText}`;
  const instagramUrl = 'https://www.instagram.com/petative_atelier/';

  return (
    <section className="bg-white border border-[#E6DED5] rounded-md p-6 shadow-neo text-center space-y-3">
      <h4 className="font-cute text-xl md:text-2xl font-bold text-[#B8330A]">
        💬 Punya Pertanyaan Terkait Proyek Anda?
      </h4>
      <p className="text-xs text-[#73706B] max-w-lg mx-auto font-medium">
        Hubungi penanggung jawab proyek Anda (
        <span className="font-semibold text-[#2E2D2C]">{picLabel}</span>) secara
        langsung melalui WhatsApp atau kunjungi Instagram Petative Atelier.
      </p>
      <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center items-stretch sm:items-center gap-2.5 sm:gap-3 pt-1">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto justify-center bg-[#16A34A] hover:bg-[#15803D] text-white px-5 py-2.5 rounded-sm font-semibold text-xs md:text-sm shadow-xs hover-bounce flex items-center gap-2 transition"
        >
          <i className="fa-brands fa-whatsapp text-base" />
          <span>
            WhatsApp {pmName ? `${pmName} ` : ''}({displayPhone})
          </span>
        </a>
        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full sm:w-auto justify-center bg-[#B8330A] hover:bg-[#9A2A08] text-white px-5 py-2.5 rounded-sm font-semibold text-xs md:text-sm shadow-xs hover-bounce flex items-center gap-2 transition"
        >
          <i className="fa-brands fa-instagram text-base" />
          <span>Instagram (@petative_atelier)</span>
        </a>
      </div>
    </section>
  );
}
