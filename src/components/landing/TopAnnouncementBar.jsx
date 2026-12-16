const WHATSAPP_BASE = 'https://wa.me/522291284486';

export default function TopAnnouncementBar({ config }) {
  if (!config?.enabled) return null;

  const whatsappUrl = `${WHATSAPP_BASE}?text=${encodeURIComponent(
    `Hola Dr. Morfín, me gustaría agendar una cita para su próxima visita a ${config.city} (${config.date}).`
  )}`;

  const textChunk = `✦ Próxima visita a ciudad: ${config.city} · ${config.date}`;

  return (
    <>
      <style>{`
        @keyframes topMarquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .top-marquee-track {
          display: flex;
          width: max-content;
          animation: topMarquee 24s linear infinite;
        }
        .top-marquee-track:hover {
          animation-play-state: paused;
        }
      `}</style>

      <div
        className="fixed top-0 left-0 right-0 z-[55] h-9 flex items-center justify-between px-3 sm:px-5 overflow-hidden"
        style={{
          background: 'linear-gradient(90deg, #9A7209 0%, #D4AF37 35%, #FFE180 50%, #D4AF37 65%, #9A7209 100%)',
          color: '#050d1f',
          boxShadow: '0 2px 12px rgba(0,0,0,0.35)',
        }}
      >
        <div className="flex-1 overflow-hidden mr-3">
          <div className="top-marquee-track items-center gap-10 text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] whitespace-nowrap">
            <span>{textChunk}</span>
            <span>{textChunk}</span>
            <span>{textChunk}</span>
            <span>{textChunk}</span>
          </div>
        </div>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 px-3.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.12em] transition-transform hover:scale-[1.04]"
          style={{ background: '#050d1f', color: '#FFE9A8' }}
        >
          Agendar cita
        </a>
      </div>
    </>
  );
}
