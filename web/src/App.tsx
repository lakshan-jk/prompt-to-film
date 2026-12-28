import React, { useEffect, useRef, useState } from "react";
import { createProject, getJob, type Job } from "./api.js";

export function App() {
  const [idea, setIdea] = useState("A retired detective chases one last case in a rain-soaked city");
  const [sceneCount, setSceneCount] = useState(3);
  const [job, setJob] = useState<Job | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const poll = useRef<ReturnType<typeof setInterval> | null>(null);

  // Poll the job while it's pending — the start→poll model, client side.
  useEffect(() => {
    if (!job || job.status !== "pending") return;
    poll.current = setInterval(async () => {
      try {
        setJob(await getJob(job.id));
      } catch (e) {
        setErr(String(e));
      }
    }, 1000);
    return () => { if (poll.current) clearInterval(poll.current); };
  }, [job?.id, job?.status]);

  const start = async () => {
    setErr(""); setBusy(true); setJob(null);
    try {
      const { jobId } = await createProject(idea, sceneCount);
      setJob(await getJob(jobId));
    } catch (e) {
      setErr(String(e));
    } finally {
      setBusy(false);
    }
  };

  const pct = job ? Math.round((job.progress.done / job.progress.total) * 100) : 0;
  const film = job?.result;

  return (
    <div className="wrap">
      <h1>🎬 prompt-to-film</h1>
      <p className="muted">
        An AI film pipeline: idea → screenplay → images → video → audio.
        Running on <b>mock providers</b> — no API keys, no cost.
      </p>

      <div className="card">
        <label>Film idea</label>
        <input style={{ width: "100%", padding: 10, margin: "8px 0", borderRadius: 8, border: "1px solid #2a3050", background: "#0f1220", color: "#e8ebf5" }}
          value={idea} onChange={(e) => setIdea(e.target.value)} />
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <label>Scenes:
            <select value={sceneCount} onChange={(e) => setSceneCount(Number(e.target.value))} style={{ marginLeft: 6 }}>
              {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <button onClick={start} disabled={busy || job?.status === "pending"}>
            {job?.status === "pending" ? "Generating…" : "Make the film"}
          </button>
        </div>
      </div>

      {err && <div className="card" style={{ borderColor: "#a33" }}>⚠️ {err}</div>}

      {job && (
        <div className="card">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <b>{job.status === "done" ? "✅ Done" : job.status === "error" ? "❌ Error" : "⏳ " + job.progress.phase}</b>
            <span className="muted">{pct}%</span>
          </div>
          <div className="bar" style={{ marginTop: 8 }}><div style={{ width: `${pct}%` }} /></div>
          {job.error && <p style={{ color: "#f88" }}>{job.error}</p>}
        </div>
      )}

      {film && (
        <>
          <div className="card">
            <h2 style={{ marginTop: 0 }}>{film.logline}</h2>
            <p className="muted">Cast: {film.characters.join(", ")}</p>
            <div className="grid">
              <div><div className="muted">Voice-over</div><audio controls src={film.voiceUrl} style={{ width: "100%" }} /></div>
              <div><div className="muted">Music</div><audio controls src={film.musicUrl} style={{ width: "100%" }} /></div>
            </div>
          </div>
          {film.scenes.map((s, i) => (
            <div className="card scene" key={s.id}>
              <b>{s.title}</b>
              <p className="muted">{s.description}</p>
              <div className="grid">
                {s.imageUrl && <div><div className="muted">Image (plate)</div><img src={s.imageUrl} alt="" /></div>}
                {s.videoUrl && <div><div className="muted">Video clip</div><img src={s.videoUrl} alt="" /></div>}
              </div>
            </div>
          ))}
        </>
      )}

      <p className="muted" style={{ marginTop: 24 }}>
        Swap <code>PROVIDER_MODE=real</code> and implement <code>server/src/providers/real.ts</code> to generate for real.
      </p>
    </div>
  );
}
