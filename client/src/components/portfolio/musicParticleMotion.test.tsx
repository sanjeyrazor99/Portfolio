import { describe, expect, it } from "vitest";
import { favoriteArtists } from "@/data/content";
import { animateMusicParticles, makeMusicParticles } from "./musicParticleMotion";

describe("music rotation", () => {
  it("includes the requested artists and tracks", () => {
    expect(favoriteArtists.find(artist => artist.id === "don")?.track).toBe("2AM");
    expect(favoriteArtists.find(artist => artist.id === "ado")?.track).toBe("Value");
    expect(favoriteArtists.find(artist => artist.id === "anirudh")?.track).toBe("Hangova (Tamil)");
    expect(favoriteArtists.find(artist => artist.id === "sennarin")?.track).toBe("ENDROLL");
    expect(favoriteArtists.find(artist => artist.id === "giveon")).toBeDefined();
    expect(favoriteArtists.map(artist => artist.name)).not.toContain("Yuvan Shankar Raja");
    expect(favoriteArtists.every(artist => /^[A-Za-z0-9]{22}$/.test(artist.spotifyId))).toBe(true);
  });

  it("changes the particle formation with artist, beat and audio energy", () => {
    const count = 800;
    const idle = makeMusicParticles(count);
    const quiet = new Float32Array(count * 3);
    const beat = new Float32Array(count * 3);
    const differentArtist = new Float32Array(count * 3);
    animateMusicParticles(quiet, 3, "ado", 1, 0, .2);
    animateMusicParticles(beat, 3, "ado", 1, 1, .9);
    animateMusicParticles(differentArtist, 3, "sennarin", 1, 1, .9);
    expect(idle.every(Number.isFinite)).toBe(true);
    expect(beat.every(Number.isFinite)).toBe(true);
    expect(beat.some((value, index) => Math.abs(value - quiet[index]) > .1)).toBe(true);
    expect(beat.some((value, index) => Math.abs(value - differentArtist[index]) > .1)).toBe(true);
  });
});
