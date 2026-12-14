import { expect, test } from '@playwright/test';

// What each Livewire page downloads: the home film's files load on the home page only.

/** Every address the page asked for, in order, without its query. */
const record = (page) => {
    const asked = [];
    page.on('request', (request) => asked.push(request.url().split('?')[0]));
    return asked;
};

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
