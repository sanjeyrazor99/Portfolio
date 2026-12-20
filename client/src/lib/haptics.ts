export type HapticAction = "tap" | "chapter" | "hit" | "damage" | "unlock" | "beat";

const patterns: Record<HapticAction, number | number[]> = {
  tap: 8,
  chapter: 13,
  hit: 11,
  damage: 24,
  unlock: [15, 32, 22],
  beat: 9,
};

let lastPulse = -Infinity;

export function pulseHaptic(action: HapticAction = "tap") {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function" ||
      typeof document === "undefined" || document.hidden ||
      navigator.userActivation?.hasBeenActive === false) return false;
  const now = performance.now();
  const minimumInterval = action === "beat" ? 240 : 75;
  if (now - lastPulse < minimumInterval) return false;
  try {
    const started = navigator.vibrate(patterns[action]);
    if (started) lastPulse = now;
    return started;
  } catch {
    return false;
  }
}
