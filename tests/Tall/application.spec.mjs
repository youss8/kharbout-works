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

test('the homepage runs the approval race through Livewire and keeps what the film built', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.locator('[data-primary-stack="tall"]')).toBeAttached();
    await expect(page.locator('body')).not.toHaveAttribute('data-i18n');

    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveAccessibleName('Youssef Kharbout');
    await expect(title).toHaveCount(1);
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    await expect(nav.getByRole('link')).toHaveText(['Work', 'Proof', 'Approach', 'Toolbox', 'CV']);

    // src/lib/kw/film-scenes.ts lifts the cover, then pins two scenes, splits the headings into
    // lines and the name into letters, and adds its layers to <body>. All of that changes the DOM
    // inside or around a Livewire component, so it is measured before and after each round trip.
    await expect(page.locator('.cine-pre')).toHaveCount(0);
    const built = () =>
        page.evaluate(() => ({
            pinned: [...document.querySelectorAll('.pin-spacer > section')].map((scene) => scene.id),
            driven: document.querySelector('.cine-work').classList.contains('is-driven'),
            letters: document.querySelectorAll('.cine-hero__name [data-cine-chars] > *').length,
            headings: [...document.querySelectorAll('main h2[data-cine-rise]')].map(
                (heading) => heading.childElementCount > 0,
            ),
            thesisWords: document.querySelector('[data-cine-fill]').childElementCount > 2,
            layers: document.querySelectorAll('body > .cine-scene, body > .cine-grain').length,
            reels: document.querySelectorAll('.cine > .cine__reel').length,
        }));
    await expect.poll(async () => (await built()).pinned).toEqual(['cutover', 'work']);
    const before = await built();
    expect(before).toEqual({
        pinned: ['cutover', 'work'],
        driven: true,
        letters: 30,
        headings: [true, true, true, true, true],
        thesisWords: true,
        layers: 2,
        reels: 2,
    });

    const race = page.locator('[data-race]');
    const approve = (reviewer) =>
        race.locator('.cine-lane').filter({ hasText: reviewer }).getByRole('button', { name: 'Approve' });
    const log = race.locator('.cine-term li:visible');
    await expect(log).toHaveCount(1);

    const first = page.waitForResponse(isLivewireUpdate);
    await approve('Reviewer A').click();
    expect((await first).ok()).toBe(true);
    await expect(race.locator('[data-out="a"]')).toHaveText(
        '200 OK · approved, version 2 · 1 audit event',
    );
    await expect(approve('Reviewer A')).toBeDisabled();
    await expect(race.locator('.cine-pill')).toHaveText('Approved');
    await expect(race.locator('[data-version]')).toHaveText('2');
    await expect(log).toHaveCount(3);
    // Livewire morphed the rig; everything the film built is exactly as it was.
    expect(await built()).toEqual(before);

    const second = page.waitForResponse(isLivewireUpdate);
    await approve('Reviewer B').click();
    expect((await second).ok()).toBe(true);
    await expect(race.locator('[data-out="b"]')).toHaveText(
        '409 Conflict · stale_version · state approved',
    );
    await expect(approve('Reviewer B')).toBeDisabled();
    await expect(log).toHaveCount(4);
    expect(await built()).toEqual(before);
    await expect(page.locator('.kw-footer h2[data-rise]')).toHaveAttribute(
        'aria-label',
        'Have a system that needs a future?',
    );

    // Reset is another round trip.
    const reset = page.waitForResponse(isLivewireUpdate);
    await race.getByRole('button', { name: 'Reset the race' }).click();
    expect((await reset).ok()).toBe(true);
    await expect(race.locator('[data-out="a"]')).toHaveText('Waiting');
    await expect(race.locator('[data-out="b"]')).toHaveText('Waiting');
    await expect(approve('Reviewer A')).toBeEnabled();
    await expect(log).toHaveCount(1);
    await expect(race.getByRole('button', { name: 'Reset the race' })).toBeHidden();
    expect(await built()).toEqual(before);

    // The pinned scenes still play after three round trips: the cutover finishes its migration.
    await page.locator('.cine-cut').evaluate((scene) => {
        const spacer = scene.closest('.pin-spacer');
        scrollTo({
            top: spacer.getBoundingClientRect().top + scrollY + spacer.offsetHeight - innerHeight - 2,
            behavior: 'instant',
        });
    });
    await expect(page.locator('[data-cine-pct]')).toHaveText('100');
    await expect(page.locator('[data-cine-left]')).toHaveText('0');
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
    await expect(theme).toHaveClass(/\bkw-themeswitch\b/);
    // The header no longer carries a search button; the Toolbox opens the palette from its own.
    await expect(page.locator('.kw-header [data-ask-open]')).toHaveCount(0);
    await page.getByRole('button', { name: 'Search the Toolbox' }).click();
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
