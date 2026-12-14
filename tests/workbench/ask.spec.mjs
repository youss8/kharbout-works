import { expect, test as base } from '@playwright/test';

const test = base.extend({
    diagnostics: [
        async ({ page }, use) => {
            const errors = [];
            page.on('pageerror', (error) => errors.push(error.message));
            page.on('console', (message) => {
                const kind = message.type();
                const text = message.text();
                // Firefox reports Playwright's layout probes as debugger evaluation warnings.
                if (
                    kind === 'warning' &&
                    text.startsWith(
                        '[JavaScript Warning: "Layout was forced before the page was fully loaded.',
                    ) &&
                    text.includes('{file: "debugger eval code"')
                )
                    return;
                if (kind === 'error' || kind === 'warning') errors.push(text);
            });
            await use();
            expect(errors).toEqual([]);
        },
        { auto: true },
    ],
});
const answerGroup = 'Direct answers & quick actions';
const resultGroups = [answerGroup, 'Systems, sandboxes & pages', 'Vault, AI toolkit & templates'];
const search = (page) =>
    page.getByRole('combobox', { name: 'Search pages, assets and quick actions' });

test('primary navigation labels open their own pages from command search', async ({ page }) => {
    await page.goto('/workbench/');
    const links = await page
        .getByRole('navigation', { name: 'Primary navigation' })
        .getByRole('link')
        .evaluateAll((anchors) => anchors.map((a) => [a.innerText.trim(), a.href]));
    expect(links).toHaveLength(5);
    for (const [label, href] of links) {
        await page.keyboard.press('Control+k');
        await search(page).fill(label);
        await expect(page.getByRole('option').first().locator('strong')).toHaveText(
            label === 'CV' ? 'Open the print-ready CV' : label,
        );
        await search(page).press('Enter');
        await expect(page).toHaveURL(href);
        await page.waitForLoadState('load');
    }
});

