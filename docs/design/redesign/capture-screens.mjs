// Capture real demo panels from the built Astro site (dist/ served on http://127.0.0.1:4811). The demos have their own fixed theme, so one capture serves both themes.
// for the concept's product screens (INSPIRATION.md U3). Usage: node docs/design/redesign/capture-screens.mjs
import { chromium } from '@playwright/test';
const shots = [
  ['03-portfolio-kpi-engine', '#kpi-cockpit', 'kpi-cockpit'],
  ['03-portfolio-kpi-engine', '#funding-flow', 'funding-flow'],
  ['02-hr-lifecycle-crm', '#leave-engine', 'leave-engine'],
  ['02-hr-lifecycle-crm', '#attendance-amend', 'attendance'],
  ['01-it-ops-helpdesk', '#service-desk', 'service-desk'],
  ['01-it-ops-helpdesk', '#estate-overview', 'estate'],
];
const b = await chromium.launch();
for (const theme of ['light']) {
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1.5, colorScheme: theme, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  for (const [slug, sel, name] of shots) {
    await p.goto(`http://127.0.0.1:4811/systems/${slug}/`, { waitUntil: 'networkidle' });
    const el = p.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    await p.waitForTimeout(900);
    const box = await el.boundingBox();
    console.log(name, theme, box && Math.round(box.width) + 'x' + Math.round(box.height));
    await el.screenshot({ path: `docs/design/redesign/media/${name}.jpg`, type: 'jpeg', quality: 80 });
  }
  await ctx.close();
}
await b.close();
