import { defineConfig, devices } from "@playwright/test";

const port = Number(process.env.E2E_PORT ?? "4174");
const baseURL = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: Number(process.env.PLAYWRIGHT_WORKERS ?? process.env.TEST_MAX_WORKERS ?? "2"),
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `bun run vite --host 127.0.0.1 --port ${port} --strictPort --config e2e/vite.config.ts`,
    url: `${baseURL}/e2e/`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
