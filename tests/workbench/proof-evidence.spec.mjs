import { expect, test } from '@playwright/test';

test('Proof labels the approval simulation and keeps both ways to verify it', async ({ page }) => {
    await page.goto('/proof/');
    const panel = page.locator('#proof-race');
    await expect(page.locator('.pf-claim').first()).toContainText('recorded Laravel test');
    await expect(panel.locator('.kw-deck__copy')).toContainText('browser simulation');
    const simulation = panel.getByRole('group', { name: 'Browser simulation' });
    await expect(simulation.locator('.kw-evidence')).toHaveText('Browser simulation');
    await expect(panel.getByRole('link', { name: 'Replay the recorded run' })).toHaveAttribute(
        'href',
        '/developer/request-trace/',
    );
    await expect(panel.getByRole('link', { name: 'Download the app and tests' })).toHaveAttribute(
        'href',
        '/developer/kharbout-approval-api.zip',
    );
    await simulation.locator('[data-lane="b"]').click();
    await simulation.locator('[data-lane="a"]').click();
    await expect(simulation.locator('[data-out="b"]')).toHaveAttribute('data-status', '200');
    await expect(simulation.locator('[data-out="a"]')).toHaveAttribute('data-status', '409');
    await simulation.getByRole('button', { name: 'Reset' }).click();
    await expect(simulation.locator('[data-out]')).toHaveText(['Waiting', 'Waiting']);
});

test('Proof follows keyboard focus and returns to scroll progress on blur', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/proof/');
    const stage = page.locator('.pf-run');
    const claims = stage.locator('.pf-claim');
    const count = stage.locator('.pf-run__count b:visible');
    await expect(count).toHaveText('01');
    await claims.first().getByRole('link').focus();
    let previous = 0;
    for (const index of [0, 1, 2, 3, 2, 1]) {
        if (index !== previous) await page.keyboard.press(index > previous ? 'Tab' : 'Shift+Tab');
        previous = index;
        const claim = claims.nth(index);
        await expect(claim.getByRole('link')).toBeFocused();
        await expect(count).toHaveText(String(index + 1).padStart(2, '0'));
        await expect(claim.locator('.pf-term li').last()).toHaveCSS('opacity', '1');
    }
    await claims.nth(1).getByRole('link').blur();
    await stage.evaluate((section) => {
        const { top, height } = section.getBoundingClientRect();
        window.scrollBy({ top: top + (height - innerHeight) * 0.8, behavior: 'instant' });
    });
    await expect(count).toHaveText('04');
});
