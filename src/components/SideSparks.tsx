import { useEffect, useRef } from 'react';

/** Cold-spark fountains (anaar) on both sides of the aisle */
export function SideSparks({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const on = useRef(active);
  on.current = active;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let sparks: { x: number; y: number; vx: number; vy: number; life: number }[] = [];
    let frame = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);

      if (on.current) {
        for (const side of [0.1, 0.9]) {
          for (let i = 0; i < 4; i++) {
            sparks.push({
              x: w * side,
              y: h * 0.86,
              vx: (Math.random() - 0.5) * 80,
              vy: -h * (0.45 + Math.random() * 0.35),
              life: 1,
            });
          }
        }
      }

      sparks = sparks.filter((s) => (s.life -= dt * 0.9) > 0);
      ctx.lineWidth = 1.6;
      for (const s of sparks) {
        s.vy += h * 0.6 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.strokeStyle = `rgba(255, ${190 + Math.round(s.life * 60)}, 130, ${s.life})`;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 0.025, s.y - s.vy * 0.025);
        ctx.stroke();
      }
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="fixed inset-0 w-full h-full pointer-events-none" />;
}
