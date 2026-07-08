import {defineConfig} from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://localhost:3000',
    launchOptions: process.env.CHROMIUM_EXECUTABLE_PATH
      ? {executablePath: process.env.CHROMIUM_EXECUTABLE_PATH}
      : undefined
  },
  webServer: {
    command: 'npm run build && npm start',
    port: 3000,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000
  }
});
