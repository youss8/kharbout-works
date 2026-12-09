import { expect, test } from '@playwright/test';

const tracking = '/systems/03-portfolio-kpi-engine/';
const hr = '/systems/02-hr-lifecycle-crm/';
const demos = [
    ['KPI cockpit', tracking + '#kpi-cockpit', 'KPI performance and pooled ratios', '#modeling'],
    [
        'Leave approval desk',
        hr + '#leave-engine',
        'Leave pricing and two-tier approval desk',
        '#modeling',
    ],
    [
        'Funding flow',
        tracking + '#funding-flow',
        'Funding flow and agreement health',
        '/vault/#html-svg-sankey-flow',
    ],
    [
        'Attendance & contracts',
        hr + '#attendance-amend',
        'Attendance month and signed contract diff',
        '/vault/#gantt-and-timesheet-machines',
    ],
];

test('the two Workbench previews match their full workflow results', async ({ page }) => {
    await page.goto('/workbench/');
    const preview = page.locator('#featured-workflows');
    const choices = preview.getByRole('group', { name: 'Choose a workflow' });
    const result = preview.getByRole('status');
    const average = preview.getByRole('button', { name: 'Site average' });
    await expect(result).toContainText('67.8%');
    await expect(result).toContainText('61 of 90');
    await expect(average).toBeEnabled();
    await average.press('Enter');
    await expect(result).toContainText('59.6%');
    await expect(average).toBeFocused();
    await choices.getByRole('button', { name: 'HR workflows' }).press('Space');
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
    await choices.getByRole('button', { name: 'HR workflows' }).click();
    await preview.getByRole('link', { name: 'Open leave approval desk' }).click();
    const leave = page.locator('#leave-engine');
    await expect(leave.locator('.hr-total')).toHaveText('Quoted hours · 16h');
    await leave.getByLabel('Part of day').selectOption('am');
    await expect(leave.locator('.hr-total')).toHaveText('Quoted hours · 8h');
});

const fullName = 'Youssef Kharbout';
const win = '200 OK · approved, version 2 · 1 audit event';
const conflict = '409 Conflict · stale_version · state approved';
const navLinks = [
    ['Work', '/systems/'],
    ['Proof', '/proof/'],
    ['Approach', '/approach/'],
    ['Toolbox', '/workbench/'],
    ['CV', '/cv/'],
];
const proofTabs = ['Race-safe approval', 'Workflow regression', 'SQL you can trust', 'Stack parity'];

const collectErrors = (page) => {
    const errors = [];
    page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    return errors;
};

test('the home page tells the engineering story in one pass', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    // The German switch is retired: no page carries its hooks any more.
    const body = page.locator('body');
    await expect(body).not.toHaveAttribute('data-i18n');
    await expect(body).not.toHaveAttribute('data-de-title');
    await expect(page.locator('.kw-header [data-de], main [data-de], .kw-footer [data-de]')).toHaveCount(0);

    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveCount(1);
    await expect(title).toHaveAccessibleName(fullName);
    await expect(title.locator('.kw-intro__letters > span')).toHaveText(['Youssef', 'Kharbout']);
    // M5: the intro is pinned and the work sheet slides over it.
    await expect(page.locator('.kw-pinwrap > .kw-pin > .kw-intro')).toHaveCount(1);
    await expect(page.locator('.kw-pinwrap > section.kw-sheet#work')).toHaveCount(1);
    await expect(page.locator('#work .kw-stage')).toHaveAttribute('data-autoplay', '7000');
    await expect(page.locator('#work .kw-stage [role="tab"]')).toHaveCount(6);
    await expect(page.locator('.kw-reel, [data-chapter]')).toHaveCount(0);
    await expect(page.locator('.kw-intro__claim .kw-mark')).toHaveText('modernizing legacy systems');

    await expect(page.locator('#work .kw-craft')).toHaveCount(6);
    await expect(page.locator('.kw-thesis__key')).toHaveCount(2);
    // The values sit inside the thesis band, after the passage, and nowhere else.
    const band = page.locator('section.kw-thesis.kw-thesis--band');
    await expect(band).toHaveCount(1);
    await expect(band.locator('.kw-thesis__text ~ .kw-values > li')).toHaveCount(3);
    await expect(page.locator('.kw-values')).toHaveCount(1);
    for (const value of await band.locator('.kw-values > li').all()) {
        await expect(value.getByRole('heading', { level: 3 })).not.toBeEmpty();
        await expect(value.locator('p')).not.toBeEmpty();
    }
    await expect(page.locator('#proof [role="tab"]')).toHaveText(proofTabs);
    await expect(page.locator('#approach [data-accordion] .kw-play')).toHaveCount(6);
    await expect(page.locator('.kw-picks .kw-pick')).toHaveCount(3);

    // Each proof has a console of run lines; the code excerpt is gone.
    await expect(page.locator('#proof .kw-console')).toHaveCount(4);
    await expect(page.locator('.kw-code__line')).toHaveCount(0);
    await expect(page.locator('[data-compare] input[type="range"]')).toHaveAttribute('value', '50');

    const footer = page.locator('.kw-footer__name');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText(fullName);
    expect(errors).toEqual([]);
});

