# Sylen — powered by Wake AI Core

Sylen is a conversational AI with a distinct, warm and playful personality. Wake AI Core is the lightweight engine and API layer behind him.

## Product direction

- **Identity:** Sylen is the assistant's name; Wake AI is the underlying project/core.
- **Personality:** humorous, reassuring and expressive, able to shift naturally between playful, sad, frustrated, concerned and serious tones.
- **No web dashboard:** this project focuses on the AI engine, model runtime, conversation behavior and API. A website/dashboard is not part of the current scope.
- **Core API:** Node.js 22+, lightweight and provider-independent.
- **Model runtime:** separate process such as llama.cpp; model weights are not stored in this repository.
- **API:** `GET /health`, `GET /v1/models`, `POST /v1/chat/completions`.
- **Integrations:** Sylen's API can be used by Discord bots and other clients.

## Requirements

- Node.js 22 or newer.
- A running OpenAI-compatible model server. For local CPU testing, llama.cpp can expose its server at `http://127.0.0.1:8081/v1`.
- A GGUF model compatible with the selected llama.cpp build. Model selection and memory requirements depend on the machine.

## Run the API

```bash
npm install
cp .env.example .env
npm start
```

Set `MODEL_BASE_URL` to the model server's base URL (including `/v1`), and optionally set `WAKE_API_KEY`.

The API listens on `0.0.0.0:3000` by default. The API applies Sylen's personality instructions to every chat completion automatically.

## Test

```bash
curl http://localhost:3000/health
curl http://localhost:3000/v1/models
```

If `WAKE_API_KEY` is empty, API-key authentication is disabled for local development. Set a strong key before exposing the service to the internet.

## Hosting note

Do not run a multi-billion-parameter model on the same 4 GB Altare instance as the Sylen Discord bot without measuring available memory first. The API gateway and model inference are separated so the model can run on another machine or host. Free hosting does not guarantee uninterrupted 24/7 inference.

## Moderation prototype

The earlier moderation implementation remains on branch `feat/wake-moderation`. Core development happens on `wake-ai-core`; the existing branch is not overwritten.
