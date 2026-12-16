import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Droplets, Sparkles, Sun, Diamond } from 'lucide-react';

const items = [
  {
    icon: Sparkles,
    tag: '01 / Botox (Toxina Butolínica)',
    title: 'Expresión Natural, Sin Rastro del Tiempo',
    desc: 'Suaviza líneas de expresión con precisión milimétrica, preservando el movimiento natural de tu rostro. El resultado: un aspecto descansado, fresco y completamente tuyo.',
    detail: '⏱ 15–30 min · ✦ A partir de 72 horas son progresivamente visibles · ✦ Duración 4–6 meses',
    morfin: '✦ El Dr. Morfín analiza a detalle cada rostro para los puntos de aplicación de la toxina botulínica según la necesidad del paciente.',
  },
  {
    icon: Diamond,
    tag: '02 / Rinomodelación No Quirúrgica',
    title: 'La Nariz que Siempre Imaginaste',
    desc: 'Corrige el perfil, suaviza el dorso y eleva la punta nasal con ácido hialurónico de alta densidad. Sin bisturí, sin anestesia general, sin tiempo de recuperación.',
    detail: '⏱ 20–30 min · ✦ Resultados inmediatos · ✦ Duración 6–12 meses',
    morfin: '✦ El Dr. Morfín realiza una evaluación a detalle de la punta nasal y el dorso de la nariz, para buscar una simetría facial.',
  },
  {
    icon: Sun,
    tag: '03 / Radiesse',
    title: 'Colágeno, Firmeza y Luminosidad',
    badge: 'El favorito de nuestros pacientes',
    desc: 'Más que un relleno: un bioestimulador que restaura el volumen perdido y activa la producción natural de colágeno. La piel recupera su firmeza desde adentro hacia afuera.',
    detail: '⏱ 30–45 min · ✦ Efecto progresivo a largo plazo · ✦ Duración 12 meses',
    morfin: '✦ Mapeo en forma de vectores en abanico, con técnica de microcánula para máxima comodidad y un tiempo mínimo de recuperación.',
  },
  {
    icon: Droplets,
    tag: '04 / Armonización Facial',
    title: 'Tu Mejor Versión, Reconociblemente Tú',
    desc: 'Protocolo integral que reequilibra proporciones, restaura volúmenes y redefine contornos con ácido hialurónico. Cada detalle es calculado para que el resultado luzca completamente natural.',
    detail: '⏱ 45–90 min · ✦ Resultados inmediatos · ✦ Duración 12–18 meses',
    morfin: '✦ Diseño facial personalizado: el Dr. Morfín analiza tu anatomía y traza un plan exclusivo antes de aplicar una sola aguja.',
  },
  {
    icon: Diamond,
    tag: '05 / Sculptra',
    title: 'La Juventud que se Construye con el Tiempo',
    desc: 'El secreto mejor guardado de la medicina estética de lujo. Sculptra estimula tu propio colágeno de forma progresiva, devolviendo el volumen facial con resultados ultranatural que mejoran mes a mes.',
    detail: '⏱ 30–45 min · ✦ Resultados progresivos 2–3 meses · ✦ Duración hasta 2 años',
    morfin: '✦ Ideal para quienes buscan resultados duraderos y discreta transformación: nadie sabrá qué hiciste, solo que luces increíble.',
  },
];

