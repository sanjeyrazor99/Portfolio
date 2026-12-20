import { chatRequestSchema, portfolioChat, suggestionSchema, type ChatModel } from "../server/portfolioChatService";

type Env = {
  AI: { run(model: string, input: { messages: Array<{ role: "system" | "user"; content: string }>; max_tokens: number; temperature: number }): Promise<unknown> };
  AI_MODEL: string;
  ALLOWED_ORIGINS: string;
  RATE_LIMITER: { limit(input: { key: string }): Promise<{ success: boolean }> };
  SUGGESTIONS?: {
    prepare(sql: string): { bind(...values: string[]): { run(): Promise<unknown> } };
  };
};

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > 4096) {
        await reader.cancel();
        throw new Error("Request too large");
      }
      text += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } finally { reader.releaseLock(); }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const path = new URL(request.url).pathname;
    const origin = request.headers.get("Origin");
    const allowed = env.ALLOWED_ORIGINS.split(",").map(value => value.trim());
    const headers = new Headers({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", Vary: "Origin" });
    const respond = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers });
    if (origin && !allowed.includes(origin)) return respond({ error: "Origin not allowed" }, 403);
    if (origin) headers.set("Access-Control-Allow-Origin", origin);
    if (path !== "/api/portfolio-chat" && path !== "/api/portfolio-suggestion") return respond({ error: "Not found" }, 404);
    if (request.method === "OPTIONS") {
      headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
      headers.set("Access-Control-Allow-Headers", "Content-Type");
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== "POST") return respond({ error: "Method not allowed" }, 405);
    if (!request.headers.get("Content-Type")?.includes("application/json")) return respond({ error: "Expected JSON" }, 415);
    const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
    const rate = await env.RATE_LIMITER.limit({ key: path + ":" + ip });
    if (!rate.success) {
      headers.set("Retry-After", "60");
      return respond({ error: "Too many requests. Try again in a minute." }, 429);
    }
    let payload: unknown;
    try { payload = await readBody(request); }
    catch { return respond({ error: "Invalid or oversized request" }, 400); }

    if (path === "/api/portfolio-suggestion") {
      const result = suggestionSchema.safeParse(payload);
      if (!result.success) return respond({ error: "Write a suggestion of 4–600 characters." }, 400);
      if (!env.SUGGESTIONS) return respond({ error: "The suggestion service is not configured." }, 503);
      const id = crypto.randomUUID();
      try {
        await env.SUGGESTIONS.prepare("INSERT INTO suggestions (id, message, created_at) VALUES (?, ?, ?)")
          .bind(id, result.data.message, new Date().toISOString()).run();
        return respond({ id }, 201);
      } catch {
        return respond({ error: "Suggestions are temporarily unavailable." }, 503);
      }
    }

    const result = chatRequestSchema.safeParse(payload);
    if (!result.success) return respond({ error: "Enter a question of 1–400 characters." }, 400);
    const model: ChatModel = async messages => {
      const response = await env.AI.run(env.AI_MODEL, { messages, max_tokens: 380, temperature: .2 }) as { response?: unknown };
      if (typeof response.response !== "string") throw new Error("Invalid model response");
      return response.response;
    };
    const budget = await env.RATE_LIMITER.limit({ key: "model-global" });
    return respond(await portfolioChat(result.data, budget.success ? model : undefined));
  },
};
