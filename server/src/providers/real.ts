/**
 * Real providers — stubs on purpose.
 *
 * This file shows WHERE each real vendor plugs in, behind the exact same
 * interfaces the mock uses. Fill these in (and set PROVIDER_MODE=real + keys in
 * .env) to make it generate for real. Left unimplemented so the learning project
 * never needs a paid key to run.
 *
 * Where each real provider plugs in (pick any vendor — the pipeline doesn't care):
 *   script → an LLM that returns a screenplay as JSON
 *   image  → a text-to-image model
 *   video  → an image-to-video model (usually async: submit a job, then poll)
 *   audio  → a text-to-speech voice + a music generator
 */
import { config } from "../config.js";
import type { AudioProvider, ImageProvider, Providers, ScriptProvider, Screenplay, VideoProvider } from "./types.js";

const notImplemented = (who: string): never => {
  throw new Error(
    `[real:${who}] not implemented. Fill in server/src/providers/real.ts and set the API key, ` +
      `or run with PROVIDER_MODE=mock (default).`
  );
};

const realScript: ScriptProvider = {
  async generateScreenplay(_input): Promise<Screenplay> {
    // e.g. call an LLM with a "write a screenplay as JSON" prompt, parse the JSON.
    void config;
    return notImplemented("script/llm");
  },
};

const realImage: ImageProvider = {
  async generateImage(_input) {
    // e.g. a text-to-image model → save bytes to data/media → return the url.
    return notImplemented("image/text-to-image");
  },
};

const realVideo: VideoProvider = {
  async generateVideo(_input) {
    // e.g. an image-to-video model: POST a job, then poll until the mp4 url is ready.
    return notImplemented("video/image-to-video");
  },
};

const realAudio: AudioProvider = {
  async generateVoice(_input) {
    return notImplemented("audio/tts-voice");
  },
  async generateMusic(_input) {
    return notImplemented("audio/music");
  },
};

export const realProviders: Providers = {
  script: realScript,
  image: realImage,
  video: realVideo,
  audio: realAudio,
};
