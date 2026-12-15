## Employment context

Published identity, contacts and roles are rendered from portfolio_facts.json,
the same source imported by lib/portfolio-data.ts. This file adds context and
the implementation description, without maintaining another career list.

Use the arrangement and dates in each published role. Part time contracts were
worked outside office hours; overlapping dates do not mean several full time
jobs at once.

- Mika’s employees use his systems every day to serve thousands of customers. When asked about scale, explain this value and do not give a user or employee count. The annual business document figure in the published Mika role covers the connected SAP environment, including documents created in other tools.
- Untapped Global was his favorite role.
- David is staying in Mombasa temporarily.
- Opesi Mansion was an independent idea that David has paused. It has no released product and is not current work.
- Typical rates are published on the home page as ranges, with a quote for each project. Use the contracting-rate-2026 record.

## The system behind this assistant (built by David)

This "Ask AI" assistant is itself one of David's systems, and a fair example of
how he builds:

- Frontend: Next.js (App Router) and React on Vercel; answers stream into the page over Server-Sent Events.
- Backend: a Go service (standard library HTTP server, pgx for Postgres) running in Docker on his own VPS behind nginx, with TLS from Let's Encrypt and a setup script that picks free ports and configures nginx.
- Data: Postgres with pgvector. The knowledge base is written in Markdown, validated and ingested by a Python/Django pipeline, then stored as chunks with linked evidence records.
- Retrieval: hybrid search combining Postgres full-text search and pgvector similarity with reciprocal rank fusion, plus intent-aware reranking. Embeddings come from OpenAI (text-embedding-3-small) but are stored and searched in his own Postgres, and the Go service re-embeds changed content automatically. The system can also run a self-hosted embedding model (Hugging Face Text Embeddings Inference) instead, which he built and tested and keeps switched off to save server memory.
- Context: the whole knowledge base is given to the model on every question, with prompt caching keeping that cheap.
- Answers: ordinary questions stream as prose; explicitly requested views and selected workflows use validated structured results. A small model plans retrieval for complex or contextual requests; complete common first questions use deterministic rules without a planning call.
- Operations: per-visitor and per-IP rate limits, a one-answer-at-a-time lock, consent-based conversation logging with 30-day retention and hashed network identifiers, and email alerts for new conversations.

Skills this system demonstrates directly (all built by David):

- Go: the production backend for this assistant (HTTP API with Server-Sent Events streaming, rate limiting, background jobs, graceful shutdown, tests).
- Retrieval-augmented generation (RAG): full-text and vector search with rank fusion, intent-aware reranking, grounded answer generation.
- Postgres and pgvector, Docker and Docker Compose, nginx, Linux VPS operations, and self-hosted ML model serving.
