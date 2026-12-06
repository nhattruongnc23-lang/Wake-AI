# Sylen — powered by Wake AI Core

Sylen is a Vietnamese-first conversational AI core focused on natural dialogue, literary understanding, scoped intelligent memory and careful learning.

## Core capabilities
- Node.js 22+ OpenAI-compatible API.
- Personality and emotion regulation, with literary close-reading guidance.
- Discord context adapter for the invoking message, reply target and bounded continuation chain.
- **Categorized memory cards:** profile, preferences, projects, goals, events, relationships, knowledge and creative work.
- Per-user memory isolation, relevance-based recall, confidence/evidence metadata and a recoverable **QUÊN** archive.
- Learning policy that asks when uncertain and treats corrections as claims to verify.

## Run
```bash
npm install
cp .env.example .env
npm start
```
Configure `MODEL_BASE_URL`, `WAKE_API_KEY`, optional `SYLEN_MEMORY_FILE` and `SYLEN_MEMORY_IDLE_DAYS`.

## Memory contract
Include stable IDs with each chat request:
```json
{
  "metadata": {
    "user_id": "discord-user-id",
    "conversation_id": "server-channel-thread-user-scope"
  },
  "messages": [{ "role": "user", "content": "..." }]
}
```
The core stores completed non-streaming turns and asynchronously asks the configured model to propose useful memory cards. It validates categories and fields before saving. Use `metadata.memory: false` to opt out.

Memory endpoints:
- `POST /v1/memory/recall`
- `POST /v1/memory/list`
- `POST /v1/memory/forget` (archive a conversation)
- `POST /v1/memory/forget-card` (archive one memory card)

Inactive conversations are moved to **QUÊN** after 30 days by default; relevant archived memories can be restored on recall. This is a soft archive, not permanent deletion.

## Privacy and limitations
Memory is isolated by user ID, not display name. The extractor is designed to avoid credentials and sensitive personal categories, but model-generated classification can still be wrong. Users should have visible memory controls. The JSON store is a single-instance prototype; use a transactional database before production or multi-instance hosting.

The Discord bot must fetch reply/context messages using Discord's API and pass only messages the invoking user is permitted to reference. An attachment URL alone does not mean the AI has interpreted the media.

The memory system does not fine-tune model weights. It stores categorized notes for later retrieval. Semantic vector search, permanent deletion, streaming persistence and human-reviewed memory editing are future improvements.

Keep model inference separate from the 4 GB Altare instance running the Discord bot. Free hosting does not guarantee uninterrupted 24/7 inference.
