import { expect, test } from '@playwright/test';

test('the Toolbox preserves the last reading and retries the failed selection', async ({
    page,
    context,
}) => {
    await page.goto('/workbench/');
    const panel = page.locator('#featured-workflows');
    const reading = panel.locator('[data-reading-value]');
    const average = panel.getByRole('button', { name: 'Site average' });
    await expect(reading).toHaveText('67.8%');
    await average.scrollIntoViewIfNeeded();
    await context.setOffline(true);
    try {
        await average.click();
        await expect(panel.getByRole('alert')).toContainText('previous reading');
        await expect(reading).toHaveText('67.8%');
        await expect(average).toHaveAttribute('aria-pressed', 'false');
    } finally {
        await context.setOffline(false);
    }
    await panel.getByRole('button', { name: 'Retry' }).click();
    await expect(reading).toHaveText('59.6%');
    await expect(panel.getByRole('alert')).toBeHidden();
    await panel.getByRole('button', { name: 'Staff workflows' }).click();
    await expect(panel.getByRole('heading', { name: 'Leave quote by calendar day' })).toBeVisible();
    await panel.getByRole('button', { name: 'Portfolio tracking' }).click();
    await expect(reading).toHaveText('59.6%');
});
