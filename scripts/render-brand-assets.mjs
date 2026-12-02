// Renders the brand raster files from the Interlock K drawing (spec 4.1) with Playwright Chromium:
//   public/favicon-32.png, public/apple-touch-icon.png, public/portfolio-share.png,
//   docs/design/kharbout-works-logo-concept.png (the README logo sheet).
// Fonts load from the installed @fontsource packages, never the network.
//
//   node scripts/render-brand-assets.mjs
// Set PLAYWRIGHT_CHROMIUM_EXECUTABLE to use a Chromium that Playwright did not download itself.
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const faviconSvg = readFileSync(root('public/favicon.svg'), 'utf8');

// The home page headline, as it appears in src/pages/index.astro.
const headline = 'TALL stack developer for operations teams';

const font = (family, path, extra) => {
    const data = readFileSync(root(`node_modules/${path}`)).toString('base64');
    return `@font-face { font-family: "${family}"; src: url(data:font/woff2;base64,${data}) format("woff2"); ${extra} }`;
};
const fontFaces = [
    font(
        'Bricolage Grotesque',
        '@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wdth-normal.woff2',
        'font-weight: 200 800; font-stretch: 75% 100%;',
    ),
    font(
        'Atkinson Hyperlegible Next',
        '@fontsource/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-400-normal.woff2',
        'font-weight: 400;',
    ),
    font(
        'Atkinson Hyperlegible Next',
        '@fontsource/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-700-normal.woff2',
        'font-weight: 700;',
    ),
].join('\n');

// The reversed icon for the dark share card: the favicon's own drawing with its dark-scheme values.
const reversedIcon = faviconSvg
    .replace(/<style>[\s\S]*?<\/style>/, '')
    .replace('class="tile" fill="#12304F"', 'fill="#F4F1EA"')
    .replace('class="bracket" fill="#F4F1EA"', 'fill="#12304F"')
    .replace('class="fold" fill="#8FA6BF"', 'fill="#5F7C9C"')
    .replace('<svg ', '<svg width="132" height="132" ');

const shareCard = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
${fontFaces}
html, body { margin: 0; }
body { inline-size: 1200px; block-size: 630px; box-sizing: border-box; padding: 72px 80px; background: #0F1A26; color: #F4F1EA;
  display: flex; flex-direction: column; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 28px; }
.brand span { font: 700 56px/1 "Bricolage Grotesque", sans-serif; font-stretch: 88%; letter-spacing: -0.01em; }
h1 { margin: 0; max-inline-size: 960px; font: 700 112px/0.98 "Bricolage Grotesque", sans-serif; font-stretch: 88%; letter-spacing: -0.035em; }
</style></head><body>
<div class="brand">${reversedIcon}<span>Kharbout Works</span></div>
<h1>${headline}</h1>
</body></html>`;

const iconPage = (size, background) => `<!doctype html><html><head><meta charset="utf-8"><style>
html, body { margin: 0; background: ${background}; }
svg { display: block; inline-size: ${size}px; block-size: ${size}px; }
</style></head><body>${faviconSvg}</body></html>`;

const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
try {
    // Everything is local: refuse any request that is not a file or inline data.
    const open = async (width, height, scheme = 'light') => {
        const context = await browser.newContext({
            viewport: { width, height },
            deviceScaleFactor: 1,
            colorScheme: scheme,
            reducedMotion: 'reduce',
        });
        await context.route(/^(?!file:|data:|about:)/, (route) => route.abort());
        return context.newPage();
    };

    // iOS fills the transparent corners of a touch icon with black, so the 180px icon is full bleed tile blue.
    for (const [file, size, background] of [
        ['public/favicon-32.png', 32, 'transparent'],
        ['public/apple-touch-icon.png', 180, '#12304F'],
    ]) {
        const page = await open(size, size);
        await page.setContent(iconPage(size, background));
        await page.screenshot({ path: root(file), omitBackground: background === 'transparent' });
        await page.context().close();
    }

    const share = await open(1200, 630);
    await share.setContent(shareCard);
    await share.evaluate(() => document.fonts.ready);
    await share.screenshot({ path: root('public/portfolio-share.png') });
    await share.context().close();

    const sheet = await open(1280, 800);
    await sheet.goto(pathToFileURL(root('docs/design/brand/logo-sheet.html')).href);
    await sheet.addStyleTag({ content: fontFaces });
    await sheet.evaluate(() => document.fonts.ready);
    await sheet.screenshot({ path: root('docs/design/kharbout-works-logo-concept.png'), fullPage: true });
    await sheet.context().close();
} finally {
    await browser.close();
}
