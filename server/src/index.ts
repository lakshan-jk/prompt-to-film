/**
 * Express server — a typical production shape (API + static media + SPA),
 * kept minimal: no auth/payment plumbing.
 */
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { projectsRouter } from "./routes/projects.js";

const app = express();
app.use(cors());
app.use(express.json());

// Health + which provider mode we're in (mock vs real).
app.get("/api/health", (_req, res) => res.json({ ok: true, providerMode: config.providerMode }));

// The API.
app.use("/api", projectsRouter);

// Generated media (the SVG frames + WAV audio the mock providers write).
fs.mkdirSync(config.mediaDir, { recursive: true });
app.use("/media", express.static(config.mediaDir));

// In production, serve the built React app (web → dist/web). In dev, Vite serves it.
const webDist = path.resolve(config.dataDir, "../../dist/web");
if (fs.existsSync(webDist)) {
  app.use(express.static(webDist));
  app.get("*", (_req, res) => res.sendFile(path.join(webDist, "index.html")));
}

app.listen(config.port, () => {
  console.log(`prompt-to-film API on http://localhost:${config.port}  (providers: ${config.providerMode})`);
});
