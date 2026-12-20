import type { Project } from "@/data/portfolio";

type Kind = Project["kind"];
type Vector = [number, number, number];
type Tone = 0 | 1 | 2;
type Sample = { position: Vector; group: number; tone: Tone };
export type ProjectParticleScene = {
  positions: Float32Array;
  source: Float32Array;
  groups: Uint8Array;
  phases: Float32Array;
  tones: Uint8Array;
};

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const fract = (n: number) => n - Math.floor(n);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

class Sculpture {
  samples: Sample[] = [];

  dot(x: number, y: number, z: number, tone: Tone = 0, group = 0) {
    this.samples.push({ position: [x, y, z], group, tone });
  }

  line(a: Vector, b: Vector, tone: Tone = 0, group = 0, density = 55) {
    const count = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * density));
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      this.dot(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), tone, group);
    }
  }

  ring(cx: number, cy: number, cz: number, rx: number, rz: number, tone: Tone = 0, group = 0, count = 160) {
    for (let i = 0; i < count; i++) {
      const angle = i / count * TAU;
      this.dot(cx + Math.cos(angle) * rx, cy, cz + Math.sin(angle) * rz, tone, group);
    }
  }

  sphere(cx: number, cy: number, cz: number, radius: number, tone: Tone = 0, group = 0, count = 250) {
    for (let i = 0; i < count; i++) {
      const y = 1 - 2 * (i + .5) / count;
      const r = Math.sqrt(1 - y * y);
      this.dot(cx + r * Math.cos(i * GOLDEN) * radius, cy + y * radius, cz + r * Math.sin(i * GOLDEN) * radius, tone, group);
    }
  }

  box(cx: number, cy: number, cz: number, w: number, h: number, d: number, tone: Tone = 0, group = 0) {
    const sizes = [w, h, d];
    const center = [cx, cy, cz];
    for (let axis = 0; axis < 3; axis++) {
      const u = (axis + 1) % 3;
      const v = (axis + 2) % 3;
      const columns = Math.max(3, Math.round(sizes[u] * 19));
      const rows = Math.max(3, Math.round(sizes[v] * 19));
      for (const sign of [-1, 1]) {
        for (let j = 0; j <= rows; j++) for (let i = 0; i <= columns; i++) {
          const p = [...center];
          p[axis] += sign * sizes[axis] / 2;
          p[u] += (i / columns - .5) * sizes[u];
          p[v] += (j / rows - .5) * sizes[v];
          this.dot(p[0], p[1], p[2], i === 0 || j === 0 || i === columns || j === rows ? 1 : tone, group);
        }
      }
    }
  }

  cylinder(cx: number, cy: number, cz: number, radius: number, height: number, tone: Tone = 0, group = 0) {
    for (let i = 0; i <= 14; i++) {
      this.ring(cx, cy - height / 2 + i / 14 * height, cz, radius, radius, i % 7 === 0 ? 1 : tone, group, 92);
    }
    for (const sign of [-1, 1]) {
      for (let i = 1; i <= 6; i++) this.ring(cx, cy + sign * height / 2, cz, radius * i / 6, radius * i / 6, tone, group, i * 14);
    }
  }

  person(x: number, y: number, z: number, group = 0, tone: Tone = 0) {
    this.sphere(x, y + .64, z, .17, tone, group, 180);
    this.box(x, y + .30, z, .34, .34, .20, tone, group);
    for (const side of [-1, 1]) {
      this.line([x + side * .18, y + .42, z], [x + side * .27, y + .19, z + .13], tone, group);
      this.line([x + side * .09, y + .13, z], [x + side * .13, y - .12, z + .12], tone, group);
    }
  }
}

const participants: Vector[] = [[-.95, -.38, .52], [.95, -.38, .52], [-.80, -.27, -.55], [.80, -.27, -.55]];

