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

test('the screening on the Work page reaches all six sandboxes', async ({ page }) => {
    await page.goto('/work/');
    const links = await page.locator('.wk-play__to a').evaluateAll(items => items.map(item => item.href));
    expect(new Set(links).size).toBe(6);
    // Each demo is shown by its own real capture.
    await expect(page.locator('.wk-play__screen img')).toHaveCount(6);
    for (const href of links) {
        const response = await page.goto(href);
        if (response) expect(response.status()).toBe(200);
        await expect(page.locator(new URL(href).hash)).toBeVisible();
    }
});

test('each problem stands beside its two workflows, and a link that names it lands on it', async ({ page }) => {
    await page.goto('/work/');
    await expect(page.locator('.wk-play__row')).toHaveCount(3);
    const staff = page.locator('[id="02-hr-lifecycle-crm"]');
    await expect(staff.getByRole('heading', { level: 3 })).toHaveText('Manage leave and attendance');
    const workflows = staff.getByRole('navigation', { name: 'Workflows for Staff records and contracts platform' }).getByRole('link');
    await expect(workflows).toHaveCount(2);
    expect(await workflows.evaluateAll(items => items.map(item => item.getAttribute('href')))).toEqual([
        '/work/02-hr-lifecycle-crm/#leave-engine',
        '/work/02-hr-lifecycle-crm/#attendance-amend',
    ]);
    await page.goto('/work/#02-hr-lifecycle-crm');
    await expect(staff).toBeInViewport();
});

