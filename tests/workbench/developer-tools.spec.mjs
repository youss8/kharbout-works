import { expect, test } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import JSZip from 'jszip';

test('the homepage links directly to the Laravel replay and runnable sample, and Proof to the source', async ({
    page,
    request,
}) => {
    // The source link moved from the home page to the Proof page with the redesign.
    await page.goto('/proof/');
    await expect(page.getByRole('link', { name: 'Open the source on GitHub' })).toHaveAttribute(
        'href',
        /\/kit\/modules\/approval-api$/,
    );
    await page.goto('/');
    // The home page runs one proof live, in its own scene, with the log of what the server did.
    const sample = page.locator('#proof');
    await expect(sample.getByRole('heading', { level: 2 })).toHaveText('Run the code before you read the CV');
    await expect(sample).toContainText('one approval is saved and the other reviewer is told the truth');
    const run = sample.locator('.cine-term > li');
    await expect(run).toHaveCount(4);
    await expect(run.first()).toHaveText('two reviewers loaded request #41 at version 1');
    await expect(run.filter({ hasText: 'stale_version' })).toHaveAttribute('data-k', 'warn');
    const runnable = sample.getByRole('link', { name: 'Download the app and tests' });
    await expect(runnable).toHaveAttribute('href', '/developer/kharbout-approval-api.zip');
    await expect(runnable).toHaveAttribute('download', '');
    await sample.getByRole('link', { name: 'Replay the recorded run' }).click();

    await expect(page.getByRole('heading', { name: 'Request Debugger' })).toBeVisible();
    await expect(page.locator('.kw-pagehead--compact h1')).toHaveText('Request Debugger');
    await expect(
        page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Developer tools' }),
    ).toHaveAttribute('href', '/developer/');
    await expect(page.locator('.kw-workspace .request-debugger')).toBeVisible();
    await expect(page.locator('.kw-statusbar')).toContainText('Laravel 13.44.1');
    const start = page.getByRole('button', { name: 'Approve at the same time' });
    await expect(start).toBeEnabled();
    await start.press('Enter');
    const responses = page.getByLabel('Recorded HTTP responses');
    await expect(responses).toContainText('200 OK');
    await expect(responses).toContainText('409 Conflict');
    const observation = page.getByRole('region', { name: 'Selected trace step' });
    await observation.getByText('Inspect source', { exact: true }).click();
    await expect(observation.getByLabel('Relevant PHP source')).toContainText(
        'public static function race',
    );

    const sequence = page.getByRole('list', { name: 'Recorded steps' });
    await sequence.getByRole('button').last().click();
    await expect(observation).toContainText('1 approval · 1 audit event');
    const choose = page.getByRole('group', { name: 'Choose a recorded test' });
    await choose.getByRole('button', { name: /lost response/i }).click();
    await page.getByRole('button', { name: 'Retry after a timeout', exact: true }).click();
    await sequence.getByRole('button').last().click();
    await expect(observation).toContainText('1 approval · 1 audit event');

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download Laravel app and tests' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('kharbout-approval-api.zip');
    expect(new URL(download.url()).pathname).toBe('/developer/kharbout-approval-api.zip');
    expect((await request.get('/developer/approval-api.zip')).ok()).toBe(true);
    const archive = await JSZip.loadAsync(await readFile(await download.path()));
    for (const path of [
        'README.md',
        '.env.example',
        'composer.lock',
        'examples/approve.json',
        'routes/api.php',
        'tests/ApprovalTest.php',
        'traces/approval-api.json',
        'LICENSE',
    ])
        expect(archive.file(path), path).toBeTruthy();
    expect(Object.keys(archive.files).some((path) => path.startsWith('vendor/'))).toBe(false);
});

