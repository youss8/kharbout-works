import { expect, test } from '@playwright/test';

/*
 * M33 icon swap (src/lib/kw/iconswap.ts, `.kw-iconswap`). An icon that stands for a state changes
 * with it, in a square that never changes size: a copy button answers on the button that was
 * pressed, the theme sweep opens from the switch's rim, and the drawer's close button stands on the
 * menu button that opened it.
 */

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

const box = async (locator) => {
    const b = await locator.boundingBox();
    return {
        x: Math.round(b.x),
        y: Math.round(b.y),
        w: Math.round(b.width),
        h: Math.round(b.height),
    };
};
/** Which of a pair's two icons can be seen, once its transitions have run. */
const shown = (pair) =>
    pair.evaluate(async (el) => {
        await Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished));
        return [...el.children].map((icon) => getComputedStyle(icon).opacity);
    });

test('a copied file is confirmed on the button that was pressed, inside the screen', async ({
    page,
}) => {
    await page.goto('/vault/source/status-tone-vocabulary/alpine/');
    const button = page.locator('[data-copy-file]').last();
    const pair = button.locator('.kw-iconswap');
    const label = button.locator('[data-label]');
    await button.scrollIntoViewIfNeeded();
    await expect(label).toHaveText('Copy file');
    expect(await shown(pair)).toEqual(['1', '0']);
    const before = await box(button);
    const icon = await box(pair);

    await button.click();
    await expect(pair).toHaveAttribute('data-icon', 'b');
    await expect(label).toHaveText('Copied');
    await expect(button).toBeInViewport({ ratio: 1 });
    expect(await shown(pair)).toEqual(['0', '1']);
    expect(await box(button)).toEqual(before);
    expect(await box(pair)).toEqual(icon);
    // The status line is the announcement, not the confirmation the reader looks for.
    const status = page.locator('[data-source-reader] .feedback');
    await expect(status).toHaveText('Source copied.');
    await expect(status).toHaveClass(/\bkw-sr\b/);
    // No other file's button answered.
    await expect(page.locator('[data-copy-file] .kw-iconswap[data-icon]')).toHaveCount(1);

    await expect(label).toHaveText('Copy file', { timeout: 4000 });
    await expect(pair).not.toHaveAttribute('data-icon', 'b');
    expect(await shown(pair)).toEqual(['1', '0']);
    expect(await box(button)).toEqual(before);
});

test('the export bar ticks the button that was pressed and no other', async ({ page }) => {
    await page.goto('/templates/');
    const bar = page.locator('asset-export').filter({ visible: true }).first();
    await bar.scrollIntoViewIfNeeded();
    const buttons = bar.locator('.export-actions button');
    await expect(bar.locator('.export-actions button .kw-iconswap')).toHaveCount(
        await buttons.count(),
    );
    const raw = bar.getByRole('button', { name: 'Copy raw Markdown' });
    // The page may still be settling its scroll, so the button's size is what is compared.
    const size = async () => (({ w, h }) => ({ w, h }))(await box(raw));
    const before = await size();

    await raw.click();
    await expect(raw.locator('.kw-iconswap')).toHaveAttribute('data-icon', 'b');
    await expect(bar.locator('.kw-iconswap[data-icon]')).toHaveCount(1);
    await expect(bar.getByRole('status')).toHaveText('Copied to clipboard.');
    expect(await size()).toEqual(before);
    await expect(bar.locator('.kw-iconswap[data-icon]')).toHaveCount(0, { timeout: 4000 });

    const download = bar.getByRole('button', { name: 'Download .md' });
    const saved = page.waitForEvent('download');
    await download.click();
    await saved;
    await expect(download.locator('.kw-iconswap')).toHaveAttribute('data-icon', 'b');
});

test('a skill guide copies with the same button', async ({ page }) => {
    await page.goto('/claude-code-skills/design-design-critique/');
    const button = page.locator('#copy');
    await button.scrollIntoViewIfNeeded();
    await button.click();
    await expect(button.locator('[data-label]')).toHaveText('Copied');
    await expect(button.locator('.kw-iconswap')).toHaveAttribute('data-icon', 'b');
    await expect(page.locator('#copy-status')).toHaveClass(/\bkw-sr\b/);
    await expect(button.locator('[data-label]')).toHaveText('Copy example', { timeout: 4000 });
});

test('the theme sweep opens from the rim of the switch', async ({ page }) => {
    await page.goto('/approach/');
    const theme = page.locator('[data-theme-toggle]');
    await theme.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const radius = await page.evaluate(() =>
        document.documentElement.style.getPropertyValue('--kw-sweep-r'),
    );
    expect(radius).toBe('25px');
    await expect(theme.locator('.kw-themeswitch__moon')).toHaveCSS('opacity', '1');
    await expect(theme.locator('.kw-themeswitch__sun')).toHaveCSS('opacity', '0');
});

test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('the menu button stays on its spot and shows the close mark while the navigation is open', async ({
        page,
    }) => {
        await page.goto('/approach/');
        const open = page.locator('[data-menu-open]');
        const fold = page.locator('#mobile-nav');
        const spot = await box(open);
        expect(await shown(open.locator('.kw-iconswap'))).toEqual(['1', '0']);

        await open.click();
        await expect(open).toHaveAttribute('aria-expanded', 'true');
        await expect(open.locator('.kw-iconswap')).toHaveAttribute('data-icon', 'b');
        await page.evaluate(() =>
            Promise.allSettled(document.getAnimations().map((a) => a.finished)),
        );
        expect(await box(open)).toEqual(spot);
        expect(await shown(open.locator('.kw-iconswap'))).toEqual(['0', '1']);
        // M35: the panel's top trailing corner is the bar's, and the bar's contents lie over it.
        const [bar, panel] = await Promise.all([box(page.locator('.kw-header__bar')), box(fold)]);
        expect(panel.y).toBe(bar.y);
        expect(panel.x + panel.w).toBe(bar.x + bar.w);
        await expect(page.locator('.kw-header .kw-brand')).toBeVisible();

        await open.click();
        await expect(open).toHaveAttribute('aria-expanded', 'false');
        await expect(open.locator('.kw-iconswap')).not.toHaveAttribute('data-icon', 'b');
        await expect(fold).toBeHidden();
        expect(await shown(open.locator('.kw-iconswap'))).toEqual(['1', '0']);
    });
});

test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('the icon simply changes', async ({ page }) => {
        await page.goto('/vault/source/status-tone-vocabulary/alpine/');
        const button = page.locator('[data-copy-file]').first();
        const durations = await button
            .locator('.kw-iconswap > *')
            .evaluateAll((icons) => icons.map((icon) => getComputedStyle(icon).transitionDuration));
        expect(durations.every((d) => d.split(',').every((part) => part.trim() === '0s'))).toBe(
            true,
        );
        await button.click();
        await expect(button.locator('.kw-iconswap')).toHaveAttribute('data-icon', 'b');
        await expect(button.locator('[data-label]')).toHaveText('Copied');
    });
});
