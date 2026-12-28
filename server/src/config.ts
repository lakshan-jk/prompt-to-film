// Tiny env config. Everything has a safe default so the app runs with no setup.
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const config = {
  port: Number(process.env.PORT) || 4000,
  // "mock" (default) = no API keys, no cost. "real" = call actual providers.
  providerMode: (process.env.PROVIDER_MODE || "mock") as "mock" | "real",
  // Where projects.json and generated media live.
  dataDir: path.resolve(__dirname, "../data"),
  mediaDir: path.resolve(__dirname, "../data/media"),
  // One key slot per capability — wire whichever vendor you like in real.ts.
  keys: {
    script: process.env.SCRIPT_API_KEY || "",
    image: process.env.IMAGE_API_KEY || "",
    video: process.env.VIDEO_API_KEY || "",
    audio: process.env.AUDIO_API_KEY || "",
  },
};
