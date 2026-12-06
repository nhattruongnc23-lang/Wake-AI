# Sylen — powered by Wake AI Core

Sylen is a Vietnamese-first conversational AI core focused on natural dialogue, literary understanding, scoped conversation memory and careful learning. Wake AI is the underlying runtime/API layer.

## Core capabilities
- Node.js 22+ OpenAI-compatible API: `/health`, `/v1/models`, `/v1/chat/completions`.
- Personality and emotion regulation, with literary close-reading guidance.
- Discord context adapter for the invoking message, reply target and a bounded continuation chain.
- Per-user, per-conversation memory; inactive conversations are moved to a recoverable **QUÊN** archive.
- Learning policy that asks when uncertain and treats user corrections as claims to verify, not automatic truth.

## Run
```bash
npm install
cp .env.example .env
npm start
```
Configure `MODEL_BASE_URL`, `WAKE_API_KEY`, optional `SYLEN_MEMORY_FILE` and `SYLEN_MEMORY_IDLE_DAYS`.

## Memory API contract
For memory to work, the client must send stable IDs in the chat request:
```json
{
  "metadata": {
    "user_id": "discord-user-id",
    "conversation_id": "server-channel-thread-user-scope"
  },
  "messages": [
    { "role": "user", "content": "..." }
  ]
}
```
The core stores completed non-streaming turns only when both IDs exist. Use `metadata.memory: false` to opt out for a request. Memory is isolated by user ID, never by display name.

- `POST /v1/memory/recall`: `{"user_id":"...","query":"..." }`
- `POST /v1/memory/forget`: `{"user_id":"...","conversation_id":"..." }`

Old conversations become status `forgotten` after the configured idle period (30 days by default); relevant recall can reactivate them. This is a soft archive, not permanent deletion.

## Discord integration
The bot must fetch the replied-to message and any allowed continuation messages using Discord's API, then normalize them with `src/discord-context.js`. The core does not independently read Discord servers. Include only messages the invoking user is allowed to reference. An attachment URL is not the same as image/audio understanding; provide extracted text, captions or model-compatible media input.

## Important limitations
- JSON file storage is suitable only for a single small instance. Use a transactional database for multi-instance/production deployments.
- Streaming completions are not saved in this first version.
- The current memory store does not yet provide permanent deletion, automatic fact extraction, or human-reviewed long-term knowledge cards.
- Learning guidance does not fine-tune model weights. It improves response policy; verification needs a search/retrieval tool.
- Model choice strongly affects nuanced Vietnamese literature analysis and emotional consistency. No prompt can guarantee perfect emotional interpretation.

## Hosting
Keep model inference separate from the 4 GB Altare instance running the Discord bot. Free hosting does not guarantee unlimited 24/7 inference.

The earlier moderation prototype remains on `feat/wake-moderation`; core development is on `wake-ai-core`.
