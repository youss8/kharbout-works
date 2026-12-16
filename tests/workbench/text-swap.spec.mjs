import { expect, test } from '@playwright/test';

/*
 * M31 text swap (src/lib/kw/swap.ts). A label that changes in place is swapped: the part that
 * changed leaves while its replacement arrives, the element's text is the new label from the first
 * frame, and the box round a button never changes width. The spans exist only while they move.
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
            // The title then plays; the reel is far below it.
        }
    });
const jumpTo = (page, y) => page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), y);
const toFoot = (page) =>
    page.evaluate(() =>
        scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
    );
/** Every text and width an element shows from now on, sampled each frame. */
const watch = (page, selector) =>
    page.evaluate((target) => {
        const el = document.querySelector(target);
        window.__texts = new Set();
        window.__widths = new Set();
        const sample = () => {
            window.__texts.add(el.textContent.trim());
            window.__widths.add(Math.round(el.getBoundingClientRect().width));
            requestAnimationFrame(sample);
        };
        sample();
    }, selector);
/** The swap an element is in the middle of: its direction, what holds and what leaves. */
const swapOf = (locator) =>
    locator.evaluate((el) => {
        const wrap = el.querySelector('.kw-swap');
        return (
            wrap && {
                dir: wrap.style.getPropertyValue('--kw-swap-dir').trim(),
                keep: el.querySelector('.kw-swap__keep')?.textContent ?? '',
                leaving: el.querySelector('.kw-swap__out')?.dataset.text ?? '',
                hidden: el.querySelector('.kw-swap__out')?.getAttribute('aria-hidden') ?? '',
            }
        );
    });

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('the footer button swaps to its confirmation and back without changing width', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await page.goto('/approach/');
    await toFoot(page);
    const button = page.locator('.kw-footer [data-copy-text]');
    await expect(button).toHaveText('Copy email');
    await watch(page, '.kw-footer [data-copy-text]');
    // Each swap the button makes, by its direction.
    await button.evaluate((el) => {
        window.__dirs = [];
        new MutationObserver(() => {
            const wrap = el.querySelector('.kw-swap');
            if (wrap) window.__dirs.push(wrap.style.getPropertyValue('--kw-swap-dir').trim());
        }).observe(el, { childList: true });
    });

    await button.click();
    // “Cop” holds, “y email” leaves for the eye only, and the text is the new label at once.
    await expect(button).toHaveText('Copied');
    expect(await swapOf(button)).toEqual({
        dir: '1',
        keep: 'Cop',
        leaving: 'y email',
        hidden: 'true',
    });
    // The spans go once it has settled, and the label comes back the other way after two seconds.
    await expect(button.locator('.kw-swap')).toHaveCount(0);
    await expect(button).toHaveText('Copy email');
    await expect(button.locator('.kw-swap')).toHaveCount(0);

    expect(await page.evaluate(() => window.__dirs)).toEqual(['1', '-1']);
    expect(await page.evaluate(() => [...window.__texts])).toEqual(['Copy email', 'Copied']);
    expect(await page.evaluate(() => window.__widths.size)).toBe(1);
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('@');
    expect(errors).toEqual([]);
});

test('with reduced motion the label simply changes, in a box that is still held', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/approach/');
    await toFoot(page);
    const button = page.locator('.kw-footer [data-copy-text]');
    const width = (await button.boundingBox()).width;
    await button.click();
    await expect(button).toHaveText('Copied');
    await expect(button.locator('.kw-swap')).toHaveCount(0);
    expect((await button.boundingBox()).width).toBe(width);
});

test('a key of the project file swaps the head from the project that was open', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await page.goto('/work/#breakdown');
    const tabs = page.locator('.wk-cut [role="tab"]');
    const open = page.locator('.wk-cut__panel:not([hidden])');
    await expect(open.locator('h3')).toHaveText('Funding and results tracking platform');

    await tabs.nth(6).click();
    // The new name is the heading's text at once; the old one is drawn for the eye only.
    await expect(open.locator('h3')).toHaveText('Kaldan Scouts, a group management app');
    expect(await swapOf(open.locator('.wk-cut__no'))).toEqual({
        dir: '1',
        keep: '0',
        leaving: '1',
        hidden: 'true',
    });
    expect(await swapOf(open.locator('h3'))).toMatchObject({
        dir: '1',
        leaving: 'Funding and results tracking platform',
    });
    // The head stands still: only the sections under it rise in.
    await expect(open.locator('.wk-cut__who')).toHaveCSS('opacity', '1');
    await expect(open.locator('.kw-swap')).toHaveCount(0);
    await expect(open.locator('.wk-cut__no')).toHaveText('07');

    // An earlier project, reached with the keyboard, comes down from above.
    await tabs.nth(6).press('ArrowLeft');
    await expect(open.locator('.wk-cut__no')).toHaveText('06');
    expect(await swapOf(open.locator('.wk-cut__no'))).toMatchObject({ dir: '-1', keep: '0' });
    await expect(open.locator('.kw-swap')).toHaveCount(0);

    expect(errors).toEqual([]);
});

test('the reel counter rolls up going forward and down going back', async ({ page }) => {
    const errors = collectErrors(page);
    await skipOpeningTitle(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const number = page.locator('[data-cine-work-no]');
    await expect(number).toHaveText('01');
    await expect(
        page.locator('.cine-work.is-driven, .pin-spacer .cine-work').first(),
    ).toBeAttached();
    const top = await page.evaluate(
        () => document.querySelector('.cine-work').getBoundingClientRect().top + scrollY,
    );
    await page.evaluate(() => {
        const el = document.querySelector('[data-cine-work-no]');
        window.__swaps = [];
        new MutationObserver(() => {
            const wrap = el.querySelector('.kw-swap');
            if (!wrap) return;
            window.__swaps.push(
                [
                    el.textContent,
                    wrap.style.getPropertyValue('--kw-swap-dir').trim(),
                    el.querySelector('.kw-swap__keep')?.textContent,
                ].join(' '),
            );
        }).observe(el, { childList: true });
    });

    await jumpTo(page, top + 1400);
    await expect(number).toHaveText('02');
    await jumpTo(page, top + 200);
    await expect(number).toHaveText('01');
    await expect(number.locator('.kw-swap')).toHaveCount(0);
    // Each swap: the number shown, its direction and the digit that held.
    expect(await page.evaluate(() => window.__swaps)).toEqual(['02 1 0', '01 -1 0']);

    expect(errors).toEqual([]);
});

test('the Vault swaps its order label, and only the words of the count that changed rise in', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await page.goto('/vault/');
    const order = page.locator('[data-results-order]');
    const count = page.locator('[data-results-count]');
    await expect(order).toHaveText('flagship kits first');

    await page.locator('#vault-order').evaluate((select) => {
        select.value = 'catalogue';
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await expect(order).toHaveText('in catalogue order');
    expect(await swapOf(order)).toMatchObject({ keep: '', leaving: 'flagship kits first' });
    await expect(order.locator('.kw-swap')).toHaveCount(0);

    // “20 kits” becomes “1 of 20 kits”: the numbers pop (M30) and the new words rise in (M31).
    await page.locator('#vault-query').fill('pdf');
    await expect(count).toHaveText(/^\d+ of 20 kits$/);
    await expect(count.locator('.kw-swap__in').first()).toHaveText(' of ');
    // Another word, the same sentence: the number changes and the words stay still.
    await page.locator('#vault-query').fill('grid');
    await expect(count).toHaveText(/^\d+ of 20 kits$/);
    await expect(count.locator('.kw-swap__in')).toHaveCount(0);

    expect(errors).toEqual([]);
});