function gameScene(s: Sculpture) {
  // A shared table surrounded by four players, with conversations circulating in three dimensions.
  s.cylinder(0, -.68, 0, .79, .16, 0);
  for (let i = 0; i < 5; i++) s.ring(0, -.57 + i * .018, 0, .29 + i * .11, .29 + i * .11, 2, 0, 110);
  s.sphere(0, -.12, 0, .25, 1, 9, 300);
  participants.forEach(([x, y, z], index) => {
    s.person(x, y, z, index + 1, index === 3 ? 2 : 0);
    s.ring(x, y - .13, z, .31, .27, 1, index + 1, 100);
    for (let i = 0; i < 160; i++) s.dot(x, y + .45, z, 2, 10 + index);
  });
  for (let i = 0; i < 140; i++) {
    const angle = i / 140 * TAU;
    s.dot(Math.cos(angle) * 1.65, -.84, Math.sin(angle) * 1.12, 0);
  }
}

function aiScene(s: Sculpture) {
  // Layered image samples feed a separate field of extracted text and a trend histogram.
  for (let layer = 0; layer < 3; layer++) {
    const z = -.34 + layer * .19;
    const x = -1.05 + layer * .11;
    const y = .13 + layer * .07;
    const corners: Vector[] = [[x - .69, y - .78, z], [x + .69, y - .78, z], [x + .69, y + .78, z], [x - .69, y + .78, z]];
    for (let edge = 0; edge < 4; edge++) s.line(corners[edge], corners[(edge + 1) % 4], layer === 2 ? 1 : 0, 0, 90);
  }
  // Pixelated image thumbnail and a caption strip on the frontmost plate.
  for (let row = 0; row < 31; row++) for (let col = 0; col < 32; col++) {
    const x = (col - 15.5) / 31;
    const y = (row - 15) / 30;
    const hill = y < -.05 + Math.sin(x * 9) * .16;
    const sun = (x - .22) ** 2 + (y - .18) ** 2 < .085 ** 2;
    if (hill || sun || (row + col) % 5 === 0) s.dot(-.83 + x * 1.13, .37 + y * .80, .08, sun ? 2 : hill ? 1 : 0);
  }
  for (let row = 0; row < 5; row++) for (let col = 0; col < 34; col++) {
    if ((col + row * 3) % (5 + row % 2) < 4) s.dot(-1.37 + col * .032, -.14 - row * .07, .09, 1);
  }
  for (let i = 0; i < 220; i++) s.dot(-1.38 + i / 219 * 1.1, .0, .14, 2, 1);
  for (let i = 0; i < 300; i++) s.dot(-.12, .05, .13, 2, 2);
  for (let col = 0; col < 7; col++) {
    const height = .24 + (col * 17 % 9) / 9 * .83;
    s.box(.39 + col * .20, -.74 + height / 2, -.10, .125, height, .28, col === 6 ? 2 : 1, 10 + col);
  }
  s.line([.21, -.76, .09], [1.86, -.76, .09], 1);
  s.line([.21, -.76, .09], [.21, .75, .09], 1);
  for (let i = 0; i < 120; i++) s.dot(.2 + i / 119 * 1.65, .84, -.08, 0);
}

const hockeyFloor = -.65;
const hockeyGoal: Vector = [1.43, hockeyFloor + .08, 0];
const hockeyShots: ReadonlyArray<readonly [number, number]> = [
  [-1.27, -.62], [-.74, .63], [.02, -.51], [.58, .26],
];

function rinkOutline(s: Sculpture, height: number, tone: Tone) {
  const radius = .27;
  const xEdge = 1.53;
  const zEdge = .70;
  for (const side of [-1, 1]) {
    s.line([-xEdge, height, side * (zEdge + radius)], [xEdge, height, side * (zEdge + radius)], tone, 0, 85);
    s.line([side * (xEdge + radius), height, -zEdge], [side * (xEdge + radius), height, zEdge], tone, 0, 85);
  }
  for (const xSign of [-1, 1]) for (const zSign of [-1, 1]) {
    for (let i = 0; i < 48; i++) {
      const angle = i / 47 * Math.PI / 2;
      s.dot(xSign * (xEdge + Math.cos(angle) * radius), height, zSign * (zEdge + Math.sin(angle) * radius), tone);
    }
  }
}