test('the Work page presents ten projects with the best work in each', async ({ page }) => {
    await page.goto('/work/');
    // The site-wide German switch is retired, so the page no longer opts in to it.
    await expect(page.locator('body')).not.toHaveAttribute('data-i18n');
    await expect(page.locator('.kw-lang')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ten projects and the best work in each');
    await expect(page.locator('h1 .kw-mark')).toHaveText('the best work');
    // The title poster indexes the ten projects.
    await expect(page.getByRole('navigation', { name: 'The ten projects' }).getByRole('link')).toHaveCount(10);
    const posters = page.locator('article.wk-poster');
    await expect(posters).toHaveCount(10);
    for (const poster of await posters.all()) {
        await expect(poster.getByRole('heading', { level: 2 })).not.toBeEmpty();
        await expect(poster.locator('.wk-poster__line')).not.toBeEmpty();
        // What he built and what it changed: his part, the layers, one before and after, his code.
        await expect(poster.locator('.wk-poster__part p').last()).not.toBeEmpty();
        expect(await poster.locator('.wk-layers li').count()).toBeGreaterThanOrEqual(3);
        await expect(poster.locator('.wk-poster__before')).not.toBeEmpty();
        await expect(poster.locator('.wk-poster__after')).not.toBeEmpty();
        await expect(poster.locator('.wk-code pre')).toHaveCount(1);
        await expect(poster.locator('.wk-figs > div')).toHaveCount(3);
        await expect(poster.locator('a[href^="#best-"]')).toHaveCount(1);
        await expect(poster.locator('.kw-btn--primary')).toHaveCount(1);
    }
    // Real screens only: five projects have one, each with alt text; the rest stand on their code.
    const shots = page.locator('.wk-shot img');
    await expect(shots).toHaveCount(5);
    for (const shot of await shots.all()) {
        await expect(shot).toHaveAttribute('src', /^\/screens\/.+\.jpg$/);
        await expect(shot).toHaveAttribute('alt', /.{20,}/);
    }
    await expect(page.locator('.wk-poster--plate')).toHaveCount(5);
    // The title's index marks the four TALL layers of each project, and the two Laravel platforms use all four.
    await expect(page.locator('.wk-index .wk-tall')).toHaveCount(10);
    await expect(page.locator('.wk-index .wk-tall').nth(1).locator('.is-on')).toHaveCount(4);
    // The stack map: ten projects against nine layers, TALL first.
    const map = page.locator('.wk-map__table');
    await expect(map.locator('thead tr').first().locator('th').nth(1)).toHaveText('TALL stack');
    await expect(map.locator('tbody tr')).toHaveCount(10);
    for (const row of await map.locator('tbody tr').all()) {
        await expect(row.locator('td')).toHaveCount(9);
        expect(await row.locator('td.is-on').count()).toBeGreaterThanOrEqual(2);
    }
    await expect(map.locator('tbody tr').nth(1).locator('td.is-tall.is-on')).toHaveCount(4);
    // The project file: his part layer by layer, the before and after, code from both sides, then
    // three or four pieces, each a problem and a move.
    const panels = page.locator('.wk-cut__panel');
    await expect(panels).toHaveCount(10);
    for (const panel of await panels.all()) {
        await expect(panel.locator('.wk-cut__part')).not.toBeEmpty();
        expect(await panel.locator('.wk-did li').count()).toBeGreaterThanOrEqual(3);
        expect(await panel.locator('.wk-effect li').count()).toBeGreaterThanOrEqual(2);
        await expect(panel.locator('.wk-code--full pre')).toHaveCount(2);
        const pieces = await panel.locator('.wk-cut__pieces > li').count();
        expect(pieces).toBeGreaterThanOrEqual(3);
        await expect(panel.locator('.wk-cut__problem')).toHaveCount(pieces);
        await expect(panel.locator('.wk-cut__move')).toHaveCount(pieces);
    }
    await expect(page.locator('#best-arpa')).toHaveCount(1);
    // The tally lists only codebases where a commit count says something about his share.
    await expect(page.locator('.wk-tally__rows li')).toHaveCount(8);
    await expect(page.locator('.wk-tally__rows li').first()).toContainText('425 of 1,175');
    // A stored German preference from before the switch was retired changes nothing.
    await page.evaluate(() => localStorage.setItem('yok-lang', 'de'));
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.evaluate(() => localStorage.removeItem('yok-lang'));
});

test('the project file shows one project at a time, and a poster and the stack map open their own', async ({ page }) => {
    await page.goto('/work/');
    const tabs = page.getByRole('tablist', { name: 'Choose a project' }).getByRole('tab');
    await expect(tabs).toHaveCount(10);
    await expect(page.locator('.wk-cut__panel:visible')).toHaveCount(1);
    await expect(page.locator('#best-funding-results-platform')).toBeVisible();
    await tabs.nth(3).click();
    await expect(page.locator('#best-member-profiles-platform')).toBeVisible();
    await expect(page.locator('#best-funding-results-platform')).toBeHidden();
    // The link on a poster opens that project's pieces.
    await page.locator('article.wk-poster').nth(8).locator('a[href="#best-arpa"]').evaluate(link => link.click());
    await expect(page.locator('#best-arpa')).toBeVisible();
    await expect(page.locator('#tab-arpa')).toHaveAttribute('aria-selected', 'true');
    await expect(page).toHaveURL(/#best-arpa$/);
    // So does a project's name in the stack map.
    await page.locator('.wk-map__table tbody a[href="#best-ember"]').evaluate(link => link.click());
    await expect(page.locator('#best-ember')).toBeVisible();
    await expect(page.locator('#tab-ember')).toHaveAttribute('aria-selected', 'true');
    // So does a link from another page.
    await page.goto('/work/#best-newsroom');
    await expect(page.locator('#best-newsroom')).toBeVisible();
});

test('the Work page names no employer, department or organisation', async ({ page }) => {
    await page.goto('/work/');
    const text = await page.locator('main').innerText();
    for (const word of [/hope\s*center/i, /\bHR\b/, /\bPT\b/, /\bHC\b/, /hcsyria/i, /sha8er/i, /\bLEAP\b/, /non-profit/i]) {
        expect(text).not.toMatch(word);
    }
});

for (const slug of cases) {
    test('the ' + slug + ' case study names no employer, department or organisation', async ({ page }) => {
        await page.goto('/work/' + slug + '/');
        const text = [
            await page.locator('body').innerText(),
            await page.title(),
            ...(await page.locator('[alt], [aria-label], meta[name="description"]').evaluateAll(items =>
                items.map(item => item.getAttribute('alt') ?? item.getAttribute('aria-label') ?? item.getAttribute('content') ?? ''),
            )),
        ].join('\n');
        for (const word of [/hope\s*center/i, /\bHR\b/, /\bHRIS\b/, /\bPT\b/, /\bHC\b/, /\bMEAL\b/, /hcsyria/i, /HopeITs/i, /non-profit/i]) {
            expect(text).not.toMatch(word);
        }
    });
}

for (const path of ['/', '/approach/', '/workbench/', '/vault/', '/cv/', '/scenarios/close-timesheet/']) {
    test(path + ' names no department or organisation beyond the employer on the CV', async ({ page }) => {
        await page.goto(path);
        let text = await page.locator('body').innerText();
        // The CV states where he works, once, as a CV must; nothing else on the site names it.
        if (path === '/cv/') text = text.replace('Hope Center · Aleppo, Syria', '');
        for (const word of [/hope\s*center/i, /\bHR\b/, /\bHRIS\b/, /\bPT\b/, /\bMEAL\b/, /\b(?:PT|HR)-\d\d\b/, /hcsyria/i, /HopeITs/i]) {
            expect(text).not.toMatch(word);
        }
    });
}

test('scrolling opens each poster out of the last, and the index and the keyboard bring a project to the stage', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/work/');
    const run = page.locator('.wk-run');
    const posters = page.locator('[data-poster]');
    await expect(page.locator('html')).toHaveClass(/kw-scrub/);
    await expect(run).toHaveAttribute('data-step', '0');
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    // The first project waits as a card in the corner of the title.
    await expect(posters.nth(1)).toHaveClass(/is-next/);
    const index = page.getByRole('navigation', { name: 'The ten projects' });
    await index.getByRole('link', { name: /Dayside/ }).click();
    await expect(run).toHaveAttribute('data-step', '3');
    await expect(page).toHaveURL(/#p-it-operations-console$/);
    const dayside = posters.nth(3);
    await expect(dayside).toHaveClass(/is-on/);
    await expect(dayside.getByRole('heading', { level: 2 })).toBeInViewport();
    await expect(dayside).toHaveCSS('opacity', '1');
    await expect(posters.nth(1)).toHaveCSS('opacity', '0');
    // The next project waits in the corner, and the control over it opens it.
    await expect(posters.nth(4)).toHaveClass(/is-next/);
    await page.getByRole('button', { name: 'Open the next project' }).click();
    await expect(run).toHaveAttribute('data-step', '4');
    // A project reached with the keyboard takes the stage, so focus is never on a hidden link.
    await posters.nth(9).getByRole('link', { name: /Open the live site/ }).focus();
    await expect(run).toHaveAttribute('data-step', '9');
    // A link from another page that names a project opens the stage on it.
    await page.goto('/work/#p-funding-results-platform');
    await expect(run).toHaveAttribute('data-step', '1');
});

test('with reduced motion the posters are scenes in the page and read top to bottom', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/work/');
    await expect(page.locator('.wk-run')).not.toHaveAttribute('data-step', /\d/);
    await expect(page.locator('.wk-run__next')).toBeHidden();
    for (const shot of await page.locator('.wk-shot').all()) await expect(shot).toBeVisible();
    await page.locator('#best-h').scrollIntoViewIfNeeded();
    await expect(page.locator('article.wk-poster').nth(1)).toHaveCSS('opacity', '1');
    await expect(page.locator('article.wk-poster').nth(1).locator('.wk-poster__line')).toBeVisible();
});

for (const path of ['/work/', '/work/' + cases[0] + '/']) {
    test(path + ' fits a 320px screen with reduced motion', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 740 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
}

test('expanded demo retains the edited leave quote and returns to its launch control', async ({ page }) => {
    await page.goto('/work/02-hr-lifecycle-crm/#leave-engine');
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
        await page.goto('/work/' + slug + '/#diagram');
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
    [cases[1], 'leave-engine', 'attendance-amend', 'Five personnel staff and about 50 team members'],
    [cases[2], 'kpi-cockpit', 'funding-flow', 'Nearly 20 people'],
]) {
    test(slug + ' introduces contribution and adoption before the sample workflows on mobile', async ({ page }) => {
        await page.setViewportSize({ width: 320, height: 740 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto('/work/' + slug + '/');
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

test('Tracking describes the verified team maintenance example', async ({ page }) => {
    await page.goto('/work/' + cases[2] + '/');
    const contents = page.getByRole('navigation', { name: 'Case study contents' });
    await contents.getByRole('link', { name: 'Team maintenance' }).press('Enter');
    await expect(page).toHaveURL(/#maintenance$/);

    const maintenance = page.getByRole('region', { name: 'Fixing a report template tab crash' });
    await expect(maintenance).toContainText('HTTP 500');
    await expect(maintenance).toContainText('26 automated report-template page tests passed');
    await expect(maintenance).toContainText('Production follow-up is unverified');
    // The repository belongs to an organisation the page does not name, so the example carries no links.
    await expect(maintenance.getByRole('link')).toHaveCount(0);
});
