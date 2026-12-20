import { animateInterestParticles } from "./interestParticleMotion";

export function animateSkillParticles(kind: string, source: Float32Array, target: Float32Array, seconds: number) {
  if (kind === "pipeline" || kind === "ai" || kind === "game") {
    animateSkillSymbol(kind, source, target, seconds);
    return;
  }
  animateInterestParticles(kind, source, target, seconds);
  for (let index = 0; index < source.length / 3; index += 12) {
    const i = index * 3;
    const group = index / 12;
    const progress = (seconds * .34 + (group % 41) / 41) % 1;
    const spread = ((group * 17 % 29) / 29 - .5) * .09;
    switch (kind) {
      case "chart": {
        const x = -.99 + progress * 2.1;
        target[i] = x;
        target[i + 1] = -.6 + progress * 1.5 + Math.sin(progress * Math.PI * 4) * .14 + spread;
        break;
      }
      case "branch":
        target[i] = -.91 + progress * 1.86;
        target[i + 1] = Math.sin(progress * Math.PI) * (group % 2 ? .68 : -.68) + spread;
        break;
      case "neural": {
        const angle = (group % 6) / 6 * Math.PI * 2;
        target[i] = Math.cos(angle) * (1 - progress) * 1.22 + spread;
        target[i + 1] = Math.sin(angle) * (1 - progress) * .9;
        break;
      }
      case "research":
        target[i] = -1.0 + (group % 41) / 41 * 1.36;
        target[i + 1] = .83 - progress * 1.48 + spread;
        break;
      case "package":
        target[i] = -1.12 + progress * 2.24;
        target[i + 1] = .45 - Math.abs(progress - .5) * 1.03 + spread;
        break;
      case "collaboration": {
        const direction = group % 2 === 0 ? 1 : -1;
        target[i] = direction * (.27 + progress * 1.03);
        target[i + 1] = .68 - progress * 1.2 + Math.sin(progress * Math.PI) * .22 + spread;
        break;
      }
      case "calendar":
      case "about":
      case "code":
        target[i] = -.94 + progress * 1.88;
        target[i + 1] = -.46 + (group % 4) * .25 + spread;
        break;
      default:
        continue;
    }
    target[i + 2] = .15 + (group % 3) * .025;
  }
}

// The smaller skills symbols retain their original two-dimensional motion.
function animateSkillSymbol(kind: "pipeline" | "ai" | "game", source: Float32Array, target: Float32Array, seconds: number) {
  target.set(source);
  const scan = Math.sin(seconds * 1.45);
  for (let index = 0; index < source.length / 3; index++) {
    const i = index * 3;
    if (kind === "ai" && source[i] ** 2 + source[i + 1] ** 2 < .39 ** 2) target[i] += scan * .13;
    if (index % 8 !== 0) continue;
    const group = Math.floor(index / 8);
    const alternate = group % 2;
    const angle = (group % 73) / 73 * Math.PI * 2;
    const radius = Math.sqrt((group * 17 % 97) / 97);
    const progress = (seconds / 3.8 + alternate * .5) % 1;
    const spread = .08 + .05 * Math.sin(progress * Math.PI);
    const dx = Math.cos(angle) * radius * spread;
    const dy = Math.sin(angle) * radius * spread;
    target[i + 2] = .12 + radius * .10;
    if (kind === "game") {
      const direction = alternate ? 1 : -1;
      target[i] = direction * (-1.0 + progress * 2.0) + dx;
      target[i + 1] = direction * (.26 - progress * .52) + Math.sin(progress * Math.PI) * .28 + dy;
    } else if (kind === "ai") {
      target[i] = ((group % 131) / 130 - .5) * 3.0;
      target[i + 1] = scan * .92 + dy * .55;
      target[i + 2] = .16;
    } else {
      target[i] = -.83 + progress * 2.16 + dx;
      target[i + 1] = (alternate ? -.58 : .42) * Math.max(0, 1 - progress * 1.65) + dy;
    }
  }
}