test('the header carries five links, the theme switch and Contact, and nothing else', async ({
    page,
}) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Primary navigation' });
    await expect(nav.getByRole('link')).toHaveText(navLinks.map(([label]) => label));
    for (const [label, href] of navLinks) {
        await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', href);
    }
    const header = page.locator('.kw-header');
    await expect(header.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute(
        'href',
        '/cv/#contact',
    );
    // The header search button and the EN/DE switch are retired.
    await expect(header.locator('.kw-search, [data-ask-open], .kw-lang, [data-lang]')).toHaveCount(0);
    await expect(page.locator('.kw-dock, .kw-pen, .kw-notes')).toHaveCount(0);

    const theme = header.getByRole('button', { name: 'Dark mode' });
    await expect(theme).toHaveClass(/\bkw-themeswitch\b/);
    await expect(theme).toHaveAttribute('aria-pressed', 'false');
    await theme.click();
    await expect(theme).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await theme.click();
    await expect(theme).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('the footer asks its question, offers the email and three link rows', async ({ page }) => {
    await page.goto('/');
    const footer = page.locator('.kw-footer');
    // The question is split into rising words and keeps its accessible name.
    const question = footer.getByRole('heading', { level: 2 });
    await expect(question).toHaveCount(1);
    await expect(question).toHaveAccessibleName('Have a system that needs a future?');
    await expect(question).toHaveAttribute('data-rise', '');
    await expect(question.locator('.kw-w')).toHaveCount(7);
    for (const word of await question.locator('.kw-w').all()) {
        await expect(word).toHaveAttribute('aria-hidden', 'true');
    }
    await question.scrollIntoViewIfNeeded();
    await expect(question).toContainClass('is-in');
    await expect(question).toBeVisible();
    await expect(footer.locator('.kw-footer__lead .kw-eyebrow')).toHaveText('Start a conversation');

    const email = footer.locator('.kw-footer__email');
    await expect(email).toHaveAttribute('href', /^mailto:.+@.+/);
    await expect(email.locator('span').first()).toHaveText(/.+@.+/);
    await expect(email.locator('.kw-arrow')).toHaveAttribute('aria-hidden', 'true');
    await expect(footer.locator('[data-copy-text]')).toHaveText('Copy email');
    await expect(footer.locator('.kw-footer__rows .kw-footer__row')).toHaveCount(3);
    await expect(footer.locator('.kw-footer__rows').getByRole('heading', { level: 3 })).toHaveText([
        'Explore',
        'Connect',
        'Take away',
    ]);
    await expect(footer.getByRole('navigation', { name: 'Explore' }).getByRole('link')).toHaveText(
        navLinks.map(([label]) => label),
    );
    await expect(footer.locator('.kw-footer__base > .kw-brand')).toHaveAttribute('href', '/');
    await expect(footer.locator('.kw-footer__base .kw-brand__mark')).toBeVisible();
    await expect(footer.locator('.kw-footer__top')).toHaveAttribute('href', '#page-top');
    await expect(footer).not.toContainText('All demo data is synthetic');
});

test('every internal link on the home page resolves', async ({ page, request }) => {
    await page.goto('/');
    const hrefs = await page
        .locator('main a[href^="/"]')
        .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute('href').split('#')[0]))]);
    expect(hrefs.length).toBeGreaterThan(0);
    for (const href of hrefs) {
        expect((await request.get(href)).ok(), href).toBe(true);
    }
});

for (const [path, heading] of [
    ['/proof/', 'Run the code before you read the CV'],
    ['/approach/', 'What changes on a team when I join it'],
]) {
    test(`${path} loads with one headline and marks its header link`, async ({ page }) => {
        const errors = collectErrors(page);
        const response = await page.goto(path);
        expect(response.ok()).toBe(true);
        const title = page.getByRole('heading', { level: 1 });
        await expect(title).toHaveCount(1);
        await expect(title).toHaveText(heading);
        await expect(
            page.getByRole('navigation', { name: 'Primary navigation' }).locator('[aria-current="page"]'),
        ).toHaveAttribute('href', path);
        await expect(
            page.locator('.kw-footer').getByRole('heading', { level: 2 }),
        ).toHaveAccessibleName('Have a system that needs a future?');
        expect(errors).toEqual([]);
    });
}

test('the Proof page runs the same deck, consoles and race', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/proof/');
    const deck = page.locator('.kw-deck');
    const tabs = deck.getByRole('tab');
    await expect(tabs).toHaveText(proofTabs);
    await expect(deck.locator('.kw-deck__panel:not([hidden])')).toHaveCount(1);
    await expect(deck.locator('#proof-race .kw-console__lines > li')).toHaveCount(7);
    const race = deck.locator('[data-race]');
    await race.getByRole('button', { name: 'Approve v1' }).first().click();
    await expect(race.locator('[data-out="a"]')).toHaveText(win);
    await race.getByRole('button', { name: 'Approve v1' }).last().click();
    await expect(race.locator('[data-out="b"]')).toHaveText(conflict);
    await tabs.nth(3).click();
    await expect(deck.getByRole('tabpanel', { name: 'Stack parity' })).toBeVisible();
    await expect(deck.locator('#proof-parity .kw-console__lines > li')).toHaveCount(5);
    await expect(race).toBeHidden();
    await expect(page.getByRole('link', { name: 'Open the source on GitHub' })).toBeVisible();
    expect(errors).toEqual([]);
});

