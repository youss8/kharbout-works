import { expect, test } from '@playwright/test';

/* M35 fold-out: the navigation opens out of the menu button below 1024px, and a page-level select
   opens into its own list where the browser can style one. */

const rect = (locator) =>
    locator.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return {
            x: Math.round(r.x),
            y: Math.round(r.y),
            w: Math.round(r.width),
            h: Math.round(r.height),
        };
    });
const settled = (page) =>
    page.evaluate(() =>
        Promise.allSettled(
            document
                .getAnimations()
                .filter((a) => a instanceof CSSTransition)
                .map((a) => a.finished),
        ),
    );

for (const width of [768, 1023]) {
    test(`at ${width}px the navigation is a panel under the menu button and the bar stays in place`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height: 768 });
        await page.goto('/approach/');
        const button = page.getByRole('button', { name: 'Navigation', exact: true });
        const bar = page.locator('.kw-header__bar');
        const fold = page.locator('#mobile-nav');
        const spot = await rect(button);
        const barBox = await rect(bar);
        await expect(fold).toBeHidden();

        await button.click();
        await settled(page);
        expect(await rect(button)).toEqual(spot);
        expect(await rect(bar)).toEqual(barBox);
        const panel = await rect(fold);
        expect(panel.w).toBe(352);
        // Its top trailing corner is the bar's own (the bar's width is fractional at some widths).
        const corner = await page.evaluate(() => {
            const b = document.querySelector('.kw-header__bar').getBoundingClientRect();
            const p = document.querySelector('#mobile-nav').getBoundingClientRect();
            return [Math.abs(b.right - p.right), Math.abs(b.top - p.top)];
        });
        expect(Math.max(...corner)).toBeLessThan(0.5);
        // The bar's contents lie over the panel and still answer.
        await expect(page.locator('.kw-header .kw-brand')).toBeVisible();
        await expect(page.locator('.kw-header .kw-inkwell__btn')).toBeVisible();
        const links = fold.getByRole('link');
        await expect(links).toHaveCount(5);
        await expect(links.first()).toHaveCSS('opacity', '1');
        // Nothing is blurred and the page does not gain a sideways scroll.
        expect(
            await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        ).toBeLessThanOrEqual(0);

        // Tab moves into the links; tabbing past the last one closes the panel behind the reader.
        await button.focus();
        await page.keyboard.press('Tab');
        await expect(links.first()).toBeFocused();
        for (let i = 0; i < 5; i += 1) await page.keyboard.press('Tab');
        await expect(button).toHaveAttribute('aria-expanded', 'false');
        await expect(fold).toBeHidden();
    });
}

test('from 1024px there is no menu button and no panel', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/approach/');
    await expect(page.locator('[data-menu-open]')).toBeHidden();
    await expect(page.locator('#mobile-nav')).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Primary navigation' })).toBeVisible();
});

test('widening the screen past 1023px closes an open navigation', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 768 });
    await page.goto('/approach/');
    const button = page.locator('[data-menu-open]');
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.setViewportSize({ width: 1200, height: 768 });
    await expect(page.locator('[data-kw-head]')).not.toHaveAttribute('data-nav-open', '');
});

test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } });

    test('the navigation is simply open or closed', async ({ page }) => {
        await page.goto('/approach/');
        const fold = page.locator('#mobile-nav');
        expect(await fold.evaluate((el) => getComputedStyle(el).transitionDuration)).toMatch(
            /^0s(, 0s)*$/,
        );
        await page.locator('[data-menu-open]').click();
        await expect(fold.getByRole('link').last()).toHaveCSS('opacity', '1');
    });
});

test('a page-level select opens into its own list, and a Lab select stays native', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/claude-code-skills/');
    const styled = await page.evaluate(
        () =>
            CSS.supports('appearance', 'base-select') &&
            matchMedia('(hover: hover) and (pointer: fine)').matches,
    );
    test.skip(!styled, 'this browser draws its own select list');
    const select = page.locator('#agent-select');
    await select.scrollIntoViewIfNeeded();
    await expect(select).toHaveCSS('appearance', 'base-select');
    const field = await rect(select);
    await select.click();
    await settled(page);
    // The first row stands exactly where the field's value stood, and the list opens downward.
    const first = await rect(select.locator('option').first());
    expect(first).toEqual(field);
    const third = await rect(select.locator('option').nth(2));
    expect(third.y).toBeGreaterThan(field.y);
    expect(third.h).toBe(44);
    // It is still a real select: the keyboard chooses, and the page's filter answers.
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(select).not.toHaveValue('');
    expect(await rect(select)).toEqual(field);

    await page.goto('/lab/');
    for (const appearance of await page
        .locator('.kw-lab__demo .kw-select')
        .evaluateAll((all) => all.map((el) => getComputedStyle(el).appearance)))
        expect(appearance).not.toBe('base-select');
});
