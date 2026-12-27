import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  use: {
    // The same path GitHub Pages uses, so a link that only works at the top of a domain fails here.
    baseURL: 'http://localhost:4180/twona/',
    // An installed browser, so there is nothing extra to download. Set BROWSER_CHANNEL=chrome to use Chrome.
    channel: process.env.BROWSER_CHANNEL ?? 'msedge',
  },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: 'npx vite build && npx vite preview --port 4180 --strictPort --base /twona/',
    url: 'http://localhost:4180/twona/',
    reuseExistingServer: false,
    // Never a real address: the tests answer these requests themselves.
    env: { VITE_SCORES_URL: 'http://scores.test' },
  },
})
