import { describe, expect, it, vi } from "vitest";
import { portfolioChat, chatRequestSchema } from "./portfolioChatService";
import worker from "../worker/index";

describe("portfolio chat API", () => {
  it("sends retrieved sources to the model and retains their portfolio links", async () => {
    const model = vi.fn(async () => "The defense intelligence pipeline combines five sources.");
    const result = await portfolioChat({ question: "How does the defense intelligence pipeline work?", previousSources: [] }, model);
    expect(result.mode).toBe("model");
    expect(result.answer.sources[0].id).toBe("defense-intelligence");
    expect(model.mock.calls).toHaveLength(1);
    expect(JSON.stringify(model.mock.calls[0])).toContain("defense");
  });

  it("falls back to sourced retrieval if the model cannot respond", async () => {
    const result = await portfolioChat({ question: "What projects has Sanjey built?", previousSources: [] }, async () => { throw new Error("offline"); });
    expect(result.mode).toBe("retrieval");
    expect(result.answer.sources).toHaveLength(5);
  });

  it("does not send an unsupported personal question to the model", async () => {
    const model = vi.fn(async () => "unsupported");
    const result = await portfolioChat({ question: "What is Sanjey's salary?", previousSources: [] }, model);
    expect(model).not.toHaveBeenCalled();
    expect(result.answer.sources).toEqual([]);
    expect(chatRequestSchema.safeParse({ question: "x".repeat(401) }).success).toBe(false);
  });

  it("stores a suggestion privately and returns a receipt", async () => {
    const run = vi.fn(async () => ({}));
    const bind = vi.fn(() => ({ run }));
    const prepare = vi.fn(() => ({ bind }));
    const env = {
      AI: { run: vi.fn(async () => ({ response: "Unused" })) },
      AI_MODEL: "test",
      ALLOWED_ORIGINS: "https://sanjeyrazor99.github.io",
      RATE_LIMITER: { limit: vi.fn(async () => ({ success: true })) },
      SUGGESTIONS: { prepare },
    };
    const response = await worker.fetch(new Request("https://worker.example/api/portfolio-suggestion", {
      method: "POST",
      headers: { Origin: "https://sanjeyrazor99.github.io", "Content-Type": "application/json" },
      body: JSON.stringify({ message: "Add more project demos." }),
    }), env);
    expect(response.status).toBe(201);
    expect(bind.mock.calls[0]).toContain("Add more project demos.");
    expect(run).toHaveBeenCalledOnce();
    expect(await response.json()).toHaveProperty("id");
  });
});
