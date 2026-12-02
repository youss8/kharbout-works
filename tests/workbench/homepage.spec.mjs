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

const headline = 'TALL stack developer for operations teams';
const win = '200 OK · approved, version 2 · 1 audit event';
const conflict = '409 Conflict · stale_version · state approved';
const caseFiles = [
    ['Project, donor and funding tracking', tracking],
    ['HR lifecycle platform', hr],
    ['IT operations and asset helpdesk', '/systems/01-it-ops-helpdesk/'],
];

const collectErrors = (page) => {
    const errors = [];
    page.on('console', (message) => {
        if (message.type() === 'error' || message.type() === 'warning') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    return errors;
};

test('the home page tells the Marked Up story in one pass', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    const body = page.locator('body');
    await expect(body).toHaveAttribute('data-i18n', '');
    await expect(body).toHaveAttribute(
        'data-de-title',
        'Youssef Kharbout, TALL-Stack-Entwickler · Kharbout Works',
    );

    const title = page.getByRole('heading', { level: 1 });
    await expect(title).toHaveCount(1);
    await expect(title).toHaveText(headline);
    await expect(title.locator('.kw-mark')).toHaveAttribute('data-draw', 'on');

    await expect(page.locator('#work')).toBeAttached();
    await expect(page.locator('.kw-thesis__key')).toHaveCount(2);
    await expect(page.locator('.kw-journey .kw-journey__stop')).toHaveCount(5);

    // The proof story prints lines 13 to 80 of the real ApproveRequest.php, read at build time.
    const code = page.locator('.kw-story .kw-code__line');
    await expect(code).toHaveCount(68);
    await expect(code.first()).toHaveAttribute('data-line', '13');
    await expect(page.locator('.kw-code__line[data-line="49"]')).toContainText(
        "$updated = DB::table('approval_requests')",
    );
    await expect(page.locator('.kw-story__step')).toHaveCount(7);

    const footer = page.locator('.kw-footer__name');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toBeVisible();
    await expect(footer).toHaveText('Youssef Kharbout');
    expect(errors).toEqual([]);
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

test('each case file leads with its outcome and opens its case study', async ({ page }) => {
    await page.goto('/');
    const files = page.locator('#work .kw-casefile');
    await expect(files).toHaveCount(3);
    for (const [index, [name, href]] of caseFiles.entries()) {
        const file = files.nth(index);
        await expect(file.locator('.kw-outcome')).toHaveCount(1);
        await expect(file.locator('.kw-outcome')).not.toBeEmpty();
        await expect(file.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
        await expect(file.locator('.kw-screen img')).toHaveAttribute('src', /^\/screens\/.+\.jpg$/);
    }
    await files.nth(1).getByRole('link', { name: 'HR lifecycle platform' }).click();
    await expect(page).toHaveURL(hr);
});

test('the 60-second brief opens and closes', async ({ page }) => {
    await page.goto('/');
    const open = page.getByRole('button', { name: 'The 60-second version' });
    const brief = page.getByRole('dialog', {
        name: 'Youssef Kharbout, TALL stack developer',
    });
    await expect(brief).toBeHidden();

    await open.click();
    await expect(brief).toBeVisible();
    await expect(brief.getByRole('link', { name: /Download CV \(PDF\)/ })).toHaveAttribute(
        'href',
        '/cv-international.pdf',
    );
    await page.keyboard.press('Escape');
    await expect(brief).toBeHidden();
    await expect(open).toBeFocused();

    await open.click();
    await brief.getByRole('button', { name: 'Close' }).click();
    await expect(brief).toBeHidden();

    await open.click();
    await brief.getByRole('link', { name: 'Read the full story' }).click();
    await expect(brief).toBeHidden();
    await expect(page.locator('#work')).toBeInViewport();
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
    expect(errors).toEqual([]);
});

test('German readers get the race in German, including the waiting state', async ({ page }) => {
    const errors = collectErrors(page);
    await page.addInitScript(() => localStorage.setItem('yok-lang', 'de'));
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await expect(page).toHaveTitle('Youssef Kharbout, TALL-Stack-Entwickler · Kharbout Works');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('operative Teams');

    const lanes = page.locator('[data-race] .kw-race__lane');
    await expect(page.locator('[data-out="b"]')).toHaveText('Wartet');
    await lanes.nth(0).getByRole('button', { name: 'v1 freigeben' }).click();
    await expect(page.locator('[data-out="a"]')).toHaveText(win);
    await expect(lanes.nth(1).locator('strong')).toHaveText('Prüfer B');
    await expect(lanes.nth(1).getByRole('button', { name: 'v1 freigeben' })).toBeEnabled();
    await expect(page.locator('[data-out="b"]')).toHaveText('Wartet');

    await page.locator('[data-race]').getByRole('button', { name: 'Zurücksetzen' }).click();
    await expect(page.locator('[data-out="a"]')).toHaveText('Wartet');
    expect(errors).toEqual([]);
});

test('the hero shows real screens of the three systems, tracking first', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const showcase = page.locator('[data-showcase]');
    const active = showcase.locator('[data-showcase-panel][data-active]');
    await expect(active).toHaveCount(1);
    await expect(active).toHaveAttribute('data-showcase-panel', 'tracking');
    await expect(active.locator('img')).toHaveAttribute('src', '/screens/funding-flow.jpg');
    await expect(active.locator('img')).not.toHaveAttribute('loading', 'lazy');
    await expect(active.getByRole('link')).toHaveAttribute('href', '/systems/03-portfolio-kpi-engine/');

    const tabs = showcase.getByRole('group', { name: 'Choose a system' });
    await expect(tabs.getByRole('button')).toHaveText(['Tracking', 'IT helpdesk', 'HR']);
    await tabs.getByRole('button', { name: 'IT helpdesk' }).click();
    await expect(active).toHaveAttribute('data-showcase-panel', 'it');
    await expect(active).toBeVisible();
    await expect(tabs.getByRole('button', { name: 'IT helpdesk' })).toHaveAttribute('aria-pressed', 'true');
    await expect(tabs.getByRole('button', { name: 'Tracking' })).toHaveAttribute('aria-pressed', 'false');
    // Only the screen on show can be reached with the keyboard.
    await expect(showcase.getByRole('link')).toHaveCount(1);
    await expect(showcase.getByRole('link')).toHaveAttribute('href', '/systems/01-it-ops-helpdesk/');
    // With reduced motion the screens never change on their own.
    await page.waitForTimeout(5600);
    await expect(active).toHaveAttribute('data-showcase-panel', 'it');
});

test('the hero screens change on their own until the reader chooses one', async ({ page }) => {
    await page.goto('/');
    const active = page.locator('[data-showcase-panel][data-active]');
    await expect(active).toHaveAttribute('data-showcase-panel', 'tracking');
    await expect(active).toHaveAttribute('data-showcase-panel', 'it', { timeout: 9000 });
    await page.locator('[data-showcase-show="tracking"]').click();
    await expect(active).toHaveAttribute('data-showcase-panel', 'tracking');
    await page.waitForTimeout(5600);
    await expect(active).toHaveAttribute('data-showcase-panel', 'tracking');
});

for (const width of [375, 1280]) {
    test(`with reduced motion at ${width}px each case file link stays inside its own card`, async ({
        page,
    }) => {
        await page.setViewportSize({ width, height: 740 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto('/');
        // What a pointer hits at the centre of an element, and the case file that hit belongs to.
        const hit = (locator) =>
            locator.evaluate((el) => {
                el.scrollIntoView({ block: 'center' });
                const box = el.getBoundingClientRect();
                const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
                const files = [...document.querySelectorAll('.kw-casefile')];
                return { inside: el.contains(top), file: files.indexOf(top?.closest('.kw-casefile')) };
            });
        // A card's stretched link must not spread over the section heading or the other cards.
        expect((await hit(page.getByRole('link', { name: 'Compare all three' }))).inside).toBe(true);
        const outcomes = page.locator('.kw-casefile .kw-outcome');
        for (let file = 0; file < 3; file++) {
            expect((await hit(outcomes.nth(file))).file).toBe(file);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        // The outcome sits under its card's stretched link, so a click on it opens that case study.
        await outcomes.first().scrollIntoViewIfNeeded();
        const box = await outcomes.first().boundingBox();
        await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
        await expect(page).toHaveURL(tracking);
    });
}

for (const width of [320, 375]) {
    test(`the home page fits ${width}px without sideways scrolling`, async ({ page }) => {
        await page.setViewportSize({ width, height: 740 });
        await page.goto('/');
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        await page.getByRole('button', { name: 'The 60-second version' }).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    });
}

test('at 320px the home page remains usable in dark RTL', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByRole('button', { name: 'Dark mode' }).click();
    await page.locator('html').evaluate((html) => {
        html.dir = 'rtl';
    });
    await page.evaluate(() => document.fonts.ready);

    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
    await expect(page.getByRole('button', { name: 'The 60-second version' })).toBeInViewport();
    const availability = page.locator('dl.kw-facts[aria-label="Availability"]');
    await expect(availability).toContainText('Open to remote work from February 2027');
    await expect(availability).toContainText(
        'Targeting Germany relocation in late 2027 or early 2028',
    );
    await page.getByRole('link', { name: 'Scroll to read the work' }).click();
    await expect(page).toHaveURL(/#work$/);
    await expect(
        page.locator('#work .kw-casefile').first().getByRole('link').first(),
    ).toHaveAttribute('href', tracking);

    const contact = page.locator('.kw-contact');
    await expect(contact.getByRole('link', { name: 'Email Youssef' })).toHaveAttribute(
        'href',
        /^mailto:/,
    );
    await expect(contact.getByRole('link', { name: 'Read my CV' })).toHaveAttribute('href', '/cv/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.getByRole('link', { name: 'All six groups' }).click();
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

    test('the thesis, every outcome and the proof stay readable', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('html')).not.toHaveClass(/\bkw-js\b/);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(headline);

        const thesis = page.locator('.kw-thesis__text');
        await expect(thesis).toBeVisible();
        await expect(thesis).toHaveText(
            'I turn spreadsheets, email and verbal handoffs into systems people trust, and I prove it with tests for the cases that usually break them.',
        );
        await expect(thesis.locator('.kw-thesis__key')).toHaveCount(2);

        const outcomes = page.locator('.kw-casefile .kw-outcome');
        await expect(outcomes).toHaveCount(3);
        for (const outcome of await outcomes.all()) {
            await outcome.scrollIntoViewIfNeeded();
            await expect(outcome).toBeVisible();
            await expect(outcome).toHaveCSS('opacity', '1');
        }
        await expect(thesis).toHaveCSS('opacity', '1');

        await expect(page.locator('[data-showcase-panel][data-active] img')).toBeVisible();
        await expect(page.locator('[data-showcase-tabs]')).toBeHidden();
        await expect(page.locator('.kw-code__line')).toHaveCount(68);
        await expect(page.locator('[data-out="a"]')).toHaveText('Waiting');
        await expect(page.getByRole('dialog')).toBeHidden();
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
    expect((await mark.boundingBox()).width).toBe(36);

    await page.evaluate(() => {
        document.documentElement.dir = 'rtl';
    });
    expect(await mark.evaluate((node) => getComputedStyle(node).transform)).toBe('none');
    const cursor = await mark.locator('.kw-brand__cursor').boundingBox();
    const bracket = await mark.locator('.kw-brand__bracket').boundingBox();
    expect(cursor.x).toBeLessThan(bracket.x);
});