/* ─── Theater Intro ─────────────────────────────────────────── */
function TheaterIntro() {
  return (
    <div id="teatro" className="relative h-screen flex items-center justify-center overflow-hidden"
      style={{ background: '#020810' }}>
      <style>{`
        @keyframes spot1kf {
          0%,100% { transform: rotate(-18deg); opacity:0.65; }
          50%      { transform: rotate(-8deg);  opacity:1;    }
        }
        @keyframes spot2kf {
          0%,100% { transform: rotate(18deg);  opacity:0.55; }
          50%      { transform: rotate(8deg);   opacity:0.9;  }
        }
        @keyframes spot3kf {
          0%,100% { transform: rotate(-3deg);  opacity:0.5;  }
          50%      { transform: rotate(3deg);   opacity:0.8;  }
        }
        .spot1 { animation: spot1kf 3.2s ease-in-out infinite; transform-origin: top center; }
        .spot2 { animation: spot2kf 2.8s ease-in-out infinite 0.5s; transform-origin: top center; }
        .spot3 { animation: spot3kf 3.6s ease-in-out infinite 1s;   transform-origin: top center; }

        @keyframes fadeUp   { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes blurIn   { from { opacity:0; filter:blur(14px); letter-spacing:.6em; } to { opacity:1; filter:blur(0); letter-spacing:.04em; } }
        @keyframes goldSweep{ 0% { background-position:150% center; } 100% { background-position:-150% center; } }

        .th-tag    { animation: fadeUp  .8s  .4s  ease-out both; }
        .th-title  { animation: blurIn  1.2s .9s  ease-out both; }
        .th-sub    { animation: fadeUp  1s   1.8s ease-out both; }
        .th-hint   { animation: fadeUp  .8s  2.6s ease-out both; }
      `}</style>

      {/* Dark vignette edges */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse 80% 80% at 50% 50%, transparent 30%, rgba(2,8,16,0.85) 100%)',
        zIndex: 4,
      }} />

      {/* Spotlights */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 1 }}>
        {/* Left spot */}
        <div className="spot1 absolute" style={{
          top: 0, left: '15%', width: 200, height: '90vh',
          background: 'conic-gradient(from -7deg at 50% 0%, transparent 0deg, rgba(212,175,55,0.10) 7deg, rgba(255,245,160,0.20) 13deg, rgba(212,175,55,0.10) 18deg, transparent 24deg)',
          borderRadius: '0 0 60% 60%', filter: 'blur(3px)',
        }} />
        {/* Right spot */}
        <div className="spot2 absolute" style={{
          top: 0, right: '15%', width: 200, height: '90vh',
          background: 'conic-gradient(from -7deg at 50% 0%, transparent 0deg, rgba(212,175,55,0.09) 7deg, rgba(255,245,160,0.17) 13deg, rgba(212,175,55,0.09) 18deg, transparent 24deg)',
          borderRadius: '0 0 60% 60%', filter: 'blur(3px)',
        }} />
        {/* Center spot (brightest) */}
        <div className="spot3 absolute" style={{
          top: 0, left: '50%', marginLeft: -150, width: 300, height: '95vh',
          background: 'conic-gradient(from -8deg at 50% 0%, transparent 0deg, rgba(212,175,55,0.07) 9deg, rgba(255,250,190,0.25) 15deg, rgba(212,175,55,0.07) 21deg, transparent 28deg)',
          borderRadius: '0 0 60% 60%', filter: 'blur(2px)',
        }} />
        {/* Floor halo */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2" style={{
          width: '55%', height: 100,
          background: 'radial-gradient(ellipse at center, rgba(212,175,55,0.14) 0%, transparent 70%)',
          filter: 'blur(12px)',
        }} />
      </div>

      {/* Stage line */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 h-px w-40 pointer-events-none" style={{
        background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.45), transparent)', zIndex: 3,
      }} />

      {/* Text content */}
      <div className="relative text-center px-6" style={{ zIndex: 5 }}>
        {/* Tagline */}
        <p className="th-tag text-[11px] uppercase tracking-[0.45em] font-bold mb-8" style={{ color: '#B8860B' }}>
          Dr. Morfín presenta
        </p>

        {/* "Medicina Estética" — medium, refined */}
        <p className="th-title font-serif text-3xl sm:text-4xl lg:text-5xl text-white mb-5 tracking-[0.04em]">
          Medicina Estética
        </p>

        {/* Divider line */}
        <div className="mx-auto mb-6 h-px w-24" style={{ background: 'linear-gradient(90deg, transparent, rgba(212,175,55,0.5), transparent)' }} />

        {/* "Un estuche de monerias" — BIG, the star */}
        <h2 className="th-sub font-serif italic leading-[1.0] mb-10"
          style={{
            fontSize: 'clamp(3rem, 8vw, 7rem)',
            background: 'linear-gradient(90deg, #c8960c 0%, #FFE180 30%, #D4AF37 60%, #c8960c 100%)',
            backgroundSize: '250% 100%',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
            animation: 'fadeUp 1s 1.8s ease-out both, goldSweep 5s 2.8s linear infinite',
          }}>
          Estás por conocer a la mejor versión de ti...
        </h2>

        {/* Scroll hint */}
        <div className="th-hint flex flex-col items-center gap-3" style={{ color: 'rgba(255,255,255,0.2)' }}>
          <span className="text-[10px] uppercase tracking-[0.3em]">Desliza para descubrir</span>
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            className="w-px h-10"
            style={{ background: 'linear-gradient(to bottom, rgba(212,175,55,0.5), transparent)' }}
          />
        </div>
      </div>
    </div>
  );
}

