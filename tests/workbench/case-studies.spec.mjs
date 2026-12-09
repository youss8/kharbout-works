import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const cases = ['01-it-ops-helpdesk', '02-hr-lifecycle-crm', '03-portfolio-kpi-engine'];
test('fixtures and ER sources match the handoff verbatim', () => {
    const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n').trimEnd();
    const spec = read('HANDOFF_MASTER_SPEC.md');
    const fixtures = [...spec.matchAll(/Verbatim Synthetic Dataset \(`([^\x60]+)`\):\*\*\s*```json\n([\s\S]*?)\n```/g)];
    expect(fixtures).toHaveLength(6);
    for (const [, path, content] of fixtures) {
        expect(read(path)).toBe(content);
        expect(JSON.parse(content)).toBeTruthy();
    }
    const diagrams = [...spec.matchAll(/```mermaid\n([\s\S]*?)\n```/g)];
    expect(diagrams).toHaveLength(cases.length);
    diagrams.forEach(([, content], i) => expect(read('src/data/diagrams/sys0' + (i + 1) + '.mmd')).toBe(content));
});

test('synthetic branch allocations reconcile with the original estate fixture', () => {
    const read = name => JSON.parse(readFileSync(`src/data/demos/${name}.json`, 'utf8'));
    const estate = read('it-estate-ops');
    const allocations = read('it-estate-branches');
    const branches = Object.values(allocations);
    expect(Object.keys(allocations).sort()).toEqual(estate.branches.map(branch => branch.id).sort());
    expect(branches.reduce((sum, branch) => sum + branch.assets, 0)).toBe(estate.assets.total);
    expect(branches.reduce((sum, branch) => sum + branch.failedCommands, 0)).toBe(estate.commands.failed_last_24h);
    expect(branches.flatMap(branch => branch.loanIds).sort()).toEqual(estate.loans.map(loan => loan.id).sort());
    expect(branches.flatMap(branch => branch.licenseIds).sort()).toEqual(estate.licenses.map(license => license.id).sort());
    expect(branches.flatMap(branch => branch.backupNames).sort()).toEqual(estate.backups.map(backup => backup.name).sort());
    for (const branch of branches) expect(branch.ticketFlow.map(row => row.day)).toEqual(estate.ticketFlow.map(row => row.day));
    for (const [index, day] of estate.ticketFlow.entries()) {
        expect(branches.reduce((sum, branch) => sum + branch.ticketFlow[index].opened, 0)).toBe(day.opened);
        expect(branches.reduce((sum, branch) => sum + branch.ticketFlow[index].resolved, 0)).toBe(day.resolved);
    }
});

test('case file links reach all six sandboxes', async ({ page }) => {
    await page.goto('/systems/');
    const links = await page.locator('.kw-casefile .kw-card__foot a').evaluateAll(items => items.map(item => item.href));
    expect(new Set(links).size).toBe(6);
    for (const href of links) {
        const response = await page.goto(href);
        if (response) expect(response.status()).toBe(200);
        await expect(page.locator(new URL(href).hash)).toBeVisible();
    }
});