test('the Approach page lists the practices in the same accordion', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/approach/');
    const heads = page.locator('.kw-playbook[data-accordion] .kw-play__head');
    await expect(heads).toHaveCount(6);
    await expect(heads.nth(0)).toHaveAttribute('aria-expanded', 'true');
    await heads.nth(5).click();
    await expect(heads.nth(5)).toHaveAttribute('aria-expanded', 'true');
    await expect(heads.nth(0)).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('.kw-play__head[aria-expanded="true"]')).toHaveCount(1);
    await expect(page.locator('.kw-play__body').nth(5).locator('.kw-play__points li').first()).toBeVisible();
    expect(errors).toEqual([]);
});

// At 420px the footer is taller than the viewport, so it must drop the sticky curtain.
for (const height of [640, 420]) {
    test(`at 1024x${height} the footer's first link scrolls into view`, async ({ page }) => {
        await page.setViewportSize({ width: 1024, height });
        await page.goto('/');
        const first = page.locator('.kw-footer a[href]').first();
        // The curtain reveals the footer at the end of the page, so read it from there.
        await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
        await first.scrollIntoViewIfNeeded();
        await expect(first).toBeVisible();
        await expect(first).toBeInViewport({ ratio: 1 });
        // Not covered by the page sheet sliding over a sticky footer: a click would land on it.
        const reachable = await first.evaluate((link) => {
            const box = link.getBoundingClientRect();
            return link.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
        });
        expect(reachable).toBe(true);
        // The footer's top edge can be scrolled to; a sticky footer taller than the viewport pins
        // its bottom instead and keeps its top above the screen.
        const top = await page.locator('.kw-footer').evaluate((footer) => {
            // Instant, so the position is read where the scroll ends and not part-way through a smooth one.
            footer.scrollIntoView({ block: 'start', behavior: 'instant' });
            return footer.getBoundingClientRect().top;
        });
        expect(top).toBeGreaterThanOrEqual(-1);
    });
}

const craftTabs = [
    ['race', 'Concurrency'],
    ['ratio', 'Reporting'],
    ['snapshot', 'History'],
    ['quote', 'Live feedback'],
    ['gate', 'Workflow'],
    ['views', 'Data tables'],
];

// The stage's own interval is 7 seconds. These tests serve the page with a shorter one in the same
// data-autoplay attribute, so they watch several advances without waiting for each.
const withFastAutoplay = (page, ms = 700) =>
    page.route('**/', async (route) => {
        const response = await route.fetch();
        const html = await response.text();
        expect(html).toContain('data-autoplay="7000"');
        await route.fulfill({
            response,
            body: html.replace('data-autoplay="7000"', `data-autoplay="${ms}"`),
        });
    });
const showStage = async (page) => {
    // Autoplay runs only while the stage is on screen, and waits while the pointer is over it.
    await page.mouse.move(2, 2);
    await page.locator('#work .kw-stage').evaluate((stage) =>
        stage.scrollIntoView({ block: 'center', behavior: 'instant' }),
    );
};
const selectedCraft = (page) =>
    page
        .locator('#work .kw-stage [role="tab"][aria-selected="true"]')
        .evaluateAll((tabs) => tabs.map((tab) => tab.id.replace('craft-tab-', '')));

test('the work stage shows one piece at a time and selects by click and arrow keys', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const stage = page.locator('#work .kw-stage');
    const list = stage.getByRole('tablist', { name: 'Selected work' });
    const tabs = stage.getByRole('tab');
    const panels = stage.locator('.kw-stage__panel');
    await expect(list).toHaveAttribute('aria-orientation', 'vertical');
    await expect(tabs).toHaveCount(6);
    await expect(panels).toHaveCount(6);
    for (const [index, [id, short]] of craftTabs.entries()) {
        const tab = tabs.nth(index);
        await expect(tab).toHaveAttribute('id', `craft-tab-${id}`);
        await expect(tab).toHaveAttribute('aria-controls', `craft-${id}`);
        await expect(tab.locator('.kw-stage__short')).toHaveText(short);
        await expect(tab.locator('.kw-stage__title')).not.toBeEmpty();
        await expect(panels.nth(index)).toHaveAttribute('aria-labelledby', `craft-tab-${id}`);
    }
    expect(await selectedCraft(page)).toEqual(['race']);
    await expect(stage.locator('.kw-stage__panel:not([hidden])')).toHaveCount(1);
    await expect(panels.nth(0)).toBeVisible();

    await tabs.nth(3).click();
    expect(await selectedCraft(page)).toEqual(['quote']);
    await expect(tabs.nth(0)).toHaveAttribute('tabindex', '-1');
    await expect(tabs.nth(3)).toHaveAttribute('tabindex', '0');
    const shown = stage.getByRole('tabpanel', { name: /Live feedback/ });
    await expect(shown).toBeVisible();
    await expect(shown).toHaveAttribute('id', 'craft-quote');
    await expect(panels.nth(0)).toBeHidden();
    await expect(stage.locator('.kw-stage__panel:not([hidden])')).toHaveCount(1);

    await page.keyboard.press('ArrowDown');
    await expect(tabs.nth(4)).toBeFocused();
    expect(await selectedCraft(page)).toEqual(['gate']);
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await expect(tabs.nth(2)).toBeFocused();
    await expect(panels.nth(2)).toBeVisible();
    await page.keyboard.press('End');
    expect(await selectedCraft(page)).toEqual(['views']);
    await page.keyboard.press('ArrowDown');
    expect(await selectedCraft(page)).toEqual(['race']);
    await page.keyboard.press('Home');
    await expect(tabs.nth(0)).toBeFocused();
    await expect(stage.locator('.kw-stage__panel:not([hidden])')).toHaveCount(1);
});

