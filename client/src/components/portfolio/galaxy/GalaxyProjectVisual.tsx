import { useEffect, useRef } from "react";
import type { Project } from "@/data/portfolio";

type Kind = Project["kind"];
type Dot = (x: number, y: number, z: number, brightness?: number, radius?: number) => void;
const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const fraction = (value: number) => value - Math.floor(value);

const captions: Record<Kind, string> = {
  game: "Human players and an AI among them",
  ai: "Image pixels becoming readable trends",
  analytics: "Shot trajectories and goal probability",
  pipeline: "Five streams converging into a database",
  robot: "Ultrasonic sensing and obstacle avoidance",
};

function socialGame(dot: Dot, time: number) {
  // Four players orbit a shared arena, with one periodically revealing a machine-like core.
  for (let i = 0; i < 300; i++) {
    const angle = i / 300 * TAU;
    dot(Math.cos(angle) * 1.8, -.85, Math.sin(angle) * 1.8, .23);
  }
  for (let player = 0; player < 4; player++) {
    const angle = player * TAU / 4 + time * .24;
    const x = Math.cos(angle) * 1.47;
    const z = Math.sin(angle) * 1.47;
    const machine = player === 2;
    const reveal = machine ? .5 + .5 * Math.sin(time * 1.4) : 0;
    for (let i = 0; i < 125; i++) {
      const y = 1 - 2 * i / 124;
      const polar = i * GOLDEN;
      const radius = Math.sqrt(1 - y * y);
      const px = radius * Math.cos(polar), pz = radius * Math.sin(polar);
      const scale = machine ? .88 + .12 * reveal : 1;
      dot(x + px * .37 * scale, y * .37 + .22, z + pz * .37 * scale, .42 + reveal * .48, 1.1);
      if (i % 2 === 0) dot(x + px * .48, -.39 + y * .31, z + pz * .27, .4 + reveal * .25);
    }
    for (let i = 0; i < 30; i++) {
      const progress = fraction(i / 30 + time * .38 + player * .17);
      dot(x * (1 - progress), .2 + Math.sin(progress * Math.PI) * .62, z * (1 - progress), .18 + progress * .7, 1.2);
    }
  }
}

function imageAnalysis(dot: Dot, time: number) {
  const scan = fraction(time * .34);
  for (let row = 0; row < 25; row++) {
    for (let col = 0; col < 29; col++) {
      const x = (col - 14) / 14;
      const y = (row - 12) / 12;
      const face = x * x + y * y < .69;
      const eyes = Math.abs(y - .23) < .13 && Math.abs(Math.abs(x) - .32) < .13;
      const smile = Math.abs(y + .35 + x * x * .46) < .08 && Math.abs(x) < .5;
      if (!face && (col + row) % 4 !== 0) continue;
      const edge = Math.abs(row / 24 - scan);
      dot(x * 1.18 - .65, y * 1.04, -.28, eyes || smile ? .95 : edge < .065 ? 1 : face ? .43 : .13, edge < .065 ? 1.55 : .95);
    }
  }
  // The OCR scan releases pixels that reorganize into an animated frequency spectrum.
  for (let i = 0; i < 240; i++) {
    const column = i % 9;
    const progress = fraction(i / 240 + time * .38);
    const height = .4 + .55 * (.5 + .5 * Math.sin(column * 1.7 + time * .8));
    const x = .55 + column * .15;
    dot(-.05 + progress * (x + .05), -.8 + fraction(i * .618) * height * progress, Math.sin(i * 1.7) * .2 * (1 - progress), .2 + progress * .65, 1);
  }
}

