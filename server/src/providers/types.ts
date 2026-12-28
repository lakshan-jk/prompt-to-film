/**
 * Provider interfaces — the single most important idea in this project.
 *
 * Each AI capability (script, image, video, audio) is described by an INTERFACE,
 * not a concrete vendor. The pipeline depends only on these interfaces, so you
 * can swap the "mock" implementation for a "real" one (any LLM / image / video /
 * audio provider) without touching the pipeline — a clean ports-and-adapters seam.
 */

export interface Scene {
  id: string;
  title: string;
  description: string;
  durationSec: number;
  imageUrl?: string; // filled in by the image stage
  videoUrl?: string; // filled in by the video stage
}

export interface Screenplay {
  logline: string;
  characters: string[];
  scenes: Scene[];
}

export interface ScriptProvider {
  generateScreenplay(input: { idea: string; sceneCount: number }): Promise<Screenplay>;
}

export interface ImageProvider {
  // One still image for a scene (the "plate" the video is animated from).
  generateImage(input: { prompt: string; sceneId: string }): Promise<{ url: string }>;
}

export interface VideoProvider {
  // A short clip for a scene. `imageUrl` is the starting frame; `previousVideoUrl`
  // is how real pipelines keep continuity between consecutive shots.
  generateVideo(input: {
    prompt: string;
    sceneId: string;
    imageUrl?: string;
    previousVideoUrl?: string;
    durationSec: number;
  }): Promise<{ url: string }>;
}

export interface AudioProvider {
  generateVoice(input: { text: string }): Promise<{ url: string }>;
  generateMusic(input: { prompt: string; durationSec: number }): Promise<{ url: string }>;
}

export interface Providers {
  script: ScriptProvider;
  image: ImageProvider;
  video: VideoProvider;
  audio: AudioProvider;
}
