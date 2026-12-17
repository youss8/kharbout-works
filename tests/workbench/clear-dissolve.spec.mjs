import { expect, test } from '@playwright/test';

/*
 * M34 clear dissolve (src/lib/kw/clearable.ts, `.kw-clearable`). A search field carries one clear
 * button. Pressed, the field is empty in the same frame and stays focused, the page's own filter
 * runs, and a copy of the word is left on the field for a moment and then removed.
 */

const gone = (page) =>
    page.waitForFunction(() => !document.querySelector('.kw-clearable__ghost'), null, {
        timeout: 3000,
    });

const target = (button) => button.evaluate((el) => [el.offsetWidth, el.offsetHeight]);

test('the Vault field is emptied by its own button and keeps the tier', async ({ page }) => {
    await page.goto('/vault/');
    const field = page.locator('#vault-query');
    const wrap = page.locator('.kw-clearable', { has: field });
    const button = wrap.locator('.kw-clearable__btn');
    const count = page.locator('[data-results-count]');
    await expect(wrap).toHaveAttribute('data-ready', '');
    // Empty: the button is there for scripts but cannot be seen or tabbed to.
    await expect(button).toBeHidden();

    await page.locator('[data-tier-filter]').nth(2).click();
    const tierOnly = await count.innerText();
    await field.fill('zzzz');
    await expect(page.locator('[data-empty]')).toBeVisible();
    await field.fill('a');
    await expect(button).toBeVisible();
    // Layout size: the button is still growing in, and a transform does not change its target.
    expect(await target(button)).toEqual([44, 44]);

    // The value is empty in the frame of the press, while the copy is still on the field.
    const atPress = await page.evaluate(() => {
        const input = document.querySelector('#vault-query');
        input.parentElement.querySelector('.kw-clearable__btn').click();
        const ghost = input.parentElement.querySelector('.kw-clearable__ghost');
        return {
            value: input.value,
            copy: ghost?.textContent,
            hidden: ghost?.getAttribute('aria-hidden'),
            focused: document.activeElement === input,
        };
    });
    expect(atPress).toEqual({ value: '', copy: 'a', hidden: 'true', focused: true });
    await expect(count).toHaveText(tierOnly);
    await expect(page.locator('[data-tier-filter]').nth(2)).toHaveAttribute('aria-pressed', 'true');
    await gone(page);
    await expect(wrap).not.toHaveAttribute('data-clearing', '');
    await expect(button).toBeHidden();
});

test('a letter typed while a word is leaving is the only text, and Escape clears', async ({
    page,
}) => {
    await page.goto('/vault/');
    const field = page.locator('#vault-query');
    await field.fill('approval');
    await page.locator('.kw-clearable', { has: field }).locator('.kw-clearable__btn').click();
    await page.keyboard.type('g');
    await expect(field).toHaveValue('g');
    await expect(page.locator('.kw-clearable__ghost')).toHaveCount(0);

    await field.fill('leave');
    await field.press('Escape');
    await expect(field).toHaveValue('');
    await expect(field).toBeFocused();
    await expect(page.locator('[data-results-count]')).toContainText('20 kits');
});

test('“Clear filters” makes the word leave the same way', async ({ page }) => {
    await page.goto('/claude-code-skills/');
    const field = page.locator('#guide-query');
    await field.fill('react');
    const copy = await page.evaluate(() => {
        document.querySelector('#clear').click();
        return document.querySelector('.kw-clearable__ghost')?.textContent;
    });
    expect(copy).toBe('react');
    await expect(field).toHaveValue('');
    await gone(page);
});

test('the prompt blueprints field clears through its Alpine binding', async ({ page }) => {
    await page.goto('/ai-kit/');
    const field = page.locator('#kit-query');
    const status = page.locator('#kit-query').locator('xpath=ancestor::section').locator('..');
    await field.fill('review');
    await page.locator('.kw-clearable', { has: field }).locator('.kw-clearable__btn').click();
    await expect(field).toHaveValue('');
    await expect(field).toBeFocused();
    await expect(status).toBeVisible();
    // Alpine's model followed: typing again filters from an empty query, not from the old word.
    await page.keyboard.type('x');
    await expect(field).toHaveValue('x');
});

test('the command palette clears in place, and Arabic leaves word by word', async ({ page }) => {
    await page.goto('/workbench/');
    await page.keyboard.press('Control+k');
    const field = page.locator('#ask-query');
    await expect(field).toBeFocused();
    const wrap = page.locator('.ask-input .kw-clearable');
    const button = wrap.locator('.kw-clearable__btn');
    await field.fill('timesheet approval');
    await expect(button).toBeVisible();
    const [wide, tall] = await target(button);
    expect(wide).toBe(44);
    expect(tall).toBeGreaterThanOrEqual(44);
    await button.click();
    await expect(field).toHaveValue('');
    await expect(field).toBeFocused();
    await expect(page.locator('#ask-workbench')).toHaveJSProperty('open', true);
    await gone(page);

    await field.fill('طلب إجازة سنوية');
    await expect(wrap).toHaveAttribute('dir', 'rtl');
    const pieces = await page.evaluate(() => {
        const input = document.querySelector('#ask-query');
        input.parentElement.querySelector('.kw-clearable__btn').click();
        const ghost = input.parentElement.querySelector('.kw-clearable__ghost');
        return { dir: ghost.dir, parts: [...ghost.children].map((part) => part.textContent) };
    });
    expect(pieces).toEqual({ dir: 'rtl', parts: ['طلب', ' ', 'إجازة', ' ', 'سنوية'] });
    await gone(page);
    // Escape still closes the dialog.
    await field.fill('vault');
    await field.press('Escape');
    await expect(page.locator('#ask-workbench')).toHaveJSProperty('open', false);
});

test('with reduced motion the field is simply empty', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/vault/');
    const field = page.locator('#vault-query');
    await field.fill('approval');
    await page.locator('.kw-clearable', { has: field }).locator('.kw-clearable__btn').click();
    await expect(field).toHaveValue('');
    await expect(page.locator('.kw-clearable__ghost')).toHaveCount(0);
});

test('without scripts the field is the browser’s own', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/claude-code-skills/');
    await expect(page.locator('.kw-clearable__btn').first()).toBeHidden();
    await expect(page.locator('.kw-clearable[data-ready]')).toHaveCount(0);
    await context.close();
});
