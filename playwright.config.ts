import { defineConfig, devices } from '@playwright/test'

const PORT = 5174
const baseURL = `http://localhost:${PORT}`

/**
 * Playwright config for the Forge smoke test. Boots the Vite dev server on the
 * project's fixed port (reusing an already-running one locally) and drives a
 * single headless Chromium project against it.
 */
export default defineConfig({
  testDir: './tests',
  // Run the small smoke suite serially in one worker: parallel cold loads race
  // Vite's first-run dependency pre-bundling (which triggers a full page reload
  // mid-test and can momentarily reset the scene). Serial keeps it deterministic.
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'pnpm dev',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
