import { definePlaywrightConfig } from '@keenmate/web-components-devkit/playwright';

/**
 * Playwright config for end-to-end tests against the dev server.
 *
 * Specs live in e2e/ and target the fixture pages under test/*.html. baseURL and
 * the `npm run dev` web server come from package.json#kmwc.ports.dev (the devkit
 * preset), so the port can't drift from vite.config / the Makefile.
 *
 * Projects are the preset's: chromium, firefox (≤ 2 workers) and webkit at 1440×1024.
 *
 * Run:
 *   npm run test:e2e:install   # one-time: download the chromium, firefox and webkit binaries
 *   npm run test:e2e           # headless run (chromium)
 *   npm run test:e2e:all       # chromium + firefox + webkit
 *   npm run test:e2e:ui        # Playwright Test UI (debugging)
 *   npm run test:e2e:headed    # watch the browser do its thing
 */
export default definePlaywrightConfig({
  // Warm every fixture page first — Vite compiles on first request.
  globalSetup: './e2e/global-setup.ts',
  timeout: 45_000,
  expect: { timeout: 20_000 },
  retries: process.env.CI ? 2 : 1,
});
