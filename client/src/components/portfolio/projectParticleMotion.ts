import type { Project } from "@/data/portfolio";

// Keep each illustration intact while a smaller group of its particles shows
// the project in action. Coordinates are in the shared particle artwork space.
export function animateProjectParticles(
  kind: Project["kind"], source: Float32Array, target: Float32Array, seconds: number,
) {
  target.set(source);
  const cycle = seconds / 3.8;
  const scan = Math.sin(seconds * 1.45);
  const robotTravel = Math.sin(seconds * .95) * .18;

  for (let index = 0; index < source.length / 3; index++) {
    const i = index * 3;
    if (kind === "robot") target[i] += robotTravel;
    if (kind === "ai" && source[i] ** 2 + source[i + 1] ** 2 < .39 ** 2) {
      target[i] += scan * .13;
    }
    if (index % 8 !== 0) continue;

    const group = Math.floor(index / 8);
    const alternate = group % 2;
    const angle = (group % 73) / 73 * Math.PI * 2;
    const radius = Math.sqrt((group * 17 % 97) / 97);
    const progress = (cycle + alternate * .5) % 1;
    const spread = .08 + .05 * Math.sin(progress * Math.PI);
    const dx = Math.cos(angle) * radius * spread;
    const dy = Math.sin(angle) * radius * spread;
    let x = source[i];
    let y = source[i + 1];
    let z = .12 + radius * .10;

    switch (kind) {
      case "game": {
        // Two conversations send small packets in opposite directions.
        const direction = alternate ? 1 : -1;
        x = direction * (-1.0 + progress * 2.0) + dx;
        y = direction * (.26 - progress * .52) + Math.sin(progress * Math.PI) * .28 + dy;
        break;
      }
      case "ai": {
        // A line of light scans the vision frame while the pupil tracks it.
        x = ((group % 131) / 130 - .5) * 3.0;
        y = scan * .92 + dy * .55;
        z = .16;
        break;
      }
      case "analytics": {
        // A puck follows the shot trajectory toward the goal; a short trail
        // shows the path being evaluated by the expected-goals model.
        const t = (seconds / 3.4) % 1;
        const lag = alternate ? radius * .10 : 0;
        const shot = Math.max(0, t - lag);
        x = -.9 + shot * 2.39 + dx * (alternate ? .45 : 1);
        y = -.54 + Math.sin(shot * Math.PI) * .83 + shot * .54 + dy;
        break;
      }
      case "pipeline": {
        // Packets from separate sources merge and enter the destination database.
        x = -.83 + progress * 2.16 + dx;
        const sourceY = alternate ? -.58 : .42;
        y = sourceY * Math.max(0, 1 - progress * 1.65) + dy;
        break;
      }
      case "robot": {
        // Ultrasonic waves expand from each sensor as the chassis steers.
        const direction = alternate ? 1 : -1;
        const ping = (seconds / 1.8 + alternate * .32) % 1;
        const beamAngle = ((group % 79) / 78 - .5) * 1.15;
        const beamRadius = .84 + ping * 1.0;
        x = robotTravel + direction * Math.cos(beamAngle) * beamRadius;
        y = .18 + Math.sin(beamAngle) * beamRadius;
        z = .12 + ping * .20;
        break;
      }
    }

    target[i] = x;
    target[i + 1] = y;
    target[i + 2] = z;
  }
}
