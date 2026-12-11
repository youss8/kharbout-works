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

const scenes = ['Intro', 'Thesis', 'The cutover', 'Selected work', 'Proof', 'Reach', 'Approach', 'Contact'];

test('the home page plays the film in eight scenes', async ({ page }) => {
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
    expect(
        await page.locator('main [data-scene]').evaluateAll((all) => all.map((scene) => scene.dataset.scene)),
    ).toEqual(scenes);
    // The cover lifts, and the script adds its counter. On the title card the slate names the
    // scene, so the counter stays out of sight until scene two.
    await expect(page.locator('.cine-pre')).toHaveCount(0);
    const counter = page.locator('.cine-scene');
    await expect(counter).toContainText('/ 08');
    await expect(counter).toHaveClass(/is-intro/);
    await expect(page.locator('.cine-hero__slate')).toContainText('Scene 01 / 08 — Intro');
    // The script builds the title card and then hands it to the reader.
    const card = page.locator('.cine-hero');
    await expect(card).toHaveClass(/is-live/);
    await expect(page.locator('html')).not.toHaveClass(/cine-arming/);
    await expect(card.locator('.cine-hero__name')).not.toHaveClass(/is-drafting/);
    await expect(card.locator('[data-cine-timecode]')).not.toHaveText('00:00:00:00');
    await expect(card.locator('.cine-hero__claim')).toHaveText(
        'is a TALL Stack Developer who specializes in modernizing legacy systems into scalable web solutions',
    );
    await expect(card.locator('.cine-hero__claim strong')).toHaveText('TALL Stack Developer');
    await expect(card.locator('.cine-hero__claim mark')).toHaveText('modernizing legacy systems');
    // The portrait rises out of its tile: the head stands over the tile's top edge.
    const portrait = page.getByRole('img', { name: /^Youssef Kharbout, smiling/ });
    await expect(portrait).toBeVisible();
    const [tile, face] = await Promise.all([
        card.locator('.cine-hero__tile').boundingBox(),
        portrait.boundingBox(),
    ]);
    expect(face.y).toBeLessThan(tile.y - tile.height * 0.2);
    expect(Math.abs(face.y + face.height - (tile.y + tile.height))).toBeLessThan(2);
    // The first screen offers the work and the CV, and carries no availability or location line.
    const actions = page.locator('.cine-hero__actions a');
    await expect(actions).toHaveText([/^See the work/, /^Open the CV/]);
    await expect(actions.nth(0)).toHaveAttribute('href', '#work');
    await expect(actions.nth(1)).toHaveAttribute('href', '/cv/');
    await expect(card).not.toContainText(/February 2027|Aleppo/);
    // "TALL Stack Developer" is said once, in the claim; the stack is a list of its four parts,
    // each with what it is for, standing under the portrait.
    expect((await card.innerText()).match(/tall stack developer/gi)).toHaveLength(1);
    const stack = page.getByRole('list', { name: 'The TALL stack' }).getByRole('listitem');
    await expect(stack).toHaveText([
        'Tailwind CSS Styling',
        'Alpine.js Interaction',
        'Laravel Application',
        'Livewire Live UI',
    ]);
    const slabs = await stack.evaluateAll((items) =>
        items.map((item) => Math.round(item.getBoundingClientRect().top)),
    );
    expect(slabs).toEqual([...slabs].sort((a, b) => a - b));
    expect(slabs[0]).toBeGreaterThanOrEqual(Math.round(tile.y + tile.height));

    await expect(page.locator('#work .cine-card:not(.cine-card--end)')).toHaveCount(6);
    await expect(page.locator('#work .kw-fig')).toHaveCount(6);
    // The values sit inside the thesis band, after the passage, and nowhere else.
    const band = page.locator('section.cine-thesis.cine-band');
    await expect(band).toHaveCount(1);
    await expect(band.locator('.cine-key')).toHaveCount(2);
    await expect(band.locator('.cine-thesis__text ~ .cine-values > li')).toHaveCount(3);
    await expect(page.locator('.cine-values')).toHaveCount(1);
    // One proof is live on the page; the other three and the full list are one click away.
    await expect(page.locator('#proof [data-race]')).toHaveCount(1);
    await expect(page.locator('#proof .cine-proof__more a')).toContainText([...proofTabs.slice(1), 'All the proof']);
    await expect(page.locator('.cine-reach__grid > li')).toHaveCount(4);
    await expect(page.locator('#approach .cine-habit')).toHaveCount(6);
    await expect(page.locator('#contact').getByRole('link', { name: 'Email Youssef' })).toHaveAttribute(
        'href',
        /^mailto:/,
    );
    // The page before the film is gone.
    await expect(page.locator('.kw-intro, .kw-stage, .kw-deck, .kw-playbook, .kw-picks, [data-compare]')).toHaveCount(0);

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

test('the Approach page lays the six practices out as a film strip', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/approach/');
    const frames = page.locator('.ap-strip .ap-frame');
    await expect(frames).toHaveCount(6);
    await expect(frames.locator('h2.ap-frame__title')).toHaveCount(6);
    // Every frame carries its three specifics and one link to evidence, with or without the scroll script.
    await expect(frames.nth(5).locator('.ap-frame__points li')).toHaveCount(3);
    await frames.nth(5).scrollIntoViewIfNeeded();
    await expect(frames.nth(5).getByRole('link')).toBeVisible();
    await expect(page.locator('.kw-playbook')).toHaveCount(0);
    expect(errors).toEqual([]);
});

// At 420px the footer is taller than the viewport, so it must drop the sticky curtain.
for (const height of [640, 420]) {
    test(`at 1024x${height} the footer's first link scrolls into view`, async ({ page }) => {
        await page.setViewportSize({ width: 1024, height });
        await page.goto('/');
        // The opening title covers the whole page on a first visit; the footer is read once it has lifted.
        await expect(page.locator('.cine-pre')).toHaveCount(0);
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

test('each piece of work names a problem, shows its move and links to something runnable', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const cards = page.locator('#work .cine-card:not(.cine-card--end)');
    await expect(cards).toHaveCount(6);
    await expect(page.locator('#work .cine-card__no')).toHaveText(['01', '02', '03', '04', '05', '06']);
    for (const card of await cards.all()) {
        await expect(card.locator('.cine-card__kind')).not.toBeEmpty();
        await expect(card.getByRole('heading', { level: 3 })).not.toBeEmpty();
        await expect(card.locator('dt')).toHaveText(['Problem', 'My move']);
        for (const answer of await card.locator('dd').all()) await expect(answer).not.toBeEmpty();
        await expect(card.locator('.kw-fig figcaption')).not.toBeEmpty();
        await expect(card.getByRole('link')).toHaveAttribute('href', /^\/(developer|systems|vault)\//);
    }
    await expect(page.locator('#work .cine-card--end')).toHaveAttribute('href', '/systems/');
});

test('on a wide screen the reel of work is held and scrolling drives it sideways', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.locator('.cine-pre')).toHaveCount(0);
    const work = page.locator('.cine-work');
    await expect(work).toHaveClass(/is-driven/);
    const shift = () =>
        page.locator('.cine-work__track').evaluate((track) => new DOMMatrix(getComputedStyle(track).transform).m41);
    const number = page.locator('[data-cine-work-no]');

    const span = await pinnedSpan(page, '.cine-work');
    await jumpTo(page, span.top + 2);
    await expect(number).toHaveText('01');
    await jumpTo(page, (span.top + span.end) / 2);
    await expect.poll(shift).toBeLessThan(-800);
    expect(await work.evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(0);
    await expect(number).not.toHaveText('01');
    // At the end of the hold the closing card has arrived and the page moves on.
    await jumpTo(page, span.end - 2);
    await expect(number).toHaveText('06');
    await expect(page.locator('#work .cine-card--end')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);
    expect(errors).toEqual([]);
});

test('with reduced motion nothing is pinned, split or covered, and the scene counter still follows', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.cine-scene')).toContainText('01');
    await expect(page.locator('.cine-pre')).toHaveCount(0);
    await expect(page.locator('.pin-spacer')).toHaveCount(0);
    await expect(page.locator('.cine-work')).not.toHaveClass(/is-driven/);
    await expect(page.locator('.cine-cursor')).toHaveCount(0);
    expect(await page.locator('#work-h').evaluate((heading) => heading.childElementCount)).toBe(0);
    await expect(page.locator('[data-cine-pct]')).toHaveText('50');
    await expect(page.locator('.cine-reach__grid b')).toHaveText(['20', '50', '20', '123']);

    await page.locator('#proof').evaluate((scene) => scene.scrollIntoView({ block: 'start', behavior: 'instant' }));
    await expect(page.locator('.cine-scene')).toContainText('05');
    await expect(page.locator('.cine-scene')).toContainText('Proof');
    expect(errors).toEqual([]);
});

test('the header stays on screen after scrolling down', async ({ page }) => {
    await page.goto('/');
    // The opening title covers the header too on a first visit; it takes clicks once the title has lifted.
    await expect(page.locator('.cine-pre')).toHaveCount(0);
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

test('the name is one h1 that reads as the full name, set once in two lines', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveCount(1);
    await expect(title).toHaveAccessibleName(fullName);
    // The letters are decoration for assistive technology; the label carries the name.
    await expect(title.locator('.cine-hero__line')).toHaveText(['Youssef', 'Kharbout']);
    for (const line of await title.locator('.cine-hero__line').all()) {
        await expect(line).toHaveAttribute('aria-hidden', 'true');
    }
    // The name is set once. Each line carries its own text for the ink the script lays over it,
    // and at rest (here, with reduced motion) it is not drafted and nothing lies over it.
    const lines = title.locator('.cine-hero__line');
    await expect(lines).toHaveCount(2);
    await expect(lines.nth(0)).toHaveAttribute('data-ink', 'Youssef');
    await expect(lines.nth(1)).toHaveAttribute('data-ink', 'Kharbout');
    await expect(title).not.toHaveClass(/is-drafting/);
    // Both lines stand on the frame's leading edge, and the name is the widest thing in its column.
    const edges = await lines.evaluateAll((all) =>
        all.map((line) => {
            const range = document.createRange();
            range.selectNodeContents(line);
            return Math.round(range.getBoundingClientRect().left);
        }),
    );
    expect(Math.abs(edges[0] - edges[1])).toBeLessThan(24);
    const fits = () =>
        page.evaluate(() => {
            const card = document.querySelector('.cine-hero').getBoundingClientRect();
            const name = document.querySelector('.cine-hero__name').getBoundingClientRect();
            const tower = document.querySelector('.cine-hero__tower').getBoundingClientRect();
            return {
                nameInside: name.left >= card.left && name.right <= card.right,
                towerInside: tower.left >= card.left && tower.right <= card.right + 1,
                apart: name.right <= tower.left || name.bottom <= tower.top,
            };
        });
    expect(await fits()).toEqual({ nameInside: true, towerInside: true, apart: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1280);

    // A tablet stands the tower beside the claim; a phone stacks the card in one column.
    await page.setViewportSize({ width: 768, height: 1024 });
    expect(await fits()).toEqual({ nameInside: true, towerInside: true, apart: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(768);
    await page.setViewportSize({ width: 375, height: 740 });
    expect(await fits()).toEqual({ nameInside: true, towerInside: true, apart: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

const pinnedSpan = (page, selector) =>
    page.locator(selector).evaluate((scene) => {
        const spacer = scene.closest('.pin-spacer');
        const top = spacer.getBoundingClientRect().top + scrollY;
        return { top, end: top + spacer.offsetHeight - innerHeight };
    });
const jumpTo = (page, top) => page.evaluate((y) => scrollTo({ top: y, behavior: 'instant' }), top);

test('scrolling through the cutover migrates the sheet and counts the unknowns down', async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await expect(page.locator('.cine-pre')).toHaveCount(0);
    const stage = page.locator('[data-cine-stage]');
    await expect(stage).toHaveAttribute('data-unknowns', '6');
    const wipe = () => stage.evaluate((el) => Number(el.style.getPropertyValue('--p')));

    const span = await pinnedSpan(page, '.cine-cut');
    await jumpTo(page, span.top + 2);
    await expect(page.locator('[data-cine-pct]')).toHaveText('0');
    await expect(page.locator('[data-cine-left]')).toHaveText('6');
    await jumpTo(page, (span.top + span.end) / 2);
    await expect.poll(wipe).toBeGreaterThan(0.3);
    expect(await wipe()).toBeLessThan(0.8);
    // The scene is held in place while it plays.
    expect(await page.locator('.cine-cut').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(0);
    await jumpTo(page, span.end - 2);
    await expect(page.locator('[data-cine-pct]')).toHaveText('100');
    await expect(page.locator('[data-cine-left]')).toHaveText('0');
    await expect.poll(wipe).toBe(1);
    expect(errors).toEqual([]);
});

test('the approval race answers 200, then 409, logs what the server did, and resets', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await expect(page.locator('.cine-pre')).toHaveCount(0);
    const race = page.locator('[data-race]');
    const out = (lane) => race.locator(`[data-out="${lane}"]`);
    const approve = (reviewer) =>
        race.locator('.cine-lane').filter({ hasText: reviewer }).getByRole('button', { name: 'Approve' });
    const log = race.locator('.cine-term li:visible');
    const reset = race.getByRole('button', { name: 'Reset the race' });

    await expect(out('a')).toHaveText('Waiting');
    await expect(out('b')).toHaveText('Waiting');
    await expect(log).toHaveCount(1);
    await expect(reset).toBeHidden();
    await expect(race.locator('.cine-pill')).toHaveText('In review');

    await approve('Reviewer A').click();
    await expect(out('a')).toHaveText(win);
    await expect(out('a')).toHaveAttribute('data-status', '200');
    await expect(approve('Reviewer A')).toBeDisabled();
    await expect(out('b')).toHaveText('Waiting');
    await expect(approve('Reviewer B')).toBeEnabled();
    await expect(race.locator('.cine-pill')).toHaveText('Approved');
    await expect(race.locator('[data-version]')).toHaveText('2');
    await expect(log).toHaveCount(3);

    await approve('Reviewer B').click();
    await expect(out('b')).toHaveText(conflict);
    await expect(out('b')).toHaveAttribute('data-status', '409');
    await expect(approve('Reviewer B')).toBeDisabled();
    await expect(log).toHaveCount(4);
    await expect(log.last()).toContainText('stale_version');

    await reset.click();
    await expect(out('a')).toHaveText('Waiting');
    await expect(out('a')).not.toHaveAttribute('data-status', /./);
    await expect(approve('Reviewer A')).toBeEnabled();
    await expect(log).toHaveCount(1);
    await expect(reset).toBeHidden();

    // Whoever approves first after a reset wins.
    await approve('Reviewer B').click();
    await expect(out('b')).toHaveText(win);
    await approve('Reviewer A').click();
    await expect(out('a')).toHaveText(conflict);
    expect(errors).toEqual([]);
});

for (const width of [320, 375]) {
    test(`the home page fits ${width}px without sideways scrolling`, async ({ page }) => {
        await page.setViewportSize({ width, height: 740 });
        await page.goto('/');
        await page.evaluate(() => document.fonts.ready);
        await expect(page.locator('.cine-pre')).toHaveCount(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        // The reel of work scrolls sideways inside itself; the page never does, top to bottom.
        for (const share of [0.25, 0.5, 0.75, 1]) {
            await page.evaluate(
                (part) => scrollTo({ top: document.documentElement.scrollHeight * part, behavior: 'instant' }),
                share,
            );
            expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        }
        const reel = page.locator('.cine-work__viewport');
        expect(await reel.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
        await expect(page.locator('.cine-work')).not.toHaveClass(/is-driven/);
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
    await page.getByRole('link', { name: 'Scroll to roll the film' }).click();
    await expect(page).toHaveURL(/#thesis$/);
    await expect(page.locator('#work .cine-card').first().getByRole('link')).toHaveAttribute(
        'href',
        '/developer/request-trace/',
    );

    const contact = page.locator('.cine-contact');
    await expect(contact.getByRole('link', { name: 'Email Youssef' })).toHaveAttribute(
        'href',
        /^mailto:/,
    );
    await expect(contact.getByRole('link', { name: 'Read my CV' })).toHaveAttribute('href', '/cv/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.getByRole('link', { name: 'The full approach' }).click();
    await expect(page).toHaveURL('/approach/');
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

    test('every scene reads top to bottom with nothing hidden behind the film', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('html')).not.toHaveClass(/\bkw-js\b/);
        const title = page.getByRole('heading', { level: 1 });
        await expect(title).toHaveAccessibleName(fullName);
        await expect(title).toBeVisible();
        // The opening cover is lifted by the script, so without scripts it must never show.
        await expect(page.locator('.cine-pre')).toBeHidden();

        const thesis = page.locator('.cine-thesis__text');
        await expect(thesis).toBeVisible();
        await expect(thesis).toHaveText(
            'I turn the systems a team has outgrown into software it can grow on, so the next change is easy instead of frightening.',
        );
        await expect(thesis.locator('.cine-key')).toHaveCount(2);
        await expect(thesis).toHaveCSS('opacity', '1');
        await expect(page.locator('.cine-thesis .cine-values > li')).toHaveCount(3);

        // The cutover rests half and half: both the legacy sheet and the application can be seen.
        await expect(page.locator('[data-cine-pct]')).toHaveText('50');
        await expect(page.locator('.cine-pane--modern')).toBeVisible();
        await expect(page.locator('.pin-spacer')).toHaveCount(0);

        const cards = page.locator('#work .cine-card:not(.cine-card--end)');
        await expect(cards).toHaveCount(6);
        for (const card of await cards.all()) {
            await card.scrollIntoViewIfNeeded();
            await expect(card.getByRole('heading', { level: 3 })).toBeVisible();
            await expect(card.locator('dd')).toHaveCount(2);
            await expect(card.locator('.kw-fig')).toBeVisible();
            await expect(card.getByRole('link')).toBeVisible();
        }
        const habits = page.locator('#approach .cine-habit');
        await expect(habits).toHaveCount(6);
        for (const habit of await habits.all()) {
            await habit.scrollIntoViewIfNeeded();
            await expect(habit.locator('.cine-habit__sum')).toBeVisible();
            await expect(habit.locator('li')).toHaveCount(3);
            await expect(habit.getByRole('link')).toBeVisible();
        }
        await expect(page.locator('.cine-reach__grid b')).toHaveText(['20', '50', '20', '123']);

        // The rising headings are plain text, and the race shows its starting state.
        const work = page.getByRole('heading', { level: 2, name: 'Six problems worth solving properly' });
        await expect(work).toBeVisible();
        expect(await work.evaluate((heading) => heading.childElementCount)).toBe(0);
        await expect(page.locator('[data-out="a"]')).toHaveText('Waiting');
        await expect(page.locator('.cine-term li:visible')).toHaveCount(1);
        await expect(page.locator('[data-race-reset]')).toBeHidden();
        const question = page.locator('.kw-footer').getByRole('heading', { level: 2 });
        await expect(question).toHaveText('Have a system that needs a future?');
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