test('a problem selection exposes its two workflows and follows browser history', async ({ page }) => {
    await page.goto('/systems/');
    const picker = page.getByRole('navigation', { name: 'Choose a problem' });
    const choice = picker.getByRole('link', { name: /Manage leave and attendance/ });
    await choice.press('Enter');
    const hr = page.locator('[id="02-hr-lifecycle-crm"]');
    await expect(hr).toBeVisible();
    await expect(hr.getByRole('navigation').getByRole('link')).toHaveCount(2);
    await expect(choice).toHaveAttribute('aria-current', 'location');
    await picker.getByRole('link', { name: /Run an IT service desk/ }).click();
    await expect(hr).toBeHidden();
    await page.goBack();
    await expect(hr).toBeVisible();
    await page.reload();
    await expect(hr).toBeVisible();
    // The current problem stays readable in dark mode: its text must contrast with its fill.
    await page.getByRole('button', { name: 'Dark mode' }).click();
    // Colours transition on theme change, so poll until the settled colours pass.
    const contrast = () => choice.evaluate(link => {
        const rgb = value => value.match(/[\d.]+/g).slice(0, 3).map(Number);
        const luminance = ([r, g, b]) => [r, g, b]
            .map(c => c / 255)
            .map(c => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
            .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
        const style = getComputedStyle(link);
        const [a, b] = [luminance(rgb(style.color)), luminance(rgb(style.backgroundColor))].sort((x, y) => y - x);
        return (a + 0.05) / (b + 0.05);
    });
    await expect.poll(contrast).toBeGreaterThanOrEqual(4.5);
});

test('the Work index presents three case files with real screens', async ({ page }) => {
    await page.goto('/systems/');
    // The site-wide German switch is retired, so the page no longer opts in to it.
    await expect(page.locator('body')).not.toHaveAttribute('data-i18n');
    await expect(page.locator('.kw-lang')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Three systems and what I owned in each');
    const files = page.locator('.kw-casefile');
    await expect(files).toHaveCount(3);
    for (const file of await files.all()) {
        await expect(file.locator('.kw-outcome')).not.toBeEmpty();
        await expect(file.locator('.kw-screen img')).toHaveAttribute('src', /^\/screens\/.+\.jpg$/);
    }
    await expect(page.locator('.kw-stack-cards > .kw-casefile')).toHaveCount(2);
    // A stored German preference from before the switch was retired changes nothing.
    await page.evaluate(() => localStorage.setItem('yok-lang', 'de'));
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Three systems and what I owned in each');
    await page.evaluate(() => localStorage.removeItem('yok-lang'));
});

for (const path of ['/systems/', '/systems/' + cases[0] + '/']) {
    test(path + ' fits a 320px screen with reduced motion', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 740 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
}

test('expanded demo retains the edited leave quote and returns to its launch control', async ({ page }) => {
    await page.goto('/systems/02-hr-lifecycle-crm/#leave-engine');
    const demo = page.locator('#leave-engine');
    const expand = demo.getByRole('button', { name: 'Expand demo' });
    await expand.focus();
    // The page scrolls smoothly to the fragment now, so read the position once it has come to rest.
    const start = await page.evaluate(
        () =>
            new Promise((resolve) => {
                let last = scrollY;
                let still = 0;
                const tick = () => {
                    still = scrollY === last ? still + 1 : 0;
                    last = scrollY;
                    if (still >= 12) resolve(last);
                    else requestAnimationFrame(tick);
                };
                requestAnimationFrame(tick);
            }),
    );
    await expand.press('Enter');
    await expect.poll(() => page.evaluate(() => document.fullscreenElement?.id)).toBe('leave-engine');
    await expect(page.locator('.section-rail')).toHaveJSProperty('inert', true);
    await demo.getByLabel('Part of day').selectOption('am');
    await expect(demo.getByText('Quoted hours · 8h')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(expand).toBeFocused();
    await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(start, 0);
    await expect(demo.getByLabel('Part of day')).toHaveValue('am');
    await expand.click();
    await demo.getByRole('button', { name: 'Exit expanded view' }).click();
    await expect(expand).toBeFocused();
    await expect(page.locator('.section-rail')).toHaveJSProperty('inert', false);
    await expect(page.getByRole('navigation', { name: 'Case study contents' })).toBeVisible();
});

for (const [slug, chapterCount] of [
    [cases[0], 7],
    [cases[1], 5],
    [cases[2], 6],
]) {
    test(slug + ' displays both static ER diagram themes and zooms without loading Mermaid', async ({ page }) => {
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
        const requests = [];
        page.on('request', request => requests.push(new URL(request.url()).pathname));
        await page.setViewportSize({ width: 375, height: 812 });
        await page.goto('/systems/' + slug + '/#diagram');
        const figure = page.locator('entity-diagram');
        await figure.scrollIntoViewIfNeeded();
        const light = figure.locator('img[data-diagram-theme="light"]');
        const dark = figure.locator('img[data-diagram-theme="dark"]');
        await expect(light).toBeVisible();
        await expect.poll(() => light.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
        await figure.getByRole('combobox').selectOption('175');
        await expect(figure.locator('.drawing')).toHaveAttribute('style', /width: 175%/);
        await page.getByRole('button', { name: 'Dark mode' }).click();
        await expect(dark).toBeVisible();
        await expect.poll(() => dark.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
        await expect(light).toBeHidden();
        expect(requests.some(path => /mermaid.*\.js/i.test(path))).toBe(false);
        const contents = page.getByRole('navigation', { name: 'Case study contents' });
        await expect(contents.getByRole('link')).toHaveCount(chapterCount);
        if (slug === cases[0]) {
            const opening = page.locator('.kw-pagehead');
            await expect(opening).toContainText('Prototype for service requests');
            await expect(opening).toContainText('fleet rollout stayed on hold');
            await expect(opening.getByRole('navigation', { name: 'Open a workflow' }).getByRole('link')).toHaveCount(2);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
        expect(errors).toEqual([]);
    });
}

for (const [slug, first, second, adoption] of [
    [cases[1], 'leave-engine', 'attendance-amend', 'Five HR staff and about 50 team members'],
    [cases[2], 'kpi-cockpit', 'funding-flow', 'Nearly 20 people'],
]) {
    test(slug + ' introduces contribution and adoption before the sample workflows on mobile', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 740 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto('/systems/' + slug + '/');
        await page.locator('html').evaluate(html => { html.dir = 'rtl'; });
        await page.evaluate(() => document.fonts.ready);

        const opening = page.locator('.kw-pagehead');
        await expect(opening.locator('.kw-ownership')).toContainText('Laravel');
        await expect(opening.locator('.kw-ownership')).toContainText('Livewire');
        await expect(opening.locator('[data-reading-time]')).toHaveText(/^\d+ min read$/);
        await expect(opening.getByText(new RegExp(adoption))).toBeInViewport();
        await expect(opening).not.toContainText('80%');
        const picker = opening.getByRole('navigation', { name: 'Open a workflow' });
        await expect(picker).toContainText('Try with sample data');
        const links = picker.getByRole('link');
        await expect(links).toHaveCount(2);
        await expect(links.nth(0)).toHaveAttribute('href', '#' + first);
        await expect(links.nth(1)).toHaveAttribute('href', '#' + second);
        const tapTarget = await links.nth(1).boundingBox();
        expect(tapTarget.height).toBeGreaterThanOrEqual(44);
        await links.nth(1).press('Enter');
        await expect(page).toHaveURL(new RegExp('#' + second + '$'));
        await expect(page.locator('#' + second)).toBeInViewport();

        const sections = await page.locator('section:is(#sandboxes, #scope, #decisions, #outcomes, #technical-reference)').evaluateAll(elements => elements.map(element => element.id));
        expect(sections).toEqual(['sandboxes', 'scope', 'decisions', 'outcomes', 'technical-reference']);
        const contents = page.getByRole('navigation', { name: 'Case study contents' });
        await contents.getByRole('link', { name: 'My contribution' }).press('Enter');
        await expect(page).toHaveURL(/#scope$/);
        await expect(page.getByRole('heading', { name: 'What I designed and built' })).toBeInViewport();
        await expect(page.getByRole('heading', { name: 'Designed', exact: true })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Built', exact: true })).toBeVisible();
        await contents.getByRole('link', { name: 'Design decisions' }).press('Enter');
        await expect(page).toHaveURL(/#decisions$/);
        await expect(page.locator('#decisions .decision')).toHaveCount(3);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
}

test('Tracking links to the verified team maintenance example', async ({ page }) => {
    await page.goto('/systems/' + cases[2] + '/');
    const contents = page.getByRole('navigation', { name: 'Case study contents' });
    await contents.getByRole('link', { name: 'Team maintenance' }).press('Enter');
    await expect(page).toHaveURL(/#maintenance$/);

    const maintenance = page.getByRole('region', { name: 'Fixing a report template tab crash' });
    await expect(maintenance).toContainText('HTTP 500');
    await expect(maintenance).toContainText('26 automated report-template page tests passed');
    await expect(maintenance).toContainText('Production follow-up is unverified');
    await expect(maintenance.getByRole('link', { name: 'Read the team’s fix' })).toHaveAttribute(
        'href',
        'https://github.com/HopeITs/hc_tracking/commit/fbe7b7d244a42eca6fe71cdf4f94bc516e5b2b94',
    );
    await expect(maintenance.getByRole('link', { name: 'Open the merged pull request' })).toHaveAttribute(
        'href',
        'https://github.com/HopeITs/hc_tracking/pull/14',
    );
});