test('SQL computes the original and corrected totals on a narrow page and exports a runnable test', async ({
    page,
}, testInfo) => {
    await page.setViewportSize({ width: 320, height: 780 });
    await page.goto('/developer/sql/');
    await page.locator('html').evaluate((html) => {
        html.dir = 'rtl';
    });
    const compare = page.getByRole('button', { name: 'Compare queries' });
    await expect(compare).toBeEnabled();
    await compare.press('Enter');
    await expect(page.getByRole('status')).toHaveText(/Result rows differ/);
    await expect(page.getByRole('region', { name: 'Original query results' })).toContainText(
        '2000',
    );
    await expect(page.getByRole('region', { name: 'Corrected query results' })).toContainText(
        '1000',
    );
    await page.getByText('Inspect the example’s joined rows', { exact: true }).click();
    const joins = page.getByRole('region', { name: 'Joined rows for the example' });
    await expect(joins.getByText('Repeated award', { exact: true })).toHaveCount(4);
    const original = page.getByRole('textbox', { name: 'Original query' });
    await original.fill('SELECT 9007199254740992 AS x;');
    await page
        .getByRole('textbox', { name: 'Corrected query' })
        .fill('SELECT 9007199254740993 AS x;');
    await compare.click();
    await expect(page.getByRole('region', { name: 'Corrected query results' })).toContainText(
        '9007199254740993',
    );
    await expect(page.getByRole('status')).toHaveText(/Result rows differ/);
    await original.fill('SELECT 1; SELECT 2;');
    await compare.click();
    await expect(page.getByRole('alert')).toContainText('Run one query per editor.');

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download worksheet and test' }).click();
    const download = await downloadPromise;
    const archive = await JSZip.loadAsync(await readFile(await download.path()));
    const target = testInfo.outputPath('sql-download');
    await mkdir(target, { recursive: true });
    for (const entry of Object.values(archive.files)) {
        if (!entry.dir) await writeFile(join(target, entry.name), await entry.async('nodebuffer'));
    }
    expect(
        execFileSync(process.execPath, ['--test', 'worksheet.test.mjs'], {
            cwd: target,
            encoding: 'utf8',
        }),
    ).toContain('pass 1');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('developer tools are discoverable from the directory and command search', async ({ page }) => {
    await page.setViewportSize({ width: 781, height: 820 });
    await page.goto('/developer/');
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(781);
    await expect(page.locator('.kw-pagehead h1')).toHaveText('Developer tools');
    const tools = page.getByRole('navigation', { name: 'Open a developer tool' });
    await expect(tools.getByRole('link')).toHaveCount(5);
    await expect(tools.locator('.kw-card')).toHaveCount(5);
    await page.keyboard.press('Control+k');
    await page.getByRole('combobox').fill('SQL Result Lab');
    await page.getByRole('option', { name: /SQL Result Lab/ }).click();
    await expect(page.getByRole('heading', { name: 'SQL Result Lab' })).toBeVisible();
    const switcher = page.getByRole('navigation', { name: 'Developer tools', exact: true });
    await expect(switcher.getByRole('link')).toHaveCount(6);
    await expect(switcher.getByRole('link', { name: /SQL Result Lab/ })).toHaveAttribute(
        'aria-current',
        'page',
    );
});

test('SQL clears an earlier error when the next worker times out and can still run again', async ({
    page,
}) => {
    await page.goto('/developer/sql/');
    const original = page.getByRole('textbox', { name: 'Original query' });
    const compare = page.getByRole('button', { name: 'Compare queries' });
    await original.fill(
        'WITH source AS (SELECT 2) UPDATE awards SET amount = (SELECT * FROM source) RETURNING amount;',
    );
    await compare.click();
    await expect(page.getByRole('alert')).toContainText(/readonly database/i);

    await original.fill(
        'WITH RECURSIVE seq(n) AS (SELECT 1 UNION ALL SELECT n+1 FROM seq) SELECT SUM(n) FROM seq;',
    );
    await compare.click();
    await expect(page.getByRole('alert')).toContainText('six-second limit', { timeout: 10_000 });

    await page.getByRole('button', { name: 'Reset examples' }).click();
    await compare.click();
    await expect(page.getByRole('region', { name: 'Original query results' })).toContainText(
        '2000',
    );
});
