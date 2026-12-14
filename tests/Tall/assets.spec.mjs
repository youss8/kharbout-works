import { expect, test } from '@playwright/test';

// What each Livewire page downloads: the two preloaded fonts, and the home film's files on the home page only.

/** Every address the page asked for, in order, without its query. */
const record = (page) => {
    const asked = [];
    page.on('request', (request) => asked.push(request.url().split('?')[0]));
    return asked;
};

const fontPreloads = (page) =>
    page.locator('head link[rel="preload"][as="font"]').evaluateAll((links) =>
        links.map((link) => ({
            url: link.href.split('?')[0],
            type: link.type,
            cors: link.crossOrigin,
        })),
    );

for (const path of ['/', '/workbench']) {
    test(`${path} preloads the display and body fonts and downloads each once`, async ({
        page,
        request,
    }) => {
        const asked = record(page);
        await page.goto(path, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);

        const preloads = await fontPreloads(page);
        expect(preloads.map((font) => font.url.split('/').pop())).toEqual([
            expect.stringMatching(/^bricolage-grotesque-latin-wdth-normal[-.\w]*\.woff2$/),
            expect.stringMatching(/^atkinson-hyperlegible-next-latin-400-normal[-.\w]*\.woff2$/),
        ]);
        for (const font of preloads) {
            expect(font).toMatchObject({ type: 'font/woff2', cors: 'anonymous' });
            expect((await request.get(font.url)).status()).toBe(200);
            // The stylesheet's @font-face rule used the preloaded copy: one request, not two.
            expect(asked.filter((url) => url === font.url)).toHaveLength(1);
        }
        // Both faces are in use, so neither preload was for nothing.
        expect(
            await page.evaluate(() =>
                [
                    '700 1rem "Bricolage Grotesque Variable"',
                    '400 1rem "Atkinson Hyperlegible Next"',
                ].map((font) => document.fonts.check(font)),
            ),
        ).toEqual([true, true]);
        // No font is fetched twice under two names either.
        const fonts = asked.filter((url) => /\.woff2?$/.test(url));
        expect(new Set(fonts).size).toBe(fonts.length);
    });
}

test('the film’s stylesheet and script load on the home page only', async ({ page }) => {
    // The home entry's stylesheet: /build/assets/home-<hash>.css when built, /resources/css/home.css from the dev server.
    const filmSheets = () => page.locator('head link[rel="stylesheet"][href*="/home"]').count();

    let asked = record(page);
    await page.goto('/', { waitUntil: 'networkidle' });
    expect(await filmSheets()).toBe(1);
    // The scene script is asked for once, by the shared script, and builds the film.
    expect(asked.filter((url) => /film-scenes/.test(url))).toHaveLength(1);
    await expect(page.locator('.pin-spacer > #work')).toBeAttached();
    // The title card stands as film.css draws it: the tile is the portrait's signal ground.
    await expect(page.locator('.cine-hero__tile')).toHaveCSS('position', 'absolute');

    for (const path of ['/workbench', '/no-such-page']) {
        asked = record(page);
        await page.goto(path, { waitUntil: 'networkidle' });
        expect(await filmSheets(), path).toBe(0);
        expect(
            asked.filter((url) => /film-scenes|\/home[-.\w]*\.css/.test(url)),
            path,
        ).toEqual([]);
        // Without the film's stylesheet a film class has no style to take.
        expect(
            await page.evaluate(() => {
                const probe = document.body.appendChild(document.createElement('i'));
                probe.className = 'cine-hero__tile';
                const position = getComputedStyle(probe).position;
                probe.remove();
                return position;
            }),
            path,
        ).toBe('static');
    }
});