test('a search scope narrows results and resets when the palette reopens', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const scopes = page.getByRole('group', { name: 'Search within' });
    await scopes.getByRole('button', { name: 'Demos', exact: true }).click();
    await expect(search(page)).toBeFocused();
    await expect(page.getByRole('option').first()).toBeVisible();
    const kinds = page.getByRole('option').locator('.ask-kind');
    expect(await kinds.allTextContents()).toEqual(expect.arrayContaining(['Sandbox', 'Prototype']));
    expect((await kinds.allTextContents()).every(kind => ['Sandbox', 'Prototype'].includes(kind))).toBe(true);
    await scopes.getByRole('button', { name: 'Skill guides' }).click();
    await search(page).fill('UX Copy');
    await expect(page.getByRole('option').first()).toContainText('UX Copy');
    await expect(kinds.first()).toHaveText('Skill guide');
    await page.keyboard.press('Escape');
    await page.keyboard.press('Control+k');
    await expect(scopes.getByRole('button', { name: 'All', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await expect(search(page)).toHaveValue('');
});

test('command index covers each public collection and resolves internal anchors', async ({
    page,
    request,
}) => {
    const response = await request.get('/search-index.json');
    expect(response.ok()).toBe(true);
    const { entries, intents } = await response.json();
    const count = (kind) => entries.filter((entry) => entry.kind === kind).length;
    const builderEnabled = entries.some(entry => entry.href === '/ai-kit/prompt-builder/');
    const additions = [
        '/proof/',
        '/approach/',
        '/workbench/',
        '/scenarios/sponsor-report/',
        '/scenarios/close-timesheet/',
        '/templates/workflow-tester/',
        '/templates/kpi-report-check/',
        '/vault/recipes/approval-workflow/',
        '/ai-kit/prompt-evidence/',
        '/developer/',
        '/developer/request-trace/',
        '/developer/workflow-regression/',
        '/developer/csv-test-packs/',
        '/developer/vault-install/',
        '/developer/sql/',
        '/developer/stack-parity/',
    ];
    expect(entries.filter(({ kind }) => kind === 'Page').map(({ href }) => href)).toEqual(
        expect.arrayContaining(additions),
    );
    expect(count('Page')).toBe((builderEnabled ? 9 : 8) + additions.length);
    expect(count('Prompt')).toBe(builderEnabled ? 8 : 0);
    expect(count('Skill guide')).toBe(123);
    expect(count('Sandbox')).toBe(6);
    expect(count('Prototype')).toBe(4);
    expect(count('Vault')).toBe(20);
    expect(count('gem') + count('skill') + count('workflow')).toBe(11);
    expect(count('Template')).toBe(5);
    expect(entries.filter((row) => /^SYS-0[123]$/.test(row.kind))).toHaveLength(3);
    const base = 'http://workbench.local';
    const targets = [
        ...new Set(
            [...entries, ...intents]
                .map((item) => item.href)
                .filter((href) => href?.startsWith('/')),
        ),
    ];
    const paths = [...new Set(targets.map((href) => new URL(href, base).pathname))];
    const docs = new Map(
        await Promise.all(
            paths.map(async (path) => {
                const result = await request.get(path);
                expect(result.status(), path).toBe(200);
                return [path, await result.text()];
            }),
        ),
    );
    for (const href of targets) {
        const { pathname, hash } = new URL(href, base);
        if (!hash) continue;
        const found = await page.evaluate(
            ({ html, id }) => {
                const doc = new DOMParser().parseFromString(html, 'text/html');
                return Boolean(doc.getElementById(id));
            },
            { html: docs.get(pathname), id: decodeURIComponent(hash.slice(1)) },
        );
        expect(found, 'Missing indexed target ' + href).toBe(true);
    }
});

test('command palette resolves every intent, navigates options and restores focus', async ({
    page,
}) => {
    await page.goto('/');
    // The header has no search button any more: Ctrl K opens the palette from wherever focus is.
    const trigger = page.getByRole('button', { name: 'Dark mode' });
    const dialog = page.getByRole('dialog', { name: 'Search Kharbout Works' });
    await trigger.focus();
    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
    await expect(search(page)).toBeFocused();
    for (const name of resultGroups)
        await expect(dialog.getByRole('group', { name })).toBeVisible();
    const checks = [
        ['cv', 'Open the print-ready CV'],
        ['pdf', 'Open the print-ready CV'],
        ['germany', 'Germany relocation'],
        ['relocate', 'Germany relocation'],
        ['email', 'Email Youssef'],
        ['contact', 'Email Youssef'],
        ['solo', 'Which system was built solo?'],
        ['react', 'Explore the React service desk'],
        ['laravel', 'Explore the Laravel HR case study'],
        ['rls', 'How are IT records scoped?'],
        ['pooled', 'Inspect the pooled KPI ratio'],
        ['sankey', 'Trace funding through the Sankey'],
        ['rtl', 'Test right-to-left layouts'],
        ['dark', 'Switch to dark mode'],
        ['mit', 'Read the MIT license'],
    ];
    for (const [query, answer] of checks) {
        await search(page).fill(query);
        await expect(
            dialog.getByRole('group', { name: answerGroup }).getByRole('option').first(),
        ).toContainText(answer);
    }
    const query = search(page);
    await query.press('ControlOrMeta+a');
    await query.pressSequentially('zzqqxxww');
    await expect(query).toHaveValue('zzqqxxww');
    // WebKit on CI's software renderer has taken longer than the default five seconds to settle here.
    await expect(dialog.getByRole('status').filter({ hasText: 'No results' })).toBeVisible({
        timeout: 20_000,
    });
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
    await page.keyboard.press('Control+k');
    await search(page).fill('cv');
    await expect(search(page)).toHaveAttribute('aria-activedescendant', 'ask-option-0');
    await page.keyboard.press('ArrowDown');
    await expect(search(page)).toHaveAttribute('aria-activedescendant', 'ask-option-1');
    await page.keyboard.press('ArrowUp');
    await expect(search(page)).toHaveAttribute('aria-activedescendant', 'ask-option-0');
    await Promise.all([
        page.waitForURL(/\/cv\/?$/, { waitUntil: 'load', timeout: 15_000 }),
        search(page).press('Enter'),
    ]);
    await expect(page.getByRole('button', { name: 'Print / Save PDF' })).toBeVisible();
    const employer = page.getByLabel('Employer for private PDF');
    await employer.focus();
    await page.keyboard.type('k');
    await expect(dialog).not.toBeVisible();
    await page.keyboard.press('Meta+k');
    await expect(dialog).toBeVisible();
    await page.mouse.click(1, 1);
    await expect(dialog).not.toBeVisible();
    await expect(employer).toBeFocused();
});

test('command actions persist the theme and navigate to live indexed assets', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 820 });
    await page.goto('/systems/');
    const dialog = page.getByRole('dialog', { name: 'Search Kharbout Works' });
    await page.keyboard.press('Control+k');
    await search(page).fill('dark');
    await dialog.getByRole('option').filter({ hasText: 'Switch to dark mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Dark mode' })).toHaveAttribute(
        'aria-pressed',
        'true',
    );
    await page.reload();
    await page.keyboard.press('Control+k');
    await search(page).fill('dark');
    await expect(dialog.getByRole('option').first()).toContainText('Switch to light mode');
    await search(page).fill('config driven register');
    const asset = dialog
        .getByRole('option')
        .filter({ hasText: 'CSV importer and config-driven register' });
    await expect(asset).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    await asset.click();
    await expect(page).toHaveURL(/\/vault\/#spreadsheet-importer-register$/);
    await expect(page.locator('article#spreadsheet-importer-register')).toBeVisible();
});

