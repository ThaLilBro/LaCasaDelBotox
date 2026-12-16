import { useEffect, useRef, useMemo } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Lock } from 'lucide-react';

const HERO_IMG = "https://media.base44.com/images/public/6a10e0993cdb4673be19b55c/beeadf144_Photoroom_20260101_091056.jpg";

const words = ["La Casa", "del Bótox"];

function ShimmerWord({ text, delay }) {
  return (
    <div className="overflow-hidden">
      <motion.div
        initial={{ y: '110%', opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
        className="relative inline-block"
      >
        <span className="relative z-10 shimmer-text">{text}</span>
      </motion.div>
    </div>
  );
}

function GoldParticles() {
  const particles = useMemo(() => Array.from({ length: 28 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: Math.random() * 3 + 1,
    delay: Math.random() * 8,
    duration: Math.random() * 10 + 8,
    opacity: Math.random() * 0.5 + 0.15,
  })), []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute',
          left: `${p.left}%`,
          bottom: '-10px',
          width: p.size,
          height: p.size,
          borderRadius: '50%',
          background: '#D4AF37',
          opacity: p.opacity,
          animation: `floatUp ${p.duration}s ${p.delay}s ease-in-out infinite`,
          boxShadow: `0 0 ${p.size * 2}px rgba(212,175,55,0.6)`,
        }} />
      ))}
    </div>
  );
}

function MagneticButton({ href, children, featured }) {
  const ref = useRef(null);
  const handleMouseMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const cx = e.clientX - rect.left - rect.width / 2;
    const cy = e.clientY - rect.top - rect.height / 2;
    ref.current.style.transform = `translate(${cx * 0.25}px, ${cy * 0.25}px)`;
  };
  const handleMouseLeave = () => {
    ref.current.style.transform = 'translate(0,0)';
  };

  return (
    <a ref={ref} href={href} target={href.startsWith('#') ? undefined : '_blank'} rel="noopener noreferrer"
      onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave}
      className={`inline-block text-sm font-bold uppercase tracking-[0.15em] px-10 py-4 rounded-full transition-all duration-300 ${featured ? 'gold-pulse sweep-btn' : 'hover:bg-white/5'}`}
      style={featured
        ? { background: 'linear-gradient(90deg,#8B6508,#D4AF37 30%,#FFE180 50%,#D4AF37 70%,#8B6508)', backgroundSize: '300% 100%', color: '#050d1f' }
        : { borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.15)' }
      }>
      {children}
    </a>
  );
}

export default function Hero() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end start'] });
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.08, 1.0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <>
      <style>{`
        .shimmer-text {
          background: linear-gradient(90deg, #fff 0%, #fff 30%, #D4AF37 50%, #fff 70%, #fff 100%);
          background-size: 300% 100%;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }
        @keyframes shimmer {
          0% { background-position: 200% center; }
          100% { background-position: -200% center; }
        }
        @keyframes floatUp {
          0% { transform: translateY(0) scale(1); opacity: 0; }
          10% { opacity: 1; }
          80% { opacity: 0.6; }
          100% { transform: translateY(-100vh) scale(0.5); opacity: 0; }
        }
        .gold-pulse {
          animation: goldPulse 2.5s ease-in-out infinite, sweep 3s linear infinite;
        }
        @keyframes goldPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(184,134,11,0); }
          50% { box-shadow: 0 0 28px 6px rgba(212,175,55,0.35); }
        }
        @keyframes sweep {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .halo-img {
          animation: halo 4s ease-in-out infinite;
        }
        @keyframes halo {
          0%, 100% { box-shadow: 0 0 0 0 rgba(212,175,55,0), 0 20px 60px rgba(5,13,31,0.8); }
          50% { box-shadow: 0 0 40px 8px rgba(212,175,55,0.18), 0 20px 60px rgba(5,13,31,0.8); }
        }
        @keyframes shakeBtn {
          0%, 85%, 100% { transform: translateX(0) rotate(0); }
          88% { transform: translateX(-3px) rotate(-1deg); }
          91% { transform: translateX(3px) rotate(1deg); }
          94% { transform: translateX(-3px) rotate(-1deg); }
          97% { transform: translateX(3px) rotate(1deg); }
        }
        .shake-btn { animation: shakeBtn 2s ease-in-out infinite; }
      `}</style>
      <section ref={sectionRef} className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-16"
        style={{ background: 'linear-gradient(160deg, #050d1f 0%, #0a142f 60%, #0d1d3d 100%)' }}>

        <GoldParticles />

        {/* Ambient orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
          style={{ background: '#B8860B' }} />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-8 blur-3xl pointer-events-none"
          style={{ background: '#1e3a8a' }} />

        <div className="max-w-7xl mx-auto px-6 w-full grid md:grid-cols-2 gap-12 lg:gap-20 items-center relative z-10">
          <motion.div style={{ y: textY }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }}>
              <span className="text-xs uppercase tracking-[0.3em] font-semibold mb-6 block" style={{ color: '#B8860B' }}>
                Dr. Morfín · Medicina Estética
              </span>
            </motion.div>
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl xl:text-8xl leading-[1.0] mb-8">
              {words.map((w, i) => <ShimmerWord key={i} text={w} delay={0.3 + i * 0.18} />)}
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="font-serif italic text-lg lg:text-xl max-w-md mb-10 leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)' }}>
              Realzamos tu belleza natural con protocolos médicos de vanguardia, resultados reales y satisfactorios.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-4">
              <motion.p
                initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, delay: 1.2, ease: [0.16, 1, 0.3, 1] }}
                className="shimmer-text font-serif italic text-xl text-center">
                Muy pronto...
              </motion.p>
              <div className="shake-btn inline-block self-center">
                <MagneticButton href="#tratamientos" featured>
                  <Lock size={14} className="inline-block mr-2 align-middle" />Galería de Tratamientos
                </MagneticButton>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1.2, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative">
            <motion.div style={{ scale: imgScale }} className="w-full h-[500px] lg:h-[600px] rounded-[2rem] overflow-hidden halo-img">
              <img src={HERO_IMG} alt="La Casa del Bótox" className="w-full h-full object-cover object-center scale-[1.04]" />
              <div className="absolute inset-0 rounded-[2rem]" style={{ background: 'linear-gradient(135deg, rgba(5,13,31,0.15) 0%, transparent 60%)' }} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.2 }}
              className="absolute -bottom-6 -left-6 p-6 rounded-2xl hidden lg:block"
              style={{ background: 'rgba(5,13,31,0.8)', backdropFilter: 'blur(20px)', border: '1px solid rgba(184,134,11,0.3)' }}>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold mb-1" style={{ color: '#B8860B' }}>Mago de La Medicina Estética</p>
              <p className="font-serif text-lg text-white italic leading-snug">Tú eres el lienzo,<br/>él te convierte en arte puro.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </>
  );
}