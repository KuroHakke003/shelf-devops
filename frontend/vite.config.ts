import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// In dev, Vite forwards API calls to the backend so the browser stays same-origin.
// In production, whatever sits in front (e.g. nginx) is expected to do the same:
//   /api/*    -> backend
//   /health/* -> backend
const backend = "http://localhost:8000";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    proxy: { "/api": backend, "/health": backend },
  },
});
