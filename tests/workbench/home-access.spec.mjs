import { expect, test } from '@playwright/test';

test('if the motion bundle never arrives, the opening title clears itself and the poster works', async ({
    page,
}) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    let release;
    const pending = new Promise((resolve) => {
        release = resolve;
    });
    await page.route(/\/(portrait\.webp|film-scenes[^/]*\.js)$/, async (route) => {
        await pending;
        await route.continue();
    });
    try {
        await page.goto('/', { waitUntil: 'domcontentloaded' });
        // The opening title waits for the film script, and its CSS fallback lifts it after 4s.
        await expect(page.locator('.cine-pre')).toBeVisible();
        await expect(page.locator('.cine-pre')).toBeHidden({ timeout: 8000 });
        await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
        await expect(page.locator('.cine-hero__actions')).toHaveCSS('opacity', '1');
        await page.locator('.cine-hero__more').click({ trial: true });
        await page.locator('.cine-hero__go').click();
        await expect(page).toHaveURL(/\/#work$/);
        await expect(page.locator('#work')).toBeFocused();
    } finally {
        release();
        await page.waitForLoadState('load');
    }
});

test('a fresh Work link lands and stays on the focused reel after pinning', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/#work');
    const work = page.locator('#work');
    await expect(work).toHaveClass(/is-driven/);
    await expect(work).toBeFocused();
    await expect(work).toBeInViewport({ ratio: 0.5 });
    await expect(page.locator('.cine-hero')).not.toHaveClass(/is-live/);
    await expect(page.locator('[data-cine-next]')).toBeHidden();
});

for (const [width, reducedMotion] of [
    [390, 'no-preference'],
    [1440, 'reduce'],
    [3840, 'reduce'],
]) {
    test(`the native work reel follows keys and each snap at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.emulateMedia({ reducedMotion });
        await page.goto('/#work');
        const prev = page.getByRole('button', { name: 'Previous card' });
        const next = page.getByRole('button', { name: 'Next card' });
        const number = page.locator('[data-cine-work-no]');
        await expect(prev).toBeDisabled();
        await expect(number).toHaveText('01');
        await next.press('Enter');
        await expect(number).toHaveText('02');
        await expect(next).toBeFocused();
        const cards = page.locator('#work-cards .cine-card');
        for (let i = 2; i < 7; i++) {
            await cards.nth(i).evaluate((card) =>
                card.scrollIntoView({
                    inline: 'center',
                    block: 'nearest',
                    behavior: 'instant',
                }),
            );
            await expect(number).toHaveText(String(Math.min(i + 1, 6)).padStart(2, '0'));
        }
        await expect(next).toBeDisabled();
        await prev.press('Enter');
        await expect(next).toBeEnabled();
        await expect(prev).toBeFocused();
    });
}
