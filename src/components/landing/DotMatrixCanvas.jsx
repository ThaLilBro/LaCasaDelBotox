import { useEffect, useMemo, useRef } from 'react';
import { buildFaceDots, VIEWBOX } from './faceMeshGeometry';

export default function DotMatrixCanvas({ activeZone, hoveredZone, pointer, morphSeed }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    activeZone,
    hoveredZone,
    pointer,
    morphStart: 0,
    morphMode: 'zone', // 'full' | 'zone'
  });

  const dots = useMemo(() => buildFaceDots(), []);

  useEffect(() => {
    stateRef.current.activeZone = activeZone;
    stateRef.current.hoveredZone = hoveredZone;
    stateRef.current.pointer = pointer;
  }, [activeZone, hoveredZone, pointer]);

  useEffect(() => {
    if (morphSeed > 0) {
      stateRef.current.morphStart = performance.now();
      stateRef.current.morphMode = activeZone ? 'zone' : 'full';
    }
  }, [morphSeed, activeZone]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = VIEWBOX.width * dpr;
    canvas.height = VIEWBOX.height * dpr;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    let rafId = 0;

    const render = (now) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, VIEWBOX.width, VIEWBOX.height);

      const t = now * 0.001;
      const { activeZone: act, hoveredZone: hov, pointer: ptr, morphStart, morphMode } = stateRef.current;
      const elapsedMorph = morphStart > 0 ? Math.max(0, (now - morphStart) / 1000) : 99;
      // Bell-curve impulse peaking ~0.16s after trigger and settling cleanly by ~0.95s
      const morphPulse = elapsedMorph < 1.05 ? Math.sin(Math.min(1, elapsedMorph / 0.95) * Math.PI) * Math.exp(-elapsedMorph * 1.9) : 0;

      const hasFocus = Boolean(act || hov);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const isAct = Boolean(act && d.zoneId === act);
        const isHov = Boolean(hov && d.zoneId === hov);
        const isHighlighted = isAct || isHov;

        // Subtle organic 3D surface wave like the dot-matrix reference video
        const wave = reducedMotion ? 0 : Math.sin(t * 1.45 + d.phase + d.z * 2.2);
        const wave2 = reducedMotion ? 0 : Math.cos(t * 1.1 + d.y * 0.024 - d.x * 0.014);

        let dx = wave * (0.65 + d.z * 0.55) + (d.isTrailing ? Math.sin(t * 0.9 + d.phase) * 2.4 : 0);
        let dy = wave2 * (0.6 + d.z * 0.45) + (d.isTrailing ? Math.cos(t * 0.8 + d.phase) * 2.2 : 0);

        // Particle scatter-and-reform transition on zone change or manual morph
        if (morphPulse > 0.002 && (morphMode === 'full' || isAct || (!act && d.zoneId))) {
          const scatterAmp = (morphMode === 'full' ? 26 : 16) * (0.55 + d.z * 0.7);
          dx += Math.cos(d.scatterAngle + t * 2) * scatterAmp * morphPulse;
          dy += Math.sin(d.scatterAngle + t * 2) * scatterAmp * morphPulse;
        }

        // Tactile mouse proximity ripple
        let ptrBoost = 0;
        if (ptr && ptr.active) {
          const distX = d.x - ptr.x;
          const distY = d.y - ptr.y;
          const dist = Math.hypot(distX, distY);
          if (dist < 56 && dist > 0.5) {
            const force = (1 - dist / 56);
            ptrBoost = force * force;
            dx += (distX / dist) * ptrBoost * 5.5;
            dy += (distY / dist) * ptrBoost * 5.5;
          }
        }

        const px = d.x + dx;
        const py = d.y + dy;

        let radius = d.baseRadius + wave * 0.16 + ptrBoost * 0.75;
        let alpha = d.baseAlpha + wave * 0.08 + ptrBoost * 0.35;

        if (hasFocus) {
          if (isAct) {
            radius += 0.45 + morphPulse * 0.4;
            alpha = Math.min(1, alpha + 0.35);
          } else if (isHov) {
            radius += 0.28;
            alpha = Math.min(0.95, alpha + 0.24);
          } else {
            alpha *= d.isTrailing ? 0.48 : 0.56;
          }
        }

        alpha = Math.max(0.08, Math.min(1, alpha));

        // Crisp luminous white/ivory 3D dot-matrix (inspired by reference video)
        // transitioning to warm gold on active/hovered facial panels
        let r = 252;
        let g = 250;
        let b = 244;

        if (isAct) {
          r = 255;
          g = 230;
          b = 148;
        } else if (isHov) {
          r = 242;
          g = 210;
          b = 115;
        } else if (d.isEdge) {
          r = 228;
          g = 196;
          b = 112;
        } else if (d.isTrailing) {
          r = 220;
          g = 186;
          b = 90;
        }

        if (isAct && d.isEdge) {
          ctx.fillStyle = `rgba(212, 175, 55, ${alpha * 0.28})`;
          ctx.beginPath();
          ctx.arc(px, py, radius * 2.3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(0.45, radius), 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [dots]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
