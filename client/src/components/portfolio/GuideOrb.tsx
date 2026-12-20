import { useEffect, useRef } from "react";

const GOLDEN = Math.PI * (3 - Math.sqrt(5));

export default function GuideOrb({ busy }: { busy: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const active = useRef(busy);
  useEffect(() => { active.current = busy; }, [busy]);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const dpr = Math.min(devicePixelRatio, 2);
    const size = 60;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    context.scale(dpr, dpr);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = false;
    let energy = 0;
    function draw(now: number) {
      if (!context) return;
      const time = motion.matches ? 0 : now / 1000;
      energy += ((active.current ? 1 : 0) - energy) * .08;
      context.clearRect(0, 0, size, size);
      context.fillStyle = getComputedStyle(canvas!).color;
      for (let i = 0; i < 250; i++) {
        const y = 1 - 2 * (i + .5) / 250;
        const radius = Math.sqrt(1 - y * y);
        const angle = i * GOLDEN + time * (.75 + energy * 1.6);
        const ripple = 1 + Math.sin(time * 3 + y * 7) * .06 + energy * Math.sin(angle * 3 + time * 5) * .14;
        const x = radius * Math.cos(angle) * ripple;
        const z = radius * Math.sin(angle);
        const depth = .35 + (z + 1) * .325;
        context.globalAlpha = depth;
        const pixel = 1.05 + depth * .6 + energy * .4;
        context.fillRect(size / 2 + x * 23, size / 2 + y * 23 * ripple, pixel, pixel);
      }
      context.globalAlpha = 1;
      if (visible && !motion.matches) frame = requestAnimationFrame(draw);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      cancelAnimationFrame(frame);
      if (visible) frame = requestAnimationFrame(draw);
    });
    draw(performance.now());
    observer.observe(canvas);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, []);
  return <canvas className="guide-orb" ref={ref} aria-hidden="true" />;
}
