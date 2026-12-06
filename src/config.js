const numberFromEnv = (name, fallback) => {
  const value = Number(process.env[name] ?? fallback);
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

export const config = Object.freeze({
  host: process.env.HOST || "0.0.0.0",
  port: numberFromEnv("PORT", 3000),
  modelBaseUrl: (process.env.MODEL_BASE_URL || "http://127.0.0.1:8081/v1").replace(/\/$/, ""),
  modelName: process.env.MODEL_NAME || "wake-local",
  modelTimeoutMs: numberFromEnv("MODEL_TIMEOUT_MS", 120000),
  memoryFile: process.env.SYLEN_MEMORY_FILE || "./data/memory.json",
  memoryIdleDays: numberFromEnv("SYLEN_MEMORY_IDLE_DAYS", 30),
  apiKey: process.env.WAKE_API_KEY || ""
});
