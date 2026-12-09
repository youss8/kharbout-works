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

test('the homepage runs the approval race through Livewire and keeps what the scripts built', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page.locator('[data-primary-stack="tall"]')).toBeAttached();
    await expect(page.locator('body')).not.toHaveAttribute('data-i18n');

    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveAccessibleName('Youssef Kharbout');
    await expect(title).toHaveCount(1);
    await expect(title.locator('.kw-intro__letters > span')).toHaveText(['Youssef', 'Kharbout']);
    // src/lib/kw/home.ts fits the name and measures the cursor's sweep, inside a wire:ignore subtree.
    const nameWidth = () => title.evaluate((el) => el.style.getPropertyValue('--name-w'));
    await expect.poll(nameWidth).toMatch(/^\d+(\.\d+)?px$/);
    // The [data-rise] headings are split into words and keep their accessible name.
    const risen = page.locator('main h2[data-rise]');
    await expect(risen).toHaveCount(4);
    const proofHeading = page.getByRole('heading', { name: 'Run the code before you read the CV' });
    await expect(proofHeading.locator('.kw-w')).toHaveCount(8);
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    await expect(nav.getByRole('link')).toHaveText(['Work', 'Proof', 'Approach', 'Toolbox', 'CV']);

    // src/lib/kw/home.ts owns these: the divider position, the selected tabs and the hidden panels.
    const compare = page.locator('[data-compare]');
    const range = page.getByRole('slider', { name: 'Drag to modernize the legacy sheet' });
    // A key press also ends the arrival sweep, so the divider stays where the reader put it.
    await range.focus();
    await page.keyboard.press('End');
    const pos = () => compare.evaluate((box) => box.style.getPropertyValue('--pos'));
    expect(await pos()).toBe('96%');

    const deck = page.locator('#proof .kw-deck');
    const proofTabs = deck.getByRole('tab');
    const proofPanels = deck.locator('.kw-deck__panel');
    await expect(proofTabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await expect(deck.locator('.kw-deck__panel:not([hidden])')).toHaveCount(1);
    // The work stage plays by itself until the reader chooses a piece; choosing one ends that.
    const stage = page.locator('#work .kw-stage');
    const stageTabs = stage.getByRole('tab');
    await expect(stage).toHaveAttribute('data-playing', '');
    await expect(stage.locator('.kw-stage__panel:not([hidden])')).toHaveCount(1);
    await stageTabs.nth(2).click();
    await expect(stage).not.toHaveAttribute('data-playing');
    await expect(stage.getByRole('button', { name: 'Pause' })).toBeHidden();
    await expect(stage.locator('#craft-snapshot')).toBeVisible();
    // The playbook is an accordion: opening the fourth row closes the first.
    const playbook = page.locator('#approach .kw-playbook');
    const heads = playbook.locator('.kw-play__head');
    const expanded = () =>
        heads.evaluateAll((all) => all.map((head) => head.getAttribute('aria-expanded')));
    await heads.nth(3).click();
    const rows = ['false', 'false', 'false', 'true', 'false', 'false'];
    expect(await expanded()).toEqual(rows);
    // The console lines are numbered by the script, in a subtree Livewire leaves alone.
    const lineOrder = () =>
        page
            .locator('#proof-race .kw-console__lines > li')
            .evaluateAll((lines) => lines.map((line) => line.style.getPropertyValue('--l')));
    expect(await lineOrder()).toEqual(['0', '1', '2', '3', '4', '5', '6']);

    const race = page.locator('[data-race]');
    const approve = (reviewer) =>
        race
            .locator('.kw-race__lane')
            .filter({ hasText: reviewer })
            .getByRole('button', { name: 'Approve v1' });
    // The tab state of every tab set on the page, to compare before and after a round trip.
    const tabState = () =>
        page.evaluate(() => ({
            tabs: [...document.querySelectorAll('main [role="tab"]')].map((tab) => [
                tab.id,
                tab.getAttribute('aria-selected'),
                tab.getAttribute('tabindex'),
            ]),
            panels: [...document.querySelectorAll('main [role="tabpanel"]')].map((panel) => [
                panel.id,
                panel.hidden,
            ]),
        }));

    // Away to another proof and back, so the scripts have rewritten every tab and panel at least once.
    await proofTabs.nth(2).click();
    await expect(proofPanels.nth(2)).toBeVisible();
    await expect(race).toBeHidden();
    await proofTabs.nth(0).click();
    await expect(race).toBeVisible();
    const before = await tabState();
    expect(before.panels.filter(([, hidden]) => !hidden)).toHaveLength(2);

    const first = page.waitForResponse(isLivewireUpdate);
    await approve('Reviewer A').click();
    expect((await first).ok()).toBe(true);
    await expect(race.locator('[data-out="a"]')).toHaveText(
        '200 OK · approved, version 2 · 1 audit event',
    );
    await expect(approve('Reviewer A')).toBeDisabled();
    // Livewire morphed the deck; the selected tabs and the hidden panels are exactly as they were.
    expect(await tabState()).toEqual(before);

    // A reader can look at another proof between the two approvals; the race keeps its answer.
    await proofTabs.nth(1).click();
    await expect(race).toBeHidden();
    await proofTabs.nth(0).click();
    await expect(race.locator('[data-out="a"]')).toHaveText(
        '200 OK · approved, version 2 · 1 audit event',
    );

    const second = page.waitForResponse(isLivewireUpdate);
    await approve('Reviewer B').click();
    expect((await second).ok()).toBe(true);
    await expect(race.locator('[data-out="b"]')).toHaveText(
        '409 Conflict · stale_version · state approved',
    );
    await expect(approve('Reviewer B')).toBeDisabled();
    expect(await tabState()).toEqual(before);

    // Livewire morphed the race twice; everything the kw scripts built outside it must survive.
    await expect(title.locator('.kw-intro__letters > span')).toHaveText(['Youssef', 'Kharbout']);
    await expect.poll(nameWidth).toMatch(/^\d+(\.\d+)?px$/);
    expect(await pos()).toBe('96%');
    for (const heading of await risen.all()) {
        await expect(heading).toHaveAttribute('aria-label', /\S/);
        await expect(heading.locator('.kw-w')).not.toHaveCount(0);
    }
    await expect(proofHeading.locator('.kw-w')).toHaveCount(8);
    expect(await expanded()).toEqual(rows);
    expect(await lineOrder()).toEqual(['0', '1', '2', '3', '4', '5', '6']);
    await expect(stageTabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await expect(stage.locator('#craft-snapshot')).toBeVisible();
    await expect(stage.locator('.kw-stage__panel:not([hidden])')).toHaveCount(1);
    await expect(stage).not.toHaveAttribute('data-playing');
    await expect(page.locator('.kw-footer h2[data-rise]')).toHaveAttribute(
        'aria-label',
        'Have a system that needs a future?',
    );
    // The tab ink the script appended to the tablist is still there, once.
    await expect(deck.locator('.kw-tabs > .kw-tabs__ink')).toHaveCount(1);
    await expect(page.locator('.kw-thesis--band .kw-values > li')).toHaveCount(3);
    await expect(deck).toContainClass('is-in');
    await expect(page.locator('.kw-thesis__w')).not.toHaveCount(0);
    await expect(proofTabs.nth(0)).toHaveAttribute('aria-selected', 'true');

    // Reset is another round trip.
    const reset = page.waitForResponse(isLivewireUpdate);
    await race.getByRole('button', { name: 'Reset' }).click();
    expect((await reset).ok()).toBe(true);
    await expect(race.locator('[data-out="a"]')).toHaveText('Waiting');
    await expect(race.locator('[data-out="b"]')).toHaveText('Waiting');
    await expect(approve('Reviewer A')).toBeEnabled();
    expect(await tabState()).toEqual(before);
    expect(errors).toEqual([]);
});

