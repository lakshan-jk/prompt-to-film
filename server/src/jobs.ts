/**
 * Async job store — the second core idea.
 *
 * Generation is slow (seconds to minutes), so we never block the HTTP request.
 * `startJob` kicks the work off in the background and returns a jobId immediately;
 * the client polls `getJob(id)` until status is "done" or "error". A production
 * version would also persist jobs to disk/DB so a refresh can resume — left out
 * here to keep the concept clear.
 */
import { randomUUID } from "node:crypto";

export interface JobProgress {
  phase: string;
  done: number;
  total: number;
}
export interface Job {
  id: string;
  projectId: string;
  status: "pending" | "done" | "error";
  progress: JobProgress;
  result?: unknown;
  error?: string;
  createdAt: number;
}

const jobs = new Map<string, Job>();

export type Update = (progress: JobProgress) => void;

export function startJob(projectId: string, work: (update: Update) => Promise<unknown>): string {
  const id = randomUUID();
  const job: Job = {
    id,
    projectId,
    status: "pending",
    progress: { phase: "starting", done: 0, total: 1 },
    createdAt: Date.now(),
  };
  jobs.set(id, job);

  // Fire-and-forget: run the work, stream progress, record the result/error.
  (async () => {
    try {
      job.result = await work((progress) => {
        job.progress = progress;
      });
      job.status = "done";
      job.progress = { ...job.progress, phase: "done" };
    } catch (e) {
      job.status = "error";
      job.error = e instanceof Error ? e.message : String(e);
    }
  })();

  return id;
}

export function getJob(id: string): Job | null {
  return jobs.get(id) || null;
}