function hockeyScene(s: Sculpture) {
  const floor = hockeyFloor;
  // Broadcast-style rink markings with a shallow board wall and a real goal cage.
  rinkOutline(s, floor, 1);
  rinkOutline(s, floor + .13, 0);
  for (const x of [-.68, 0, .68]) s.line([x, floor, -.96], [x, floor, .96], x === 0 ? 2 : 1, 0, 70);
  for (const x of [-1.42, 1.42]) s.line([x, floor, -.83], [x, floor, .83], 0);
  s.ring(0, floor, 0, .27, .27, 1, 0, 150);
  for (const x of [-1.03, 1.03]) for (const z of [-.53, .53]) {
    s.ring(x, floor, z, .22, .22, 1, 0, 100);
    s.dot(x, floor + .01, z, 2);
  }
  for (let i = 0; i <= 100; i++) {
    const angle = -Math.PI / 2 + i / 100 * Math.PI;
    s.dot(1.43 - Math.cos(angle) * .35, floor, Math.sin(angle) * .38, 2);
  }

  // Shot locations and converging trajectories convey the probability model.
  hockeyShots.forEach(([x, z], index) => {
    const confidence = index / (hockeyShots.length - 1);
    for (let ring = 1; ring <= 3; ring++) {
      const radius = ring * (.037 + confidence * .015);
      s.ring(x, floor + .018, z, radius, radius, ring === 1 ? 2 : 0, 0, 50);
    }
    for (let i = 0; i < 70; i++) {
      const t = i / 69;
      s.dot(mix(x, hockeyGoal[0], t), floor + .025, mix(z, 0, t), 0);
    }
  });

  const front = 1.43;
  const back = 1.71;
  const goalWidth = .32;
  const goalHeight = .54;
  for (const z of [-goalWidth, goalWidth]) {
    s.line([front, floor, z], [front, floor + goalHeight, z], 2, 0, 100);
    s.line([front, floor + goalHeight, z], [back, floor + goalHeight * .83, z], 1);
    s.line([front, floor, z], [back, floor, z], 1);
    s.line([back, floor, z], [back, floor + goalHeight * .83, z], 1);
    for (let row = 0; row <= 4; row++) {
      const y = floor + row / 4 * goalHeight;
      s.line([front, y, z], [back, floor + (y - floor) * .83, z], 0, 0, 35);
    }
  }
  s.line([front, floor + goalHeight, -goalWidth], [front, floor + goalHeight, goalWidth], 2, 0, 110);
  s.line([back, floor + goalHeight * .83, -goalWidth], [back, floor + goalHeight * .83, goalWidth], 1);
  for (let row = 0; row <= 5; row++) s.line([back, floor + row / 5 * goalHeight * .83, -goalWidth], [back, floor + row / 5 * goalHeight * .83, goalWidth], 0, 0, 45);
  for (let col = 0; col <= 7; col++) {
    const z = mix(-goalWidth, goalWidth, col / 7);
    s.line([back, floor, z], [back, floor + goalHeight * .83, z], 0, 0, 45);
    s.line([front, floor + goalHeight, z], [back, floor + goalHeight * .83, z], 0, 0, 45);
  }

  // A goalie marker slides across the crease. It is small enough to keep the net legible.
  s.sphere(1.21, floor + .38, 0, .092, 1, 1, 98);
  s.box(1.21, floor + .20, 0, .145, .22, .26, 1, 1);
  for (const side of [-1, 1]) s.box(1.19, floor + .11, side * .18, .13, .20, .14, 1, 1);
  for (let i = 0; i < 130; i++) s.dot(-1.27, floor + .08, -.62, 2, 2);
  for (let i = 0; i < 230; i++) s.dot(-1.27, floor + .034, -.62, 2, 3);
  for (let i = 0; i < 88; i++) s.dot(front, floor + .08, 0, 2, 4);
}

function pipelineScene(s: Sculpture) {
  const sourceHeights = [-.9, -.45, 0, .45, .9];
  // Five input servers, a transformation lattice, and a layered database volume.
  sourceHeights.forEach((y, index) => {
    s.box(-1.57, y, -.05, .68, .25, .5, 0);
    for (let i = 0; i < 24; i++) s.dot(-1.81 + i * .019, y + .025, .205, 1);
    for (let i = 0; i < 145; i++) s.dot(-1.22, y, 0, 2, 10 + index);
  });
  for (let i = 0; i < 5; i++) {
    s.box(-.27, -.75 + i * .37, -.14, .58, .06, .94, i === 2 ? 2 : 0, 1);
    for (let j = 0; j < 70; j++) s.dot(-.54 + j / 69 * .54, -.75 + i * .37, .36, 1, 1);
  }
  s.cylinder(1.19, 0, 0, .59, 1.73, 0);
  for (let i = 0; i < 5; i++) s.ring(1.19, -.83 + i * .415, 0, .61, .61, 2, 2, 165);
  for (let i = 0; i < 300; i++) s.dot(.05, 0, 0, 2, 3);
}