test('each piece on the stage names a problem and links to something runnable', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const stage = page.locator('#work .kw-stage');
    const tabs = stage.getByRole('tab');
    for (const [index, [id]] of craftTabs.entries()) {
        await tabs.nth(index).click();
        const panel = stage.locator(`#craft-${id}`);
        await expect(panel).toBeVisible();
        await expect(panel.locator('.kw-craft__kind')).not.toBeEmpty();
        await expect(panel.locator('.kw-craft__body p')).toHaveCount(2);
        await expect(panel.locator('.kw-fig figcaption')).not.toBeEmpty();
        // The script numbers the figure nodes so they arrive in reading order.
        expect(
            await panel
                .locator('.kw-fig__row > *')
                .evaluateAll((nodes) => nodes.map((node) => node.style.getPropertyValue('--n'))),
        ).toContain('0');
        await expect(panel.locator('.kw-craft__tags .kw-tag')).not.toHaveCount(0);
        await expect(panel.getByRole('link')).toHaveCount(1);
        await expect(panel.getByRole('link')).toHaveAttribute('href', /^\//);
    }
    await tabs.nth(0).click();
    await expect(stage.locator('#craft-race').getByRole('link')).toHaveAttribute(
        'href',
        '/developer/request-trace/',
    );
    await page.getByRole('link', { name: 'Read the case studies' }).click();
    await expect(page).toHaveURL('/systems/');
});

test('the work stage plays through on its own and stops for good after a click', async ({ page }) => {
    await withFastAutoplay(page);
    await page.goto('/');
    const stage = page.locator('#work .kw-stage');
    const tabs = stage.getByRole('tab');
    await expect(stage).toHaveAttribute('data-playing', '');
    await expect(stage.getByRole('button', { name: 'Pause' })).toBeVisible();
    await showStage(page);
    // Left alone, it moves from piece to piece, one visible panel at a time.
    await expect.poll(() => selectedCraft(page)).toEqual(['ratio']);
    await expect(stage.locator('.kw-stage__panel:not([hidden])')).toHaveCount(1);
    await expect.poll(() => selectedCraft(page)).toEqual(['snapshot']);
    await expect.poll(() => selectedCraft(page)).toEqual(['quote']);

    // The reader chooses a piece: it stays, however long they look somewhere else.
    await tabs.nth(1).click();
    await expect(stage).not.toHaveAttribute('data-playing');
    await expect(stage).not.toHaveAttribute('data-paused');
    await expect(stage.getByRole('button', { name: 'Pause' })).toBeHidden();
    await tabs.nth(1).blur();
    await page.mouse.move(2, 2);
    await page.waitForTimeout(2500);
    expect(await selectedCraft(page)).toEqual(['ratio']);
    await expect(stage.locator('#craft-ratio')).toBeVisible();
});

test('the work stage waits while pointed at, and an arrow key or Pause ends the autoplay', async ({
    page,
}) => {
    await withFastAutoplay(page);
    await page.goto('/');
    const stage = page.locator('#work .kw-stage');
    const pause = stage.getByRole('button', { name: 'Pause' });
    await showStage(page);
    await expect.poll(() => selectedCraft(page)).not.toEqual(['race']);

    // Pointing at the stage holds the current piece; moving away lets it go on.
    await stage.locator('.kw-stage__screen').hover();
    await expect(stage).toHaveAttribute('data-paused', '');
    const held = await selectedCraft(page);
    await page.waitForTimeout(2200);
    expect(await selectedCraft(page)).toEqual(held);
    await expect(stage).toHaveAttribute('data-playing', '');
    await page.mouse.move(2, 2);
    await expect(stage).not.toHaveAttribute('data-paused');
    await expect.poll(() => selectedCraft(page)).not.toEqual(held);

    // Pause ends it for good and removes itself.
    await pause.click();
    await expect(stage).not.toHaveAttribute('data-playing');
    await expect(pause).toBeHidden();
    const paused = await selectedCraft(page);
    await page.mouse.move(2, 2);
    await page.waitForTimeout(2200);
    expect(await selectedCraft(page)).toEqual(paused);

    // On a fresh visit an arrow key ends it too.
    await page.reload();
    await expect(stage).toHaveAttribute('data-playing', '');
    await stage.getByRole('tab', { selected: true }).focus();
    await page.keyboard.press('ArrowDown');
    await expect(stage).not.toHaveAttribute('data-playing');
    const chosen = await selectedCraft(page);
    await page.evaluate(() => document.activeElement?.blur());
    await showStage(page);
    await page.waitForTimeout(2200);
    expect(await selectedCraft(page)).toEqual(chosen);
});

