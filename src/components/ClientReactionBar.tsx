import { Chat20Regular } from '@fluentui/react-icons';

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
    <section className="bg-white border border-[#E6DED5] rounded-md p-5 sm:p-6 shadow-neo text-center space-y-3">
      <h4 className="font-cute text-lg sm:text-xl md:text-2xl font-bold text-[#B8330A] flex items-center justify-center gap-2">
        <Chat20Regular className="w-6 h-6 shrink-0" />
        <span>Punya Pertanyaan Terkait Proyek Anda?</span>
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
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 fill-current shrink-0"
            aria-hidden="true"
          >
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.02c-.24.68-1.41 1.3-1.95 1.38-.5.07-1.13.1-1.82-.11-.42-.13-.96-.31-1.65-.61-2.91-1.25-4.8-4.18-4.95-4.38-.14-.2-1.18-1.57-1.18-3s.75-2.13 1.02-2.42c.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.82 2.02.89 2.17.07.15.12.32.02.52-.1.2-.15.32-.29.5-.15.17-.3.39-.43.52-.14.14-.29.3-.12.59.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.14.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38z" />
          </svg>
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
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 fill-current shrink-0"
            aria-hidden="true"
          >
            <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
          </svg>
          <span>Instagram (@petative_atelier)</span>
        </a>
      </div>
    </section>
  );
}
