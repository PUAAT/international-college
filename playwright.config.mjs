
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  use: {
    channel: 'msedge',
    headless: true,
  },
  webServer: {
    command: 'python -m http.server 8080 --directory site',
    url: 'http://localhost:8080',
    reuseExistingServer: true,
  },
});