function hockey(dot: Dot, time: number) {
  const floor = -.59;
  const halfWidth = 1.72;
  const halfDepth = .89;
  const corner = .27;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 106; i++) {
      const t = i / 105;
      dot((t * 2 - 1) * (halfWidth - corner), floor, side * halfDepth, .68);
      dot(side * halfWidth, floor, (t * 2 - 1) * (halfDepth - corner), .68);
    }
  }
  for (const xSign of [-1, 1]) for (const zSign of [-1, 1]) {
    for (let i = 0; i < 24; i++) {
      const angle = i / 23 * Math.PI / 2;
      dot(xSign * (halfWidth - corner + Math.cos(angle) * corner), floor, zSign * (halfDepth - corner + Math.sin(angle) * corner), .68);
    }
  }
  for (const x of [-.67, 0, .67]) for (let i = 0; i < 58; i++) {
    dot(x, floor, -.88 + i / 57 * 1.76, x === 0 ? .9 : .42);
  }
  for (const x of [-1, 1]) for (const z of [-.47, .47]) for (let i = 0; i < 48; i++) {
    const angle = i / 48 * TAU;
    dot(x + Math.cos(angle) * .19, floor, z + Math.sin(angle) * .19, .45);
  }
  for (let i = 0; i < 64; i++) {
    const angle = i / 64 * TAU;
    dot(Math.cos(angle) * .24, floor, Math.sin(angle) * .24, .65);
  }
  const goalX = 1.35;
  for (let i = 0; i < 48; i++) {
    const t = i / 47;
    dot(goalX, floor + t * .48, -.31, .94);
    dot(goalX, floor + t * .48, .31, .94);
    dot(goalX, floor + .48, -.31 + t * .62, .94);
  }
  for (let row = 0; row < 7; row++) for (let col = 0; col < 8; col++) {
    dot(1.59, floor + row * .067, -.31 + col * .088, .42);
  }
  const shots = [[-1.2, -.61], [-.73, .63], [.03, -.51], [.62, .28]];
  const selected = Math.floor(time / 2.5) % shots.length;
  const progress = Math.min(1, fraction(time / 2.5) * 1.25);
  shots.forEach(([x, z], index) => {
    for (let i = 0; i < 49; i++) {
      const p = i / 48;
      dot(x + (goalX - x) * p, floor + .02, z * (1 - p), selected === index && p <= progress ? .9 : .22, selected === index ? 1.25 : .8);
    }
    for (let i = 0; i < 42; i++) {
      const angle = i / 42 * TAU;
      dot(x + Math.cos(angle) * .10, floor + .025, z + Math.sin(angle) * .10, selected === index ? .95 : .45);
    }
  });
  const [sx, sz] = shots[selected];
  for (let i = 0; i < 70; i++) {
    const angle = i * GOLDEN;
    const radius = Math.sqrt(i / 69) * .055;
    dot(sx + (goalX - sx) * progress + Math.cos(angle) * radius,
      floor + .035 + Math.sin(progress * Math.PI) * .12,
      sz * (1 - progress) + Math.sin(angle) * radius, 1, 1.2);
  }
}

function dataPipeline(dot: Dot, time: number) {
  for (let source = 0; source < 5; source++) {
    for (let i = 0; i < 130; i++) {
      const progress = fraction(i / 130 + time * (.23 + source * .013));
      const angle = source * TAU / 5 + progress * Math.PI * 2.5;
      const radius = (1 - progress) * .95;
      dot(-1.8 + progress * 2.5, Math.cos(angle) * radius, Math.sin(angle) * radius, .22 + .65 * Math.pow(Math.sin(progress * Math.PI), 2), 1.05);
    }
  }
  // Normalized records stack into moving rings of a cylindrical data store.
  for (let ring = 0; ring < 7; ring++) for (let i = 0; i < 72; i++) {
    const angle = i / 72 * TAU + time * .15;
    const pulse = .6 + .4 * Math.sin(time * 3 - ring * .8);
    dot(1.12 + Math.cos(angle) * .65, -.83 + ring * .27, Math.sin(angle) * .65, .27 + pulse * .57, 1.1);
  }
}

