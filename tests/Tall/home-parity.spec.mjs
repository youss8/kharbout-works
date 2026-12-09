import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// Astro builds a static home (dist/index.html, from src/pages/index.astro) for static hosts; Laravel
// renders resources/views/livewire/home.blade.php on Vercel. Both read src/data/home.json and must
// tell the same story, so this compares what a reader gets from each with scripts off: the same
// eight scenes, headings, work, diagrams, race, practices, links and shell.
const summarise = () => {
    const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();
    const all = (root, selector) => [...root.querySelectorAll(selector)];
    const main = document.querySelector('main');
    // The text a reader gets, piece by piece. Blade keeps the template's line breaks between tags
    // and Astro drops them, so text is compared per text node instead of per block.
    const pieces = (root) => {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const found = [];
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
            if (node.parentElement.closest('script, style, noscript')) continue;
            const piece = node.textContent.replace(/\s+/g, ' ').trim();
            if (piece) found.push(piece);
        }
        return found;
    };
    // Every element with its classes and the attributes a reader or a script relies on. Livewire's
    // wire:* and Alpine's x-* attributes are the only intended difference between the stacks.
    const outline = (root) =>
        all(root, '*')
            .filter((el) => !el.closest('script, style, noscript'))
            .map((el) =>
                [
                    el.tagName.toLowerCase(),
                    ...['class', 'id', 'role', 'href', 'aria-label', 'aria-labelledby', 'aria-controls']
                        .filter((name) => el.hasAttribute(name))
                        .map((name) => `${name}=${el.getAttribute(name)}`),
                    ...[...el.attributes]
                        .map((attribute) => attribute.name)
                        .filter((name) => name.startsWith('data-') && !name.startsWith('data-astro'))
                        .sort(),
                ].join(' '),
            );
    return {
        h1: all(main, 'h1').map((el) => el.getAttribute('aria-label') ?? text(el)),
        headings: all(main, 'h2, h3').map(text),
        scenes: all(main, '[data-scene]').map((el) => [el.getAttribute('data-scene'), el.id]),
        craft: all(main, '.cine-card:not(.cine-card--end)').map((el) => el.id),
        figures: all(main, '.kw-fig').map(pieces),
        links: all(main, 'a[href]').map((a) => [a.getAttribute('href'), text(a), a.hasAttribute('download')]),
        retired: document.querySelectorAll('[data-de], [data-de-label], [data-i18n], .kw-lang, .kw-search').length,
        habits: all(main, '.cine-habit').map(pieces),
        reach: all(main, '.cine-reach__grid > li').map(pieces),
        unknowns: all(main, '[data-cine-stage]').map((el) => el.getAttribute('data-unknowns')),
        legacyCells: all(main, '.cine-pane--legacy [data-cell]').map((el) => [el.getAttribute('data-cell'), text(el)]),
        thesis: text(main.querySelector('.cine-thesis__text')),
        claim: text(main.querySelector('.cine-hero__claim')),
        raceOutputs: all(main, '[data-out]').map(text),
        raceLog: all(main, '.cine-term > li').map((line) => [line.getAttribute('data-k'), line.hasAttribute('hidden'), text(line)]),
        raceButtons: all(main, '[data-race] button').map((button) => [text(button), button.hasAttribute('hidden'), button.disabled]),
        portrait: all(main, 'img').map((img) => [img.getAttribute('src'), img.getAttribute('alt')]),
        outline: all(main, 'section').flatMap(outline),
        header: outline(document.querySelector('.kw-header')),
        footer: outline(document.querySelector('.kw-footer')),
        footerText: pieces(document.querySelector('.kw-footer')),
        headerText: pieces(document.querySelector('.kw-header')),
        mainText: pieces(main),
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

        expect(tall.h1).toEqual(['Youssef Kharbout']);
        expect(tall.scenes.map(([name]) => name)).toEqual([
            'Intro', 'Thesis', 'The cutover', 'Selected work', 'Proof', 'Reach', 'Approach', 'Contact',
        ]);
        expect(tall.craft).toHaveLength(6);
        expect(tall.figures).toHaveLength(6);
        expect(tall.habits).toHaveLength(6);
        expect(tall.reach).toHaveLength(4);
        expect(tall.unknowns).toEqual(['6']);
        expect(tall.legacyCells).toHaveLength(6);
        expect(tall.raceOutputs).toEqual(['Waiting', 'Waiting']);
        expect(tall.raceLog.map(([, hidden]) => hidden)).toEqual([false, true, true, true]);
        expect(tall.raceButtons).toEqual([
            ['Approve', false, false],
            ['Approve', false, false],
            ['Reset the race', true, false],
        ]);
        expect(tall.retired).toBe(0);
        expect(astro).toEqual(tall);
    } finally {
        await page.close();
    }
});