test('with reduced motion the work stage never advances on its own', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await withFastAutoplay(page);
    await page.goto('/');
    const stage = page.locator('#work .kw-stage');
    await expect(stage).not.toHaveAttribute('data-playing');
    await expect(stage.locator('[data-autoplay-toggle]')).toBeHidden();
    await showStage(page);
    await page.waitForTimeout(2500);
    expect(await selectedCraft(page)).toEqual(['race']);
    await expect(stage.locator('#craft-race')).toBeVisible();
});

test('the header stays on screen after scrolling down', async ({ page }) => {
    await page.goto('/');
    const header = page.locator('.kw-header');
    const bar = header.locator('.kw-header__bar');
    await expect(header).not.toHaveAttribute('data-scrolled');
    for (const share of [0.5, 0.9]) {
        await page.evaluate(
            (part) => scrollTo({ top: document.documentElement.scrollHeight * part, behavior: 'instant' }),
            share,
        );
        await expect(header).toHaveAttribute('data-scrolled', '');
        await expect(header).not.toHaveAttribute('data-hidden');
        await expect(bar).toBeInViewport({ ratio: 1 });
        await expect(header.getByRole('link', { name: 'Proof', exact: true })).toBeVisible();
        // It takes clicks where it is drawn.
        const reachable = await bar.evaluate((el) => {
            const box = el.getBoundingClientRect();
            return el.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
        });
        expect(reachable).toBe(true);
    }
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
    await expect(header).not.toHaveAttribute('data-scrolled');
});

test('the name is one fitted h1 that reads as the full name', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveCount(1);
    await expect(title).toHaveAccessibleName(fullName);
    await expect(title).toHaveAttribute('data-fit', '');
    // The letters are decoration for assistive technology; the label carries the name.
    await expect(title.locator('.kw-intro__letters')).toHaveAttribute('aria-hidden', 'true');
    await expect(title.locator('.kw-intro__letters > span')).toHaveText(['Youssef', 'Kharbout']);
    await expect(title.locator('.kw-intro__caret')).toHaveAttribute('aria-hidden', 'true');

    // From 640px the name is sized to span its column on one line, with room for the cursor.
    const fit = () =>
        title.evaluate((el) => {
            const letters = el.querySelector('.kw-intro__letters').getBoundingClientRect();
            return {
                size: el.style.fontSize,
                sweep: el.style.getPropertyValue('--name-w'),
                letters: letters.width,
                column: el.clientWidth,
                lines: Math.round(letters.height / parseFloat(getComputedStyle(el).lineHeight)),
            };
        });
    await expect.poll(async () => (await fit()).size).toMatch(/^\d+(\.\d+)?px$/);
    const wide = await fit();
    expect(wide.sweep).toMatch(/^\d+(\.\d+)?px$/);
    expect(wide.letters).toBeLessThanOrEqual(wide.column);
    expect(wide.letters).toBeGreaterThan(wide.column * 0.8);
    expect(wide.lines).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);

    // Below 640px the stylesheet sizes it and the script only measures the sweep.
    await page.setViewportSize({ width: 375, height: 740 });
    await expect.poll(async () => (await fit()).size).toBe('');
    expect((await fit()).sweep).toMatch(/^\d+(\.\d+)?px$/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('headings that rise are split into words and keep their accessible name', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const names = [
        'Six problems worth solving properly',
        'Run the code before you read the CV',
        'What changes on a team when I join it',
        'Three places to look first',
    ];
    const risen = page.locator('main h2[data-rise]');
    await expect(risen).toHaveCount(names.length);
    for (const name of names) {
        const heading = page.getByRole('heading', { level: 2, name, exact: true });
        await expect(heading).toHaveCount(1);
        await expect(heading).toHaveAttribute('aria-label', name);
        await expect(heading).toHaveText(name);
        const words = heading.locator('.kw-w');
        await expect(words).toHaveCount(name.split(' ').length);
        for (const word of await words.all()) await expect(word).toHaveAttribute('aria-hidden', 'true');
        // With reduced motion nothing waits to be scrolled to.
        await expect(heading).toContainClass('is-in');
        await heading.scrollIntoViewIfNeeded();
        await expect(heading).toBeVisible();
    }
    // The sections still take their names from these headings.
    await expect(page.getByRole('region', { name: names[1], exact: true })).toHaveAttribute('id', 'proof');
});

test('the compare range moves the divider between the legacy sheet and the application', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const compare = page.locator('[data-compare]');
    const range = page.getByRole('slider', { name: 'Drag to modernize the legacy sheet' });
    const pos = () => compare.evaluate((box) => box.style.getPropertyValue('--pos'));
    expect(await pos()).toBe('50%');
    expect(await range.inputValue()).toBe('50');
    await range.fill('40');
    expect(await pos()).toBe('40%');
    await range.focus();
    await page.keyboard.press('Home');
    expect(await pos()).toBe('4%');
    await page.keyboard.press('End');
    expect(await pos()).toBe('96%');
    // With reduced motion the divider never moves on its own.
    await page.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }));
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    expect(await pos()).toBe('96%');
});

