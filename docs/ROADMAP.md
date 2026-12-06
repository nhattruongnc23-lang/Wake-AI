# Wake AI Core Roadmap

## Phase 1 — Core gateway
- [x] Lightweight Node.js HTTP service
- [x] OpenAI-compatible chat completions proxy
- [x] Health and model endpoints
- [x] Optional API-key protection
- [ ] Automated tests and request logging policy

## Phase 2 — Model runtime
- [ ] Document reproducible llama.cpp CPU setup
- [ ] Add model capability and context metadata
- [ ] Add runtime readiness checks
- [ ] Benchmark small quantized models on target hardware

## Phase 3 — Wake intelligence
- [ ] Conversation/session layer
- [ ] Retrieval and user-managed knowledge base
- [ ] Provider/model registry
- [ ] Tool calling with explicit allowlists

## Phase 4 — Integrations
- [ ] Sylen adapter and usage examples
- [ ] Web dashboard
- [ ] Usage limits and per-client API keys

## Principles
- Free-first and self-hostable.
- No hidden paid dependency.
- Keep model inference separate from the API gateway.
- Never claim 24/7 free compute is guaranteed.
- Do not log prompts or secrets by default.
