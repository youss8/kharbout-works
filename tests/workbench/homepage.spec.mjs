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
    await expect(page.locator('.kw-pinwrap > section.kw-sheet.kw-reel#work')).toHaveCount(1);
    await expect(page.locator('.kw-reel__chapters [data-chapter]')).toHaveCount(6);
    await expect(page.locator('.kw-reel__rail')).toHaveCount(0);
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
    await expect(page.locator('#approach [role="tab"]')).toHaveCount(6);
    await expect(page.locator('.kw-picks .kw-pick')).toHaveCount(3);

    // The race panel prints lines 49 to 53 of the real ApproveRequest.php, read at build time.
    const code = page.locator('#proof-race .kw-code__line');
    await expect(code).toHaveCount(5);
    await expect(code.first()).toHaveAttribute('data-line', '49');
    await expect(code.last()).toHaveAttribute('data-line', '53');
    await expect(code.first()).toContainText("$updated = DB::table('approval_requests')");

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

test('the footer offers the email, three link rows and no synthetic-data notice', async ({
    page,
}) => {
    await page.goto('/');
    const footer = page.locator('.kw-footer');
    await expect(footer.locator('.kw-footer__email')).toHaveAttribute('href', /^mailto:.+@.+/);
    await expect(footer.locator('[data-copy-text]')).toHaveText('Copy email');
    await expect(footer.locator('.kw-footer__rows .kw-footer__row')).toHaveCount(3);
    await expect(footer.getByRole('navigation', { name: 'Explore' }).getByRole('link')).toHaveText(
        navLinks.map(([label]) => label),
    );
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
    ['/approach/', null],
]) {
    test(`${path} loads with one headline and marks its header link`, async ({ page }) => {
        const errors = collectErrors(page);
        const response = await page.goto(path);
        expect(response.ok()).toBe(true);
        const title = page.getByRole('heading', { level: 1 });
        await expect(title).toHaveCount(1);
        await expect(title).not.toBeEmpty();
        if (heading) await expect(title).toHaveText(heading);
        await expect(
            page.getByRole('navigation', { name: 'Primary navigation' }).locator('[aria-current="page"]'),
        ).toHaveAttribute('href', path);
        expect(errors).toEqual([]);
    });
}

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
            footer.scrollIntoView({ block: 'start' });
            return footer.getBoundingClientRect().top;
        });
        expect(top).toBeGreaterThanOrEqual(-1);
    });
}

