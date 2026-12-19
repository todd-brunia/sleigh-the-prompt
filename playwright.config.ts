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
  webServer: {
    command: process.env.TEST_PREVIEW ? 'npm run preview' : 'npm run dev',
    env: {
      HOST: '127.0.0.1',
      PORT: '5179',
      PUBLIC_ORIGIN: baseURL,
      SLEIGH_SEAT_GRACE_MS: '5000',
    },
    url: baseURL,
    reuseExistingServer: false,
  },
})
