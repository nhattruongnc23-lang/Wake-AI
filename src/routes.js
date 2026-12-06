import { config } from "./config.js";
import { withSylenPersonality } from "./personality.js";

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
  try {
    return JSON.parse(raw || "{}");
  } catch {
    const error = new Error("Invalid JSON body");
    error.status = 400;
    throw error;
  }
}

function isAuthorized(req) {
  if (!config.apiKey) return true;
  const header = req.headers.authorization || "";
  return header === `Bearer ${config.apiKey}`;
}

export async function handleRequest(req, res) {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (req.method === "GET" && url.pathname === "/health") {
    return json(res, 200, {
      status: "ok",
      service: "sylen",
      version: "0.3.0",
      modelConfigured: Boolean(config.modelBaseUrl)
    });
  }

  if (req.method === "GET" && url.pathname === "/") {
    return json(res, 200, { name: "Sylen", engine: "Wake AI Core", version: "0.3.0", health: "/health" });
  }

  if (!url.pathname.startsWith("/v1/")) {
    return json(res, 404, { error: { message: "Route not found", type: "not_found" } });
  }

  if (!isAuthorized(req)) {
    return json(res, 401, { error: { message: "Invalid or missing API key", type: "authentication_error" } });
  }

  if (req.method === "GET" && url.pathname === "/v1/models") {
    return json(res, 200, {
      object: "list",
      data: [{ id: config.modelName, object: "model", owned_by: "sylen" }]
    });
  }

  if (req.method === "POST" && url.pathname === "/v1/chat/completions") {
    let body;
    try {
      body = await readJson(req);
    } catch (error) {
      return json(res, error.status || 400, { error: { message: error.message, type: "invalid_request_error" } });
    }

    if (!Array.isArray(body.messages) || body.messages.length === 0) {
      return json(res, 400, { error: { message: "messages must be a non-empty array", type: "invalid_request_error" } });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), config.modelTimeoutMs);
    try {
      const upstream = await fetch(`${config.modelBaseUrl}/chat/completions`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...body,
          model: body.model || config.modelName,
          messages: withSylenPersonality(body.messages)
        }),
        signal: controller.signal
      });
      const contentType = upstream.headers.get("content-type") || "application/json";
      const payload = await upstream.text();
      res.writeHead(upstream.status, { "content-type": contentType });
      return res.end(payload);
    } catch (error) {
      const timedOut = error.name === "AbortError";
      return json(res, timedOut ? 504 : 502, {
        error: {
          message: timedOut ? "Model request timed out" : "Cannot reach the configured model server",
          type: "model_upstream_error"
        }
      });
    } finally {
      clearTimeout(timeout);
    }
  }

  return json(res, 404, { error: { message: "Route not found", type: "not_found" } });
}
