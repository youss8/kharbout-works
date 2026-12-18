import { expect, test } from '@playwright/test';

/*
 * M3 headline rise and M19 heading rise on reading (src/lib/kw/rise.ts, wrapPageTitle in
 * src/lib/kw/pure.ts, src/middleware.ts). A page title leaves the build with its words wrapped and
 * rises from the first paint; a [data-rise] heading rises line by line when it is reached. Both are
 * wrapped only while they move: once the last word lands the heading is plain text again.
 */

test.use({ viewport: { width: 1440, height: 900 } });

test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
        try {
            sessionStorage.setItem('kw-film-seen', '1');
        } catch {
            // The opening title then plays; nothing here depends on it.
        }
    });
});

const WORK_TITLE = 'Ten projects and the best work in each';
const text = (locator) => locator.evaluate((el) => el.textContent.replace(/\s+/g, ' ').trim());
const jumpTo = (page, y) => page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
const toFoot = (page) =>
    page.evaluate(() =>
        scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
    );
/** Bring an element to the middle of the window, without the page's smooth scrolling. */
const toMiddle = (locator) =>
    locator.evaluate((el) => {
        const box = el.getBoundingClientRect();
        scrollTo({
            top: scrollY + box.top + box.height / 2 - innerHeight / 2,
            behavior: 'instant',
        });
    });
const mainTitle = async (page, path) => {
    const body = await (await page.request.get(path)).text();
    return body.match(/<main\b[\s\S]*?(<h1\b[^>]*>[\s\S]*?<\/h1>)/)?.[1] ?? '';
};

test('a built page carries its title already wrapped, and the home name is left alone', async ({
    page,
}) => {
    for (const path of ['/work/', '/vault/']) {
        const h1 = await mainTitle(page, path);
        const open = h1.match(/^<h1\b[^>]*>/)[0];
        expect(open, path).toMatch(/class="[^"]*\bkw-rise\b/);
        const words = h1.match(/<i class="kw-w"><i style="--i:\d+">/g) ?? [];
        expect(words.length, path).toBeGreaterThan(0);
        expect(open, path).toContain(`--n:${words.length}`);
    }
    const home = (await mainTitle(page, '/')).match(/^<h1\b[^>]*>/)[0];
    expect(home).toMatch(/\bkw-split-ready\b/);
    expect(home).not.toMatch(/\bkw-rise\b/);
});

test('a title is plain text again once its words have landed', async ({ page, browserName }) => {
    await page.goto('/work/');
    const title = page.locator('main h1').first();
    await expect(title).toContainClass('kw-risen', { timeout: 5000 });
    await expect(title).not.toContainClass('kw-rise');
    await expect(title.locator('.kw-w')).toHaveCount(0);
    expect(await text(title)).toBe(WORK_TITLE);
    await expect(title.locator('.kw-mark')).toHaveCount(1);
    await expect(title.locator('.kw-mark')).toHaveText('the best work');

    // Find-in-page matches across words only when they are one run of text.
    if (browserName === 'chromium') {
        expect(await page.evaluate(() => window.find('Ten projects'))).toBe(true);
    }
});

test('a title is never shown plain and then taken away to be raised', async ({
    page,
    browserName,
}) => {
    test.skip(browserName !== 'chromium', 'CPU throttling needs the Chromium protocol');
    const cdp = await page.context().newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await page.addInitScript(() => {
        window.__titleFrames = [];
        const started = performance.now();
        const sample = () => {
            const h1 = document.querySelector('main h1');
            if (h1) {
                window.__titleFrames.push(
                    h1.classList.contains('kw-rise') || h1.classList.contains('kw-risen'),
                );
            }
            if (performance.now() - started < 2500) requestAnimationFrame(sample);
            else window.__titleDone = true;
        };
        requestAnimationFrame(sample);
    });
    await page.goto('/work/');
    await page.waitForFunction(() => window.__titleDone === true, null, { timeout: 15000 });
    const frames = await page.evaluate(() => window.__titleFrames);
    expect(frames.length).toBeGreaterThan(0);
    expect(frames.filter((ok) => !ok)).toHaveLength(0);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
});

