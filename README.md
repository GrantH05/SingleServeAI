# SingleServeAI

Production-ready AI-powered omnichannel customer experience platform.

**Stack:** React + Tailwind • Node + Express • MongoDB (Atlas Vector Search) • Google Gemini • Socket.IO • JWT

## Quick start

```bash
# 1. Env
In server/.env fill in GEMINI_API_KEY, MONGODB_URI

# 2. Run locally
cd server && npm i && npm run dev
cd client && npm i && npm run dev
```

Frontend: http://localhost:5173 • API: http://localhost:4000

## Architecture

- `server/services/memoryService.js` — rolling Gemini-generated memory profiles + embeddings
- `server/services/contextEngine.js` — RAG: pulls memory + top-5 similar past interactions, calls Gemini
- `server/services/nbaEngine.js` — Next Best Action JSON recommender
- `server/services/handoffService.js` — auto handoff summaries on escalation, pushed via Socket.IO
- `server/services/sentimentService.js` — per-message sentiment + churn-risk recalculation

## Key rules enforced

1. Never ask the customer to repeat — memory always injected.
2. `customerId` is the join key across all channels, not `sessionId`.
3. Memory updates run async (fire-and-forget) post-response.
4. Vector search falls back to summary-only on empty results.
5. `express-rate-limit` on all Gemini-calling endpoints.
