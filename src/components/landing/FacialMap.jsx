import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MousePointerClick, Sparkles } from 'lucide-react';
import FaceVector from './FaceVector';
import ParticleStreamOverlay from './ParticleStreamOverlay';
import { ZONES } from './facialMapData';

const GOLD = '#D4AF37';
const GOLD_LIGHT = '#FFE9A8';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
};

const STAGE_SPRING = {
  type: 'spring',
  stiffness: 115,
  damping: 22,
  mass: 0.9,
};

export default function FacialMap({ externalZone, externalTrigger }) {
  const [activeId, setActiveId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const [morphSeed, setMorphSeed] = useState(0);
  const [streamKey, setStreamKey] = useState(0);

  useEffect(() => {
    if (externalTrigger > 0 && externalZone) {
      setActiveId(externalZone);
      setStreamKey((k) => k + 1);
      setMorphSeed((s) => s + 1);
    }
  }, [externalTrigger, externalZone]);

  const stageRef = useRef(null);
  const zoneProjectionRef = useRef(null);
  const titleRef = useRef(null);
  const panelRef = useRef(null);

  const active = ZONES.find((z) => z.id === activeId);

  const handleSelectZone = (id) => {
    setActiveId((cur) => {
      const next = cur === id ? null : id;
      if (next) setStreamKey((k) => k + 1);
      return next;
    });
    setMorphSeed((s) => s + 1);
  };

  const handleReplayMorph = () => {
    setMorphSeed((s) => s + 1);
    if (activeId) setStreamKey((k) => k + 1);
  };

  return (
    <section
      id="mapa-facial"
      className="relative py-24 lg:py-32 overflow-hidden"
      style={{ background: 'linear-gradient(180deg, #050d1f 0%, #081226 55%, #050d1f 100%)' }}
    >
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(184,134,11,0.14) 0%, transparent 65%)' }}
      />

      <div className="max-w-7xl mx-auto px-6 relative">
        <motion.div
          {...fadeUp}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-10 lg:mb-14"
        >
          <span className="text-[10px] uppercase tracking-[0.35em] font-bold" style={{ color: '#B8860B' }}>
            Diagnóstico interactivo
          </span>
          <h2 className="font-serif text-4xl lg:text-5xl text-white mt-3">
            Mapa <span className="italic" style={{ color: '#B8860B' }}>facial</span>
          </h2>
          <p className="mt-4 max-w-md mx-auto text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.45)' }}>
            Explora cada zona del modelo 3D o gira el rostro suavemente para descubrir los tratamientos diseñados para realzar tu armonía.
          </p>
        </motion.div>

        {/* Stage wrapper hosting the 3D bust, particle stream canvas, and dynamic info panel */}
        <div
          ref={stageRef}
          className={`relative flex flex-col lg:flex-row items-center transition-all duration-500 ${
            active ? 'lg:justify-between gap-10 lg:gap-14' : 'lg:justify-center gap-8'
          }`}
        >
          {/* Hyper-fluid particle-to-text stream layer */}
          <ParticleStreamOverlay
            stageRef={stageRef}
            zoneProjectionRef={zoneProjectionRef}
            titleRef={titleRef}
            panelRef={panelRef}
            activeZone={active}
            streamKey={streamKey}
          />

          {/* Busto 3D en malla topológica (se desliza fluidamente de centro a izquierda) */}
          <motion.div
            layout="position"
            transition={STAGE_SPRING}
            className="relative z-10 flex flex-col items-center w-full max-w-[460px] lg:w-[460px] shrink-0"
          >
            <div className="relative w-full">
              <motion.div
                className="pointer-events-none absolute inset-[9%] rounded-full"
                style={{ border: '1px dashed rgba(212,175,55,0.14)' }}
                animate={{ rotate: 360 }}
                transition={{ duration: 54, repeat: Infinity, ease: 'linear' }}
              />

              <FaceVector
                activeZone={activeId}
                hoveredZone={hoveredId}
                onSelect={handleSelectZone}
                onHover={setHoveredId}
                morphSeed={morphSeed}
                zoneProjectionRef={zoneProjectionRef}
              />
            </div>

            {/* Selector rápido por zona + botón de efecto de puntos */}
            <div className="mt-5 flex flex-wrap justify-center gap-2 max-w-[540px]">
              {ZONES.map((z) => {
                const isActive = activeId === z.id;
                const isHover = hoveredId === z.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => handleSelectZone(z.id)}
                    onMouseEnter={() => setHoveredId(z.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className="px-3 py-1.5 rounded-full text-[11px] tracking-wider uppercase transition-all duration-200"
                    style={{
                      background: isActive
                        ? 'rgba(212, 175, 55, 0.22)'
                        : isHover
                          ? 'rgba(212, 175, 55, 0.1)'
                          : 'rgba(255, 255, 255, 0.03)',
                      border: `1px solid ${isActive ? GOLD_LIGHT : isHover ? 'rgba(212,175,55,0.45)' : 'rgba(255,255,255,0.1)'}`,
                      color: isActive ? GOLD_LIGHT : isHover ? GOLD : 'rgba(255,255,255,0.65)',
                    }}
                  >
                    {z.shortLabel}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleReplayMorph}
                title="Reproducir efecto de dispersión de puntos"
                className="px-3 py-1.5 rounded-full text-[11px] tracking-wider uppercase flex items-center gap-1.5 transition-all duration-200 hover:bg-white/10"
                style={{
                  border: '1px solid rgba(212,175,55,0.28)',
                  color: GOLD,
                }}
              >
                <Sparkles size={12} />
                <span>Puntos</span>
              </button>
            </div>

            {!active && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 flex items-center gap-2 text-xs"
                style={{ color: 'rgba(255,255,255,0.42)' }}
              >
                <MousePointerClick size={14} style={{ color: GOLD }} />
                <span>Toca cualquier zona del rostro 3D o selecciona un área</span>
              </motion.p>
            )}
          </motion.div>

          {/* Panel de procedimientos (se materializa desde las partículas) */}
          <AnimatePresence mode="popLayout">
            {active && (
              <motion.div
                ref={panelRef}
                key="active-panel"
                initial={{ opacity: 0, x: 36, scale: 0.97 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 28, scale: 0.97 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full flex-1 rounded-[2rem] p-8 lg:p-10 min-h-[420px] flex flex-col justify-center"
                style={{
                  background: 'linear-gradient(160deg, rgba(255,255,255,0.055) 0%, rgba(255,255,255,0.018) 100%)',
                  border: '1px solid rgba(184,134,11,0.24)',
                  boxShadow: '0 30px 80px rgba(0,0,0,0.48)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.div key={active.id} className="relative">
                    <button
                      onClick={() => handleSelectZone(active.id)}
                      aria-label="Cerrar"
                      className="absolute -top-2 -right-2 w-9 h-9 rounded-full flex items-center justify-center transition-colors hover:bg-white/10"
                      style={{ border: '1px solid rgba(184,134,11,0.3)' }}
                    >
                      <X size={15} style={{ color: GOLD }} />
                    </button>

                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.12 }}
                      className="flex items-center gap-3 mb-3"
                    >
                      <motion.span
                        className="w-2 h-2 rounded-full"
                        style={{ background: GOLD }}
                        animate={{ boxShadow: ['0 0 0 0 rgba(212,175,55,0.6)', '0 0 0 12px rgba(212,175,55,0)'] }}
                        transition={{ duration: 1.8, repeat: Infinity }}
                      />
                      <span className="text-[10px] uppercase tracking-[0.3em] font-bold" style={{ color: '#B8860B' }}>
                        Panel {active.code} · Zona seleccionada
                      </span>
                    </motion.div>

                    {/* Title clarifies right as particles coalesce into its glyphs */}
                    <motion.h3
                      ref={titleRef}
                      initial={{ opacity: 0, filter: 'blur(14px)', x: -10 }}
                      animate={{ opacity: 1, filter: 'blur(0px)', x: 0 }}
                      exit={{ opacity: 0, filter: 'blur(8px)', x: 10 }}
                      transition={{ duration: 0.55, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
                      className="font-serif text-4xl text-white mb-2 pr-10"
                    >
                      {active.label}
                    </motion.h3>

                    <motion.p
                      initial={{ opacity: 0, filter: 'blur(10px)' }}
                      animate={{ opacity: 1, filter: 'blur(0px)' }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.5, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
                      className="text-sm mb-8"
                      style={{ color: 'rgba(255,255,255,0.52)' }}
                    >
                      {active.tagline}
                    </motion.p>

                    <div className="space-y-3">
                      {active.procedures.map((p, i) => (
                        <motion.div
                          key={p.name}
                          data-proc-card
                          initial={{ opacity: 0, filter: 'blur(10px)', x: -16 }}
                          animate={{ opacity: 1, filter: 'blur(0px)', x: 0 }}
                          exit={{ opacity: 0, filter: 'blur(6px)', x: 10 }}
                          transition={{ delay: 0.42 + i * 0.1, duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
                          className="flex gap-4 items-start p-4 rounded-2xl"
                          style={{ background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(184,134,11,0.18)' }}
                        >
                          <span className="font-serif italic text-lg leading-none" style={{ color: GOLD }}>
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <div>
                            <p className="text-white text-sm font-semibold mb-1">{p.name}</p>
                            <p className="text-xs leading-relaxed" style={{ color: 'rgba(255,255,255,0.5)' }}>{p.desc}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
