import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // `npm run pages:dev` serves the /api functions on 8788; proxy to it during `npm run dev`.
    proxy: { "/api": "http://localhost:8788" },
  },
});
