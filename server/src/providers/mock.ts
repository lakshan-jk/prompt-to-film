/**
 * Mock providers — the trick that makes this a free, runnable learning project.
 *
 * Each one simulates a slow AI call (a short delay) and writes a real placeholder
 * file to data/media so the UI has something to show/play. Swap these for real.ts
 * and nothing else in the app changes.
 */
import fs from "node:fs";
import path from "node:path";
import { config } from "../config.js";
import type { AudioProvider, ImageProvider, Providers, ScriptProvider, Screenplay, VideoProvider } from "./types.js";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

function ensureMediaDir() {
  fs.mkdirSync(config.mediaDir, { recursive: true });
}

// A pastel colour derived from a string, so each scene looks distinct.
function colourFor(s: string): string {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 70% 70%)`;
}

function esc(s: string): string {
  return s.replace(/[<&>]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c] as string));
}

// Writes an SVG "frame". `animate` adds a gentle pulse so a mock video visibly moves.
function writeSvg(name: string, label: string, text: string, animate: boolean): string {
  ensureMediaDir();
  const fill = colourFor(text);
  const anim = animate
    ? `<animate attributeName="r" values="60;90;60" dur="2s" repeatCount="indefinite"/>`
    : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360">
  <rect width="640" height="360" fill="${fill}"/>
  <circle cx="320" cy="150" r="70" fill="rgba(255,255,255,0.5)">${anim}</circle>
  <text x="320" y="40" font-family="sans-serif" font-size="18" font-weight="bold" text-anchor="middle">${esc(label)}</text>
  <text x="320" y="320" font-family="sans-serif" font-size="14" text-anchor="middle">${esc(text.slice(0, 70))}</text>
</svg>`;
  fs.writeFileSync(path.join(config.mediaDir, name), svg);
  return `/media/${name}`;
}

// Writes a tiny, valid WAV (a short sine tone) so the <audio> tag actually plays.
function writeWav(name: string, seconds: number, freq: number): string {
  ensureMediaDir();
  const rate = 8000;
  const samples = Math.floor(rate * seconds);
  const buf = Buffer.alloc(44 + samples * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + samples * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22); buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28);
  buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) {
    const v = Math.sin((2 * Math.PI * freq * i) / rate) * 0.2 * 32767;
    buf.writeInt16LE(v | 0, 44 + i * 2);
  }
  fs.writeFileSync(path.join(config.mediaDir, name), buf);
  return `/media/${name}`;
}

const mockScript: ScriptProvider = {
  async generateScreenplay({ idea, sceneCount }): Promise<Screenplay> {
    await sleep(600);
    const scenes = Array.from({ length: sceneCount }, (_, i) => ({
      id: uid("scene"),
      title: `Scene ${i + 1}`,
      description: `${idea} — beat ${i + 1}: the story develops and raises the stakes.`,
      durationSec: 5,
    }));
    return {
      logline: `A short film about: ${idea}.`,
      characters: ["The Protagonist", "The Rival"],
      scenes,
    };
  },
};

const mockImage: ImageProvider = {
  async generateImage({ prompt, sceneId }) {
    await sleep(500);
    return { url: writeSvg(`img-${sceneId}.svg`, "IMAGE", prompt, false) };
  },
};

const mockVideo: VideoProvider = {
  async generateVideo({ prompt, sceneId }) {
    await sleep(900);
    return { url: writeSvg(`vid-${sceneId}.svg`, "VIDEO (mock)", prompt, true) };
  },
};

const mockAudio: AudioProvider = {
  async generateVoice({ text }) {
    await sleep(400);
    return { url: writeWav(`voice-${uid("v")}.wav`, 1, 220) };
  },
  async generateMusic({ durationSec }) {
    await sleep(500);
    return { url: writeWav(`music-${uid("m")}.wav`, Math.min(2, durationSec), 330) };
  },
};

export const mockProviders: Providers = {
  script: mockScript,
  image: mockImage,
  video: mockVideo,
  audio: mockAudio,
};
