import { config } from "./config.js";
import { withSylenPersonality } from "./personality.js";
import {
  recallMemories, formatMemoryContext, recordTurn, markConversationForgotten,
  listMemoryCards, markMemoryForgotten, createMemoryAssociation, listMemoryAssociations
} from "./memory.js";
import { extractAndStoreMemories } from "./smart-memory.js";

const json = (res, status, body) => {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
};

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1_000_000) {
      const error = new Error("Request body too large");
      error.status = 413;
      throw error;
    }
  }
  try { return JSON.parse(raw || "{}"); }
  catch {
    const error = new Error("Invalid JSON body");
    error.status = 400;
    throw error;
  }
}

function isAuthorized(req) {
  if (!config.apiKey) return true;
  return (req.headers.authorization || "") === `Bearer ${config.apiKey}`;
}

function lastText(messages, role) {
  const item = [...messages].reverse().find((message) => message?.role === role);
  if (typeof item?.content === "string") return item.content;
  if (Array.isArray(item?.content)) {
    return item.content.filter((part) => part?.type === "text").map((part) => part.text || "").join("\n");
  }
  return "";
}

export async function handleRequest(req, res) {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  if (req.method === "GET" && url.pathname === "/health") {
    return json(res, 200, { status: "ok", service: "sylen", version: "0.5.0", modelConfigured: Boolean(config.modelBaseUrl) });
  }
  if (req.method === "GET" && url.pathname === "/") {
    return json(res, 200, { name: "Sylen", engine: "Wake AI Core", version: "0.5.0", health: "/health" });
  }
  if (!url.pathname.startsWith("/v1/")) return json(res, 404, { error: { message: "Route not found", type: "not_found" } });
  if (!isAuthorized(req)) return json(res, 401, { error: { message: "Invalid or missing API key", type: "authentication_error" } });

  if (req.method === "GET" && url.pathname === "/v1/models") {
    return json(res, 200, { object: "list", data: [{ id: config.modelName, object: "model", owned_by: "sylen" }] });
  }

  if (req.method === "POST" && url.pathname.startsWith("/v1/memory/")) {
    let body;
    try { body = await readJson(req); }
    catch (error) { return json(res, error.status || 400, { error: { message: error.message, type: "invalid_request_error" } }); }

    if (typeof body.user_id !== "string" || !body.user_id) {
      return json(res, 400, { error: { message: "user_id is required", type: "invalid_request_error" } });
    }
    if (url.pathname === "/v1/memory/recall") {
      const memories = await recallMemories({ userId: body.user_id, query: body.query || "", limit: body.limit || 4 });
      return json(res, 200, { memories });
    }
    if (url.pathname === "/v1/memory/list") {
      const memories = await listMemoryCards({ userId: body.user_id, includeForgotten: body.include_forgotten !== false });
      return json(res, 200, { memories });
    }
    if (url.pathname === "/v1/memory/forget") {
      if (typeof body.conversation_id !== "string" || !body.conversation_id) {
        return json(res, 400, { error: { message: "conversation_id is required", type: "invalid_request_error" } });
      }
      const forgotten = await markConversationForgotten({ userId: body.user_id, conversationId: body.conversation_id });
      return json(res, forgotten ? 200 : 404, { forgotten });
    }
    if (url.pathname === "/v1/memory/associate") {
      for (const key of ["from_memory_id", "to_memory_id"]) {
        if (typeof body[key] !== "string" || !body[key]) {
          return json(res, 400, { error: { message: `${key} is required`, type: "invalid_request_error" } });
        }
      }
      const created = await createMemoryAssociation({
        userId: body.user_id,
        fromMemoryId: body.from_memory_id,
        toMemoryId: body.to_memory_id,
        relation: body.relation || "related_to",
        note: body.note || ""
      });
      return json(res, created ? 200 : 400, { created });
    }
    if (url.pathname === "/v1/memory/associations") {
      const associations = await listMemoryAssociations({ userId: body.user_id, memoryId: body.memory_id || "" });
      return json(res, 200, { associations });
    }
    if (url.pathname === "/v1/memory/forget-card") {
      if (typeof body.memory_id !== "string" || !body.memory_id) {
        return json(res, 400, { error: { message: "memory_id is required", type: "invalid_request_error" } });
      }
      const forgotten = await markMemoryForgotten({ userId: body.user_id, memoryId: body.memory_id });
      return json(res, forgotten ? 200 : 404, { forgotten });
    }
    return json(res, 404, { error: { message: "Memory route not found", type: "not_found" } });
  }

  if (req.method === "POST" && url.pathname === "/v1/chat/completions") {
    let body;
    try { body = await readJson(req); }
    catch (error) { return json(res, error.status || 400, { error: { message: error.message, type: "invalid_request_error" } }); }
    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return json(res, 400, { error: { message: "messages must be a non-empty array", type: "invalid_request_error" } });
    }

    const metadata = body.metadata || {};
    const memoryEnabled = metadata.memory !== false &&
      typeof metadata.user_id === "string" && typeof metadata.conversation_id === "string";
    const userText = lastText(body.messages, "user");
    let messages = [...body.messages];

    if (memoryEnabled) {
      const memories = await recallMemories({ userId: metadata.user_id, query: userText, limit: 4 });
      const memoryContext = formatMemoryContext(memories);
      if (memoryContext) messages.push({ role: "system", content: memoryContext });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), config.modelTimeoutMs);
    try {
      const upstream = await fetch(`${config.modelBaseUrl}/chat/completions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...body,
          metadata: undefined,
          model: body.model || config.modelName,
          messages: withSylenPersonality(messages)
        }),
        signal: controller.signal
      });
      const contentType = upstream.headers.get("content-type") || "application/json";
      const payload = await upstream.text();

      if (upstream.ok && memoryEnabled && !body.stream) {
        try {
          const result = JSON.parse(payload);
          const answer = result.choices?.[0]?.message?.content;
          if (typeof answer === "string" && userText) {
            await recordTurn({ userId: metadata.user_id, conversationId: metadata.conversation_id, userText, assistantText: answer });
            // Extraction runs after the answer; failures must never break the user's response.
            void extractAndStoreMemories({
              userId: metadata.user_id,
              conversationId: metadata.conversation_id,
              userText,
              assistantText: answer
            });
          }
        } catch (error) {
          console.error("[Sylen memory] Could not persist completed turn:", error.message);
        }
      }
      res.writeHead(upstream.status, { "content-type": contentType });
      return res.end(payload);
    } catch (error) {
      const timedOut = error.name === "AbortError";
      return json(res, timedOut ? 504 : 502, {
        error: { message: timedOut ? "Model request timed out" : "Cannot reach the configured model server", type: "model_upstream_error" }
      });
    } finally {
      clearTimeout(timeout);
    }
  }
  return json(res, 404, { error: { message: "Route not found", type: "not_found" } });
}
