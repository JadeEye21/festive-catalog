import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: 'http://localhost:5173',
    headless: false,
    viewport: { width: 414, height: 896 },
    screenshot: 'only-on-failure',
    actionTimeout: 10_000,
  },
  reporter: [['list'], ['html', { open: 'never' }]],
})
