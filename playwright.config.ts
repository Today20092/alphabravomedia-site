import { defineConfig } from "@playwright/test";

// Tests run against the finished build in dist/. Run `pnpm build` first.
const url = "http://localhost:4340";
export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: url },
  webServer: { command: "pnpm astro preview --port 4340", url, reuseExistingServer: !process.env.CI },
});
