import { useEffect, useRef } from 'react';

// Sample pixel coordinates of the zone title text so particles visibly form the letters
function sampleTitleGlyphs(text, titleRect, stageRect) {
  const w = Math.max(180, Math.min(520, Math.ceil(titleRect.width) + 12));
  const h = Math.max(44, Math.ceil(titleRect.height) + 8);
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const octx = off.getContext('2d');
  if (!octx) return [];

  const fontSize = Math.round(Math.min(40, Math.max(26, titleRect.height * 0.78)));
  octx.fillStyle = '#ffffff';
  octx.font = `500 ${fontSize}px Georgia, "Times New Roman", serif`;
  octx.textBaseline = 'middle';
  octx.fillText(text, 2, h * 0.5);

  const img = octx.getImageData(0, 0, w, h).data;
  const pts = [];
  const step = 4;
  const baseX = titleRect.left - stageRect.left;
  const baseY = titleRect.top - stageRect.top;

  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const a = img[(y * w + x) * 4 + 3];
      if (a > 95) {
        pts.push({ x: baseX + x, y: baseY + y });
      }
    }
  }

  // Cap at ~145 evenly spaced glyph particles for silky 60fps performance
  if (pts.length > 145) {
    const stride = pts.length / 145;
    const sampled = [];
    for (let i = 0; i < 145; i++) {
      sampled.push(pts[Math.floor(i * stride)]);
    }
    return sampled;
  }
  return pts;
}

