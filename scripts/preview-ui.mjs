#!/usr/bin/env node
// Serves the built extension UI (dist/) with a stubbed `chrome` API so the
// popup and options pages can be previewed in a normal browser tab.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)), "dist");
const port = Number(process.env.PORT ?? 4178);

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".map": "application/json",
};

const STUB = `<script>
(() => {
  const now = Date.now();
  const hour = 3600e3;
  let settings = {
    protectionEnabled: true,
    approvalMode: "manual",
    enabledCategories: ["PII", "USER_CREDENTIALS", "AWS_CREDENTIALS", "DATABASE_CREDENTIALS", "API_KEYS", "TOKENS", "KUBERNETES_CONFIG", "SSH_KEYS", "CLOUD_KEYS", "GENERAL_SECRETS"],
    customRules: [
      { id: "r1", name: "Employee ID", regex: "EMP-\\\\d{6}", placeholderPrefix: "CUSTOM", enabled: true, action: "redact" },
    ],
    sensitiveKeywords: [],
    protectedDomains: [],
    retentionHours: 24,
    clearActivityOnTtl: true,
    platforms: { chatgpt: true, gemini: true, claude: false },
    maskValuesInReview: true,
    appearance: new URLSearchParams(location.search).get("theme") ?? "system",
    profile: { displayName: "", email: "", organization: "", role: "" },
  };
  try { localStorage.setItem("cps_appearance_mode", settings.appearance); } catch {}
  let activity = new URLSearchParams(location.search).has("empty") ? [] : [
    { id: "a1", timestamp: now - 0.2 * hour, platform: "chatgpt", category: "AWS_CREDENTIALS", placeholder: "[AWS_KEY_1]", entityCount: 2, action: "auto-redacted" },
    { id: "a2", timestamp: now - 3 * hour, platform: "gemini", category: "API_KEYS", placeholder: "[API_KEY_1]", entityCount: 1, action: "manual-review" },
    { id: "a3", timestamp: now - 26 * hour, platform: "chatgpt", category: "DATABASE_CREDENTIALS", placeholder: "[DB_URL_1]", entityCount: 1, action: "auto-redacted" },
    { id: "a4", timestamp: now - 50 * hour, platform: "chatgpt", category: "PII", placeholder: "[EMAIL_1]", entityCount: 3, action: "restored" },
  ];
  const stats = { entitiesDetected: 42, redactionsPerformed: 37, submissionsProtected: 19, lastEventAt: now };
  const handlers = {
    GET_SETTINGS: () => ({ ok: true, settings }),
    UPDATE_SETTINGS: (m) => ((settings = { ...settings, ...m.partial }), { ok: true, settings }),
    GET_STATS: () => ({ ok: true, stats }),
    GET_RECENT_ACTIVITY: (m) => ({ ok: true, activity: activity.slice(0, m.limit) }),
    CLEAR_ACTIVITY: () => ((activity = []), { ok: true }),
  };
  window.chrome = {
    runtime: {
      sendMessage: async (m) => (handlers[m.type] ?? (() => ({ ok: true })))(m),
      openOptionsPage: () => window.open("/options/index.html"),
      getURL: (p) => "/" + p,
      getManifest: () => ({ version: "0.1.0" }),
    },
    storage: {
      local: {
        getBytesInUse: (_keys, cb) => cb(184320),
        get: async () => ({}),
        set: async () => {},
        remove: async () => {},
      },
      session: { get: async () => ({}), set: async () => {}, remove: async () => {} },
      onChanged: { addListener: () => {}, removeListener: () => {} },
    },
    tabs: {
      query: async () => [{ url: "https://chatgpt.com/c/preview" }],
      create: async ({ url }) => window.open(url),
    },
  };
})();
</script>`;

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
  const file = join(root, path.endsWith("/") ? `${path}index.html` : path);
  if (!file.startsWith(root)) return void res.writeHead(403).end();
  try {
    let body = await readFile(file);
    if (extname(file) === ".html") body = body.toString().replace("<head>", `<head>${STUB}`);
    res.writeHead(200, { "content-type": MIME[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(port, "127.0.0.1", () => {
  console.log(`Preview: http://127.0.0.1:${port}/options/index.html`);
  console.log(`         http://127.0.0.1:${port}/popup/index.html`);
});