function autonomousRobot(dot: Dot, time: number) {
  const route = (t: number) => ({ x: -1.5 + t * 3, z: Math.sin(t * TAU) * .54 });
  for (let i = 0; i < 160; i++) {
    const p = route(i / 159);
    dot(p.x, -.65, p.z, .4);
  }
  for (let obstacle = 0; obstacle < 3; obstacle++) for (let i = 0; i < 92; i++) {
    const angle = i * GOLDEN;
    const r = .23 + .07 * Math.sin(i);
    dot(-.85 + obstacle * .85 + Math.cos(angle) * r, -.64 + (i % 19) / 19 * .52, (obstacle % 2 ? .78 : -.78) + Math.sin(angle) * r, .46);
  }
  const p = route(.5 - .5 * Math.cos(time * .65));
  for (let i = 0; i < 180; i++) {
    const angle = i * GOLDEN;
    const y = 1 - 2 * i / 179;
    const r = Math.sqrt(1 - y * y);
    dot(p.x + Math.cos(angle) * r * .29, -.31 + y * .32, p.z + Math.sin(angle) * r * .25, .78);
  }
  for (let i = 0; i < 250; i++) {
    const r = fraction(i / 250 + time * .65) * .93;
    const angle = -.85 + (i % 26) / 25 * 1.7;
    dot(p.x + Math.cos(angle) * r, -.32, p.z + Math.sin(angle) * r, .8 * (1 - r), 1);
  }
}

const visuals: Record<Kind, (dot: Dot, time: number) => void> = {
  game: socialGame, ai: imageAnalysis, analytics: hockey, pipeline: dataPipeline, robot: autonomousRobot,
};

export default function GalaxyProjectVisual({ kind }: { kind: Kind }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    let frame = 0;
    let width = 0;
    let height = 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = performance.now();
    const render = (now: number) => {
      const bounds = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio, 2);
      if (width !== bounds.width || height !== bounds.height) {
        width = bounds.width;
        height = bounds.height;
        canvas.width = Math.max(1, Math.round(width * dpr));
        canvas.height = Math.max(1, Math.round(height * dpr));
        context.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      context.clearRect(0, 0, width, height);
      const time = reduced ? 1.4 : (now - started) / 1000;
      const intro = Math.min(1, time / .9);
      const rotation = kind === "ai" ? 0 : Math.sin(time * .32) * .26 - .17;
      const cos = Math.cos(rotation), sin = Math.sin(rotation);
      const size = Math.min(width / 4.5, height / 2.85);
      const style = getComputedStyle(canvas);
      const baseColor = style.color;
      const accentColor = style.getPropertyValue("--galaxy-visual-peak").trim() || baseColor;
      context.fillStyle = baseColor;
      const dot: Dot = (x, y, z, brightness = .6, radius = 1) => {
        const rx = x * cos + z * sin;
        const rz = z * cos - x * sin;
        const depth = 5 / (5 - rz);
        const spread = (1 - intro) * .26;
        const sx = width / 2 + (rx + Math.sin(y * 14) * spread) * size * depth;
        const sy = height / 2 + (-y + rz * (kind === "analytics" ? .62 : .29) + Math.cos(x * 12) * spread) * size * depth;
        const pixel = Math.max(1, radius * depth * Math.max(1, size / 74));
        context.fillStyle = brightness > .72 ? accentColor : baseColor;
        context.globalAlpha = Math.min(1, brightness * 1.25) * (.2 + .8 * intro) * Math.min(1, depth);
        context.fillRect(sx, sy, pixel, pixel);
      };
      visuals[kind](dot, time);
      context.globalAlpha = 1;
      if (!reduced) frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    const observer = new ResizeObserver(() => { if (reduced) render(performance.now()); });
    observer.observe(canvas);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [kind]);
  return <figure className="galaxy-visual-figure" data-kind={kind}>
    <canvas ref={canvasRef} role="img" aria-label={captions[kind]} />
    <figcaption>{captions[kind]}</figcaption>
  </figure>;
}
