// Scroll every page with motion on (desktop 1440 and phone 375); report JS errors, overflow and reveals that never fired.
// Usage: node docs/design/redesign/motioncheck.mjs page.html [...]  (concept served on http://127.0.0.1:4810)
import { chromium } from '@playwright/test';
const pages = process.argv.slice(2);
const b = await chromium.launch();
for (const pg of pages) for (const vp of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
  const ctx = await b.newContext({ viewport: vp });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://127.0.0.1:4810/' + pg, { waitUntil: 'networkidle' });
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= h; y += 400) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(40); }
  await p.waitForTimeout(1200);
  const r = await p.evaluate(() => ({ overflow: document.documentElement.scrollWidth > innerWidth + 1, hidden: [...document.querySelectorAll('.kw-reveal:not(.is-in)')].length }));
  console.log(pg, vp.width, r.overflow ? 'OVERFLOW' : 'ok', 'unrevealed=' + r.hidden, errs.join(' | '));
  await ctx.close();
}
await b.close();
