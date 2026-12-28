import { Router } from "express";
import { randomUUID } from "node:crypto";
import { createProject, getProject, listProjects } from "../db.js";
import { getJob, startJob } from "../jobs.js";
import { runPipeline } from "../pipeline.js";
import { getProviders } from "../providers/index.js";

export const projectsRouter = Router();

// Create a project and kick off the generation pipeline as a background job.
// Returns immediately with the projectId + jobId to poll.
projectsRouter.post("/projects", (req, res) => {
  const idea = String(req.body?.idea || "").trim();
  const sceneCount = Math.min(6, Math.max(1, Number(req.body?.sceneCount) || 3));
  if (!idea) return res.status(400).json({ error: "Provide an 'idea'." });

  const project = createProject({ id: randomUUID(), idea, sceneCount });
  const providers = getProviders();
  const jobId = startJob(project.id, (update) => runPipeline(project.id, { idea, sceneCount }, providers, update));

  res.status(202).json({ projectId: project.id, jobId });
});

projectsRouter.get("/projects", (_req, res) => {
  res.json({ projects: listProjects() });
});

projectsRouter.get("/projects/:id", (req, res) => {
  const project = getProject(req.params.id);
  if (!project) return res.status(404).json({ error: "Project not found." });
  res.json({ project });
});

// Poll a job: { status, progress, result?, error? }.
projectsRouter.get("/jobs/:id", (req, res) => {
  const job = getJob(req.params.id);
  if (!job) return res.status(404).json({ error: "Job not found." });
  res.json(job);
});
