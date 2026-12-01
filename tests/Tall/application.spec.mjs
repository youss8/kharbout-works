import { expect, test } from '@playwright/test';

const isLivewireUpdate = (response) =>
    response.request().method() === 'POST' && new URL(response.url()).pathname.endsWith('/update');

const collectErrors = (page) => {
    const errors = [];
    page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    return errors;
};

test('the homepage opens the brief and runs the approval race through Livewire', async ({
    page,
    request,
}) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page.locator('[data-primary-stack="tall"]')).toBeAttached();
    await expect(page.locator('body')).toHaveAttribute('data-i18n', '');

    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveText('I build the Laravel systems operations teams run on');
    await expect(title.locator('.kw-w')).not.toHaveCount(0);
    await expect(title.locator('.kw-mark')).toHaveAttribute('data-draw', 'on');
    expect((await request.get('/screens/kpi-cockpit.jpg')).ok()).toBe(true);

    const opener = page.getByRole('button', { name: 'The 60-second version' });
    await opener.click();
    const brief = page.getByRole('dialog', {
        name: 'Youssef Kharbout, Laravel and Livewire developer',
    });
    await expect(brief).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(brief).toBeHidden();
    await expect(opener).toBeFocused();

    // The pinned hero is taller than this 720px viewport. Scrolled until its bottom meets the
    // viewport's, its last row is on screen and the work sheet has not covered it yet.
    await page.evaluate(() => {
        const pin = document.querySelector('.kw-pin');
        scrollTo(0, scrollY + pin.getBoundingClientRect().bottom - innerHeight);
    });
    const cue = page.getByRole('link', { name: 'Scroll to read the work' });
    expect(
        await cue.evaluate((el) => {
            const box = el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(box.x + 8, box.y + box.height / 2));
        }),
    ).toBe(true);

    const race = page.locator('[data-race]');
    const approve = (reviewer) =>
        race
            .locator('.kw-race__lane')
            .filter({ hasText: reviewer })
            .getByRole('button', { name: 'Approve v1' });

    const first = page.waitForResponse(isLivewireUpdate);
    await approve('Reviewer A').click();
    expect((await first).ok()).toBe(true);
    await expect(race.locator('[data-out="a"]')).toHaveText(
        '200 OK · approved, version 2 · 1 audit event',
    );
    await expect(approve('Reviewer A')).toBeDisabled();

    const second = page.waitForResponse(isLivewireUpdate);
    await approve('Reviewer B').click();
    expect((await second).ok()).toBe(true);
    await expect(race.locator('[data-out="b"]')).toHaveText(
        '409 Conflict · stale_version · state approved',
    );
    await expect(approve('Reviewer B')).toBeDisabled();

    // Livewire morphed the race twice; the split headline outside it must survive.
    await expect(title.locator('.kw-w')).not.toHaveCount(0);
    await expect(title).toHaveText('I build the Laravel systems operations teams run on');
    // So must the motion state that kw scripts put on Livewire-rendered markup.
    await expect(race).toContainClass('is-in');
    await expect(page.locator('.kw-story')).toHaveAttribute('data-active', /.+/);
    await expect(page.locator('.kw-thesis__w')).not.toHaveCount(0);
    expect(errors).toEqual([]);
});

test('the race keeps the German copy through Livewire updates', async ({ page }) => {
    const errors = collectErrors(page);
    await page.addInitScript(() => localStorage.setItem('yok-lang', 'de'));
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('operative Teams');

    const lanes = page.locator('[data-race] .kw-race__lane');
    const update = page.waitForResponse(isLivewireUpdate);
    await lanes.nth(0).getByRole('button', { name: 'v1 freigeben' }).click();
    expect((await update).ok()).toBe(true);
    await expect(page.locator('[data-out="a"]')).toHaveText(/^200 OK/);
    await expect(lanes.nth(1).locator('strong')).toHaveText('Prüfer B');
    await expect(lanes.nth(1).getByRole('button', { name: 'v1 freigeben' })).toBeEnabled();
    await expect(page.locator('[data-out="b"]')).toHaveText('Wartet');

    const conflict = page.waitForResponse(isLivewireUpdate);
    await lanes.nth(1).getByRole('button', { name: 'v1 freigeben' }).click();
    expect((await conflict).ok()).toBe(true);
    await expect(page.locator('[data-out="b"]')).toHaveText(/^409 Conflict/);

    // Reset is another round trip: both lanes return to the German waiting label.
    const reset = page.waitForResponse(isLivewireUpdate);
    await page.locator('[data-race]').getByRole('button', { name: 'Zurücksetzen' }).click();
    expect((await reset).ok()).toBe(true);
    await expect(page.locator('[data-out="a"]')).toHaveText('Wartet');
    await expect(page.locator('[data-out="b"]')).toHaveText('Wartet');
    await expect(lanes.nth(0).getByRole('button', { name: 'v1 freigeben' })).toBeEnabled();
    expect(errors).toEqual([]);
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
    await expect(page.getByRole('dialog', { name: 'Search Kharbout Works' })).toBeVisible();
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
    await expect(page.locator('.kw-pagehead--compact h1')).toHaveText('Proposal lifecycle');
    await expect(
        page
            .getByRole('navigation', { name: 'Breadcrumb' })
            .getByRole('link', { name: 'Lifecycle Stepper & Status Gate' }),
    ).toHaveAttribute('href', '/vault/#status-gate-lifecycle');
    const change = page.getByRole('button', { name: 'Change status' });
    // The kit stage styles keep every control at least 44px tall.
    await expect(change).toHaveCSS('min-height', '44px');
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
