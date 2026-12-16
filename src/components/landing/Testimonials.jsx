import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const reviews = [
  { name: 'Valentina R.', text: 'El resultado fue increíblemente natural. Mi piel se ve luminosa y descansada, justo lo que buscaba con el Dr. Morfín.' },
  { name: 'Carolina M.', text: 'El equipo me hizo sentir segura desde la primera consulta. La armonización facial superó mis expectativas.' },
  { name: 'Alejandra P.', text: 'Profesionalismo absoluto en La Casa del Bótox. Los neuromoduladores fueron exactamente lo que necesitaba.' },
  { name: 'Daniela S.', text: 'El peeling médico transformó la textura de mi piel. Se siente como porcelana, increíble.' },
  { name: 'Mariana L.', text: 'El protocolo de bioestimulación me devolvió la firmeza que creía perdida. Totalmente recomendado.' },
  { name: 'Sofía G.', text: 'Vine desde otro estado para atenderme con el Dr. Morfín. El resultado vale cada kilómetro recorrido.' },
];

export default function Testimonials() {
  const scrollRef = useRef(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let frame;
    const scroll = () => {
      if (!paused) {
        el.scrollLeft += 0.6;
        if (el.scrollLeft >= el.scrollWidth / 2) el.scrollLeft = 0;
      }
      frame = requestAnimationFrame(scroll);
    };
    frame = requestAnimationFrame(scroll);
    return () => cancelAnimationFrame(frame);
  }, [paused]);

  const doubled = [...reviews, ...reviews];

  return (
    <section id="testimonios" className="py-24 lg:py-32"
      style={{ background: 'linear-gradient(180deg, #07101f 0%, #050d1f 100%)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <motion.h2 initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16,1,0.3,1] }}
          className="font-serif text-4xl lg:text-5xl text-center mb-16 text-white">
          Experiencias <span className="italic" style={{ color: '#B8860B' }}>Reales</span>
        </motion.h2>
      </div>
      <div ref={scrollRef} className="flex gap-5 overflow-x-hidden px-6 cursor-grab select-none"
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        {doubled.map((r, i) => (
          <div key={i} className="min-w-[300px] max-w-[300px] rounded-2xl p-8 flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex gap-1 mb-4">
              {Array.from({ length: 5 }).map((_, j) => (
                <Star key={j} size={13} fill="#B8860B" stroke="none" />
              ))}
            </div>
            <p className="text-sm leading-relaxed mb-6" style={{ color: 'rgba(255,255,255,0.5)' }}>"{r.text}"</p>
            <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.3)' }}>{r.name}</p>
          </div>
        ))}
      </div>
    </section>
  );
}