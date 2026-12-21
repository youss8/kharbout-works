import { execFileSync } from 'node:child_process';
import { expect, test as base } from '@playwright/test';

const test = base.extend({
    runtimeDiagnostics: [async ({ page }, use) => {
        const errors = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (entry) => {
            if (entry.type() === 'error' || entry.type() === 'warning') errors.push(entry.text());
        });
        await use();
        expect(errors, 'Browser console and runtime diagnostics').toEqual([]);
    }, { auto: true }],
});

async function expectToFitViewport(page) {
    await page.waitForLoadState('load');
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => ({
        content: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth,
    }))).toEqual({ content: 375, viewport: 375 });
}

test('CV keeps shared search without loading unrelated feature modules', async ({ page }) => {
    const scripts = [];
    page.on('request', request => {
        if (request.resourceType() === 'script') scripts.push(new URL(request.url()).pathname);
    });
    await page.goto('/cv/');
    // The header search button is retired; the shortcut still opens the shared palette.
    await expect(page.locator('.kw-header [data-ask-open]')).toHaveCount(0);
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('combobox', { name: /search pages/i })).toBeFocused();
    expect(scripts.filter(url => /(?:hr-alpine|portfolio-alpine|pt-funding-flow|prototypes|workspace)\..+\.js$/i.test(url))).toEqual([]);
});

test('theme is established in the head and the user choice survives reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    // Capture the real head's result as the parser reaches the end of it, before body content appears.
    await page.route('**/', async (route) => {
        const response = await route.fetch();
        const html = await response.text();
        await route.fulfill({
            response,
            body: html.replace('</head>', '<script>window.themeBeforeBody = document.documentElement.dataset.theme;</script></head>'),
        });
    });
    await page.goto('/');
    expect(await page.evaluate(() => window.themeBeforeBody)).toBe('light');
    const toggle = page.getByRole('button', { name: 'Dark mode' });
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.focus();
    await page.keyboard.press('Space');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    expect(await page.evaluate(() => localStorage.getItem('yok-theme'))).toBe('dark');
    await page.reload();
    expect(await page.evaluate(() => window.themeBeforeBody)).toBe('dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('the reel names six engineering problems and ends on the case studies', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const reel = page.locator('#work .cine-work__track');
    const cases = [
        { id: 'architecture', move: /I design the schema first/i },
        { id: 'security', move: /I model the threats before code ships/i },
        { id: 'judgment', move: /boring, proven technology/i },
    ];
    await expect(reel.locator('.cine-card:not(.cine-card--end)')).toHaveCount(6);
    for (const { id, move } of cases) {
        const card = reel.locator('#craft-' + id);
        await card.scrollIntoViewIfNeeded();
        await expect(card).toBeVisible();
        await expect(card.locator('.cine-card__kind')).not.toBeEmpty();
        await expect(card.locator('.cine-card__body')).toContainText(move);
    }
    // The end card takes focus and Enter follows it to the case studies.
    await reel.locator('.cine-card--end').focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/work\/$/);
});

test('at 320px the header keeps the theme switch and the menu, and Ctrl K still searches', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto('/');
    const header = page.locator('.kw-header');
    await expect(header.getByRole('button', { name: 'Dark mode' })).toBeVisible();
    await expect(header.getByRole('button', { name: 'Navigation', exact: true })).toBeVisible();
    await expect(header.locator('.kw-search, .kw-lang')).toHaveCount(0);
    await page.keyboard.press('Control+k');
    await expect(page.getByRole('combobox')).toBeFocused();
});

