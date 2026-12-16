import { expect, test } from '@playwright/test';

/*
 * M32 ink well (src/lib/kw/inkwell.ts). Contact holds the ways to reach Youssef and lets them out in
 * place: the page stays, the drops pour from the button on a liquid layer that exists only while
 * they move, and at rest they are plain buttons. Without scripts Contact is the link it always was.
 */

const collectErrors = (page) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    return errors;
};
const skipOpeningTitle = (page) =>
    page.addInitScript(() => {
        try {
            sessionStorage.setItem('kw-film-seen', '1');
        } catch {
            // The title then plays; the last scene is far below it.
        }
    });
const head = (page) => page.locator('.kw-inkwell--head');
const contact = (page) => head(page).locator('.kw-inkwell__btn');
const landed = (well) => expect(well).toHaveClass(/\bis-set\b/);
const closed = (well) => expect(well).not.toHaveClass(/\bis-on\b/);

test.use({ permissions: ['clipboard-read', 'clipboard-write'] });

test('the header Contact opens four ways in place and keeps the page', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/approach/');
    const well = head(page);
    const button = contact(page);
    await expect(button).toHaveAttribute('role', 'button');
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await expect(well.locator('.kw-inkwell__drop').first()).toBeHidden();

    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    // The liquid layer exists while the drops move, holds no text, and is hidden from readers.
    const layer = well.locator('.kw-inkwell__goo');
    await expect(layer).toHaveCount(1);
    await expect(layer).toHaveAttribute('aria-hidden', 'true');
    expect(await layer.evaluate((el) => el.textContent)).toBe('');
    expect(await layer.locator('i').count()).toBe(5);

    await landed(well);
    await expect(layer).toHaveCount(0);
    await expect(page).toHaveURL(/\/approach\/$/);
    await expect(well.getByRole('list', { name: 'Ways to reach Youssef' })).toBeVisible();
    const drops = well.locator('.kw-inkwell__drop');
    await expect(drops).toHaveText(['Copy email', /^LinkedIn/, /^GitHub/, /^CV as PDF/]);
    await expect(drops.nth(1)).toHaveAttribute('href', /linkedin\.com/);
    await expect(drops.nth(2)).toHaveAttribute('href', /github\.com/);
    await expect(drops.nth(3)).toHaveAttribute('href', '/cv-international.pdf');
    // Each drop is a full touch target, below the bar, and none overlaps the next.
    const boxes = await drops.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
    const bar = await page.locator('.kw-header__bar').boundingBox();
    boxes.forEach((box, index) => {
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.top).toBeGreaterThanOrEqual(
            index ? boxes[index - 1].bottom : bar.y + bar.height,
        );
    });
    expect(errors).toEqual([]);
});

test('Copy email copies the address and answers in its drop', async ({ page }) => {
    await page.goto('/approach/');
    await contact(page).click();
    await landed(head(page));
    // By class: its name changes when it answers.
    const copy = head(page).locator('button.kw-inkwell__drop');
    await expect(copy).toHaveText('Copy email');
    const width = (await copy.boundingBox()).width;
    await copy.click();
    await expect(copy).toHaveText('Copied');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/@/);
    expect((await copy.boundingBox()).width).toBeCloseTo(width, 0);
    // Copying leaves the well open.
    await expect(head(page)).toHaveClass(/\bis-on\b/);
});

test('Escape, a press elsewhere and a second press each put the ink back', async ({ page }) => {
    await page.goto('/approach/');
    const well = head(page);
    const button = contact(page);

    await button.click();
    await landed(well);
    await well.locator('.kw-inkwell__drop').nth(1).focus();
    await page.keyboard.press('Escape');
    await closed(well);
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');

    await button.click();
    await landed(well);
    await page.locator('main').click({ position: { x: 20, y: 300 } });
    await closed(well);

    await button.click();
    await landed(well);
    await button.click();
    await closed(well);
    await expect(well.locator('.kw-inkwell__goo')).toHaveCount(0);
});

test('the keyboard opens it with Space and walks the drops in order', async ({ page }) => {
    await page.goto('/approach/');
    const well = head(page);
    await contact(page).focus();
    await page.keyboard.press('Space');
    await landed(well);
    await expect(page).toHaveURL(/\/approach\/$/);
    for (const name of ['Copy email', /^LinkedIn/, /^GitHub/, /^CV as PDF/]) {
        await page.keyboard.press('Tab');
        await expect(page.locator(':focus')).toHaveText(name);
    }
    // Leaving the well closes it behind the reader.
    await page.keyboard.press('Tab');
    await closed(well);
});

