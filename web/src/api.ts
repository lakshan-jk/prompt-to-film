// Thin API client for the prompt-to-film backend.
export interface Scene {
  id: string; title: string; description: string; durationSec: number;
  imageUrl?: string; videoUrl?: string;
}
export interface FilmResult {
  logline: string; characters: string[]; scenes: Scene[]; voiceUrl: string; musicUrl: string;
}
export interface Job {
  id: string; projectId: string;
  status: "pending" | "done" | "error";
  progress: { phase: string; done: number; total: number };
  result?: FilmResult; error?: string;
}

export async function createProject(idea: string, sceneCount: number): Promise<{ projectId: string; jobId: string }> {
  const r = await fetch("/api/projects", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ idea, sceneCount }),
  });
  if (!r.ok) throw new Error((await r.json()).error || "Failed to start");
  return r.json();
}

export async function getJob(id: string): Promise<Job> {
  const r = await fetch(`/api/jobs/${id}`);
  if (!r.ok) throw new Error("Job not found");
  return r.json();
}
