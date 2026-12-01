# PLANETBINTANG RAG Core

Self-hosted retrieval backend using FastAPI, PostgreSQL/pgvector and Sentence Transformers.

## Included
- UTF-8 TXT ingestion, chunking and overlap
- Local semantic embeddings and cosine similarity search
- Retrieval endpoint and optional OpenAI-compatible LLM answer endpoint
- API-key authentication, health and corpus statistics

## Install on Debian 13 with Docker

1. Enter the rag directory.
2. Copy .env.example to .env.
3. Set long random POSTGRES_PASSWORD and RAG_API_KEY values in .env.
4. Run: docker compose up -d --build
5. Inspect: docker compose logs -f rag-api

The API binds to 127.0.0.1:8088 by default. Put it behind a TLS reverse proxy before public exposure. Do not expose PostgreSQL publicly. Never commit .env.

## API
Send header X-API-Key with the RAG_API_KEY value.
- GET /health
- GET /v1/stats
- POST /v1/ingest using multipart field files (one or more .txt)
- POST /v1/search with JSON {"query":"...", "top_k":5}
- POST /v1/ask with JSON {"query":"...", "top_k":5}
- DELETE /v1/documents/{doc_id}

## AgentBuild connection
Configure a server-side integration to call /v1/ask. Store the API key as a server secret; never put it in browser JavaScript. The AgentBuild preview does not automatically expose this VPS API.

## 10,000-document target
The service supports batched ingestion but does not fabricate a corpus. Provide licensed/owned TXT source material and upload in controlled batches. Check /v1/stats after each batch and validate storage, RAM and indexing duration before importing 10 million lines.

## Deployment boundary
These files add backend source code to GitHub. They do not install Docker on a VPS or make the API publicly reachable. Start the service on a Debian 13 host, configure TLS, then connect AgentBuild server-side.
