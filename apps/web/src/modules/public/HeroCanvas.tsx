import { useEffect, useRef } from "react";

/**
 * Hero background: slow drifting soft colour fields (blue / sky / lime)
 * on a 2D canvas. Pauses off-screen, rests under reduced motion,
 * and cleans up fully on unmount.
 */
export default function HeroCanvas({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = true;
    let w = 0;
    let h = 0;

    const blobs = [
      { hue: "26,75,224", alpha: 0.1, rx: 0.78, ry: 0.22, size: 0.42, speed: 0.00021, phase: 0 },
      { hue: "127,176,255", alpha: 0.12, rx: 0.2, ry: 0.3, size: 0.34, speed: 0.00016, phase: 2.1 },
      { hue: "185,240,109", alpha: 0.09, rx: 0.62, ry: 0.78, size: 0.3, speed: 0.00013, phase: 4.2 },
      { hue: "26,75,224", alpha: 0.07, rx: 0.12, ry: 0.7, size: 0.26, speed: 0.00018, phase: 1.2 },
    ];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw(0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const b of blobs) {
        const x = (b.rx + Math.sin(t * b.speed * 6.28 + b.phase) * 0.07) * w;
        const y = (b.ry + Math.cos(t * b.speed * 4.4 + b.phase) * 0.06) * h;
        const r = Math.max(w, h) * b.size;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${b.hue},${b.alpha})`);
        g.addColorStop(1, `rgba(${b.hue},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    };

    const loop = (t: number) => {
      draw(t);
      if (running && !reduced) raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        running = entry.isIntersecting;
        if (running && !reduced) {
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(loop);
        }
      },
      { threshold: 0 }
    );
    io.observe(canvas);

    if (!reduced) raf = requestAnimationFrame(loop);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
