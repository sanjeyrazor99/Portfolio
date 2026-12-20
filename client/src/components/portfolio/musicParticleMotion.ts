const TAU = Math.PI * 2;
const fract = (n: number) => n - Math.floor(n);
const smooth = (n: number) => {
  const value = Math.max(0, Math.min(1, n));
  return value * value * (3 - 2 * value);
};

type Profile = { speed: number; amplitude: number; frequency: number; harmonics: number; tilt: number };
const profiles: Record<string, Profile> = {
  mix: { speed: .7, amplitude: .12, frequency: 3, harmonics: 7, tilt: .30 },
  don: { speed: .65, amplitude: .36, frequency: 3, harmonics: 5, tilt: .44 },
  tory: { speed: .9, amplitude: .28, frequency: 5, harmonics: 8, tilt: .35 },
  celine: { speed: .48, amplitude: .25, frequency: 2, harmonics: 5, tilt: .24 },
  ado: { speed: 1.2, amplitude: .47, frequency: 7, harmonics: 11, tilt: .50 },
  anirudh: { speed: 1.35, amplitude: .39, frequency: 4, harmonics: 8, tilt: .40 },
  sennarin: { speed: 1.02, amplitude: .42, frequency: 6, harmonics: 13, tilt: .46 },
  giveon: { speed: .44, amplitude: .28, frequency: 2, harmonics: 6, tilt: .25 },
};

export type MusicSpectrum = { bass: number; mid: number; treble: number };
const emptySpectrum: MusicSpectrum = { bass: 0, mid: 0, treble: 0 };

export function musicMotionPulse(elapsed: number, artist: string, playback = 0, beat = 0) {
  if (elapsed === 0) return 0;
  const time = elapsed * (profiles[artist] ?? profiles.mix).speed;
  const stylizedPulse = Math.pow(.5 + .5 * Math.cos(time * TAU * 1.65), 6) * .64;
  return Math.max(0, Math.min(1, stylizedPulse * (1 - playback) + beat * playback));
}

type Vector = [number, number, number];

function sampleFormation(
  out: Vector, form: number, index: number, count: number, phase: number, other: number,
  time: number, profile: Profile, pulse: number, energy: number, spectrum: MusicSpectrum,
) {
  const angle = phase * TAU + time * .6;
  const band = index % 20;
  const amplitude = profile.amplitude * (1 + energy * .5 + pulse * .45);
  const flutter = Math.sin(angle * profile.frequency + time * 5) * (pulse * .08 + spectrum.treble * .13);

  switch (form) {
    case 0: {
      // A vinyl record whose grooves deform when the bass hits.
      if (band < 13) {
        const groove = Math.floor(other * 37);
        const radius = groove < 5 ? .13 + groove * .085 : .56 + (groove - 5) * .027;
        const wave = Math.sin(angle * profile.frequency - time * 4 - radius * 7) * amplitude * .14;
        out[0] = Math.cos(angle) * (radius + flutter * radius);
        out[1] = Math.sin(angle) * (radius + flutter * radius);
        out[2] = wave + Math.sin(radius * 12 - time * 9) * pulse * .18;
      } else {
        const ring = band < 18 ? .95 + (band - 13) * .15 : 1.67;
        const wave = Math.sin(angle * profile.frequency + time * 4 + other * 2);
        const radius = ring + wave * amplitude * .17 + pulse * other * .16;
        out[0] = Math.cos(angle) * radius;
        out[1] = Math.sin(angle) * radius;
        out[2] = wave * amplitude * .72 + (other - .5) * spectrum.treble * .18;
      }
      break;
    }
    case 1: {
      // A sculptural torus with rhythmic petals twisting around the record's center.
      const tube = other * TAU - time * 1.8;
      const petal = Math.sin(angle * profile.frequency - time * 3.2);
      const major = 1.04 + petal * (.13 + pulse * .18);
      const minor = .31 + pulse * .18 + spectrum.bass * .09 + (band >= 13 ? .08 : 0);
      const radius = major + Math.cos(tube) * minor;
      out[0] = Math.cos(angle) * radius;
      out[1] = Math.sin(angle) * radius;
      out[2] = Math.sin(tube) * minor + petal * amplitude * .46;
      break;
    }
    case 2: {
      // Three-dimensional sound ribbons sweep across the stage and exchange energy.
      const strand = (index % 5) / 5 * TAU;
      const x = (phase - .5) * 3.25;
      const wave = phase * TAU * (1.3 + profile.frequency * .13) + strand - time * 4.6;
      const width = .34 + amplitude * .62 + pulse * .20;
      out[0] = x + (other - .5) * .06;
      out[1] = Math.sin(wave) * width + (other - .5) * (.13 + spectrum.mid * .22);
      out[2] = Math.cos(wave) * width + Math.sin(phase * TAU * 3 + time * 3) * pulse * .24;
      break;
    }
    default: {
      // An expanding star-like sphere breaks outward on stronger accents.
      const y = 1 - 2 * (index + .5) / count;
      const r = Math.sqrt(1 - y * y);
      const ray = Math.sin(angle * profile.harmonics + time * 5 + y * 7);
      const radius = 1.12 + ray * (.14 + pulse * .27) + (band >= 17 ? .28 : 0);
      out[0] = Math.cos(angle) * r * radius;
      out[1] = y * radius;
      out[2] = Math.sin(angle) * r * radius;
      break;
    }
  }
}

export function makeMusicParticles(count: number) {
  const points = new Float32Array(count * 3);
  animateMusicParticles(points, 0, "mix");
  return points;
}

export function animateMusicParticles(
  target: Float32Array, elapsed: number, artist: string, playback = 0, beat = 0, energy = 0,
  spectrum: MusicSpectrum = emptySpectrum,
) {
  const profile = profiles[artist] ?? profiles.mix;
  const time = elapsed * profile.speed;
  const pulse = musicMotionPulse(elapsed, artist, playback, beat);
  const count = target.length / 3;
  // Distinct formations hold for a rhythmic phrase before flowing into the next.
  const cycle = time * .63;
  const form = Math.floor(cycle) % 4;
  const nextForm = (form + 1) % 4;
  const morph = smooth((fract(cycle) - .48) / .52);
  const tilt = profile.tilt + Math.sin(time * 1.4) * .23 + pulse * .13;
  const yaw = Math.sin(time * .9) * .42 + pulse * .11;
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const expansion = 1 + pulse * .17;
  const bounce = Math.sin(time * TAU * .83) * .055 + pulse * .12;
  const from: Vector = [0, 0, 0];
  const to: Vector = [0, 0, 0];

  for (let index = 0; index < count; index++) {
    const offset = index * 3;
    const phase = fract(index * .61803398875);
    const other = fract(index * .754877666);
    sampleFormation(from, form, index, count, phase, other, time, profile, pulse, energy, spectrum);
    if (morph > 0) sampleFormation(to, nextForm, index, count, phase, other, time, profile, pulse, energy, spectrum);
    const x = from[0] + (to[0] - from[0]) * morph;
    const y = from[1] + (to[1] - from[1]) * morph;
    const z = from[2] + (to[2] - from[2]) * morph;
    const rx = (x * cy + z * sy) * expansion;
    const rz = (z * cy - x * sy) * expansion;
    target[offset] = rx;
    target[offset + 1] = y * c * expansion - rz * s + bounce;
    target[offset + 2] = y * s * expansion + rz * c;
  }
}
