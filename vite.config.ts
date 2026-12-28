import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The React app lives in web/. In dev it runs on :5173 and proxies API + media
// calls to the Express server on :4000 — a common split (Vite dev server in
// front, Express behind).
export default defineConfig({
  root: "web",
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:4000",
      "/media": "http://localhost:4000",
    },
  },
  build: { outDir: "../dist/web", emptyOutDir: true },
});