test('Arabic, keyboard layout and typo matches lead to the same indexed destination and update frecency', async ({
    page,
}) => {
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Search Kharbout Works' });
    const assets = dialog.getByRole('group', { name: resultGroups[2] });
    await search(page).fill('السِّيرَة الذَّاتِيَّة');
    await expect(
        dialog.getByRole('group', { name: answerGroup }).getByRole('option').first(),
    ).toContainText('Open the print-ready CV');
    for (const query of ['الْعَائِـدَات', 'hguhz]hj', 'retrns']) {
        await search(page).fill(query);
        const first = assets.getByRole('option').first();
        await expect(first).toContainText('Bilingual ask palette');
        if (query !== 'retrns')
            await expect(first.locator('bdi[lang=ar] .ask-match').first()).toBeVisible();
    }
    await Promise.all([
        page.waitForURL(/\/vault\/#bilingual-ask-palette$/, { waitUntil: 'load' }),
        assets.getByRole('option').first().click(),
    ]);
    await expect(page.locator('#ask-query')).toHaveAttribute('aria-expanded', 'false');
    await page.keyboard.press('Control+k');
    await expect(search(page)).toBeFocused();
    await expect(assets.getByRole('option').first()).toContainText('Bilingual ask palette');
});

test('unreadable search index offers a retry and restores results for the pending query', async ({
    page,
}) => {
    let attempts = 0;
    await page.route('**/search-index.json', (route) => {
        if (++attempts === 1) return route.fulfill({ contentType: 'application/json', body: '{' });
        return route.continue();
    });
    await page.goto('/');
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Search Kharbout Works' });
    await expect(dialog.getByRole('alert')).toContainText('could not be loaded');
    await search(page).fill('cv');
    await dialog.getByRole('button', { name: 'Retry search' }).click();
    await expect(dialog.getByRole('alert')).not.toBeVisible();
    await expect(dialog.getByRole('option').first()).toContainText('Open the print-ready CV');
    expect(attempts).toBe(2);
});