test('a modified press still opens the link in a new tab', async ({ page, context }) => {
    await page.goto('/approach/');
    const opened = context.waitForEvent('page');
    await contact(page).click({ modifiers: ['ControlOrMeta'] });
    await expect((await opened).url()).toMatch(/\/cv\/#contact$/);
    await closed(head(page));
});

test.describe('on a phone', () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test('the header shows a round plus that opens the same ways', async ({ page }) => {
        await page.goto('/work/');
        const button = contact(page);
        await expect(button).toBeVisible();
        await expect(button).toHaveAccessibleName('Contact');
        const box = await button.boundingBox();
        expect(Math.round(box.width)).toBe(44);
        expect(Math.round(box.height)).toBe(44);
        await button.click();
        await landed(head(page));
        const drops = head(page).locator('.kw-inkwell__drop');
        await expect(drops).toHaveCount(4);
        for (const box of await drops.evaluateAll((els) =>
            els.map((el) => el.getBoundingClientRect()),
        )) {
            expect(box.left).toBeGreaterThanOrEqual(0);
            expect(box.right).toBeLessThanOrEqual(390);
        }
        expect(
            await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
        ).toBeLessThanOrEqual(0);
    });

    test('the last scene sets its drops beside the round button', async ({ page }) => {
        await skipOpeningTitle(page);
        await page.goto('/');
        await page.locator('.cine-contact').scrollIntoViewIfNeeded();
        const well = page.locator('.kw-inkwell--round');
        await well.locator('.kw-inkwell__btn').click();
        await landed(well);
        const scene = await page.locator('.cine-contact').boundingBox();
        for (const box of await well
            .locator('.kw-inkwell__drop')
            .evaluateAll((els) => els.map((el) => el.getBoundingClientRect()))) {
            expect(box.height).toBeGreaterThanOrEqual(44);
            expect(box.right).toBeLessThanOrEqual(scene.x + scene.width);
            expect(box.bottom).toBeLessThanOrEqual(scene.y + scene.height);
        }
    });
});

test('the home film’s round button lets out three drops and the CV pill steps aside', async ({
    page,
}) => {
    const errors = collectErrors(page);
    await skipOpeningTitle(page);
    await page.goto('/');
    await page.locator('.cine-contact').scrollIntoViewIfNeeded();
    const well = page.locator('.kw-inkwell--round');
    const button = well.locator('.kw-inkwell__btn');
    const cv = page.locator('.cine-contact__cv');
    const before = await cv.boundingBox();

    await button.click();
    await landed(well);
    await expect(page).toHaveURL(/\/$/);
    const drops = well.locator('.kw-inkwell__drop');
    await expect(drops).toHaveText(['Copy email', /^LinkedIn/, /^GitHub/]);
    const boxes = await drops.evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
    const aside = await cv.boundingBox();
    const leading = Math.min(...boxes.map((box) => box.left));
    expect(aside.x).toBeLessThan(before.x);
    expect(aside.x + aside.width).toBeLessThanOrEqual(leading);
    // The pill is still a link while it stands aside, and clear of the title.
    const title = await page.locator('.cine-contact__title').boundingBox();
    expect(aside.x).toBeGreaterThanOrEqual(title.x);

    await button.click();
    await closed(well);
    await expect
        .poll(async () => Math.round((await cv.boundingBox()).x))
        .toBe(Math.round(before.x));
    expect(errors).toEqual([]);
});

test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });

    test('the drops are simply there and no liquid layer is built', async ({ page }) => {
        await page.goto('/approach/');
        const well = head(page);
        await page.evaluate(() => {
            window.__layers = 0;
            new MutationObserver((records) =>
                records.forEach((record) =>
                    record.addedNodes.forEach((node) => {
                        if (node.nodeType === 1 && node.classList.contains('kw-inkwell__goo'))
                            window.__layers += 1;
                    }),
                ),
            ).observe(document.querySelector('.kw-inkwell--head'), { childList: true });
        });
        await contact(page).click();
        await landed(well);
        await expect(well.locator('.kw-inkwell__drop').first()).toBeVisible();
        await contact(page).click();
        await closed(well);
        expect(await page.evaluate(() => window.__layers)).toBe(0);
    });
});

test.describe('without scripts', () => {
    test.use({ javaScriptEnabled: false });

    test('Contact is the link to the CV’s contact block, with no plus', async ({ page }) => {
        await page.goto('/approach/');
        const button = contact(page);
        await expect(button.locator('.kw-inkwell__plus')).toBeHidden();
        await expect(head(page).locator('.kw-inkwell__drop').first()).toBeHidden();
        await button.click();
        await expect(page).toHaveURL(/\/cv\/#contact$/);
    });
});
