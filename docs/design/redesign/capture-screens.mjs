// Capture the real demo panels for the product screens (DESIGN.md "Product screen", INSPIRATION.md U3)
// into public/screens/, the files the home and Work pages ship. The demos have their own fixed theme,
// so one light capture serves both themes.
//
// Capture from the current build:
//   npm run build
//   npx astro preview --host 127.0.0.1 --port 4811
//   node docs/design/redesign/capture-screens.mjs
// Set CAPTURE_URL to capture from another server that serves the same build.
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const origin = process.env.CAPTURE_URL ?? 'http://127.0.0.1:4811';
const out = fileURLToPath(new URL('../../../public/screens/', import.meta.url));
// The sticky header, reading progress bar and reviewer dock float over the page; keep them out of the shot.
const hideChrome = '.kw-header, .kw-progress, .kw-dock, .kw-notes, .kw-toast { visibility: hidden !important; }';
const shots = [
  ['03-portfolio-kpi-engine', '#kpi-cockpit', 'kpi-cockpit'],
  ['03-portfolio-kpi-engine', '#funding-flow', 'funding-flow'],
  ['02-hr-lifecycle-crm', '#leave-engine', 'leave-engine'],
  ['02-hr-lifecycle-crm', '#attendance-amend', 'attendance'],
  ['01-it-ops-helpdesk', '#service-desk', 'service-desk'],
  ['01-it-ops-helpdesk', '#estate-overview', 'estate'],
];

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
try {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1.5,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  for (const [slug, selector, name] of shots) {
    const response = await page.goto(`${origin}/systems/${slug}/`, { waitUntil: 'networkidle' });
    if (!response?.ok()) throw new Error(`${slug} answered ${response?.status()}`);
    const panel = page.locator(selector).first();
    await panel.scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    const box = await panel.boundingBox();
    console.log(name, box && `${Math.round(box.width)}x${Math.round(box.height)}`);
    await panel.screenshot({ path: `${out}${name}.jpg`, type: 'jpeg', quality: 80, style: hideChrome });
    // The screen components offer this WebP copy first; the JPEG stays as the fallback.
    await sharp(`${out}${name}.jpg`).webp({ quality: 78, effort: 6 }).toFile(`${out}${name}.webp`);
  }
} finally {
  await browser.close();
}