/* ─── Scroll Panels ─────────────────────────────────────────── */
function TextPanel({ item, scrollYProgress, index, total }) {
  const start = index / total;
  const end = (index + 1) / total;
  const opacity = useTransform(scrollYProgress, [start, start + 0.05, end - 0.05, end], [0, 1, 1, 0]);
  const y = useTransform(scrollYProgress, [start, start + 0.1, end - 0.1, end], [30, 0, 0, -30]);
  return (
    <motion.div style={{ opacity, y }} className="absolute inset-0 flex flex-col justify-center px-8 md:px-16 lg:px-20">
      {item.badge && (
        <motion.span
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-block self-start mb-4 text-[10px] font-bold uppercase tracking-[0.15em] px-4 py-1.5 rounded-full"
          style={{ background: 'linear-gradient(90deg, #8B6508, #D4AF37 50%, #FFE180 75%, #D4AF37)', color: '#050d1f' }}>
          {item.badge}
        </motion.span>
      )}
      <span className="text-[10px] uppercase tracking-[0.3em] font-bold mb-4" style={{ color: '#B8860B' }}>{item.tag}</span>
      <h3 className="font-serif text-3xl lg:text-4xl xl:text-5xl text-white mb-5 leading-tight">{item.title}</h3>
      <p className="text-base leading-relaxed max-w-sm mb-5" style={{ color: 'rgba(255,255,255,0.5)' }}>{item.desc}</p>
      <p className="text-xs mb-5" style={{ color: 'rgba(184,134,11,0.8)' }}>{item.detail}</p>
      <div className="max-w-sm px-4 py-3 rounded-xl text-xs leading-relaxed italic"
        style={{ background: 'rgba(184,134,11,0.08)', border: '1px solid rgba(184,134,11,0.2)', color: 'rgba(212,175,55,0.85)' }}>
        {item.morfin}
      </div>
    </motion.div>
  );
}

function IconPanel({ item, scrollYProgress, index, total }) {
  const start = index / total;
  const end = (index + 1) / total;
  const opacity = useTransform(scrollYProgress, [start, start + 0.05, end - 0.05, end], [0, 1, 1, 0]);
  const scale = useTransform(scrollYProgress, [start, start + 0.1, end - 0.1, end], [0.8, 1, 1, 0.8]);
  const Icon = item.icon;
  return (
    <motion.div style={{ opacity, scale }} className="absolute flex flex-col items-center gap-6">
      <div className="w-32 h-32 rounded-full flex items-center justify-center"
        style={{ background: 'rgba(184,134,11,0.1)', border: '1px solid rgba(184,134,11,0.3)' }}>
        <Icon size={52} style={{ color: '#D4AF37' }} />
      </div>
      <span className="text-[10px] uppercase tracking-[0.25em] font-semibold" style={{ color: 'rgba(184,134,11,0.6)' }}>
        {item.tag.split('/')[1]?.trim()}
      </span>
    </motion.div>
  );
}

function ProgressDot({ scrollYProgress, index, total }) {
  const start = index / total;
  const end = (index + 1) / total;
  const scaleY = useTransform(scrollYProgress, [start, start + 0.05, end - 0.05, end], [0.3, 1, 1, 0.3]);
  const opacity = useTransform(scrollYProgress, [start, start + 0.05, end - 0.05, end], [0.3, 1, 1, 0.3]);
  return (
    <motion.div style={{ scaleY, opacity, background: '#B8860B' }}
      className="w-0.5 h-8 rounded-full origin-center" />
  );
}

/* ─── Main Export ───────────────────────────────────────────── */
export default function StickyTreatments() {
  const scrollRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: scrollRef, offset: ['start start', 'end end'] });
  const total = items.length;

  return (
    <>
      {/* Theater intro: its own standalone full-height section, no scroll weirdness */}
      <TheaterIntro />

      {/* Sticky scroll section: completely independent */}
      <div ref={scrollRef} style={{ height: `${total * 100}vh`, background: '#050d1f' }}>
        <div className="sticky top-0 h-screen flex flex-col md:flex-row overflow-hidden">
          {/* Left: text panels */}
          <div className="relative flex-1 flex items-center" style={{ borderRight: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="absolute top-10 left-8 md:left-16 lg:left-20">
              <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: 'rgba(255,255,255,0.2)' }}>
                Detalles del Procedimiento
              </p>
            </div>
            {items.map((item, i) => (
              <TextPanel key={i} item={item} scrollYProgress={scrollYProgress} index={i} total={total} />
            ))}
          </div>

          {/* Right: icon panels */}
          <div className="relative hidden md:flex w-2/5 items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #0a142f, #07101f)' }}>
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: 'radial-gradient(circle at center, rgba(184,134,11,0.08) 0%, transparent 70%)' }} />
            {items.map((item, i) => (
              <IconPanel key={i} item={item} scrollYProgress={scrollYProgress} index={i} total={total} />
            ))}
            <div className="absolute right-8 top-1/2 -translate-y-1/2 flex flex-col gap-3">
              {items.map((_, i) => (
                <ProgressDot key={i} scrollYProgress={scrollYProgress} index={i} total={total} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}