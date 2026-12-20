# Portfolio API

GitHub Pages serves the portfolio UI. The API can run separately as a Cloudflare Worker using Workers AI and D1, or through the existing Node server with an OpenAI-compatible model endpoint.

## Cloudflare

1. Sign in to your Cloudflare account with Wrangler.
2. Create a D1 database named `portfolio-suggestions` and bind it to the Worker as `SUGGESTIONS` in `worker/wrangler.jsonc`.
3. Apply `worker/schema.sql` to the database.
4. Deploy the Worker. Set the GitHub repository Actions variable `PORTFOLIO_CHAT_API_URL` to its complete HTTPS URL ending in `/api/portfolio-chat`. The Pages workflow uses it when building the site.

The Worker uses the public portfolio text to retrieve relevant sources, invokes Workers AI only when sources match, and falls back to retrieval if inference fails. Visitor feedback is stored in D1. The database is accessible to the account owner through the Cloudflare dashboard, with no public feedback listing endpoint.

Reference: [Workers AI bindings](https://developers.cloudflare.com/workers-ai/configuration/bindings/), [D1 setup](https://developers.cloudflare.com/d1/get-started/), [Workers rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).

## Node server

Set `PORTFOLIO_CHAT_API_URL`, `PORTFOLIO_CHAT_API_KEY`, and `PORTFOLIO_CHAT_MODEL` in the server environment for model-generated responses. The API URL must be the model provider's chat-completions endpoint. Configure `PORTFOLIO_CHAT_ALLOWED_ORIGINS` with the allowed site origins, and `PORTFOLIO_SUGGESTIONS_FILE` with a private persistent storage path.

For local testing, the Vite development server exposes both endpoints with retrieval responses and a private local suggestion log. Set model credentials only in the server environment.
