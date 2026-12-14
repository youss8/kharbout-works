import { expect, test } from '@playwright/test';

const groups = [
    ['Reusable code', '20 kits · 1 recipe · installer', 3],
    ['Developer tools', '5 tools', 5],
    ['Planning templates', '5 templates · 2 checks', 7],
    ['AI workflows', '11 blueprints · 123 skill guides', 4],
    ['Decision scenarios', '2 scenarios', 2],
    ['Side projects', '4 prototypes', 4],
];
const names = groups.map(([name]) => name);
const evidence = ['Tested', 'Recorded', 'Planned', 'Synthetic', 'Guide only'];

test('the Toolbox lists six groups with evidence tags and working links', async ({
    page,
    request,
}) => {
    await page.goto('/workbench/');
    await expect(page).toHaveTitle(/^Toolbox — /);
    const main = page.getByRole('main');
    await expect(main.locator('.kw-pagehead .kw-eyebrow')).toHaveText('Toolbox');
    await expect(main.getByRole('heading', { level: 1 })).toHaveText(
        'Everything you can take and reuse',
    );
    await expect(main.getByRole('heading', { level: 2 })).toHaveText([
        ...names,
        'Try a live reading',
    ]);
    const jump = main.getByRole('navigation', { name: 'Toolbox groups' }).getByRole('link');
    await expect(jump).toHaveText(names);
    await expect(main.getByRole('link', { name: 'Browse the 20 Vault kits' })).toHaveAttribute(
        'href',
        '/vault/',
    );

    const legend = main.getByRole('region', { name: /evidence tag/ });
    await expect(legend.getByRole('term')).toHaveText(evidence);

    // The Prompt Builder card follows the same release switch as the builder page itself.
    const builder = (await request.get('/ai-kit/prompt-builder/')).ok();
    const hrefs = new Set();
    for (const [name, count, cards] of groups) {
        const group = main.getByRole('region', { name, exact: true });
        await expect(group.locator('.kw-door__count')).toHaveText(count);
        const items = group.getByRole('article');
        const expected = name === 'AI workflows' && !builder ? cards - 1 : cards;
        await expect(items).toHaveCount(expected);
        await expect(items.locator('.kw-evidence')).toHaveCount(expected);
        for (const tag of await items.locator('.kw-evidence').allTextContents()) {
            expect(evidence).toContain(tag.trim());
        }
        for (const href of await items.getByRole('link').evaluateAll((links) =>
            links.map((link) => link.getAttribute('href')),
        )) {
            hrefs.add(href);
        }
    }
    for (const href of hrefs) {
        expect(href).toMatch(/^\/[a-z0-9/-]*\/(#[a-z0-9-]+)?$/);
        expect((await request.get(href)).ok(), href).toBe(true);
    }

    await main.getByRole('button', { name: 'Search the Toolbox' }).click();
    await expect(
        page.getByRole('combobox', { name: 'Search pages, assets and quick actions' }),
    ).toBeFocused();
});

test('all nine template and prototype cards select the advertised item', async ({ page }) => {
    await page.goto('/workbench/');
    const cards = await page
        .locator(
            '#planning-templates article a[href^="/templates/#"], #side-projects article a[href^="/lab/#"]',
        )
        .evaluateAll((anchors) => anchors.map((a) => [a.textContent.trim(), a.href]));
    expect(cards).toHaveLength(9);
    for (const [title, href] of cards) {
        await page.goto(href);
        const chosen = page.locator('.template-reader > article:visible, [data-picker-panel]:visible');
        await expect(chosen).toHaveCount(1);
        await expect(chosen).toHaveAttribute('id', new URL(href).hash.slice(1));
        await expect(chosen.locator('h2').first()).toHaveText(title);
    }
});

test('at 320px in dark mode the Toolbox fits and its readings stay usable', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto('/workbench/');
    await page.getByRole('button', { name: 'Dark mode' }).click();
    await page.evaluate(() => document.fonts.ready);
    const reading = page.getByRole('region', { name: 'Try a live reading' });
    const average = reading.getByRole('button', { name: 'Site average' });
    await average.scrollIntoViewIfNeeded();
    expect(Math.round((await average.boundingBox()).height)).toBeGreaterThanOrEqual(44);
    await average.click();
    await expect(reading.getByRole('status')).toContainText('59.6%');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('every group, card and reading stays readable', async ({ page }) => {
        await page.goto('/workbench/');
        for (const name of names) {
            const group = page.getByRole('region', { name, exact: true });
            await expect(group.getByRole('article').first()).toBeVisible();
        }
        await expect(page.getByRole('button', { name: 'Search the Toolbox' })).toBeHidden();
        const reading = page.getByRole('region', { name: 'Try a live reading' });
        await expect(reading.getByRole('group', { name: 'Choose a workflow' })).toBeHidden();
        await expect(reading.getByRole('status')).toContainText('67.8%');
        await expect(
            reading.getByRole('navigation', { name: 'Try a system demo' }).getByRole('link'),
        ).toHaveCount(4);
        await expect(
            reading.getByRole('link', { name: 'Run the sponsor report scenario' }),
        ).toHaveAttribute('href', '/scenarios/sponsor-report/');
    });
});

// Carried over from homepage.spec.mjs: playwright.cross-browser.config.mjs greps this title.
test('the two Workbench previews match their full workflow results', async ({ page }) => {
    await page.goto('/workbench/');
    const reading = page.getByRole('region', { name: 'Try a live reading' });
    const preview = reading.locator('#featured-workflows');
    const choices = preview.getByRole('group', { name: 'Choose a workflow' });
    const result = preview.getByRole('status');
    const average = preview.getByRole('button', { name: 'Site average' });
    await expect(result).toContainText('67.8%');
    await expect(result).toContainText('61 of 90');
    await expect(average).toBeEnabled();
    await average.press('Enter');
    await expect(result).toContainText('59.6%');
    await expect(average).toBeFocused();
    await choices.getByRole('button', { name: 'Staff workflows' }).press('Space');
    await expect(result).toContainText('16h');
    const days = preview.getByRole('list', { name: 'Day-by-day quote' });
    await expect(days).toContainText('Holiday');
    await expect(days).toContainText('Weekend');
    await preview.getByRole('button', { name: 'Morning only' }).press('Enter');
    await expect(result).toContainText('8h');
    await expect(days.getByText('4h')).toHaveCount(2);
    await choices.getByRole('button', { name: 'Portfolio tracking' }).press('Enter');
    await expect(result).toContainText('59.6%');

    await preview.getByRole('link', { name: 'Open KPI cockpit' }).click();
    const inspector = page.getByRole('region', { name: 'KPI inspector' });
    await expect(inspector.locator('.result-value')).toHaveText('67.8%');
    await inspector.getByRole('combobox', { name: 'Rollup method' }).selectOption('naive');
    await expect(inspector.locator('.result-value')).toHaveText('59.6%');

    await page.goto('/workbench/');
    await choices.getByRole('button', { name: 'Staff workflows' }).click();
    await preview.getByRole('link', { name: 'Open leave approval desk' }).click();
    const leave = page.locator('#leave-engine');
    await expect(leave.locator('.hr-total')).toHaveText('Quoted hours · 16h');
    await leave.getByLabel('Part of day').selectOption('am');
    await expect(leave.locator('.hr-total')).toHaveText('Quoted hours · 8h');
});
