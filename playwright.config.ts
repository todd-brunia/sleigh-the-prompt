import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5179'
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  use: {
    baseURL,
    viewport: { width: 1920, height: 1080 },
    channel: 'chrome',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'quest', testMatch: /family\.spec\.ts/, use: { baseURL: 'http://127.0.0.1:5180' } },
    { name: 'regression', testIgnore: /family\.spec\.ts/ },
  ],
  webServer: [5179, 5180].map(port => ({
    command: (process.env.TEST_PREVIEW || process.env.npm_lifecycle_event === 'verify') ? 'npm run preview' : 'npm run dev',
    env: {
      HOST: '127.0.0.1',
      PORT: String(port),
      SLEIGH_REGRESSION: port === 5179 ? '1' : '0',
      PUBLIC_ORIGIN: `http://127.0.0.1:${port}`,
      SLEIGH_SEAT_GRACE_MS: '5000',
    },
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
  })),
})
