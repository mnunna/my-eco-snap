import { defineConfig, devices } from '@playwright/test';

// Run "npm run build" first: these tests check the built app, as Netlify would serve it.
export default defineConfig({
  testDir: 'tests/e2e',
  use: { actionTimeout: 5000 }, // a broken test should fail fast
  projects: [
    { name: 'android-chrome', use: { ...devices['Pixel 7'] } },
    { name: 'iphone-safari', use: { ...devices['iPhone 14'] } },
  ],
});
