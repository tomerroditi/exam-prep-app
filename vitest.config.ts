import { defineConfig } from "vitest/config";

// Unit tests cover pure logic only, so they run without the Cloudflare and PWA plugins.
export default defineConfig({
  test: { include: ["src/**/*.test.ts"], environment: "node" },
});
