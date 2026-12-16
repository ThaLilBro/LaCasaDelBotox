import { useEffect, useRef } from 'react';

export default function SnowfallOverlay() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const count = Math.min(85, Math.max(40, Math.floor(width / 18)));
    const flakes = Array.from({ length: count }, (_, i) => {
      const depth = 0.35 + Math.random() * 0.65; // parallax layer
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: (0.9 + Math.random() * 2.1) * depth,
        vy: (0.45 + Math.random() * 0.85) * depth,
        vx: (Math.random() - 0.5) * 0.25,
        swayAmp: 0.3 + Math.random() * 0.6,
        swayFreq: 0.008 + Math.random() * 0.014,
        phase: i * 0.7 + Math.random() * Math.PI * 2,
        alpha: (0.18 + Math.random() * 0.42) * depth,
        isGoldTint: Math.random() > 0.78, // occasional subtle champagne-gold sparkle
      };
    });

    let rafId = 0;

    const render = (now) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += f.vx + Math.sin(now * 0.0012 * (f.swayFreq * 60) + f.phase) * f.swayAmp;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        else if (f.x < -8) f.x = width + 8;

        ctx.fillStyle = f.isGoldTint
          ? `rgba(255, 233, 168, ${f.alpha * 0.85})`
          : `rgba(248, 250, 255, ${f.alpha})`;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45] w-full h-full"
    />
  );
}
