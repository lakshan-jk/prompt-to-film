/**
 * The pipeline — the whole product in one file.
 *
 *   idea → screenplay → (per scene: image → video) → voice + music → assembled film
 *
 * Each stage's output feeds the next; `previousVideoUrl` threads one scene's clip
 * into the next (the seed of "continuity"). Progress is streamed so the UI can
 * show the film being built scene by scene. No provider is named here — it only
 * talks to the interfaces, so mock and real both work unchanged.
 */
import { updateProject } from "./db.js";
import type { Update } from "./jobs.js";
import type { Providers, Scene } from "./providers/types.js";

export interface FilmResult {
  logline: string;
  characters: string[];
  scenes: Scene[];
  voiceUrl: string;
  musicUrl: string;
}

export async function runPipeline(
  projectId: string,
  input: { idea: string; sceneCount: number },
  providers: Providers,
  update: Update
): Promise<FilmResult> {
  // Total steps: 1 screenplay + 2 per scene (image, video) + 2 audio.
  const total = 1 + input.sceneCount * 2 + 2;
  let done = 0;
  const step = (phase: string) => update({ phase, done: ++done, total });

  // 1) Screenplay.
  update({ phase: "writing screenplay", done, total });
  const screenplay = await providers.script.generateScreenplay(input);
  step("screenplay ready");
  updateProject(projectId, { screenplay });

  // 2) Per scene: a still image, then a clip animated from it.
  let previousVideoUrl: string | undefined;
  for (let i = 0; i < screenplay.scenes.length; i++) {
    const scene = screenplay.scenes[i];

    update({ phase: `scene ${i + 1}: image`, done, total });
    scene.imageUrl = (await providers.image.generateImage({ prompt: scene.description, sceneId: scene.id })).url;
    step(`scene ${i + 1}: image ready`);

    update({ phase: `scene ${i + 1}: video`, done, total });
    scene.videoUrl = (
      await providers.video.generateVideo({
        prompt: scene.description,
        sceneId: scene.id,
        imageUrl: scene.imageUrl,
        previousVideoUrl, // continuity: this clip follows the last one
        durationSec: scene.durationSec,
      })
    ).url;
    previousVideoUrl = scene.videoUrl;
    step(`scene ${i + 1}: video ready`);

    // Persist after each scene so a crash/refresh still shows finished work.
    updateProject(projectId, { screenplay });
  }

  // 3) Audio: a voice-over of the logline and a music bed.
  update({ phase: "voice-over", done, total });
  const voiceUrl = (await providers.audio.generateVoice({ text: screenplay.logline })).url;
  step("voice ready");

  update({ phase: "music", done, total });
  const musicUrl = (await providers.audio.generateMusic({ prompt: input.idea, durationSec: 30 })).url;
  step("music ready");

  updateProject(projectId, { voiceUrl, musicUrl });

  // 4) "Assemble" — in a real pipeline this is an ffmpeg concat of the scene
  //    clips + audio track. Here we just return the manifest the UI renders.
  return { logline: screenplay.logline, characters: screenplay.characters, scenes: screenplay.scenes, voiceUrl, musicUrl };
}
