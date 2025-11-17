#!/usr/bin/env node

/**
 * DXF to JSON Converter CLI (CommonJS wrapper for pkg)
 *
 * This is a CommonJS wrapper that imports the ES module CLI
 * Required for pkg bundling (pkg doesn't support ES modules well)
 */

// Import the ES module CLI dynamically
(async () => {
  await import('./dxf-converter-cli.js');
})();
