import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaceIcon, LipsIcon, NoseIcon, FaceProfileIcon } from './TreatmentIcons';

const TREATMENT_IMG = "https://media.base44.com/images/public/6a10e0993cdb4673be19b55c/ce9dbc1cf_generated_29d2619f.png";

const treatments = [
  { num: '01', title: 'Armonización Facial', desc: 'Reequilibramos proporciones y restauramos volúmenes para que luzcas la mejor versión de ti, completamente natural.', icon: FaceIcon, large: true, slug: 'armonizacion-facial' },
  { num: '02', title: 'Rinomodelación', desc: 'Corrige el perfil y eleva la punta nasal con ácido hialurónico, sin bisturí ni recuperación.', icon: NoseIcon, dark: true, slug: 'rino' },
  { num: '03', title: 'Relleno de Labios', desc: 'Define el contorno, añade volumen y proyección para una sonrisa irresistible y armónica.', icon: LipsIcon, slug: 'labios' },
  { num: '04', title: 'Perfilado de Mentón', desc: 'Proyecta y define el mentón para un perfil equilibrado y una mandíbula esculpida.', icon: FaceProfileIcon, dark: true, slug: 'menton' },
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12 } }
};

const cardAnim = {
  hidden: { opacity: 0, y: 50 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } }
};

function TiltCard({ t, children, large, onClick }) {
  const ref = useRef(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [glow, setGlow] = useState({ x: 50, y: 50, opacity: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const nx = (cx / rect.width - 0.5) * 2;
    const ny = (cy / rect.height - 0.5) * 2;
    setTilt({ x: -ny * 10, y: nx * 10 });
    setGlow({ x: (cx / rect.width) * 100, y: (cy / rect.height) * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setGlow(g => ({ ...g, opacity: 0 }));
    setHovered(false);
  };

  return (
    <motion.div
      ref={ref}
      variants={cardAnim}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      animate={{
        rotateX: tilt.x,
        rotateY: tilt.y,
        translateY: hovered ? -10 : 0,
        boxShadow: hovered
          ? `0 24px 50px rgba(212,175,55,0.18), 0 8px 20px rgba(10,20,47,0.6)`
          : '0 0px 0px rgba(0,0,0,0)',
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      onClick={onClick}
      style={{ perspective: 800, transformStyle: 'preserve-3d', cursor: 'pointer' }}
      className={`rounded-[2rem] overflow-hidden flex flex-col justify-between relative ${large ? 'md:col-span-2 min-h-[360px]' : 'min-h-[300px]'}`}
    >
      {/* Mouse spotlight glow */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, borderRadius: '2rem',
        background: `radial-gradient(circle at ${glow.x}% ${glow.y}%, rgba(212,175,55,0.13) 0%, transparent 60%)`,
        opacity: glow.opacity,
        transition: 'opacity 0.3s ease',
      }} />
      {children}
    </motion.div>
  );
}

export default function TreatmentsBento() {
  const navigate = useNavigate();
  return (
    <section id="tratamientos" className="py-24 lg:py-32"
      style={{ background: 'linear-gradient(180deg, #050d1f 0%, #091020 100%)' }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-6">
          <motion.h2
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="font-serif text-4xl lg:text-5xl" style={{ color: '#fff' }}>
            Los tratamientos<br /><span className="italic" style={{ color: '#B8860B' }}>más solicitados!</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
            viewport={{ once: true }} transition={{ duration: 1, delay: 0.2 }}
            className="text-sm max-w-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Protocolos médicos personalizados para resultados naturales y armónicos.
          </motion.p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div onClick={() => navigate('/tratamiento/botox')} className="cursor-pointer p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-[#B8860B]/50 transition-all">
            <FaceIcon className="w-8 h-8 text-[#B8860B] mb-4" />
            <h3 className="font-serif text-xl text-white mb-2">Toxina Botulínica</h3>
            <p className="text-xs text-white/50">Suaviza líneas de expresión manteniendo tu naturalidad.</p>
          </div>
          <div onClick={() => navigate('/tratamiento/labios')} className="cursor-pointer p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-[#B8860B]/50 transition-all">
            <LipsIcon className="w-8 h-8 text-[#B8860B] mb-4" />
            <h3 className="font-serif text-xl text-white mb-2">Diseño de Labios</h3>
            <p className="text-xs text-white/50">Hidratación, perfilado y volumen con ácido hialurónico.</p>
          </div>
          <div onClick={() => navigate('/tratamiento/rinomodelacion')} className="cursor-pointer p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-[#B8860B]/50 transition-all">
            <NoseIcon className="w-8 h-8 text-[#B8860B] mb-4" />
            <h3 className="font-serif text-xl text-white mb-2">Rinomodelación</h3>
            <p className="text-xs text-white/50">Armonización nasal sin cirugía con resultados inmediatos.</p>
          </div>
          <div onClick={() => navigate('/tratamiento/armonizacion')} className="cursor-pointer p-6 rounded-2xl border border-white/10 bg-white/5 hover:border-[#B8860B]/50 transition-all">
            <FaceProfileIcon className="w-8 h-8 text-[#B8860B] mb-4" />
            <h3 className="font-serif text-xl text-white mb-2">Armonización Facial</h3>
            <p className="text-xs text-white/50">Equilibrio y definición del perfil facial completo.</p>
          </div>
        </div>
      </div>
    </section>
  );
}