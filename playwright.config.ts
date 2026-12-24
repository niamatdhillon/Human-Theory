import { defineConfig, devices } from "@playwright/test";

// Runs against a production build: `npm run build` first.
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: 4,
  timeout: 30_000,
  use: { baseURL: "http://localhost:3100", channel: "chrome", trace: "retain-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 1440, height: 900 } } },
    { name: "phone", testMatch: /layout/, use: { ...devices["Pixel 7"], channel: "chrome" } },
    { name: "tablet", testMatch: /layout/, use: { ...devices["Desktop Chrome"], channel: "chrome", viewport: { width: 820, height: 1180 } } },
  ],
  webServer: [
    { command: "node tests/e2e/auth-stub.mjs", url: "http://127.0.0.1:3199/health" },
    {
      command: "node scripts/demo-seed.mjs .data/e2e && npx next start -p 3100",
      url: "http://localhost:3100/about",
      timeout: 60_000,
      env: { HT_LOCAL_DB: ".data/e2e", DATABASE_URL: "", SUPABASE_URL: "http://127.0.0.1:3199", SUPABASE_PUBLISHABLE_KEY: "stub" },
    },
  ],
});
