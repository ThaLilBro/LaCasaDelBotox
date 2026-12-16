import { AnimatePresence, motion } from 'framer-motion';
import Head3DCanvas from './Head3DCanvas';
import { ZONES } from './facialMapData';

const GOLD = '#D4AF37';
const GOLD_LIGHT = '#FFE9A8';

export default function FaceVector({ activeZone, hoveredZone, onSelect, onHover, morphSeed, zoneProjectionRef }) {
  const hoveredInfo = ZONES.find((z) => z.id === (hoveredZone || activeZone));

  return (
    <div
      className="relative w-full select-none"
      style={{ aspectRatio: '440 / 540' }}
    >
      {/* Soft radial glow behind the 3D bust */}
      <div
        className="pointer-events-none absolute inset-[8%] rounded-full blur-3xl"
        style={{ background: 'radial-gradient(circle, rgba(212,175,55,0.14) 0%, transparent 68%)' }}
      />

      {/* Interactive 3D topological quad-wireframe & dot-matrix bust */}
      <Head3DCanvas
        activeZone={activeZone}
        hoveredZone={hoveredZone}
        onSelect={onSelect}
        onHover={onHover}
        morphSeed={morphSeed}
        zoneProjectionRef={zoneProjectionRef}
      />

      {/* Floating HUD badge showing hovered or active zone */}
      <AnimatePresence>
        {hoveredInfo && (
          <motion.div
            key={hoveredInfo.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.2 }}
            className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] uppercase tracking-[0.2em] font-semibold"
            style={{
              background: 'rgba(5, 13, 31, 0.85)',
              border: '1px solid rgba(212, 175, 55, 0.38)',
              color: GOLD_LIGHT,
              backdropFilter: 'blur(8px)',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: GOLD }} />
            <span>{hoveredInfo.code} · {hoveredInfo.label}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
