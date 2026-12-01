// Screenshot concept pages for review.
// Usage (from the repo root, with the concept served on http://127.0.0.1:4810):
//   node docs/design/redesign/shoot.mjs <outDir> page.html [page2.html …]
// Writes <page>-desktop.png (1280 wide, light), <page>-phone.png (375 wide, light)
// and <page>-dark.png (1280 wide, dark), each full-page.
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [outDir, ...pages] = process.argv.slice(2);
if (!outDir || !pages.length) {
  console.error('Usage: node shoot.mjs <outDir> page.html [...]');
  process.exit(1);
}
mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch();
const shots = [
  ['desktop', { width: 1280, height: 900 }, 'light'],
  ['phone', { width: 375, height: 812 }, 'light'],
  ['dark', { width: 1280, height: 900 }, 'dark'],
];
for (const page of pages) {
  for (const [name, viewport, scheme] of shots) {
    const ctx = await browser.newContext({ viewport, colorScheme: scheme, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    const errors = [];
    p.on('pageerror', (e) => errors.push(e.message));
    await p.goto(`http://127.0.0.1:4810/${page}`, { waitUntil: 'networkidle' });
    await p.waitForTimeout(400);
    const overflow = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    const file = join(outDir, `${page.replace('.html', '')}-${name}.png`);
    await p.screenshot({ path: file, fullPage: true });
    console.log(file, overflow ? 'HORIZONTAL OVERFLOW' : 'ok', errors.length ? 'JS ERRORS: ' + errors.join(' | ') : '');
    await ctx.close();
  }
}
await browser.close();
