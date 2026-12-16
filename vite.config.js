import { defineConfig } from "vite";
import seoBuildPlugin from "./scripts/seo-build.js";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  // Variables the browser is allowed to see. Only public values belong here:
  // never add a secret key, and never shorten these to "STRIPE_" or "SUPABASE_".
  envPrefix: ["VITE_", "PAYMENTS_ENABLED", "BOOKINGS_PAUSED", "STRIPE_PUBLISHABLE_KEY", "SUPABASE_URL", "SUPABASE_PUBLIC_URL", "SUPABASE_PUBLISHABLE_KEY"],
  plugins: [react(), tailwindcss(), seoBuildPlugin()],
  // Addresses the site may be opened from, besides localhost and IP addresses.
  preview: { allowedHosts: [".editgenlx.com"] },
  server: {
    allowedHosts: [".editgenlx.com"],
    // `npm run pages:dev` serves the /api functions on 8788; proxy to it during `npm run dev`.
    proxy: { "/api": "http://localhost:8788" },
  },
});
