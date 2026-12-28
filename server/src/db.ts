/**
 * Projects store. Deliberately a JSON file so the project runs with zero setup —
 * but the shape is a proper repository layer (createProject/getProject/…), so
 * swapping it for SQLite or Postgres is a drop-in.
 */
import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import type { Screenplay } from "./providers/types.js";

export interface Project {
  id: string;
  idea: string;
  sceneCount: number;
  createdAt: number;
  screenplay?: Screenplay;
  voiceUrl?: string;
  musicUrl?: string;
}

const file = path.join(config.dataDir, "projects.json");

function readAll(): Project[] {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return [];
  }
}
function writeAll(rows: Project[]) {
  fs.mkdirSync(config.dataDir, { recursive: true });
  fs.writeFileSync(file, JSON.stringify(rows, null, 2));
}

export function createProject(input: { id: string; idea: string; sceneCount: number }): Project {
  const rows = readAll();
  const project: Project = { ...input, createdAt: Date.now() };
  rows.push(project);
  writeAll(rows);
  return project;
}

export function getProject(id: string): Project | null {
  return readAll().find((p) => p.id === id) || null;
}

export function listProjects(): Project[] {
  return readAll().sort((a, b) => b.createdAt - a.createdAt);
}

export function updateProject(id: string, patch: Partial<Project>): Project | null {
  const rows = readAll();
  const i = rows.findIndex((p) => p.id === id);
  if (i < 0) return null;
  rows[i] = { ...rows[i], ...patch };
  writeAll(rows);
  return rows[i];
}
