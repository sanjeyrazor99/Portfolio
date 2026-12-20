import { Vector3 } from "three";

const goldenAngle = Math.PI * (3 - Math.sqrt(5));

export function makeSoccerParticles(count: number) {
  const points = new Float32Array(count * 3);
  const panels = Array.from({ length: 12 }, (_, index) => {
    const y = 1 - 2 * (index + .5) / 12;
    const angle = index * goldenAngle;
    const center = new Vector3(Math.sqrt(1 - y * y) * Math.cos(angle), y, Math.sqrt(1 - y * y) * Math.sin(angle));
    const tangent = new Vector3().crossVectors(center, new Vector3(0, 1, 0)).normalize();
    const bitangent = new Vector3().crossVectors(center, tangent).normalize();
    return Array.from({ length: 5 }, (_, corner) => {
      const theta = corner * Math.PI * 2 / 5;
      return center.clone().addScaledVector(tangent, Math.cos(theta) * .34).addScaledVector(bitangent, Math.sin(theta) * .34).normalize();
    });
  });
  const point = new Vector3();
  for (let index = 0; index < count; index++) {
    if (index % 3 === 0) {
      const panel = panels[Math.floor(index / 3) % panels.length];
      const edge = Math.floor(index / 36) % panel.length;
      const t = (index * .61803398875) % 1;
      point.copy(panel[edge]).lerp(panel[(edge + 1) % 5], t).normalize().multiplyScalar(1.45);
    } else {
      const y = 1 - 2 * (index + .5) / count;
      const angle = index * goldenAngle;
      const ring = Math.sqrt(1 - y * y);
      point.set(ring * Math.cos(angle), y, ring * Math.sin(angle)).multiplyScalar(1.42);
    }
    points.set([point.x, point.y, point.z], index * 3);
  }
  return points;
}

export function animateInterestParticles(kind: string, source: Float32Array, target: Float32Array, seconds: number) {
  const spin = seconds * .62;
  const cosine = Math.cos(spin);
  const sine = Math.sin(spin);
  const clapper = Math.sin(seconds * 1.7) * .18;
  const blink = Math.sin(seconds * .9) ** 20;
  const scan = Math.sin(seconds * 1.8);
  for (let i = 0; i < source.length; i += 3) {
    const x = source[i];
    const y = source[i + 1];
    const z = source[i + 2];
    target[i] = x;
    target[i + 1] = y;
    target[i + 2] = z;
    if (kind === "soccer") {
      const roll = Math.sin(seconds * .65) * .42;
      if (i / 3 % 14 === 0) {
        const group = i / 42;
        const t = (group % 151) / 151;
        target[i] = -2.0 + t * 4.0;
        target[i + 1] = -1.13 + Math.sin(t * Math.PI) * .18;
        target[i + 2] = -.12 + ((group % 9) - 4) * .018;
      } else {
        target[i] = (x * cosine + z * sine) * .82 + roll;
        target[i + 1] = y * .82 + .06 + Math.abs(Math.sin(seconds * .65)) * .10;
        target[i + 2] = (z * cosine - x * sine) * .82;
      }
      continue;
    }
    if (kind === "film" && y > .48) {
      const hingeX = -1.48;
      const hingeY = .48;
      target[i] = hingeX + (x - hingeX) * Math.cos(clapper) - (y - hingeY) * Math.sin(clapper);
      target[i + 1] = hingeY + (x - hingeX) * Math.sin(clapper) + (y - hingeY) * Math.cos(clapper);
    }
    if (kind === "anime" && Math.abs(y) < .50 && Math.abs(x) < .86) target[i + 1] = y * (1 - blink * .72);
    if (i / 3 % 12 !== 0) continue;
    const group = Math.floor(i / 36);
    const t = (seconds * .28 + (group % 79) / 79) % 1;
    if (kind === "tv") {
      target[i] = -.98 + (group % 89) / 89 * 1.95;
      target[i + 1] = scan * .50 + Math.sin(group * 2) * .035;
      target[i + 2] = .15;
    } else if (kind === "film") {
      target[i] = -.91 + t * 1.82;
      target[i + 1] = -.72 + (group % 7) / 7 * .23;
      target[i + 2] = .11;
    } else if (kind === "anime") {
      const angle = (group % 16) / 16 * Math.PI * 2;
      const radius = 1.15 + t * .7;
      target[i] = Math.cos(angle) * radius;
      target[i + 1] = Math.sin(angle) * radius * .72;
      target[i + 2] = .1;
    } else {
      target[i] = x + Math.sin(seconds * 2.5 + y * 4) * .065;
      target[i + 1] = y + Math.cos(seconds * 2 + x * 3) * .055;
      target[i + 2] = z + Math.sin(seconds * 3 + (x + y) * 3) * .20;
    }
  }
}

export function animateContactParticles(source: Float32Array, target: Float32Array, seconds: number, pulse: number) {
  target.set(source);
  if (pulse <= .01) return;
  for (let index = 0; index < source.length / 3; index += 10) {
    const i = index * 3;
    const group = index / 10;
    const progress = (seconds * .65 + (group % 23) / 23) % 1;
    const spread = ((group * 17 % 31) / 31 - .5) * .22;
    target[i] = source[i] * (1 - pulse) + (.15 + progress * 2.1) * pulse;
    target[i + 1] = source[i + 1] * (1 - pulse) + (Math.sin(progress * Math.PI) * .42 + spread) * pulse;
    target[i + 2] = source[i + 2] + progress * .25 * pulse;
  }
}
