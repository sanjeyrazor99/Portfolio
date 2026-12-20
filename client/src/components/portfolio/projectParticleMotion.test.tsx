import { describe, expect, it } from "vitest";
import { projects } from "@/data/portfolio";
import { animateProjectParticles, makeProjectParticleScene } from "./projectParticleMotion";

describe("project particle sculptures", () => {
  it("builds separate three-dimensional scenes with matching particle counts", () => {
    const scenes = projects.map(project => makeProjectParticleScene(project.kind, 1600));
    for (const scene of scenes) {
      expect(scene.positions.length).toBe(4800);
      expect(scene.groups.length).toBe(1600);
      expect(scene.tones.length).toBe(1600);
      expect(scene.positions.every(Number.isFinite)).toBe(true);
      const depth = scene.positions.filter((_, index) => index % 3 === 2);
      expect(Math.max(...depth) - Math.min(...depth)).toBeGreaterThan(.5);
      expect(new Set(scene.tones).size).toBe(3);
    }
    expect(new Set(scenes.map(scene => scene.positions.slice(0, 9).join(","))).size).toBe(projects.length);
  });

  it("animates each scene without mutating its original geometry", () => {
    for (const project of projects) {
      const scene = makeProjectParticleScene(project.kind, 1600);
      const source = scene.source.slice();
      const target = new Float32Array(scene.positions.length);
      animateProjectParticles(project.kind, scene, target, 2.75);
      expect(target.every(Number.isFinite)).toBe(true);
      expect(target.some((value, index) => Math.abs(value - scene.positions[index]) > .04)).toBe(true);
      expect(scene.source).toEqual(source);
    }
  });
});
