import { createServer } from "node:http";
import { config } from "./config.js";
import { handleRequest } from "./routes.js";

const server = createServer(async (req, res) => {
  try {
    await handleRequest(req, res);
  } catch (error) {
    console.error("[Wake AI] Request error:", error);
    if (!res.headersSent) {
      res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ error: { message: "Internal server error", type: "server_error" } }));
    } else {
      res.destroy();
    }
  }
});

server.listen(config.port, config.host, () => {
  console.log(`[Wake AI Core] listening on http://${config.host}:${config.port}`);
  console.log(`[Wake AI Core] model endpoint: ${config.modelBaseUrl}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
