import { expect, test } from '@playwright/test';

for (const path of ['/systems/', '/proof/', '/workbench/']) {
    test(path + ' reserves the first screen and keeps the footer reachable', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.goto(path);
        await expect(page.locator('link[rel="preload"][as="font"][crossorigin]')).toHaveCount(2);
        await page.evaluate(() => document.fonts.ready);
        const footer = page.locator('.kw-footer');
        await expect(footer).not.toHaveCSS('position', 'sticky');
        await page.evaluate(() => {
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
        });
        await expect(footer).toBeInViewport();
        await expect(footer).toHaveClass(/kw-footer--near/);
    });
}
