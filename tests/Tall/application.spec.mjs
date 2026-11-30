import { expect, test } from '@playwright/test';

const isLivewireUpdate = (response) =>
    response.request().method() === 'POST' && new URL(response.url()).pathname.endsWith('/update');

test('the homepage switches systems through Livewire', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-primary-stack="tall"]')).toBeAttached();

    const hr = page.getByRole('tab', { name: /HR lifecycle/i });
    await expect(hr).toHaveAttribute('aria-selected', 'false');
    const update = page.waitForResponse(isLivewireUpdate);
    await page.getByRole('tab', { name: /Tracking/i }).press('ArrowRight');
    expect((await update).ok()).toBe(true);
    await expect(hr).toHaveAttribute('aria-selected', 'true');
    await expect(hr).toBeFocused();
    await expect(page).toHaveURL(/#exhibit-SYS-02$/);

    const it = page.getByRole('tab', { name: /IT operations/i });
    const pointerUpdate = page.waitForResponse(isLivewireUpdate);
    await it.click();
    expect((await pointerUpdate).ok()).toBe(true);
    await expect(it).toHaveAttribute('aria-selected', 'true');
    await expect(page).toHaveURL(/#exhibit-SYS-01$/);
});

test('the workbench recalculates retention through Livewire', async ({ page }) => {
    await page.goto('/workbench/');
    await expect(page.locator('[data-primary-stack="tall"]')).toBeAttached();
    const main = page.getByRole('main');
    await expect(main.getByText('67.8%', { exact: true })).toBeVisible();

    const update = page.waitForResponse(isLivewireUpdate);
    await main.getByRole('button', { name: 'Site average' }).click();
    expect((await update).ok()).toBe(true);
    await expect(main.getByText('59.6%', { exact: true })).toBeVisible();
});

test('the CV and HR case study retain their Laravel pages', async ({ page }) => {
    await page.goto('/cv/');
    await expect(page.getByRole('heading', { name: 'Youssef Kharbout' })).toBeVisible();
    await expect(page.locator('script[src*="/tall-build/"]')).toBeAttached();
    await expect(
        page.getByRole('navigation', { name: 'Download public CV' }).getByRole('link'),
    ).toHaveCount(2);

    await page.goto('/systems/02-hr-lifecycle-crm/#leave-engine');
    const desk = page.locator('#leave-engine');
    await expect(desk.locator('.hr-total')).toHaveText('Quoted hours · 16h');
    const quoteUpdate = page.waitForResponse(isLivewireUpdate);
    await desk.getByLabel('Part of day').selectOption('am');
    expect((await quoteUpdate).ok()).toBe(true);
    await expect(desk.locator('.hr-total')).toHaveText('Quoted hours · 8h');

    const submitUpdate = page.waitForResponse(isLivewireUpdate);
    await desk.getByRole('button', { name: 'Submit request' }).click();
    expect((await submitUpdate).ok()).toBe(true);
    await expect(
        desk.locator('[aria-label="annual balance"] dl div').filter({ hasText: 'Pending' }),
    ).toHaveText('Pending32h');
});

test('the primary command search opens the interactive debugger and its download', async ({
    page,
}) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const search = page.getByRole('combobox', { name: 'Search pages, assets and quick actions' });
    await expect(search).toBeFocused();
    await search.fill('Request Debugger');
    await page.getByRole('option', { name: /Request Debugger/ }).click();
    await expect(page).toHaveURL(/\/developer\/request-trace\/$/);
    await expect(page.getByRole('heading', { name: 'Request Debugger' })).toBeVisible();
    await page.getByRole('button', { name: 'Approve at the same time' }).click();
    await expect(page.getByText('409 Conflict', { exact: true })).toBeVisible();

    const download = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download Laravel app and tests' }).click();
    expect((await download).suggestedFilename()).toBe('kharbout-approval-api.zip');
});

test('the sandbox loads both Vault engines through Laravel', async ({ page }) => {
    await page.goto('/vault/#office-pdf-preview');
    const kit = page.locator('#office-pdf-preview');
    const frame = kit.frameLocator('iframe');
    await expect(kit.locator('iframe')).toHaveAttribute('sandbox', /allow-scripts/);
    for (const engine of ['alpine', 'react']) {
        await kit.getByLabel('Preview implementation').selectOption(engine);
        await expect(frame.locator('html')).toHaveAttribute('data-engine', engine);
        await expect(frame.getByRole('button', { name: 'Open file preview' })).toBeVisible();
    }
});

test('the native Livewire Vault preview enforces the approval requirements', async ({ page }) => {
    await page.goto('/vault/livewire/status-gate-lifecycle/');
    const change = page.getByRole('button', { name: 'Change status' });
    await change.click();
    const dialog = page.getByRole('dialog', { name: 'Transition requirements' });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await change.click();

    const apply = dialog.getByRole('button', { name: 'Apply transition' });
    await expect(apply).toBeDisabled();
    await dialog.getByLabel('Signed funding agreement').check();
    await dialog.getByLabel('Budget and dates confirmed').check();
    await dialog.getByLabel('Reason').fill('Confirmed funding and dates');
    await expect(apply).toBeEnabled();

    const update = page.waitForResponse(isLivewireUpdate);
    await apply.click();
    expect((await update).ok()).toBe(true);
    await expect(page.getByRole('status').filter({ hasText: 'Moved to Approved' })).toBeVisible();
});