test('each craft card names a problem and links to something runnable', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const cards = page.locator('#work .kw-craft');
    await expect(cards).toHaveCount(6);
    for (const card of await cards.all()) {
        await expect(card.getByRole('heading', { level: 3 })).not.toBeEmpty();
        await expect(card.locator('.kw-craft__body p')).toHaveCount(2);
        await expect(card.locator('.kw-fig figcaption')).not.toBeEmpty();
        await expect(card.locator('.kw-craft__link')).toHaveAttribute('href', /^\//);
    }
    await expect(cards.first().locator('.kw-craft__link')).toHaveAttribute(
        'href',
        '/developer/request-trace/',
    );
    await page.getByRole('link', { name: 'Read the case studies' }).click();
    await expect(page).toHaveURL('/systems/');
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

test('the reel chapters mark the current card and a click brings its card to the reading position', async ({
    page,
}) => {
    // The reel is pinned from 1024x760 when motion is allowed: page scroll moves the cards sideways.
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const reel = page.locator('#work');
    const cards = reel.locator('.kw-craft');
    const chapters = reel.getByRole('list', { name: 'Jump to a piece of work' }).getByRole('link');
    await expect(chapters).toHaveCount(6);
    await expect(chapters).toHaveText([
        /\S/, /\S/, /\S/, /\S/, /\S/, /\S/,
    ]);
    for (const [index, id] of ['race', 'ratio', 'snapshot', 'quote', 'gate', 'views'].entries()) {
        await expect(chapters.nth(index)).toHaveAttribute('href', `#craft-${id}`);
        await expect(cards.nth(index)).toHaveAttribute('id', `craft-${id}`);
    }
    const current = reel.locator('[data-chapter][aria-current="true"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute('data-chapter', 'race');

    // What sits in the middle of the screen: the reading position of the pinned reel.
    const centred = () =>
        page.evaluate(() => {
            const middle = innerWidth / 2;
            const near = [...document.querySelectorAll('#work .kw-craft')].map((card) => {
                const box = card.getBoundingClientRect();
                return Math.abs(box.left + box.width / 2 - middle);
            });
            return near.indexOf(Math.min(...near));
        });
    for (const index of [3, 5, 1]) {
        await chapters.nth(index).click();
        await expect(current).toHaveCount(1);
        await expect(chapters.nth(index)).toHaveAttribute('aria-current', 'true');
        await expect(cards.nth(index)).toHaveAttribute('data-active', '');
        await expect(reel.locator('.kw-craft[data-active]')).toHaveCount(1);
        await expect.poll(centred).toBe(index);
        await expect(cards.nth(index)).toBeInViewport({ ratio: 0.9 });
    }
    // The link is a scroll control here: it does not leave a fragment in the address.
    expect(new URL(page.url()).hash).toBe('');

    // Scrolling the page moves the marker too.
    await page.evaluate(() => {
        const section = document.getElementById('work');
        scrollTo({ top: section.getBoundingClientRect().top + scrollY, behavior: 'instant' });
    });
    await expect(chapters.nth(0)).toHaveAttribute('aria-current', 'true');
    await expect(current).toHaveCount(1);
});

test('where the reel is swiped instead of pinned, the chapters follow the track', async ({ page }) => {
    // Below 1024px, or with reduced motion, the reel is a swipe carousel; chapters show from 640px.
    await page.setViewportSize({ width: 768, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const reel = page.locator('#work');
    const track = reel.locator('.kw-reel__track');
    const chapters = reel.locator('[data-chapter]');
    const current = reel.locator('[data-chapter][aria-current="true"]');
    await expect(current).toHaveAttribute('data-chapter', 'race');

    await chapters.nth(2).click();
    await expect(chapters.nth(2)).toHaveAttribute('aria-current', 'true');
    await expect(current).toHaveCount(1);
    await expect(reel.locator('.kw-craft').nth(2)).toBeInViewport({ ratio: 0.9 });
    expect(await track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);

    // Swiping the track back marks the first chapter again.
    await track.evaluate((el) => el.scrollTo({ left: 0, behavior: 'instant' }));
    await expect(chapters.nth(0)).toHaveAttribute('aria-current', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(768);

    // On a phone the chapters are hidden and the cards are swiped directly.
    await page.setViewportSize({ width: 375, height: 740 });
    await expect(reel.locator('.kw-reel__chapters')).toBeHidden();
    await expect(reel.locator('.kw-craft').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
});

test('the compare range moves the divider between the legacy sheet and the application', async ({
    page,
}) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const compare = page.locator('[data-compare]');
    const range = page.getByRole('slider', { name: 'Drag to modernize the legacy sheet' });
    const pos = () => compare.evaluate((box) => box.style.getPropertyValue('--pos'));
    expect(await pos()).toBe('72%');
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
    await expect.poll(pos).toBe(72);
    expect(Number(await range.inputValue())).toBe(72);

    // Reading down the first screen modernizes the sheet, and scrolling back restores it.
    await scrollToScreen(0.3);
    await expect.poll(pos).toBeLessThan(60);
    const partWay = await pos();
    expect(partWay).toBeGreaterThan(8);
    await scrollToScreen(1);
    await expect.poll(pos).toBe(8);
    expect(Number(await range.inputValue())).toBe(8);
    await scrollToScreen(0);
    await expect.poll(pos).toBe(72);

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

test('the playbook switches practices with a click and the vertical arrow keys', async ({ page }) => {
    await page.goto('/');
    const playbook = page.locator('#approach .kw-playbook');
    const tabs = playbook.getByRole('tab');
    const panels = playbook.locator('.kw-playbook__panel');
    await expect(tabs).toHaveCount(6);
    await expect(playbook.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical');
    await expect(playbook.locator('.kw-playbook__panel:not([hidden])')).toHaveCount(1);
    await expect(panels.nth(0)).toBeVisible();

    await tabs.nth(1).click();
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(panels.nth(1)).toBeVisible();
    await expect(panels.nth(1).getByRole('heading', { level: 3 })).toHaveText('Confidential data');
    await expect(panels.nth(0)).toBeHidden();

    await page.keyboard.press('ArrowDown');
    await expect(tabs.nth(2)).toBeFocused();
    await expect(panels.nth(2)).toBeVisible();
    await page.keyboard.press('ArrowUp');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(playbook.locator('.kw-playbook__panel:not([hidden])')).toHaveCount(1);
    await expect(panels.nth(1).locator('.kw-playbook__points li')).toHaveCount(3);
    await expect(panels.nth(1).getByRole('link')).toHaveAttribute('href', /.+/);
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
        for (const tab of await page.locator('main [role="tab"]').all()) {
            await tab.click();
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

    test('the thesis, every craft card and every proof stay readable', async ({ page }) => {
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

        const cards = page.locator('#work .kw-craft');
        await expect(cards).toHaveCount(6);
        for (const card of await cards.all()) {
            await card.scrollIntoViewIfNeeded();
            await expect(card.getByRole('heading', { level: 3 })).toBeVisible();
        }

        // Without scripts no panel is hidden: all four proofs and all six practices can be read.
        const proofs = page.locator('#proof .kw-deck__panel');
        await expect(proofs).toHaveCount(4);
        for (const panel of await proofs.all()) await expect(panel).toBeVisible();
        const practices = page.locator('#approach .kw-playbook__panel');
        await expect(practices).toHaveCount(6);
        for (const panel of await practices.all()) await expect(panel).toBeVisible();

        // The values read inside the thesis band, and the rising headings are plain text.
        await expect(page.locator('.kw-thesis--band .kw-values > li')).toHaveCount(3);
        const work = page.getByRole('heading', { level: 2, name: 'Six problems worth solving properly' });
        await expect(work).toBeVisible();
        await expect(work.locator('.kw-w')).toHaveCount(0);
        await expect(page.locator('#work [data-chapter]').first()).toHaveAttribute('href', '#craft-race');

        await expect(page.locator('.kw-code__line')).toHaveCount(5);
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