function robotScene(s: Sculpture) {
  // A little wheeled chassis with a back-mounted compartment, twin sensors and a moving sonar fan.
  for (let x = -1.7; x <= 1.71; x += .34) s.line([x, -.77, -1], [x, -.77, .98], 0, 0, 18);
  for (let z = -1; z <= .99; z += .33) s.line([-1.72, -.77, z], [1.72, -.77, z], 0, 0, 18);
  s.box(.65, -.47, .47, .48, .60, .53, 0);
  s.box(-.05, -.55, -.77, .43, .44, .38, 0);
  s.person(1.45, -.65, -.33, 0, 1);
  s.box(-.96, -.34, 0, .90, .28, .62, 1, 1);
  s.box(-1.08, .08, 0, .55, .58, .52, 0, 1);
  s.box(-.57, -.09, 0, .22, .28, .46, 1, 1);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const z = side * (.34 + i / 6 * .10);
      for (let j = 0; j < 75; j++) {
        const angle = j / 75 * TAU;
        s.dot(-1.02 + Math.cos(angle) * .23, -.47 + Math.sin(angle) * .23, z, 0, 1);
      }
    }
    s.sphere(-.44, -.06, side * .14, .085, 2, 1, 112);
  }
  for (let i = 0; i < 520; i++) s.dot(-.44, -.06, 0, 2, 2);
  for (let i = 0; i < 240; i++) {
    const t = i / 239;
    s.dot(-1.02 + 2.45 * t, -.75, -.43 * Math.sin(t * Math.PI), 1, 0);
  }
}

const scenes: Record<Kind, (sculpture: Sculpture) => void> = {
  game: gameScene, ai: aiScene, analytics: hockeyScene, pipeline: pipelineScene, robot: robotScene,
};

export function makeProjectParticleScene(kind: Kind, count: number): ProjectParticleScene {
  const sculpture = new Sculpture();
  scenes[kind](sculpture);
  const scene = {
    positions: new Float32Array(count * 3),
    source: new Float32Array(count * 3),
    groups: new Uint8Array(count),
    phases: new Float32Array(count),
    tones: new Uint8Array(count),
  };
  for (let i = 0; i < count; i++) {
    const sample = sculpture.samples[Math.floor(i / count * sculpture.samples.length)];
    const offset = i * 3;
    const jitter = fract(i * .754877666) - .5;
    for (let axis = 0; axis < 3; axis++) scene.source[offset + axis] = sample.position[axis] + jitter * .012;
    scene.groups[i] = sample.group;
    scene.tones[i] = sample.tone;
    scene.phases[i] = fract(i * .618033989);
  }
  animateProjectParticles(kind, scene, scene.positions, 1);
  return scene;
}

