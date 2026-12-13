import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";
import { VitePWA } from "vite-plugin-pwa";
import { execSync } from "node:child_process";

/** The build label shown in the footer: short commit and build date, e.g. "a1b2c3d · 2026-12-13". */
function buildLabel(): string {
  let commit = process.env.GITHUB_SHA?.slice(0, 7);
  if (!commit) {
    try {
      commit = execSync("git rev-parse --short=7 HEAD", { stdio: ["ignore", "pipe", "ignore"] })
        .toString()
        .trim();
    } catch {
      commit = "dev";
    }
  }
  return `${commit} · ${new Date().toISOString().slice(0, 10)}`;
}

export default defineConfig({
  define: { __APP_BUILD__: JSON.stringify(buildLabel()) },
  plugins: [
    react(),
    // CF_STATE_DIR moves local Worker state when the project path is too long for Windows (260 chars).
    cloudflare(process.env.CF_STATE_DIR ? { persistState: { path: process.env.CF_STATE_DIR } } : {}),
    VitePWA({
      // "prompt": a new build waits for the user to tap Reload (components/UpdateBanner.tsx), so a
      // deploy never reloads the page in the middle of a round.
      registerType: "prompt",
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