test('the compare follows the page scroll until the reader moves it', async ({ page }) => {
    await page.goto('/');
    const compare = page.locator('[data-compare]');
    const range = page.getByRole('slider', { name: 'Drag to modernize the legacy sheet' });
    const pos = () => compare.evaluate((box) => parseFloat(box.style.getPropertyValue('--pos')));
    const scrollToScreen = (part) =>
        page.evaluate((share) => scrollTo({ top: innerHeight * share, behavior: 'instant' }), part);

    // On arrival the divider sweeps in from the legacy side and rests at its starting value.
    await expect.poll(pos).toBe(50);
    expect(Number(await range.inputValue())).toBe(50);

    // Reading down the first screen modernizes the sheet, and scrolling back restores it.
    await scrollToScreen(0.3);
    await expect.poll(pos).toBeLessThan(40);
    const partWay = await pos();
    expect(partWay).toBeGreaterThan(8);
    await scrollToScreen(1);
    await expect.poll(pos).toBe(8);
    expect(Number(await range.inputValue())).toBe(8);
    await scrollToScreen(0);
    await expect.poll(pos).toBe(50);

    // Once the reader moves the divider it is theirs: scrolling no longer changes it.
    await range.focus({ preventScroll: true });
    await page.keyboard.press('End');
    await expect.poll(pos).toBe(96);
    await scrollToScreen(1);
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 300)));
    expect(await pos()).toBe(96);
    await scrollToScreen(0);
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 300)));
    expect(await pos()).toBe(96);
});

test('the proof deck shows one panel at a time and follows the arrow keys', async ({ page }) => {
    await page.goto('/');
    const deck = page.locator('#proof .kw-deck');
    const tabs = deck.getByRole('tab');
    const panels = deck.locator('.kw-deck__panel');
    await expect(tabs).toHaveText(proofTabs);
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true');
    await expect(panels.nth(0)).toBeVisible();
    await expect(deck.locator('.kw-deck__panel:not([hidden])')).toHaveCount(1);

    await tabs.nth(2).click();
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'false');
    await expect(tabs.nth(0)).toHaveAttribute('tabindex', '-1');
    await expect(deck.getByRole('tabpanel', { name: 'SQL you can trust' })).toBeVisible();
    await expect(panels.nth(0)).toBeHidden();
    await expect(deck.locator('.kw-deck__panel:not([hidden])')).toHaveCount(1);

    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(3)).toBeFocused();
    await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(0)).toBeFocused();
    await expect(panels.nth(0)).toBeVisible();
    await page.keyboard.press('End');
    await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
    await expect(deck.getByRole('tabpanel', { name: 'Stack parity' }).getByRole('link')).toHaveAttribute(
        'href',
        /^\//,
    );
});

test('each proof lists what its run does in a console', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const deck = page.locator('#proof .kw-deck');
    const tabs = deck.getByRole('tab');
    const runs = { race: 7, regression: 6, sql: 6, parity: 5 };
    for (const [index, [id, count]] of Object.entries(runs).entries()) {
        await tabs.nth(index).click();
        const stage = deck.locator(`#proof-${id} .kw-deck__stage.kw-console`);
        await expect(stage).toBeVisible();
        await expect(stage.locator('.kw-console__bar span')).toHaveText([
            'What the run does',
            proofTabs[index],
        ]);
        const lines = stage.locator('.kw-console__lines > li');
        await expect(lines).toHaveCount(count);
        for (const line of await lines.all()) {
            await expect(line).toHaveAttribute('data-k', /^(cmd|step|ok|warn|done)$/);
            await expect(line).not.toBeEmpty();
            await expect(line).toBeVisible();
        }
        // The script numbers the lines so they arrive in order.
        expect(
            await lines.evaluateAll((all) => all.map((line) => line.style.getPropertyValue('--l'))),
        ).toEqual([...Array(count).keys()].map(String));
    }
    await tabs.nth(0).click();
    const race = deck.locator('#proof-race .kw-console');
    await expect(race.locator('.kw-console__lines > li').first()).toHaveText('composer test');
    await expect(race.locator('.kw-console__lines > li').first()).toHaveAttribute('data-k', 'cmd');
    // The live race follows the lines inside the same console; the code excerpt is gone.
    await expect(race.locator('.kw-console__lines ~ [data-race]')).toHaveCount(1);
    await expect(page.locator('.kw-code__line')).toHaveCount(0);
});

test('the playbook opens one practice at a time', async ({ page }) => {
    await page.goto('/');
    const playbook = page.locator('#approach .kw-playbook');
    const heads = playbook.locator('.kw-play__head');
    const bodies = playbook.locator('.kw-play__body');
    const expanded = () =>
        heads.evaluateAll((all) => all.map((head) => head.getAttribute('aria-expanded')));
    await expect(playbook).toHaveAttribute('data-accordion', '');
    await expect(heads).toHaveCount(6);
    // Each head is a button inside a level 3 heading and names its region.
    await expect(playbook.getByRole('heading', { level: 3 })).toHaveCount(6);
    for (const index of [0, 1, 2, 3, 4, 5]) {
        const id = await heads.nth(index).getAttribute('aria-controls');
        await expect(bodies.nth(index)).toHaveAttribute('id', id);
        await expect(bodies.nth(index)).toHaveAttribute('role', 'region');
        await expect(bodies.nth(index)).toHaveAttribute(
            'aria-labelledby',
            await heads.nth(index).getAttribute('id'),
        );
    }
    expect(await expanded()).toEqual(['true', 'false', 'false', 'false', 'false', 'false']);
    await expect(bodies.nth(0).locator('.kw-play__points li').first()).toBeVisible();
    await expect(bodies.nth(1).locator('.kw-play__points li').first()).toBeHidden();

    await heads.nth(1).click();
    expect(await expanded()).toEqual(['false', 'true', 'false', 'false', 'false', 'false']);
    await expect(heads.nth(1)).toHaveText('Confidential data');
    await expect(bodies.nth(1).locator('.kw-play__points li')).toHaveCount(3);
    await expect(bodies.nth(1).locator('.kw-play__points li').first()).toBeVisible();
    await expect(bodies.nth(1).getByRole('link')).toBeVisible();
    await expect(bodies.nth(1).getByRole('link')).toHaveAttribute('href', /.+/);
    await expect(bodies.nth(0).locator('.kw-play__points li').first()).toBeHidden();

    // The keyboard opens a row like any button, and pressing the open row closes it.
    await heads.nth(4).focus();
    await page.keyboard.press('Enter');
    expect(await expanded()).toEqual(['false', 'false', 'false', 'false', 'true', 'false']);
    await page.keyboard.press('Space');
    expect(await expanded()).toEqual(['false', 'false', 'false', 'false', 'false', 'false']);
    await expect(bodies.nth(4).locator('.kw-play__points li').first()).toBeHidden();
});

