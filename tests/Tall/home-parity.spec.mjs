import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Astro builds a static home (dist/index.html, from src/pages/index.astro) for static hosts; Laravel
// renders resources/views/livewire/home.blade.php on Vercel. Both must tell the same story, so this compares what a
// reader gets from each with scripts off: the same headings, case files, links, German copy and code.
const summarise = () => {
    const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();
    const main = document.querySelector('main');
    return {
        h1: [...main.querySelectorAll('h1')].map(text),
        headings: [...main.querySelectorAll('h2, h3')].map(text),
        caseFiles: main.querySelectorAll('.kw-casefile').length,
        outcomes: [...main.querySelectorAll('.kw-casefile .kw-outcome')].map(text),
        links: [...main.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
        german: [...main.querySelectorAll('[data-de]')].map((el) => el.getAttribute('data-de')),
        code: [...main.querySelectorAll('.kw-code__line')].map((line) => line.innerHTML),
        thesis: text(main.querySelector('.kw-thesis__text')),
        raceOutputs: [...main.querySelectorAll('[data-out]')].map(text),
    };
};

test('the Laravel and static home pages render the same story', async ({ browser }, info) => {
    const page = await browser.newPage({
        baseURL: info.project.use.baseURL,
        javaScriptEnabled: false,
    });
    try {
        await page.goto('/');
        const tall = await page.evaluate(summarise);
        const html = readFileSync(new URL('../../dist/index.html', import.meta.url), 'utf8');
        // Only the markup is compared, so the static page's own stylesheets and scripts are not fetched.
        await page.route('**/*', (route) => route.abort());
        await page.setContent(html, { waitUntil: 'domcontentloaded' });
        const astro = await page.evaluate(summarise);

        expect(tall.caseFiles).toBe(3);
        expect(tall.h1).toEqual(['I build the Laravel systems operations teams run on']);
        expect(astro).toEqual(tall);
    } finally {
        await page.close();
    }
});
