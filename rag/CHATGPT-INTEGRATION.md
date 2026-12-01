# ChatGPT and Agent Network Integration

## What this enables

The RAG service can be called by an application using the OpenAI API. The application sends a question to the model, retrieves relevant TXT chunks from PLANETBINTANG RAG, and supplies those chunks as grounded context. The included agent registry defines an orchestrator and specialist roles.

This does not automatically connect the RAG server to the consumer ChatGPT app or grant unlimited ChatGPT usage.

## OpenAI API configuration

On the Debian server, add these values to the private `.env` file:

```env
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=YOUR_OPENAI_PLATFORM_API_KEY
LLM_MODEL=YOUR_ENABLED_MODEL_ID
```

The API key must be an OpenAI Platform API key, not a ChatGPT login password or session cookie. Keep it on the server only. Do not place it in website JavaScript, a public repository, or an AgentBuild custom-code block. Configure billing and project spend limits in the OpenAI Platform dashboard.

The current RAG `/v1/ask` implementation uses the OpenAI-compatible Chat Completions client when all three LLM variables are configured. Without them, it returns retrieval-only results.

## ChatGPT custom action (where account/workspace access permits)

1. Deploy the RAG service behind a public HTTPS hostname.
2. Replace the example server URL in `openapi.yaml` with that real hostname.
3. In an eligible GPT editor, add an Action and import `openapi.yaml`.
4. Configure API-key authentication as a custom header named `X-API-Key`.
5. Enter the RAG server's `RAG_API_KEY` as the action secret.
6. Test `askPlanetBintangKnowledge` and confirm that returned source filenames appear in answers.

The API hostname and RAG API key are not yet available until the VPS deployment is completed. Never expose either secret in browser code.

## Agent descendants

Use `agents/registry.json` as the shared agent catalogue. The orchestrator routes tasks to AI Coding, Linux/VPS, REIC Runtime, Knowledge/RAG, Research, and Documentation specialists. Each child agent shares the same RAG source of truth while keeping a specialist instruction set.

The registry is a configuration artifact; a runtime/orchestrator still needs to load it and implement delegation, conversation state, permissions, and logging.

## Unlimited usage clarification

No setting can make OpenAI API or ChatGPT genuinely unlimited. OpenAI applies request/token rate limits and account usage limits. The application can be configured with a generous per-user allowance, queueing, caching, bounded retries, and budget alerts, but must respect provider limits and the account's approved spend.
