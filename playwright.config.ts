import { defineConfig, devices } from '@playwright/test'

// Tests de bout en bout : le front (lancé ici par Playwright) parle au vrai backend,
// qui doit tourner sur http://localhost:8080 (cd backend && docker compose up -d).
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:5152',
    locale: 'fr-FR',
    // le backend valide les créneaux en heure de Paris
    timezoneId: 'Europe/Paris',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5152',
    reuseExistingServer: !process.env.CI,
  },
})
