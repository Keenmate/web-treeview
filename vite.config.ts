import { fileURLToPath } from 'node:url';
import { defineComponentConfig } from '@keenmate/web-components-devkit/vite';

/** `src/index.ts`, where the package's own name resolves on the example pages. */
const SOURCE_ENTRY = fileURLToPath(new URL('./src/index.ts', import.meta.url)).replace(/\\/g, '/');

// Ports, lib output (dist/web-treeview.js + .umd.js + web-treeview.css, rolled-up .d.ts,
// sourcemaps), build-time constants and the examples site come from package.json#kmwc.
// web-components-core and flexsearch are bundled so the UMD build is drop-in.
export default defineComponentConfig({
  overrides: {
    // Dev dep-scan only the real pages and the e2e fixtures — not test-results/ etc.
    optimizeDeps: { entries: ['index.html', 'examples-*.html', 'test/*.html'] },
    resolve: {
      // A demo's shown script imports the package by its published name
      // (`import { uniqueName } from '@keenmate/web-treeview'`) — the code a reader copies —
      // and the page runs it from src/ (the same module the page's entry loads).
      alias: [{ find: /^@keenmate\/web-treeview$/, replacement: SOURCE_ENTRY }],
    },
  },
});
