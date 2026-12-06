# Sylen: perception, literary reasoning, memory and learning

## 1. Perception (Discord context)
The Discord integration must pass a normalized context bundle, not just the newest message. Include the invoking message, the replied-to message, and a bounded sequence of follow-up messages. Keep author IDs and reply relationships so Sylen can distinguish who said what. Attachments should include metadata and extracted text/captions where available; a URL alone does not mean the model has viewed an image or heard audio.

Use `src/discord-context.js` to normalize that bundle. The Discord bot remains responsible for fetching referenced messages using Discord's API and respecting channel permissions. Never scrape private channels or unrelated server history.

## 2. Analysis
Sylen's system guidance prioritizes literary reading: close reading, imagery, rhythm, voice, structure, ambiguity and emotional movement. Mathematical reasoning remains available, but should show steps and check calculations. The model is not literally a soul and does not possess human feelings; expressive language is a designed conversational capability.

## 3. Memory boundaries
Memory is partitioned by stable `userId`, then by `conversationId`. Never use a display name as an identity key. A conversation from one person must never be recalled for another person. The Discord adapter should use the Discord user ID and a conversation ID policy such as channel/thread + user ID.

The JSON store keeps up to 80 recent turns per conversation. After `SYLEN_MEMORY_IDLE_DAYS` (default 30), inactive conversations move to status `forgotten`; this is a soft archive, not deletion. A relevant recall can reactivate the archived conversation. Explicit `/v1/memory/forget` moves one conversation to the forgotten list. The current API has no permanent-delete endpoint yet.

For privacy, send only the user's own relevant context, provide a visible memory notice/controls in the Discord bot, and do not store secrets, credentials, sensitive personal data, or unrelated server messages. Production deployments should replace the JSON store with a transactional database and add retention/deletion controls.

## 4. Learning
`src/learning.js` defines a cautious learning policy. User corrections are candidate knowledge, not automatically true. Verify against logic and reliable sources when a search tool is available; otherwise label uncertainty and ask a clarifying question. This prompt does not fine-tune model weights or guarantee permanent learning.

## 5. Current limitations
- The API only remembers exchanges when the caller supplies both `metadata.user_id` and `metadata.conversation_id`.
- The current implementation is a lightweight local JSON store; use a database before multi-instance deployment.
- Streaming responses are not persisted in this first version.
- Discord message fetching, image understanding, audio transcription and web research are integration responsibilities, not performed by the core API itself.
- Model quality determines how well subtle literary analysis and emotional tone are followed.
