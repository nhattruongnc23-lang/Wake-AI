# Sylen: perception, literary reasoning, intelligent memory and learning

## Intelligent memory model

Memory is partitioned by stable Discord/user ID, then divided into categories. Display names are never used as identity keys.

Categories:
- **profile** — stable, non-sensitive information the user directly shares about themselves.
- **preference** — communication, creative and workflow preferences.
- **project** — ongoing projects, decisions, technical setup and progress.
- **goal** — plans and intended outcomes.
- **event** — meaningful past events and milestones.
- **relationship** — non-sensitive relationship context that is genuinely needed.
- **knowledge** — useful facts or corrections, with source and confidence.
- **creative** — works, characters, story worlds and creative decisions.
- **other** — useful memories that do not fit elsewhere.

Each memory card stores a short independent statement, supporting evidence, category, importance (1–5), confidence, stated/inferred type, tags, source conversation, timestamps and status. The model-assisted extractor only proposes candidates; code validates the schema and limits. It does not save secrets or selected sensitive categories. Inferred memories carry lower confidence and should be confirmed before important decisions.

## Memory association graph
- Each user has a separate association graph; links cannot cross user boundaries.
- Supported relations: `related_to`, `belongs_to`, `about_project`, `happened_during`, `caused_by`, and `involved`.
- Recall expands matching cards with directly linked cards and relation metadata.
- Associations are created only when both memory card IDs belong to the same user.

## Recall and forgetting
- Memory cards are ranked by query overlap, importance and recency.
- The most relevant cards and a few matching conversation excerpts are supplied to the model.
- Cards and conversations have independent status. Inactive conversations are moved to **QUÊN** after the configured idle period.
- Relevant forgotten cards may be reactivated when recalled.
- A user can list memories, move one card to QUÊN, or move a whole conversation to QUÊN through the memory API.

## API
All endpoints below require the normal bearer API key when configured.

- `POST /v1/memory/recall` — `{"user_id":"...","query":"..." }`
- `POST /v1/memory/list` — `{"user_id":"...","include_forgotten":true}`
- `POST /v1/memory/forget` — `{"user_id":"...","conversation_id":"..." }`
- `POST /v1/memory/forget-card` — `{"user_id":"...","memory_id":"..." }`
- `POST /v1/memory/associate` — link two cards with an optional relation and note.
- `POST /v1/memory/associations` — list a user’s links, optionally filtered by `memory_id`.

Chat requests enable memory only when both `metadata.user_id` and `metadata.conversation_id` are supplied. Use `metadata.memory:false` to opt out. Completed non-streaming exchanges are stored; memory extraction runs asynchronously after the answer is returned.

## Privacy and storage
The local JSON store is a single-instance prototype, not a hardened multi-user production database. Use a transactional database and proper access controls for production. The Discord integration must pass only messages the invoking user is allowed to reference. Provide visible memory controls to users. This version supports soft-archive, not permanent deletion. Do not store credentials, secrets, exact addresses, financial/health details or other sensitive personal data.

## Learning
User corrections are candidate knowledge, not automatically true. Verification requires a search/retrieval tool. The memory extractor does not fine-tune model weights; it creates scoped memory cards for later retrieval.

## Limitations
- Model-generated memory extraction can misclassify or omit details; review and user correction remain important.
- Search uses lightweight lexical matching, not semantic vector search yet. Associations are currently explicit links; automatic semantic relationship discovery is not implemented yet.
- Streaming turns are not persisted.
- Discord message fetching, image understanding and audio transcription are integration responsibilities.
- Model quality determines the nuance of Vietnamese literature analysis and emotional consistency.
