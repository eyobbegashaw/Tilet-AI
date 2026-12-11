// Replace the generated vite.config.ts with this: it forwards API calls to the backend (no CORS problems in development).
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:8000",
      "/catalogue-images": "http://localhost:8000",
    },
  },
});