test('mobile navigation works with scripts turned off', async ({ browser }, info) => {
    const page = await browser.newPage({
        baseURL: info.project.use.baseURL,
        javaScriptEnabled: false,
        viewport: { width: 320, height: 740 },
    });
    try {
        await page.goto('/templates/');
        await expect(page.getByRole('button', { name: 'Navigation', exact: true })).toBeHidden();
        await page.locator('noscript summary').filter({ hasText: 'Navigation' }).click();
        const links = page.getByRole('navigation', { name: 'Mobile navigation' });
        await expect(links.getByRole('link', { name: 'Work', exact: true })).toHaveAttribute(
            'href',
            '/work/',
        );
        await expect(links.getByRole('link', { name: 'CV', exact: true })).toBeVisible();
        await expect(links.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute(
            'href',
            '/cv/#contact',
        );
        const toolbox = links.getByRole('link', { name: 'Toolbox', exact: true });
        await expect(toolbox).toHaveAttribute('aria-current', 'page');
        await toolbox.click();
        await expect(page).toHaveURL(/\/workbench\/$/);
    } finally {
        await page.close();
    }
});

test('mobile navigation can be used and dismissed at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await expectToFitViewport(page);
    const open = page.getByRole('button', { name: 'Navigation', exact: true });
    await open.click();
    // M35: the navigation folds out of the bar; the brand, the theme switch and the button stay.
    const menu = page.getByRole('navigation', { name: 'Mobile navigation' });
    const spot = await open.boundingBox();
    await expect(menu).toBeVisible();
    await expect(open).toHaveAttribute('aria-expanded', 'true');
    expect(await open.boundingBox()).toEqual(spot);
    await expect(page.locator('.kw-header .kw-brand')).toBeVisible();
    await page.locator('.kw-header [data-theme-toggle]').click();
    await expect(open).toHaveAttribute('aria-expanded', 'true');
    await page.locator('.kw-header [data-theme-toggle]').click();
    await expect(menu.getByRole('link', { name: 'Work', exact: true })).toBeVisible();
    await expect(menu.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute(
        'href',
        '/cv/#contact',
    );
    await expect(menu.getByRole('link', { name: 'Toolbox', exact: true })).toHaveAttribute(
        'href',
        '/workbench/',
    );
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(open).toHaveAttribute('aria-expanded', 'false');
    await expect(open).toBeFocused();
    await open.click();
    // A press on the page closes it, and so does opening the Contact ink well.
    await page.mouse.click(180, 700);
    await expect(open).toHaveAttribute('aria-expanded', 'false');
    await open.click();
    await page.locator('.kw-header .kw-inkwell__btn').click();
    await expect(open).toHaveAttribute('aria-expanded', 'false');
    await open.click();
    await expect(page.locator('.kw-header .kw-inkwell')).not.toHaveClass(/is-on/);
    await menu.getByRole('link', { name: 'CV', exact: true }).click();
    await expect(page).toHaveURL(/\/cv\/?$/);
    await expectToFitViewport(page);
    await page.getByRole('button', { name: /DACH/ }).click();
    await expectToFitViewport(page);
});

test('CV modes and private employer override update the printable document', async ({ page }) => {
    await page.goto('/cv/');
    const standard = page.getByRole('button', { name: 'English / International' });
    const dach = page.getByRole('button', { name: 'Deutsch / DACH' });
    const employer = page.getByRole('textbox', { name: /Employer/ });
    const sheet = page.getByRole('article');
    const defaultEmployer = 'Hope Center';
    await expect(standard).toHaveAttribute('aria-pressed', 'true');
    await expect(sheet).toHaveAttribute('lang', 'en');
    await expect(employer).toHaveValue(defaultEmployer);
    await dach.focus();
    await page.keyboard.press('Enter');
    await expect(dach).toHaveAttribute('aria-pressed', 'true');
    await expect(sheet).toHaveAttribute('lang', 'de');
    await expect(sheet.getByRole('heading', { name: 'Berufserfahrung' })).toBeVisible();
    await expect(sheet.getByText(/Remote-Arbeit aus Aleppo ab Februar 2027/)).toBeVisible();
    await expect(sheet.getByText(/Umzug nach Deutschland für Ende 2027 oder Anfang 2028 geplant/)).toBeVisible();
    await standard.click();
    await expect(sheet).toHaveAttribute('lang', 'en');
    await expect(sheet.getByRole('heading', { name: 'Professional experience' })).toBeVisible();
    await employer.fill('Fictional Works <b>Group</b>');
    await expect(sheet).toContainText('Fictional Works <b>Group</b>');
    await employer.fill('');
    await expect(sheet).toContainText(defaultEmployer);
    await page.evaluate(() => { window.print = () => { window.workbenchPrintCalls = (window.workbenchPrintCalls ?? 0) + 1; }; });
    await page.getByRole('button', { name: /Print \/ Save PDF/ }).click();
    expect(await page.evaluate(() => window.workbenchPrintCalls)).toBe(1);
    await employer.fill('Fictional Works Group');
    await page.reload();
    await expect(employer).toHaveValue(defaultEmployer);

    // The header's Contact link lands on #contact, and the hiring brief on #downloads.
    const contents = page.getByRole('navigation', { name: 'In this CV' });
    await expect(contents.getByRole('link', { name: 'Contact', exact: true })).toHaveAttribute('href', '#contact');
    await expect(contents.getByRole('link', { name: 'Downloads', exact: true })).toHaveAttribute('href', '#downloads');
    await expect(sheet.getByRole('region', { name: 'Contact', exact: true })).toHaveAttribute('id', 'contact');
    await expect(sheet.getByRole('region', { name: 'Download the CV' })).toHaveAttribute('id', 'downloads');
    await expect(page.locator('#contact')).toHaveCount(1);
    await expect(page.locator('#downloads')).toHaveCount(1);
    // The contents mark the section being read.
    await page.evaluate(() => document.getElementById('experience').scrollIntoView());
    await expect(contents.getByRole('link', { name: 'Experience', exact: true })).toHaveAttribute('aria-current', 'location');
    await expect(contents.locator('[aria-current]')).toHaveCount(1);

    // The site-wide German switch is retired: a stored preference no longer presses the DACH mode.
    await page.evaluate(() => localStorage.setItem('yok-lang', 'de'));
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('.kw-lang')).toHaveCount(0);
    await expect(standard).toHaveAttribute('aria-pressed', 'true');
    await expect(dach).toHaveAttribute('aria-pressed', 'false');
    await expect(sheet).toHaveAttribute('lang', 'en');
    await expect(sheet.getByRole('heading', { name: 'Professional experience' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'In this CV' })).toBeVisible();
    // The CV mode is still the way to read the document in German.
    await dach.click();
    await expect(sheet).toHaveAttribute('lang', 'de');
    await expect(sheet.getByRole('heading', { name: 'Berufserfahrung' })).toBeVisible();
    await page.evaluate(() => localStorage.removeItem('yok-lang'));
});

