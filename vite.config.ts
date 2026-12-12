import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    // CF_STATE_DIR moves local Worker state when the project path is too long for Windows (260 chars).
    cloudflare(process.env.CF_STATE_DIR ? { persistState: { path: process.env.CF_STATE_DIR } } : {}),
    VitePWA({
      registerType: "autoUpdate",
      workbox: {
        // App shell and static assets only. Never cache API or Supabase responses:
        // stale progress is wrong data, and cached authenticated responses leak on shared devices.
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        navigateFallbackDenylist: [/^\/api\//],
        runtimeCaching: [],
      },
      manifest: {
        name: "כאן לומדים בכיף",
        short_name: "לומדים בכיף",
        lang: "he",
        dir: "rtl",
        start_url: "/",
        display: "standalone",
        theme_color: "#1d4ed8",
        background_color: "#ffffff",
        // TODO: replace with real PNG icons at 192px and 512px plus a maskable variant.
        icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
      },
    }),
  ],
});