test('the approval race answers 200, then 409, and resets', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    const race = page.locator('[data-race]');
    const out = (lane) => race.locator(`[data-out="${lane}"]`);
    const approve = (reviewer) =>
        race
            .locator('.kw-race__lane')
            .filter({ hasText: reviewer })
            .getByRole('button', { name: 'Approve v1' });

    await expect(out('a')).toHaveText('Waiting');
    await expect(out('b')).toHaveText('Waiting');

    await approve('Reviewer A').click();
    await expect(out('a')).toHaveText(win);
    await expect(out('a')).toHaveAttribute('data-status', '200');
    await expect(approve('Reviewer A')).toBeDisabled();
    await expect(out('b')).toHaveText('Waiting');
    await expect(approve('Reviewer B')).toBeEnabled();

    await approve('Reviewer B').click();
    await expect(out('b')).toHaveText(conflict);
    await expect(out('b')).toHaveAttribute('data-status', '409');
    await expect(approve('Reviewer B')).toBeDisabled();

    await race.getByRole('button', { name: 'Reset' }).click();
    await expect(out('a')).toHaveText('Waiting');
    await expect(out('a')).not.toHaveAttribute('data-status', /./);
    await expect(approve('Reviewer A')).toBeEnabled();

    // Whoever approves first after a reset wins.
    await approve('Reviewer B').click();
    await expect(out('b')).toHaveText(win);
    await approve('Reviewer A').click();
    await expect(out('a')).toHaveText(conflict);

    // The race keeps its answers while the reader looks at another proof and comes back.
    const tabs = page.locator('#proof').getByRole('tab');
    await tabs.nth(1).click();
    await expect(race).toBeHidden();
    await tabs.nth(0).click();
    await expect(out('b')).toHaveText(win);
    expect(errors).toEqual([]);
});