test('a section heading rises line by line and ends as plain text', async ({ page }) => {
    // Snapshot the line of every word at the moment the heading is started.
    await page.addInitScript(() => {
        new MutationObserver((records) => {
            for (const { target } of records) {
                if (target.id !== 'dev-feature-title' || window.__lines) continue;
                if (!target.classList.contains('is-in')) continue;
                window.__lines = [...target.querySelectorAll('.kw-w > i')].map((word) =>
                    word.style.getPropertyValue('--l'),
                );
            }
        }).observe(document, { attributes: true, attributeFilter: ['class'], subtree: true });
    });
    await page.goto('/developer/');
    const heading = page.locator('#dev-feature-title');
    await toMiddle(heading);
    await expect(heading).toContainClass('is-in');
    const lines = await page.evaluate(() => window.__lines);
    expect(lines.length).toBeGreaterThan(0);
    expect(new Set(lines).has('0')).toBe(true);
    expect(new Set(lines).has('1')).toBe(true);

    await expect(heading.locator('.kw-w')).toHaveCount(0, { timeout: 4000 });
    expect(await text(heading)).toBe('Two reviewers. One approval.');
    await expect(heading.locator(':scope > span')).not.toHaveCount(0);
});

test('a section head with a rising heading fades its other parts, not itself', async ({ page }) => {
    await page.goto('/developer/');
    const head = page.locator('.kw-sechead').filter({ hasText: 'Test, compare and install' });
    await expect(head).toHaveCount(1);
    await expect(head.locator('.kw-reveal')).not.toHaveCount(0);
    await expect(head).not.toContainClass('kw-reveal');
    await expect(head.locator('[data-rise]')).not.toContainClass('kw-reveal');
});

test('the footer line does not start while the page still covers it', async ({ page }) => {
    await page.goto('/vault/');
    const line = page.locator('.kw-footer__line[data-rise]');
    await expect(line.locator('.kw-w')).not.toHaveCount(0);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y <= height; y += 200) {
        await jumpTo(page, y);
        const state = await page.evaluate(async () => {
            // The script checks on the frame after a scroll, so read on the one after that.
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
            const el = document.querySelector('.kw-footer__line[data-rise]');
            const box = el.getBoundingClientRect();
            return {
                covered: document.querySelector('main').getBoundingClientRect().bottom > box.bottom,
                started: el.classList.contains('is-in'),
            };
        });
        if (state.covered) expect(state.started, `started under the page at ${y}px`).toBe(false);
    }
    await toFoot(page);
    await expect(line).toContainClass('is-in');
    await expect(line.locator('.kw-w')).toHaveCount(0, { timeout: 4000 });
    await expect(line).toBeVisible();
});

test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('nothing is wrapped to wait and every heading is simply there', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto('/developer/');
        const headings = page.locator('[data-rise]');
        await expect(headings.first()).toContainClass('is-in');
        await expect(page.locator('[data-rise]:not(.is-in)')).toHaveCount(0);
        await expect(page.locator('[data-rise] .kw-w')).toHaveCount(0);

        await page.goto('/work/');
        const title = page.locator('main h1').first();
        await expect(title.locator('.kw-w')).toHaveCount(0);
        expect(await text(title)).toBe(WORK_TITLE);
    });
});

test('a heading takes the same room while it waits as after it has landed', async ({ page }) => {
    await page.goto('/work/');
    const heading = page.locator('#map-h');
    await expect(heading.locator('.kw-w')).not.toHaveCount(0);
    // Top is read from the layout, so a fade that is still moving a parent does not count as a shift.
    const measure = () =>
        heading.evaluate(async (el) => {
            await document.fonts.ready;
            let top = 0;
            for (let node = el; node; node = node.offsetParent) top += node.offsetTop;
            return { top, height: el.getBoundingClientRect().height };
        });
    const waiting = await measure();

    await toMiddle(heading);
    await expect(heading).toContainClass('is-in');
    await expect(heading.locator('.kw-w')).toHaveCount(0, { timeout: 4000 });
    const landed = await measure();
    expect(Math.abs(landed.height - waiting.height)).toBeLessThanOrEqual(1);
    expect(Math.abs(landed.top - waiting.top)).toBeLessThanOrEqual(1);
});
