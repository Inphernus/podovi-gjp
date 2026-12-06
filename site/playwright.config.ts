import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  reporter: 'line',
  use: {
    baseURL: 'http://localhost:4322',
    // Obavijest o kolačićima je već zatvorena, da ne prekriva elemente u ostalim testovima (kolacici.spec ju prikazuje)
    storageState: { cookies: [], origins: [{ origin: 'http://localhost:4322', localStorage: [{ name: 'gjp-kolacici', value: '1' }] }] },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run build && npm run preview -- --port 4322',
    url: 'http://localhost:4322',
    reuseExistingServer: false,
    timeout: 180_000,
    env: { PUBLIC_DRAFTOVI: '1' },
  },
});
