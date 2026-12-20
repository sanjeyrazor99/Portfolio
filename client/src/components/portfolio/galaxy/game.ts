import { matchProjects } from "@/data/projects";

export type GalaxyPhase = "flight" | "signal" | "project" | "retry" | "complete";
export type GalaxyControls = {
  keys: Set<string>;
  pointer: [number, number] | null;
  firing: boolean;
  shot: boolean;
  ability: SwarmAbility | null;
};
export type SwarmAbility = "shield" | "lance";
export const swarmCosts = { shield: 35, lance: 60 } as const;
export const initialSwarmCharge = 40;
export type Laser = { x: number; y: number; z: number; vx: number; vy: number; active: boolean };
export const targetDepth = -12;
export const shipDepth = 5;
export const playerShield = 3;
export const targetShieldFor = (index: number) => 3 + index;
export const enemySpeed = (index: number) => 12 + index * 1.5;
export const enemyInterval = (index: number) => 2.8 - index * .27;

function createShots(length: number): Laser[] {
  return Array.from({ length }, () => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, active: false }));
}

export function createGalaxy() {
  return {
    x: 0, y: 0, elapsed: 0, targetAge: 0, cooldown: 0, hitFlash: 0,
    targetX: 0, targetY: 0, index: 0, shield: targetShieldFor(0), hull: playerShield,
    enemyCooldown: 2.3, invulnerability: 0,
    swarmCharge: initialSwarmCharge, swarmMode: null as SwarmAbility | null, swarmTime: 0, lanceX: 0, lanceY: 0,
    signalUsed: false, signalDamage: 0,
    phase: "flight" as GalaxyPhase,
    lasers: createShots(24), enemies: createShots(12),
  };
}

export type GalaxyGame = ReturnType<typeof createGalaxy>;

export function clearShots(game: GalaxyGame) {
  for (const shot of [...game.lasers, ...game.enemies]) shot.active = false;
}

export function retryGalaxy(game: GalaxyGame) {
  game.shield = targetShieldFor(game.index);
  game.hull = playerShield;
  game.x = 0;
  game.y = 0;
  game.targetAge = 0;
  game.cooldown = 0;
  game.enemyCooldown = 2.3;
  game.invulnerability = 0;
  game.hitFlash = 0;
  game.swarmCharge = initialSwarmCharge;
  game.swarmMode = null;
  game.swarmTime = 0;
  game.signalUsed = false;
  game.signalDamage = 0;
  clearShots(game);
  game.phase = "flight";
}

export function advanceGalaxy(game: GalaxyGame) {
  game.index++;
  retryGalaxy(game);
  if (game.index >= matchProjects.length) game.phase = "complete";
}
