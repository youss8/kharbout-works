import { expect, test } from '@playwright/test';

for (const slug of ['01-it-ops-helpdesk', '02-hr-lifecycle-crm', '03-portfolio-kpi-engine']) {
    test(`${slug} keeps the case text and screen readable on wide monitors`, async ({ page }) => {
        for (const reducedMotion of ['reduce', 'no-preference']) {
            await page.emulateMedia({ reducedMotion });
            await page.setViewportSize({ width: 3840, height: 2160 });
            await page.goto('/systems/' + slug + '/');
            await page.evaluate(() => document.fonts.ready);
            const cut = page.locator('.cs-cut');
            const image = cut.locator('.cs-cut__screen img');
            for (const width of [3840, 2560, 1440]) {
                await page.setViewportSize({ width, height: (width * 9) / 16 });
                await cut.evaluate((section) => {
                    const start = section.getBoundingClientRect().top + scrollY;
                    const travel = Math.max(0, section.offsetHeight - innerHeight);
                    window.scrollTo({ top: start + travel * 0.85, behavior: 'instant' });
                });
                if (reducedMotion === 'reduce') {
                    const gap = await cut
                        .locator('.cs-cut__line span')
                        .evaluateAll(
                            ([first, second]) =>
                                second.getBoundingClientRect().left -
                                first.getBoundingClientRect().right,
                        );
                    expect(gap).toBeGreaterThanOrEqual(0);
                } else {
                    await expect(cut).toHaveAttribute('data-step', '2');
                    await expect(cut.locator('.cs-cut__line--second')).toHaveCSS('opacity', '1');
                }
                expect((await image.boundingBox()).width).toBeGreaterThan(600);
            }
        }
    });
}
