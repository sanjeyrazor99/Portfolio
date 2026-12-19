import { matchProjects } from "@/data/projects";

export type GalaxyPhase = "flight" | "project" | "complete";
export type GalaxyControls = {
  keys: Set<string>;
  pointer: [number, number] | null;
  firing: boolean;
  shot: boolean;
};
export type Laser = { x: number; y: number; z: number; vx: number; vy: number; active: boolean };
export const targetDepth = -12;
export const shipDepth = 5;
export const targetShield = 3;

export function createGalaxy() {
  return {
    x: 0, y: 0, elapsed: 0, targetAge: 0, cooldown: 0, hitFlash: 0,
    targetX: 0, targetY: 0, index: 0, shield: targetShield,
    phase: "flight" as GalaxyPhase,
    lasers: Array.from({ length: 24 }, (): Laser => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, active: false })),
  };
}

export type GalaxyGame = ReturnType<typeof createGalaxy>;

export function advanceGalaxy(game: GalaxyGame) {
  game.index++;
  game.shield = targetShield;
  game.targetAge = 0;
  game.cooldown = 0;
  for (const laser of game.lasers) laser.active = false;
  game.phase = game.index >= matchProjects.length ? "complete" : "flight";
}
