// Measures how fast pages load and change: `node scripts/measure-speed.mjs http://127.0.0.1:4350`.
//
// Each page is opened five times in a fresh browser profile (empty cache) and the middle value is
// kept. The last row hovers a link, waits, clicks it and times the click until the new page paints.
import { chromium } from '@playwright/test';

const base = process.argv[2] ?? 'http://127.0.0.1:4340';
const pages = ['/', '/approach/', '/work/'];
const runs = 5;

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** Timings of the page that is open, read after it has settled. */
const read = () =>
    new Promise((resolve) => {
        let lcp = 0;
        new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) lcp = entry.startTime;
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        setTimeout(() => {
            const [nav] = performance.getEntriesByType('navigation');
            const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime ?? 0;
            const resources = performance.getEntriesByType('resource');
            resolve({
                ttfb: nav.responseStart,
                fcp,
                lcp,
                activation: nav.activationStart ?? 0,
                origin: performance.timeOrigin,
                requests: resources.length + 1,
                kb: (nav.transferSize + resources.reduce((sum, r) => sum + r.transferSize, 0)) / 1024,
            });
        }, 1500);
    });

const browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
});

async function fresh() {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    // The opening title plays once per session and would hide the first paint behind a cover.
    await context.addInitScript(() => sessionStorage.setItem('kw-film-seen', '1'));
    return context;
}

const rows = [];
for (const path of pages) {
    const samples = [];
    for (let run = 0; run < runs; run++) {
        const context = await fresh();
        const page = await context.newPage();
        await page.goto(base + path, { waitUntil: 'load' });
        samples.push(await page.evaluate(read));
        await context.close();
    }
    const pick = (key) => median(samples.map((sample) => sample[key]));
    rows.push(
        `| \`${path}\` | ${pick('ttfb').toFixed(0)} | ${pick('fcp').toFixed(0)} | ${pick('lcp').toFixed(0)} | ${pick('requests')} | ${pick('kb').toFixed(0)} |`,
    );
}

const clicks = [];
for (let run = 0; run < runs; run++) {
    const context = await fresh();
    const page = await context.newPage();
    await page.goto(base + '/', { waitUntil: 'load' });
    const link = page.locator('.kw-nav a[href="/approach/"]').first();
    await link.hover();
    await page.waitForTimeout(2500);
    const clicked = Date.now();
    await Promise.all([page.waitForURL('**/approach/'), link.click()]);
    const timing = await page.evaluate(read);
    // A prerendered page painted before the click, so it is on screen from the moment it is activated.
    const painted = timing.origin + Math.max(timing.fcp, timing.activation);
    clicks.push(Math.max(0, painted - clicked));
    await context.close();
}
await browser.close();

console.log('| Page | First byte (ms) | First paint (ms) | Largest paint (ms) | Requests | Transferred (KB) |');
console.log('| --- | ---: | ---: | ---: | ---: | ---: |');
console.log(rows.join('\n'));
console.log(`\nHover the Approach link on \`/\`, then click: new page painted **${median(clicks).toFixed(0)} ms** after the click.`);