export function animateProjectParticles(kind: Kind, scene: ProjectParticleScene, target: Float32Array, time: number) {
  const cameraTilt = kind === "analytics" ? .78 : kind === "robot" ? .58 : kind === "game" ? .38 : .10;
  const yaw = (kind === "ai" ? -.13 : -.21) + Math.sin(time * .53) * .12;
  const sinYaw = Math.sin(yaw), cosYaw = Math.cos(yaw);
  const sinTilt = Math.sin(cameraTilt), cosTilt = Math.cos(cameraTilt);
  const scan = Math.sin(time * 1.65);
  const robot = .22 + .22 * Math.sin(time * 1.05);
  const tracker = Math.sin(time * 1.6) * .13;
  const shotIndex = Math.floor(time / 2.7) % hockeyShots.length;
  const [shotX, shotZ] = hockeyShots[shotIndex];
  const shotCycle = fract(time / 2.7);
  const puckProgress = Math.min(1, shotCycle / .80);

  for (let i = 0; i < scene.groups.length; i++) {
    const offset = i * 3;
    const group = scene.groups[i];
    const phase = scene.phases[i];
    let x = scene.source[offset], y = scene.source[offset + 1], z = scene.source[offset + 2];

    if (kind === "game") {
      if (group >= 10) {
        const [px, py, pz] = participants[group - 10];
        const t = fract(phase + time * .42 + group * .13);
        x = mix(px, 0, t) + Math.cos(i * GOLDEN) * .055;
        y = mix(py + .45, -.12, t) + Math.sin(t * Math.PI) * .34 + Math.sin(i * GOLDEN) * .045;
        z = pz * (1 - t);
      } else if (group === 9) {
        y += Math.sin(time * 2.1) * .07;
      } else if (group > 0) {
        y += Math.sin(time * 1.6 + group) * .035;
        if (group === 4) {
          x += Math.sin(time * 3 + y * 11) * .035;
          z += Math.cos(time * 3 + x * 11) * .035;
        }
      }
    } else if (kind === "ai") {
      if (group === 1) y = .32 + scan * .55 + (phase - .5) * .025;
      if (group === 2) {
        const t = fract(phase + time * .38);
        const column = i % 7;
        x = mix(-.22, .39 + column * .20, t);
        y = mix(.35 + scan * .49, -.69 + fract(i * .317) * 1.32, t) + Math.sin(t * Math.PI) * .26;
        z = .18 + Math.sin(t * Math.PI) * .32;
      }
      if (group >= 10) y = -.74 + (y + .74) * (.77 + .23 * Math.sin(time * 2 + group * .75));
    } else if (kind === "analytics") {
      if (group === 1) z += tracker;
      if (group === 2 || group === 3) {
        const t = Math.max(0, puckProgress - (group === 3 ? phase * .24 : 0));
        const radius = group === 2 ? .049 : .012 + phase * .012;
        x = mix(shotX, hockeyGoal[0], t) + Math.cos(i * GOLDEN) * radius;
        y = hockeyFloor + .045 + Math.sin(t * Math.PI) * .14 + (group === 2 ? (phase - .5) * .022 : 0);
        z = mix(shotZ, hockeyGoal[2], t) + Math.sin(i * GOLDEN) * radius;
      }
      if (group === 4) {
        const impact = Math.max(0, (shotCycle - .8) / .2);
        const radius = .015 + Math.sin(impact * Math.PI) * .24;
        y += Math.sin(i * GOLDEN) * radius;
        z += Math.cos(i * GOLDEN) * radius;
      }
    } else if (kind === "pipeline") {
      if (group >= 10) {
        const t = fract(phase + time * .30 + group * .13);
        x = mix(-1.22, -.27, t);
        y = (-.9 + (group - 10) * .45) * (1 - t);
        z = Math.sin(t * Math.PI) * .23 + Math.sin(i * GOLDEN) * .04;
      } else if (group === 3) {
        const t = fract(phase + time * .45);
        x = mix(.04, 1.19, t);
        y = Math.sin(i * GOLDEN) * .14 + Math.sin(t * Math.PI) * .28;
        z = Math.cos(i * GOLDEN) * .16;
      } else if (group === 1) {
        z += Math.sin(time * 2 + y * 3) * .06;
      } else if (group === 2) {
        y += Math.sin(time * 2.4 + y * 8) * .035;
      }
    } else if (kind === "robot") {
      if (group === 1) {
        x += robot;
        z -= Math.sin(robot * 1.6) * .25;
      } else if (group === 2) {
        const range = fract(phase + time * .65) * .95;
        const angle = (fract(i * .317) - .5) * 1.32;
        x = -.44 + robot + Math.cos(angle) * range;
        y = -.06 + (fract(i * .811) - .5) * .08;
        z = -Math.sin(robot * 1.6) * .25 + Math.sin(angle) * range;
      }
    }

    // The sculptures retain actual depth while presenting a readable perspective.
    const rx = x * cosYaw + z * sinYaw;
    const rz = z * cosYaw - x * sinYaw;
    target[offset] = rx;
    target[offset + 1] = y * cosTilt - rz * sinTilt;
    target[offset + 2] = y * sinTilt + rz * cosTilt;
  }
}