for (const width of [320, 375]) {
    test(`the home page fits ${width}px without sideways scrolling`, async ({ page }) => {
        await page.setViewportSize({ width, height: 740 });
        await page.goto('/');
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        // Every proof and practice still fits once it is the one on show.
        for (const control of await page.locator('main [role="tab"], main .kw-play__head').all()) {
            await control.click();
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
    });
}

test('at 320px the home page remains usable in dark RTL', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    // The header keeps the theme switch on a phone; the links move into the drawer.
    await page.locator('.kw-header').getByRole('button', { name: 'Dark mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.locator('html').evaluate((html) => {
        html.dir = 'rtl';
    });
    await page.evaluate(() => document.fonts.ready);

    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    await expect(page.getByRole('list', { name: 'The TALL stack' }).getByRole('listitem')).toHaveText([
        /Tailwind CSS/,
        /Alpine\.js/,
        /Laravel/,
        /Livewire/,
    ]);
    await page.getByRole('link', { name: 'See selected work' }).click();
    await expect(page).toHaveURL(/#work$/);
    await expect(page.locator('#work .kw-craft').first().getByRole('link')).toHaveAttribute(
        'href',
        '/developer/request-trace/',
    );

    const contact = page.locator('.kw-contact');
    await expect(contact.getByRole('link', { name: 'Email Youssef' })).toHaveAttribute(
        'href',
        /^mailto:/,
    );
    await expect(contact.getByRole('link', { name: 'Read my CV' })).toHaveAttribute('href', '/cv/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.getByRole('link', { name: 'Open the whole Toolbox' }).click();
    await expect(page).toHaveURL('/workbench/');
});

test('at 320px the Workbench preview remains usable in dark RTL', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/workbench/');
    await page.getByRole('button', { name: 'Dark mode' }).click();
    await page.locator('html').evaluate((html) => {
        html.dir = 'rtl';
    });
    const preview = page.locator('#featured-workflows');
    const compare = preview.getByRole('button', { name: 'Site average' });
    await compare.scrollIntoViewIfNeeded();
    const button = await compare.boundingBox();
    expect(Math.round(button.height)).toBeGreaterThanOrEqual(44);
    await compare.click();
    await expect(preview.getByRole('status')).toContainText('59.6%');
    await preview.getByRole('button', { name: 'HR workflows' }).click();
    await preview.getByRole('button', { name: 'Morning only' }).click();
    await expect(preview.getByRole('status')).toContainText('8h');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test.describe('home without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('the thesis, every piece of work, proof and practice stay readable', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('html')).not.toHaveClass(/\bkw-js\b/);
        const title = page.getByRole('heading', { level: 1 });
        await expect(title).toHaveAccessibleName(fullName);
        await expect(title).toBeVisible();

        const thesis = page.locator('.kw-thesis__text');
        await expect(thesis).toBeVisible();
        await expect(thesis).toHaveText(
            'I turn the systems a team has outgrown into software it can grow on, so the next change is easy instead of frightening.',
        );
        await expect(thesis.locator('.kw-thesis__key')).toHaveCount(2);
        await expect(thesis).toHaveCSS('opacity', '1');

        // Without scripts nothing is hidden or collapsed: all six pieces of work, all four proofs
        // with their run lines, and all six practices can be read.
        const stage = page.locator('#work .kw-stage');
        await expect(stage).not.toHaveAttribute('data-playing');
        await expect(stage.locator('[data-autoplay-toggle]')).toBeHidden();
        const cards = stage.locator('.kw-craft');
        await expect(cards).toHaveCount(6);
        for (const card of await cards.all()) {
            await card.scrollIntoViewIfNeeded();
            await expect(card).toBeVisible();
            await expect(card.locator('.kw-craft__body p').first()).toBeVisible();
            await expect(card.getByRole('link')).toBeVisible();
        }
        const proofs = page.locator('#proof .kw-deck__panel');
        await expect(proofs).toHaveCount(4);
        for (const panel of await proofs.all()) {
            await expect(panel).toBeVisible();
            await expect(panel.locator('.kw-console__lines > li').first()).toBeVisible();
        }
        await expect(page.locator('#proof .kw-console__lines > li')).toHaveCount(24);
        const practices = page.locator('#approach .kw-play');
        await expect(practices).toHaveCount(6);
        for (const row of await practices.all()) {
            await row.scrollIntoViewIfNeeded();
            await expect(row.locator('.kw-play__summary')).toBeVisible();
            await expect(row.locator('.kw-play__points li')).toHaveCount(3);
            for (const point of await row.locator('.kw-play__points li').all()) {
                await expect(point).toBeVisible();
            }
            await expect(row.getByRole('link')).toBeVisible();
        }

        // The values read inside the thesis band, and the rising headings are plain text.
        await expect(page.locator('.kw-thesis--band .kw-values > li')).toHaveCount(3);
        const work = page.getByRole('heading', { level: 2, name: 'Six problems worth solving properly' });
        await expect(work).toBeVisible();
        await expect(work.locator('.kw-w')).toHaveCount(0);
        const question = page.locator('.kw-footer').getByRole('heading', { level: 2 });
        await expect(question).toHaveText('Have a system that needs a future?');

        await expect(page.locator('[data-out="a"]')).toHaveText('Waiting');
        await expect(page.getByRole('slider', { name: 'Drag to modernize the legacy sheet' })).toBeAttached();
    });
});

test.describe('static sandbox navigation', () => {
    test.use({ javaScriptEnabled: false });

    test('four flagship demos have direct links and native reference previews', async ({
        page,
    }) => {
        for (const [name, href, heading, reference] of demos) {
            await page.goto('/workbench/');
            await expect(page.getByRole('group', { name: 'Choose a workflow' })).toBeHidden();
            const links = page.getByRole('navigation', { name: 'Try a system demo' });
            await expect(links.getByRole('link')).toHaveCount(4);
            const link = links.getByRole('link', { name: new RegExp(name) });
            await expect(link).toHaveAttribute('href', href);
            await link.click();
            await expect(page).toHaveURL(href);
            const demo = page.getByRole('region', { name: heading, exact: true });
            await expect(demo.getByRole('heading', { name: heading })).toBeVisible();
            const guide = demo.getByRole('complementary', { name: 'Guided challenge' });
            await expect(guide).toContainText('Expected result');
            const preview = guide.locator('details');
            const control = preview.locator('summary');
            await control.press('Enter');
            await expect(preview).toHaveAttribute('open', '');
            await expect(preview.locator('p')).toBeVisible();
            await control.press('Space');
            await expect(preview).not.toHaveAttribute('open', '');
            const referenceLink = guide.getByRole('link');
            await expect(referenceLink).toHaveAttribute('href', reference);
            await referenceLink.click();
            await expect(page.locator(reference.slice(reference.indexOf('#')))).toBeAttached();
        }
    });
});

test('the header shows the Interlock K in both directions', async ({ page }) => {
    await page.goto('/workbench/');
    const mark = page.locator('header .kw-brand__mark');
    await expect(mark).toBeVisible();
    expect(await mark.evaluate((node) => node.tagName.toLowerCase())).toBe('svg');
    expect((await mark.boundingBox()).width).toBe(42);

    await page.evaluate(() => {
        document.documentElement.dir = 'rtl';
    });
    expect(await mark.evaluate((node) => getComputedStyle(node).transform)).toBe('none');
    const cursor = await mark.locator('.kw-brand__cursor').boundingBox();
    const bracket = await mark.locator('.kw-brand__bracket').boundingBox();
    expect(cursor.x).toBeLessThan(bracket.x);
});
