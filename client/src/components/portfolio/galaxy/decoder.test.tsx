import { describe, expect, it } from "vitest";
import { evaluateSignal, getSignal, signalRewards } from "./decoder";

describe("galaxy signal challenges", () => {
  it("accepts spelling variants, case, and surrounding whitespace", () => {
    expect(evaluateSignal(0, "  SOCKET.io ")).toBe("Common");
    expect(evaluateSignal(1, "paddle ocr")).toBe("Uncommon");
    expect(evaluateSignal(4, "HC-SR04")).toBe("Deep cut");
  });

  it("rejects unknown or partial answers and provides individual project prompts", () => {
    expect(evaluateSignal(0, "banana")).toBeNull();
    expect(evaluateSignal(0, "socket")).toBeNull();
    expect(evaluateSignal(0, "  ")).toBeNull();
    expect(new Set(Array.from({ length: 5 }, (_, index) => getSignal(index).question)).size).toBe(5);
  });

  it("rewards progressively more specialized answers", () => {
    expect(signalRewards.Common.damage).toBeLessThan(signalRewards.Uncommon.damage);
    expect(signalRewards.Uncommon.damage).toBeLessThan(signalRewards["Deep cut"].damage);
  });
});
