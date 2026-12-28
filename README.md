# 🎬 prompt-to-film

**Turn one idea into a finished short film.** An end-to-end AI film pipeline that takes a
single prompt and runs it through every stage of production — screenplay, per-scene images,
animated clips, voice-over, and a music bed — then assembles the result into a playable film.

```
idea → screenplay → (per scene: image → video) → voice + music → assembled film
```

It runs **fully on mock providers with zero API keys and zero cost**, so you can clone it and
watch the whole pipeline execute in seconds. Drop in real generation providers via `.env` when
you want actual output — the pipeline code never changes.

---

## Quickstart

```bash
npm install
npm run dev          # Express API on :4000, React UI on :5173
# open http://localhost:5173
```

No keys needed — `PROVIDER_MODE` defaults to `mock`, which emits placeholder SVG frames and
playable WAV audio so the full flow runs offline, instantly, for free.

## What it does

Type an idea and a scene count, hit generate, and watch the film build **scene by scene** in
real time. Generation is slow, so the API returns a `jobId` immediately and the UI **polls for
progress** — each stage (screenplay → image → video → voice → music) streams in as it completes,
and work is **persisted after every scene** so a refresh or crash never loses finished output.

## Architecture

The whole product is deliberately small and legible — the core pipeline is ~60 lines.

| Concept | Where it lives | What to learn |
|---|---|---|
| **The pipeline** | `server/src/pipeline.ts` | Each stage's output feeds the next; `previousVideoUrl` threads one clip into the next (the seed of visual *continuity*). |
| **Async jobs (start → poll)** | `server/src/jobs.ts`, `GET /api/jobs/:id` | Long-running generation modelled as a job you kick off and poll. |
| **Swappable providers** | `server/src/providers/` | `types.ts` defines the interfaces; `mock.ts` and `real.ts` implement them. The pipeline depends **only on the interfaces**, so mock and real are interchangeable. |
| **Persistence** | `server/src/db.ts` | A JSON-file repo shaped like a real DB layer — swap for SQLite/Postgres without touching callers. |

The key design idea: **no provider is ever named inside the pipeline.** It talks to
`script`, `image`, `video`, and `audio` interfaces, so swapping mock for real (or one vendor
for another) is a one-file change.

## Going real

1. Set `PROVIDER_MODE=real` in `.env` (see `.env.example`).
2. Add your provider keys.
3. Implement the stubs in `server/src/providers/real.ts` (an LLM for the screenplay, an
   image model, a video model, and TTS/music).

Nothing else changes — because every stage depends only on the interfaces in `types.ts`.

## Tech

TypeScript · Node + Express 5 · React 18 + Vite · file-based persistence · provider-adapter
pattern. No external services required to run.

## Roadmap (good next exercises)

- **ffmpeg assembly** — concat the scene clips + audio into a single downloadable `.mp4`.
- **Real providers** — wire an actual LLM + image/video/audio models behind `real.ts`.
- **Durable jobs** — move the job store + persistence to SQLite/Postgres.
- **Continuity memory** — a reference/character system so scenes stay visually consistent.
- **Object storage/CDN** — push rendered assets to S3 + a signed-URL CDN.

> This is a trimmed, self-contained version of a larger production film pipeline — the
> commercial pieces (auth, wallet/metering, payments, the SaaS API) are intentionally left
> out so the core creative pipeline stands on its own.
