import { expect, test } from '@playwright/test';

/*
 * M30 number pop-in (src/lib/kw/pop.ts). A figure is set down digit by digit, so the number on
 * screen is the true one at every frame; the digits are wrapped only while they move.
 */

const collectErrors = (page) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    return errors;
};
const skipOpeningTitle = (page) =>
    page.addInitScript(() => {
        try {
            sessionStorage.setItem('kw-film-seen', '1');
        } catch {
            // The title then plays; the figures are far below it.
        }
    });
const jumpTo = (page, y) => page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
/** Every text the figures show from now on, sampled each frame, and the most digits wrapped at once. */
const watchFigures = (page, selector) =>
    page.evaluate((figures) => {
        window.__texts = new Set();
        window.__digits = 0;
        const sample = () => {
            const shown = [...document.querySelectorAll(figures)].map((el) =>
                el.textContent.trim(),
            );
            window.__texts.add(shown.join(' '));
            window.__digits = Math.max(
                window.__digits,
                document.querySelectorAll('.kw-pop__d').length,
            );
            requestAnimationFrame(sample);
        };
        sample();
    }, selector);
/** Figures the pop-in still holds unseen, outside closed tab panels. */
const heldUnseen = (page) =>
    page.evaluate(
        () =>
            [...document.querySelectorAll('[data-pop]')].filter(
                (el) => !el.closest('[hidden]') && getComputedStyle(el).opacity === '0',
            ).length,
    );
async function readDown(page, step = 300) {
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < height; y += step) {
        await jumpTo(page, y);
        await page.waitForTimeout(80);
    }
}

test('the Reach figures are set down digit by digit and never show a number that was not counted', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await skipOpeningTitle(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const figures = page.locator('.cine-reach__grid b');
    await expect(page.locator('html')).toHaveClass(/kw-pop-ready/);
    // Each figure starts where the one before it ended, so the row is one run.
    expect(
        await page
            .locator('.cine-reach__grid li')
            .evaluateAll((items) =>
                items.map((item) => getComputedStyle(item).getPropertyValue('--kw-pop-at').trim()),
            ),
    ).toEqual(['0ms', '220ms', '440ms', '660ms']);

    await watchFigures(page, '.cine-reach__grid b');
    const top = await page
        .locator('.cine-reach')
        .evaluate((el) => el.getBoundingClientRect().top + scrollY);
    await jumpTo(page, top - 60);
    await expect(figures.first()).toHaveClass(/is-in/);
    await expect(figures.last()).toHaveClass(/is-in/);
    // Once the last digit has settled the figures are plain text again.
    await expect(page.locator('.kw-pop__d')).toHaveCount(0);
    await expect(figures).toHaveText(['20', '50', '20', '123']);
    expect(await page.evaluate(() => [...window.__texts])).toEqual(['20 50 20 123']);
    expect(await page.evaluate(() => window.__digits)).toBe(9);
    // Each figure releases its sentence and its link.
    for (const follower of await page.locator('.cine-reach__grid li > :not(b)').all())
        await expect(follower).toHaveCSS('opacity', '1');

    expect(errors).toEqual([]);
});

test('on the Work page the tally, the posters and the project file set their figures down', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/work/');
    await expect(page.locator('html')).toHaveClass(/kw-pop-ready/);
    await expect(page.locator('html')).toHaveClass(/kw-scrub/);

    // A poster's three figures land when it takes the stage, and not before.
    const second = page.locator('[data-poster="2"]');
    await expect(second.locator('[data-pop].is-in')).toHaveCount(0);
    const stage = await page.locator('.wk-run').evaluate((run) => ({
        top: run.getBoundingClientRect().top + scrollY,
        span: run.offsetHeight - innerHeight,
        last: run.querySelectorAll('[data-poster]').length - 1,
    }));
    await jumpTo(page, stage.top + (stage.span * 2.1) / (stage.last + 0.6));
    await expect(second).toHaveClass(/is-on/);
    await expect(second.locator('[data-pop].is-in')).toHaveCount(3);
    await expect(second.locator('.wk-figs dd').first()).toHaveText(/^\s*25\s+of 33\s*$/);

    // Opening another project replays its figures with the short pop.
    await page.locator('#breakdown').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
    await page.locator('#breakdown [role="tab"]').nth(2).click();
    const open = page.locator('#breakdown [role="tabpanel"]:not([hidden])');
    await expect(open.locator('.kw-pop__d').first()).toBeVisible();
    await expect(open.locator('.kw-pop__d')).toHaveCount(0);
    await expect(open.locator('.wk-cut__figures dd').first()).toHaveText('54 of 54');

    // The total lands on the softer spring and only ever reads 1204.
    await watchFigures(page, '.wk-tally h2 b');
    const tally = await page
        .locator('.wk-tally')
        .evaluate((el) => el.getBoundingClientRect().top + scrollY);
    for (let y = tally - 40; y < tally + 1400; y += 200) {
        await jumpTo(page, y);
        await page.waitForTimeout(200);
    }
    await expect(page.locator('.wk-tally h2 b')).toHaveClass(/is-in/);
    await expect(page.locator('.wk-tally h2 span')).toHaveCSS('opacity', '1');
    await expect(page.locator('.wk-tally__rows [data-pop].is-in')).toHaveCount(8);
    await expect(page.locator('.kw-pop__d')).toHaveCount(0);
    expect(await page.evaluate(() => [...window.__texts])).toEqual(['1204']);
    await expect(page.locator('.wk-tally__rows li').first()).toContainText('425 of 1,175');

    expect(errors).toEqual([]);
});

test('on a phone every figure on the Work page has landed once the page is read', async ({
    page,
}) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/work/');
    await expect(page.locator('html')).toHaveClass(/kw-pop-ready/);
    await readDown(page);
    await expect.poll(() => heldUnseen(page)).toBe(0);
    await expect(page.locator('.kw-pop__d')).toHaveCount(0);
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
    ).toBeLessThanOrEqual(0);
});

for (const path of ['/', '/work/']) {
    test(`${path} with reduced motion holds no figure back and wraps none`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(path);
        await expect(page.locator('[data-pop]').first()).toBeAttached();
        await expect(page.locator('html')).not.toHaveClass(/kw-pop-ready/);
        expect(await heldUnseen(page)).toBe(0);
        await readDown(page, 600);
        await expect(page.locator('.kw-pop__d')).toHaveCount(0);
        await expect(page.locator('[data-pop].is-in')).toHaveCount(0);
    });
}

test('a filter pops the result count that changed and leaves the text whole', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/templates/');
    const count = page.locator('.kw-catalogue-count');
    await expect(count).toHaveText('Showing 5 of 5');
    await expect(count).toHaveCSS('opacity', '1');
    await page.locator('[x-on\\:click^="filter("]').nth(1).click();
    await expect(count).toHaveText('Showing 1 of 5');
    // Only the number that changed is wrapped; the total stands still.
    await expect(count.locator('.kw-pop__d')).toHaveText(['1']);

    await page.goto('/vault/');
    const kits = page.locator('[data-results-count]');
    await expect(kits).toHaveText('20 kits');
    await page.locator('.kw-filterbar .kw-chip[aria-pressed="false"]').first().click();
    await expect(kits).toHaveText(/^\d+ of 20 kits$/);
    await expect(kits.locator('.kw-pop__d').first()).toBeAttached();

    expect(errors).toEqual([]);
});