test('the reviewer dock is retired: selecting text marks nothing and Ctrl K still searches', async ({ page }) => {
    await page.goto('/cv/');
    const lead = page.getByRole('main').getByText('TALL Stack Developer', { exact: true });
    const employer = page.getByRole('textbox', { name: /Employer/ });
    await expect(page.locator('.kw-dock, .kw-pen, .kw-notes')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^(Highlight|Notes)/ })).toHaveCount(0);

    await lead.selectText();
    await lead.dispatchEvent('mouseup');
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 50)));
    await expect(page.locator('main .kw-mark--reader')).toHaveCount(0);
    expect(await page.evaluate(() => getSelection().toString().trim())).toBe('TALL Stack Developer');

    // The shortcut works from inside a form field, and closing returns focus to it.
    await employer.focus();
    await page.keyboard.press('Control+k');
    const search = page.getByRole('dialog', { name: 'Search Kharbout Works' });
    await expect(search).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(search).toBeHidden();
    await expect(employer).toBeFocused();
});

for (const format of ['international', 'dach']) {
    test(`CV exports a text-selectable A4 PDF in ${format} mode`, async ({ page }, testInfo) => {
        await page.goto('/cv/');
        if (format === 'dach') await page.getByRole('button', { name: /DACH/ }).click();
        await page.getByRole('textbox', { name: /Employer/ }).fill('Fictional Works Group');
        await page.getByRole('button', { name: 'Dark mode' }).click();
        await page.emulateMedia({ media: 'print' });
        await page.evaluate(() => document.fonts.ready);
        await expect(page.getByRole('button', { name: /Print \/ Save PDF/ })).toBeHidden();
        await expect(page.getByRole('textbox', { name: /Employer/ })).toBeHidden();
        await expect(page.locator('.kw-header')).toBeHidden();
        await expect(page.locator('.kw-progress')).toBeHidden();
        await expect(page.getByRole('navigation', { name: 'In this CV' })).toBeHidden();
        // Print shows the settled document: nothing waits on a reveal or an entrance animation.
        const settling = await page.locator('.cv-sheet :is(.kw-reveal, [data-enter])').evaluateAll((els) => ({
            total: els.length,
            hidden: els.filter((el) => getComputedStyle(el).opacity !== '1').length,
        }));
        expect(settling.total).toBeGreaterThan(0);
        expect(settling.hidden).toBe(0);
        const filename = testInfo.outputPath(`cv-${format}.pdf`);
        // Prefer the document's own @page size so a missing A4 declaration fails this check.
        await page.pdf({ path: filename, preferCSSPageSize: true, printBackground: true, tagged: true });
        const metadata = execFileSync('pdfinfo', [filename], { encoding: 'utf8' });
        const pages = Number(metadata.match(/^Pages:\s+(\d+)/m)?.[1]);
        expect(pages).toBe(1);
        expect(metadata).toMatch(/^Page size:.*\(A4\)/m);
        expect(metadata).toMatch(/^Tagged:\s+yes/m);
        const pdfText = execFileSync('pdftotext', ['-enc', 'UTF-8', filename, '-'], { encoding: 'utf8' });
        const text = pdfText.replace(/\s+/g, ' ');
        const terms = format === 'dach'
            ? ['Lebenslauf', 'Berufserfahrung', 'Universität Aleppo', 'Deutschland', 'Februar 2027', 'Fallstudie zur Personalverwaltung']
            : ['Curriculum vitae', 'Professional experience', 'University of Aleppo', 'Germany', 'February 2027', 'Staff platform case study'];
        for (const term of ['Youssef Kharbout', 'TALL Stack Developer', 'Fictional Works Group', 'Computer Science Engineer', 'September 2025', 'C1 (EF SET)', 'A1.2', ...terms]) {
            expect(text.toLowerCase()).toContain(term.toLowerCase());
        }
        expect(text).not.toMatch(/(?:GPA|72\s*%|Employer for private PDF|Print \/ Save PDF)/i);
        // Screen-only parts stay out of the PDF: the contents, brief, downloads, header and footer.
        expect(text).not.toMatch(/(?:In this CV|Hiring brief|Download the CV|Skip to content|Back to top|MIT licence)/i);
        // Self-hosted body face, embedded as TrueType: CV parsers can skip Type 3 fonts.
        const fonts = execFileSync('pdffonts', [filename], { encoding: 'utf8' });
        expect(fonts).toMatch(/AtkinsonHyperlegibleNext/);
        expect(fonts).not.toMatch(/Type 3/);
        const urls = execFileSync('pdfinfo', ['-url', filename], { encoding: 'utf8' });
        for (const url of [
            'https://kharbout-works.vercel.app/',
            'https://kharbout-works.vercel.app/work/03-portfolio-kpi-engine/',
            'https://kharbout-works.vercel.app/work/02-hr-lifecycle-crm/',
            'https://cert.efset.org/en/sdshxV',
        ]) {
            expect(urls).toContain(url);
        }
        const textPages = pdfText.split('\f');
        for (let pageIndex = 0; pageIndex < pages; pageIndex++) {
            expect(textPages[pageIndex]?.trim().length, `Text on PDF page ${pageIndex + 1}`).toBeGreaterThan(100);
        }
        await testInfo.attach(`${format} CV · ${pages} A4 page(s)`, { path: filename, contentType: 'application/pdf' });
    });
}