export default function ParticleStreamOverlay({
  stageRef,
  zoneProjectionRef,
  titleRef,
  panelRef,
  activeZone,
  streamKey,
}) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const activeRunRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = stage.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [stageRef]);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) {
      particlesRef.current = [];
      return;
    }

    if (!activeZone || streamKey === 0) {
      // Softly fade existing particles when closing panel
      for (const p of particlesRef.current) {
        p.fadeFast = true;
      }
      return;
    }

    const runId = ++activeRunRef.current;
    let rafSpawn = 0;
    let timerSpawn = 0;

    // Wait briefly so the right-hand card mounts and settles near its target slot
    timerSpawn = window.setTimeout(() => {
      rafSpawn = requestAnimationFrame(() => {
        if (runId !== activeRunRef.current) return;
        const stage = stageRef.current;
        const proj = zoneProjectionRef?.current;
        const titleEl = titleRef?.current;
        const panelEl = panelRef?.current;
        if (!stage || !panelEl) return;

        const stageRect = stage.getBoundingClientRect();

        // Live 3D source origin on the bust
        let srcX = stageRect.width * 0.3;
        let srcY = stageRect.height * 0.45;
        if (proj?.el) {
          const bustRect = proj.el.getBoundingClientRect();
          srcX = bustRect.left - stageRect.left + proj.nx * bustRect.width;
          srcY = bustRect.top - stageRect.top + proj.ny * bustRect.height;
        }

        const now = performance.now();
        const spawned = [];

        // 1. Particles forming the zone title letters
        if (titleEl) {
          const titleRect = titleEl.getBoundingClientRect();
          const glyphPts = sampleTitleGlyphs(activeZone.label, titleRect, stageRect);
          glyphPts.forEach((pt, idx) => {
            const delay = (idx / Math.max(1, glyphPts.length)) * 0.18 + Math.random() * 0.05;
            const dur = 0.52 + Math.random() * 0.24;
            const arcLift = (Math.random() - 0.55) * 90;
            spawned.push({
              sx: srcX + (Math.random() - 0.5) * 14,
              sy: srcY + (Math.random() - 0.5) * 14,
              tx: pt.x,
              ty: pt.y,
              cx1: srcX + (pt.x - srcX) * 0.28,
              cy1: srcY - 35 + arcLift * 0.7,
              cx2: srcX + (pt.x - srcX) * 0.72,
              cy2: pt.y + arcLift * 0.45,
              px: srcX,
              py: srcY,
              x: srcX,
              y: srcY,
              startTime: now + delay * 1000,
              duration: (dur + 0.18) * 1000,
              holdMs: 440 + Math.random() * 240,
              radius: 1.55 + Math.random() * 1.15,
              goldMix: Math.random() * 0.65,
              isGlyph: true,
              fadeFast: false,
            });
          });
        }

        // 2. Particles streaming into each procedure card row
        const procCards = panelEl.querySelectorAll('[data-proc-card]');
        procCards.forEach((card, cardIdx) => {
          const r = card.getBoundingClientRect();
          const baseLeft = r.left - stageRect.left;
          const baseTop = r.top - stageRect.top;
          const count = 32;
          for (let i = 0; i < count; i++) {
            const tx = baseLeft + 18 + Math.random() * Math.max(40, r.width - 36);
            const ty = baseTop + 14 + Math.random() * Math.max(20, r.height - 28);
            const delay = 0.08 + cardIdx * 0.09 + Math.random() * 0.16;
            const dur = 0.55 + Math.random() * 0.28;
            const arcLift = (Math.random() - 0.4) * 110;
            spawned.push({
              sx: srcX + (Math.random() - 0.5) * 16,
              sy: srcY + (Math.random() - 0.5) * 16,
              tx,
              ty,
              cx1: srcX + (tx - srcX) * 0.32,
              cy1: srcY + arcLift * 0.6,
              cx2: srcX + (tx - srcX) * 0.78,
              cy2: ty + arcLift * 0.35,
              px: srcX,
              py: srcY,
              x: srcX,
              y: srcY,
              startTime: now + delay * 1000,
              duration: (dur + 0.22) * 1000,
              holdMs: 280 + Math.random() * 220,
              radius: 1.7 + Math.random() * 1.35,
              goldMix: 0.35 + Math.random() * 0.65,
              isGlyph: false,
              fadeFast: false,
            });
          }
        });

        particlesRef.current = spawned;
      });
    // Wait just 45ms so the right-hand card mounts and particles launch immediately
    }, 45);

    return () => {
      clearTimeout(timerSpawn);
      cancelAnimationFrame(rafSpawn);
    };
  }, [activeZone, streamKey, stageRef, zoneProjectionRef, titleRef, panelRef]);

  // Continuous 60fps particle animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;

    const tick = (now) => {
      const rect = stage.getBoundingClientRect();
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.globalCompositeOperation = 'lighter';

      const list = particlesRef.current;
      if (list.length > 0) {
        const proj = zoneProjectionRef?.current;
        let liveSrcX = null;
        let liveSrcY = null;
        if (proj?.el) {
          const br = proj.el.getBoundingClientRect();
          liveSrcX = br.left - rect.left + proj.nx * br.width;
          liveSrcY = br.top - rect.top + proj.ny * br.height;
        }

        const alive = [];
        for (let i = 0; i < list.length; i++) {
          const p = list[i];
          if (p.fadeFast) {
            p.radius *= 0.9;
            if (p.radius > 0.2) alive.push(p);
            continue;
          }

          const elapsed = now - p.startTime;
          if (elapsed < 0) {
            alive.push(p);
            continue;
          }

          const rawU = Math.min(1, elapsed / p.duration);
          // Smooth quintic ease-out for hyper-fluid arrival
          const t = 1 - Math.pow(1 - rawU, 4);
          const inv = 1 - t;

          // Update origin dynamically during first 35% of flight so particles stay anchored to sliding bust
          if (liveSrcX !== null && rawU < 0.35) {
            p.sx += (liveSrcX - p.sx) * 0.18;
            p.sy += (liveSrcY - p.sy) * 0.18;
          }

          p.px = p.x;
          p.py = p.y;

          // Cubic Bezier flight path
          const bx =
            inv * inv * inv * p.sx +
            3 * inv * inv * t * p.cx1 +
            3 * inv * t * t * p.cx2 +
            t * t * t * p.tx;
          const by =
            inv * inv * inv * p.sy +
            3 * inv * inv * t * p.cy1 +
            3 * inv * t * t * p.cy2 +
            t * t * t * p.ty;

          // Subtle organic micro-swirl mid-flight that vanishes on arrival
          const swirl = Math.sin(rawU * Math.PI) * 7;
          p.x = bx + Math.cos(now * 0.008 + i) * swirl;
          p.y = by + Math.sin(now * 0.007 + i) * swirl;

          const postArrive = Math.max(0, elapsed - p.duration);
          if (postArrive > p.holdMs) continue;

          // Alpha curve: brighten on flight, peak on glyph coalescence, dissolve smoothly as HTML text clarifies
          let alpha = 1;
          if (rawU < 0.15) {
            alpha = rawU / 0.15;
          } else if (postArrive > 0) {
            alpha = 1 - postArrive / p.holdMs;
          }
          alpha = Math.max(0, Math.min(1, alpha));

          const r = Math.round(255 - p.goldMix * 32);
          const g = Math.round(246 - p.goldMix * 60);
          const b = Math.round(218 - p.goldMix * 145);

          // Luminous motion trail while in flight
          if (rawU < 0.98) {
            const grad = ctx.createLinearGradient(p.px, p.py, p.x, p.y);
            grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`);
            grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${alpha * 0.85})`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = p.radius * 1.45;
            ctx.beginPath();
            ctx.moveTo(p.px, p.py);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
          }

          // Soft additive halo for glyph/spark particles
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.34})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 2.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha * 0.95})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();

          alive.push(p);
        }
        particlesRef.current = alive;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [stageRef, zoneProjectionRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-30 w-full h-full"
    />
  );
}
