export const portfolioBase =
  import.meta.env?.BASE_URL ??
  (typeof process !== "undefined" ? process.env.PORTFOLIO_BASE_PATH : undefined) ??
  "/";
