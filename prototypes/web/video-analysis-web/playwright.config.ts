import { defineConfig, devices } from "@playwright/test";

const webServerTimeout = Number(process.env.PLAYWRIGHT_WEB_SERVER_TIMEOUT_MS ?? "300000");

const port = Number(process.env.E2E_PORT ?? "4175");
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
    command: `VITE_HOST=127.0.0.1 VITE_PORT=${port} bun scripts/dev-with-rust-server.ts`,
    url: `${baseURL}/`,
    reuseExistingServer: false,
    timeout: webServerTimeout,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