test('a Livewire round trip leaves another selected proof on show', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    const deck = page.locator('#proof .kw-deck');
    const tabs = deck.getByRole('tab');
    const panels = deck.locator('.kw-deck__panel');
    const race = page.locator('[data-race]');

    // Nobody has touched the work stage, so it is still playing, and a round trip leaves it playing.
    const stage = page.locator('#work .kw-stage');
    await expect(stage).toHaveAttribute('data-playing', '');
    const update = page.waitForResponse(isLivewireUpdate);
    await race.getByRole('button', { name: 'Approve v1' }).first().click();
    expect((await update).ok()).toBe(true);
    await expect(race.locator('[data-out="a"]')).toHaveText(/^200 OK/);
    await expect(stage).toHaveAttribute('data-playing', '');
    await expect(stage.locator('.kw-stage__panel:not([hidden])')).toHaveCount(1);
    await expect(stage.getByRole('tab', { selected: true })).toHaveCount(1);

    // The reader moves to the SQL proof, then the race is reset while its panel is hidden:
    // the round trip must leave that panel hidden and the SQL proof on show.
    await tabs.nth(2).click();
    await expect(panels.nth(2)).toBeVisible();
    const reset = page.waitForResponse(isLivewireUpdate);
    await page.evaluate(() => {
        const root = document.querySelector('[wire\\:id]');
        window.Livewire.find(root.getAttribute('wire:id')).call('resetRace');
    });
    expect((await reset).ok()).toBe(true);
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'false');
    await expect(tabs.nth(0)).toHaveAttribute('tabindex', '-1');
    await expect(panels.nth(0)).toBeHidden();
    await expect(panels.nth(2)).toBeVisible();
    await expect(deck.locator('.kw-deck__panel:not([hidden])')).toHaveCount(1);

    await tabs.nth(0).click();
    await expect(race.locator('[data-out="a"]')).toHaveText('Waiting');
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
