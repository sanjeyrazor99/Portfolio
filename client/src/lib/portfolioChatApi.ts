import { answerPortfolio, portfolioSources, topics, type PortfolioAnswer, type Topic } from "./portfolioChat";

export type AnswerMode = "model" | "retrieval" | "offline";

export function portfolioChatUrl() {
  const config = import.meta.env.VITE_PORTFOLIO_CHAT_API_URL?.trim();
  if (config) return config;
  if (import.meta.env.DEV || (typeof location !== "undefined" && !location.hostname.endsWith(".github.io"))) return "/api/portfolio-chat";
  return undefined;
}

export async function fetchPortfolioAnswer(question: string, previousSources: string[], signal: AbortSignal): Promise<{ answer: PortfolioAnswer; mode: AnswerMode }> {
  const fallback = () => ({ answer: answerPortfolio(question, previousSources), mode: "offline" as const });
  const endpoint = portfolioChatUrl();
  if (!endpoint) return fallback();
  try {
    const timeout = AbortSignal.timeout(11_000);
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, previousSources }),
      signal: AbortSignal.any([signal, timeout]),
    });
    if (!response.ok) return fallback();
    const result = await response.json();
    const raw = result.answer;
    if (!raw || typeof raw.text !== "string" || !Array.isArray(raw.sources) || !Array.isArray(raw.followups)) return fallback();
    // Only use source links and text already present in this published portfolio.
    const sources = raw.sources.flatMap((source: { id?: string }) => {
      const known = portfolioSources.find(item => item.id === source?.id);
      return known ? [known] : [];
    });
    const topic = topics.some(item => item.id === raw.topic) ? raw.topic as Topic : undefined;
    return {
      answer: { text: raw.text, sources, followups: raw.followups.filter((value: unknown) => typeof value === "string").slice(0, 3), topic },
      mode: result.mode === "model" ? "model" : "retrieval",
    };
  } catch {
    if (signal.aborted) throw new DOMException("Request cancelled", "AbortError");
    return fallback();
  }
}

export async function submitPortfolioSuggestion(message: string, signal: AbortSignal) {
  const chatUrl = portfolioChatUrl();
  if (!chatUrl) throw new Error("The suggestion service is not connected yet.");
  const url = new URL(chatUrl, location.origin);
  url.pathname = url.pathname.replace(/portfolio-chat\/?$/, "portfolio-suggestion");
  if (!url.pathname.endsWith("portfolio-suggestion")) throw new Error("The suggestion service is not connected yet.");
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]),
  });
  if (!response.ok) throw new Error("Could not send your suggestion. Please try again.");
}
