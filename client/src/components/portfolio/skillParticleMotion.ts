import { animateProjectParticles } from "./projectParticleMotion";
import { animateInterestParticles } from "./interestParticleMotion";

export function animateSkillParticles(kind: string, source: Float32Array, target: Float32Array, seconds: number) {
  if (kind === "pipeline" || kind === "ai" || kind === "game") {
    animateProjectParticles(kind, source, target, seconds);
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
