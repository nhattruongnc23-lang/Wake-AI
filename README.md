# Wake AI Core

Wake AI is a self-hosted, provider-independent AI core. The first milestone is a lightweight OpenAI-compatible API gateway that can connect to a local CPU model server such as llama.cpp.

## Design

- **Core API:** Node.js 22+, small memory footprint.
- **Model runtime:** separate process (llama.cpp `llama-server`); no model weights are stored in this repository.
- **API:** `GET /health`, `GET /v1/models`, `POST /v1/chat/completions`.
- **Integrations:** Sylen and other clients can use the OpenAI-compatible endpoint.
- **Future:** conversation storage, retrieval/knowledge base, dashboard, model registry and optional vision adapters.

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

The API listens on `0.0.0.0:3000` by default.

## Test

```bash
curl http://localhost:3000/health
curl http://localhost:3000/v1/models
curl http://localhost:3000/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_WAKE_API_KEY' \
  -d '{"model":"wake-local","messages":[{"role":"user","content":"Xin chào"}]}'
```

If `WAKE_API_KEY` is empty, API-key authentication is disabled for local development. Set a strong key before exposing the service to the internet.

## Important hosting note

Do not run a multi-billion-parameter model on the same 4 GB Altare instance as Sylen without measuring available memory first. This repository keeps the API gateway separate from model inference so the model can run on another machine or host. Free hosting does not guarantee uninterrupted 24/7 inference.

## Repository safety

The previous Wake-AI moderation implementation remains on branch `feat/wake-moderation`. This new core is being developed on `wake-ai-core`; the existing branch and its deployment source are not overwritten.
