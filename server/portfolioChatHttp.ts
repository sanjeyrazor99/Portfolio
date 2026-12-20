import type { IncomingMessage, ServerResponse } from "node:http";
import { appendFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { chatRequestSchema, suggestionSchema, portfolioChat, type ChatModel } from "./portfolioChatService";

const limit = 4096;
const requests = new Map<string, { count: number; until: number }>();

function permitRequest(ip: string) {
  const now = Date.now();
  for (const [key, entry] of requests) if (entry.until <= now) requests.delete(key);
  const existing = requests.get(ip);
  if (existing) {
    existing.count++;
    return existing.count <= 30;
  }
  if (requests.size >= 3000) return false;
  requests.set(ip, { count: 1, until: now + 60_000 });
  return true;
}

function configuredModel(): ChatModel | undefined {
  const url = process.env.PORTFOLIO_CHAT_API_URL;
  const key = process.env.PORTFOLIO_CHAT_API_KEY;
  const model = process.env.PORTFOLIO_CHAT_MODEL;
  if (!url || !key || !model) return undefined;
  return async (messages) => {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, max_tokens: 420, temperature: .2 }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Model request failed");
    const result = await response.json() as { choices?: Array<{ message?: { content?: unknown } }> };
    const content = result.choices?.[0]?.message?.content;
    if (typeof content !== "string") throw new Error("Invalid model response");
    return content;
  };
}

function json(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

export async function portfolioChatMiddleware(req: IncomingMessage, res: ServerResponse, kind: "chat" | "suggestion" = "chat") {
  const origin = req.headers.origin;
  if (origin) {
    const allowed = (process.env.PORTFOLIO_CHAT_ALLOWED_ORIGINS ?? "").split(",").map(value => value.trim()).filter(Boolean);
    let sameHost = false;
    try { sameHost = new URL(origin).host === req.headers.host; } catch {}
    if (!sameHost && !allowed.includes(origin)) {
      json(res, 403, { error: "Origin not allowed" });
      return;
    }
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    json(res, 405, { error: "Method not allowed" });
    return;
  }
  if (!permitRequest(kind + ":" + (req.socket.remoteAddress ?? "unknown"))) {
    res.setHeader("Retry-After", "60");
    json(res, 429, { error: "Too many requests. Try again in a minute." });
    return;
  }
  if (!req.headers["content-type"]?.includes("application/json")) {
    json(res, 415, { error: "Expected JSON" });
    return;
  }
  try {
    let body = "";
    for await (const chunk of req) {
      body += String(chunk);
      if (Buffer.byteLength(body) > limit) {
        json(res, 413, { error: "Request too large" });
        return;
      }
    }
    const payload: unknown = JSON.parse(body);
    if (kind === "suggestion") {
      const suggestion = suggestionSchema.safeParse(payload);
      if (!suggestion.success) {
        json(res, 400, { error: "Write a suggestion of 4–600 characters." });
        return;
      }
      const file = resolve(process.env.PORTFOLIO_SUGGESTIONS_FILE ?? ".portfolio-data/suggestions.jsonl");
      const id = randomUUID();
      try {
        await mkdir(dirname(file), { recursive: true });
        await appendFile(file, JSON.stringify({ id, message: suggestion.data.message, createdAt: new Date().toISOString() }) + "\n", { mode: 0o600 });
        json(res, 201, { id });
      } catch {
        json(res, 503, { error: "Suggestions are temporarily unavailable." });
      }
      return;
    }
    const parsed = chatRequestSchema.safeParse(payload);
    if (!parsed.success) {
      json(res, 400, { error: "Enter a question of 1–400 characters." });
      return;
    }
    json(res, 200, await portfolioChat(parsed.data, configuredModel()));
  } catch {
    json(res, 400, { error: "Invalid request" });
  }
}
