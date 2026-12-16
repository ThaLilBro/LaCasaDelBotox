import { motion } from 'framer-motion';
import { useRef, useState } from 'react';

const plans = [
  { name: 'Armonización Facial Básica', subtitle: 'Resultados esenciales', price: '$13,800', features: ['Rinomodelación', 'Relleno de labios'] },
  { name: 'Armonización Facial Intermedia', subtitle: 'Mayor impacto visual', price: '$20,700', features: ['2 Rellenos (Labios o Rino)', '1 Sesión de Bótox'], featured: true },
  { name: 'Armonización Monroe', subtitle: 'Totalmente personalizada', price: '$38,000', features: ['Protocolo 100% a medida', 'Requiere valoración previa', 'Atención exclusiva del Dr. Morfín'] },
];

const card = (delay = 0) => ({
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }
});

function BreathButton({ href, featured }) {
  const [ripples, setRipples] = useState([]);
  const btnRef = useRef(null);

  const handleClick = (e) => {
    const rect = btnRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples(r => [...r, { x, y, id }]);
    setTimeout(() => setRipples(r => r.filter(rp => rp.id !== id)), 700);
  };

  return (
    <>
      <style>{`
        @keyframes breathe {
          0%, 100% { box-shadow: 0 0 0 0 rgba(212,175,55,0), 0 0 14px 2px rgba(212,175,55,0.18); }
          50% { box-shadow: 0 0 0 8px rgba(212,175,55,0.1), 0 0 28px 8px rgba(212,175,55,0.35); }
        }
        @keyframes breatheDim {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255,255,255,0); }
          50% { box-shadow: 0 0 0 6px rgba(255,255,255,0.04), 0 0 16px 4px rgba(184,134,11,0.12); }
        }
        @keyframes sweep {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes rippleOut {
          0% { transform: scale(0); opacity: 0.5; }
          100% { transform: scale(4); opacity: 0; }
        }
      `}</style>
      <a ref={btnRef} href={href} target="_blank" rel="noopener noreferrer" onClick={handleClick}
        className="relative overflow-hidden block text-center py-4 rounded-full text-sm font-bold uppercase tracking-[0.1em] transition-transform duration-300 hover:scale-[1.04]"
        style={{
          background: featured
            ? 'linear-gradient(90deg, #8B6508 0%, #D4AF37 30%, #FFE180 50%, #D4AF37 70%, #8B6508 100%)'
            : 'rgba(255,255,255,0.06)',
          backgroundSize: featured ? '300% 100%' : undefined,
          color: featured ? '#050d1f' : '#fff',
          border: featured ? 'none' : '1px solid rgba(255,255,255,0.1)',
          animation: featured ? 'breathe 2.8s ease-in-out infinite, sweep 3s linear infinite' : 'breatheDim 3s ease-in-out infinite',
        }}>
        {ripples.map(rp => (
          <span key={rp.id} style={{
            position: 'absolute', left: rp.x, top: rp.y, width: 60, height: 60,
            marginLeft: -30, marginTop: -30, borderRadius: '50%',
            background: featured ? 'rgba(255,255,255,0.35)' : 'rgba(212,175,55,0.3)',
            animation: 'rippleOut 0.7s ease-out forwards', pointerEvents: 'none',
          }} />)
        )}
        <span className="relative z-10">Reservar Ahora</span>
      </a>
    </>
  );
}

export default function Pricing() {
  return (
    <section id="precios" className="py-24 lg:py-32"
      style={{ background: 'linear-gradient(180deg, #050d1f 0%, #07101f 100%)' }}>
      <div className="max-w-6xl mx-auto px-6">
        <motion.h2 {...card()} className="font-serif text-4xl lg:text-5xl text-center mb-3 text-white">
          Tratamientos en <span className="italic" style={{ color: '#B8860B' }}>pack bundle</span>
        </motion.h2>
        <motion.p {...card(0.1)} className="text-center text-sm mb-16 max-w-md mx-auto" style={{ color: 'rgba(255,255,255,0.35)' }}>
          Paquetes diseñados para resultados concretos. Adquiérelos directamente en nuestra tienda.
        </motion.p>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((p, i) => (
            <motion.div key={i} {...card(i * 0.1)}
              whileHover={{ y: -8, boxShadow: p.featured ? '0 28px 60px rgba(184,134,11,0.25)' : '0 24px 50px rgba(5,13,31,0.6)', transition: { duration: 0.4, ease: [0.16,1,0.3,1] } }}
              className="rounded-[2rem] p-10 flex flex-col"
              style={{
                background: p.featured
                  ? 'linear-gradient(135deg, #0f1e3d 0%, #162444 100%)'
                  : 'rgba(255,255,255,0.03)',
                border: p.featured ? '1px solid rgba(184,134,11,0.4)' : '1px solid rgba(255,255,255,0.07)',
              }}>
              <p className="text-[10px] uppercase tracking-[0.2em] font-bold mb-1" style={{ color: '#B8860B' }}>{p.subtitle}</p>
              <h3 className="font-serif text-2xl mb-2 text-white">{p.name}</h3>
              <p className="font-serif text-4xl mb-6 text-white">
                {p.price} <span className="text-sm font-sans" style={{ color: 'rgba(255,255,255,0.3)' }}>MXN</span>
              </p>
              <ul className="space-y-3 mb-10 flex-1">
                {p.features.map((f, j) => (
                  <li key={j} className="text-sm flex items-start gap-2" style={{ color: 'rgba(255,255,255,0.5)' }}>
                    <span style={{ color: '#B8860B' }}>✦</span> {f}
                  </li>
                ))}
              </ul>
              <BreathButton href="https://wa.me/522291284486" featured={p.featured} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}