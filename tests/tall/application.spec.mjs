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
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/workbench/');
    await expect(page.locator('[data-primary-stack="tall"]')).toBeAttached();
    await expect(page).toHaveTitle('Toolbox');
    const toolbox = page
        .getByRole('navigation', { name: 'Primary navigation' })
        .getByRole('link', { name: 'Toolbox' });
    await expect(toolbox).toHaveAttribute('href', '/workbench/');
    await expect(toolbox).toHaveAttribute('aria-current', 'page');
    const main = page.getByRole('main');
    await expect(main.locator('.kw-pagehead .kw-eyebrow')).toHaveText('Toolbox');
    const headline = main.getByRole('heading', { level: 1 });
    await expect(headline).toHaveText('Everything you can take and reuse');
    await expect(main.getByRole('heading', { level: 2 })).toHaveText([
        'Reusable code',
        'Developer tools',
        'Planning templates',
        'AI workflows',
        'Decision scenarios',
        'Side projects',
        'Try a live reading',
    ]);
    // The motion engine splits the headline into words; Livewire must leave them in place.
    await expect(headline.locator('.kw-w').first()).toBeAttached();
    const reading = main.getByRole('region', { name: 'Try a live reading' });
    await expect(reading.getByText('67.8%', { exact: true })).toBeVisible();

    const update = page.waitForResponse(isLivewireUpdate);
    await reading.getByRole('button', { name: 'Site average' }).click();
    expect((await update).ok()).toBe(true);
    await expect(reading.getByText('59.6%', { exact: true })).toBeVisible();
    await expect(headline.locator('.kw-w').first()).toBeAttached();
    await expect(headline).toHaveText('Everything you can take and reuse');
});

test('Laravel and static pages share one header and footer', async ({ page, request }) => {
    // /workbench/ is rendered by Livewire and /templates/ by Astro; both belong to the Toolbox.
    const shell = async (path) => {
        const html = await (await request.get(path)).text();
        // Blade keeps the template's line breaks between tags; Astro drops them. Spacing within a line counts.
        const pick = (pattern) =>
            html.match(pattern)?.[0].replace(/>\s*\n\s*</g, '><').replace(/\s+/g, ' ');
        return {
            header: pick(/<a class="kw-skip[\s\S]*?<\/header>/),
            footer: pick(/<footer class="kw-footer[\s\S]*?<\/footer>/),
        };
    };
    const tall = await shell('/workbench/');
    expect(tall.header).toContain('data-kw-head');
    expect(tall.footer).toContain('kw-footer__name');
    expect(tall).toEqual(await shell('/templates/'));

    await page.goto('/workbench/');
    await expect(page.locator('body')).toHaveClass(/\bkw-curtain\b/);
    const theme = page.getByRole('button', { name: 'Dark mode' });
    await theme.click();
    await expect(theme).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('yok-theme'))).toBe('dark');
    await page.getByRole('button', { name: 'Open command search' }).click();
    await expect(
        page.getByRole('combobox', { name: 'Search pages, assets and quick actions' }),
    ).toBeFocused();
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
