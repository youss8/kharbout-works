import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
    findNormalizedRange,
    fitFontSize,
    hasJoinedScript,
    normalizePage,
    notesToText,
    parseLineRanges,
    progressThrough,
    runSafely,
    sharedStart,
    shouldCaptureSelection,
    splitFigure,
    wrapPageTitle,
    wrapTitleWords,
} from '../src/lib/kw/pure.ts';
import { WAIT_ATTRIBUTE, whenShown } from '../src/lib/kw/shown.ts';

test('parseLineRanges reads singles and ranges', () => {
    const set = parseLineRanges('17,21-26');
    assert.equal(set.size, 7);
    assert.ok(set.has(17));
    assert.ok(set.has(26));
    assert.ok(!set.has(18));
});

test('parseLineRanges ignores blanks and garbage', () => {
    assert.deepEqual([...parseLineRanges('x, ,5')], [5]);
    assert.equal(parseLineRanges('').size, 0);
});

test('progressThrough clamps between 0 and 1', () => {
    assert.equal(progressThrough(900, 400, 1000), 0);
    assert.ok(Math.abs(progressThrough(800, 400, 1000) - 50 / 750) < 1e-9);
    assert.equal(progressThrough(-5000, 400, 1000), 1);
    const mid = progressThrough(300, 400, 1000);
    assert.ok(mid > 0 && mid < 1);
});

test('fitFontSize scales to the available width', () => {
    assert.ok(Math.abs(fitFontSize(1200, 600) - 199) < 0.01);
    assert.equal(fitFontSize(1200, 0), 100);
    assert.equal(fitFontSize(1200, -4), 100);
});

test('notesToText groups by page name in insertion order', () => {
    const text = notesToText([
        { id: 'a', page: '/cv/', pageName: 'CV', text: 'first', at: '2026-01-01T00:00:00Z' },
        { id: 'b', page: '/', pageName: 'Home', text: 'second', at: '2026-01-01T00:00:01Z' },
        { id: 'c', page: '/cv/', pageName: 'CV', text: 'third', at: '2026-01-01T00:00:02Z' },
    ]);
    assert.equal(
        text,
        'My notes on Youssef Kharbout’s portfolio\n\nCV\n• “first”\n• “third”\n\nHome\n• “second”\n',
    );
});

test('notesToText groups consecutive marks on one page', () => {
    const text = notesToText([
        { id: 'a', page: '/cv/', pageName: 'CV', text: 'one', at: '' },
        { id: 'b', page: '/cv/', pageName: 'CV', text: 'two', at: '' },
    ]);
    assert.equal(text, 'My notes on Youssef Kharbout’s portfolio\n\nCV\n• “one”\n• “two”\n');
});

test('shouldCaptureSelection accepts 2-400 characters outside editable areas', () => {
    assert.equal(shouldCaptureSelection('a', false), false);
    assert.equal(shouldCaptureSelection('valid text', true), false);
    assert.equal(shouldCaptureSelection('valid text', false), true);
    assert.equal(shouldCaptureSelection('x'.repeat(401), false), false);
    assert.equal(shouldCaptureSelection('x'.repeat(400), false), true);
});

test('findNormalizedRange matches across two chunks', () => {
    assert.deepEqual(findNormalizedRange(['Hello wor', 'ld again'], 'world'), {
        startChunk: 0,
        startOffset: 6,
        endChunk: 1,
        endOffset: 2,
    });
});

test('findNormalizedRange matches across a newline and double spaces', () => {
    const r = findNormalizedRange(['one\n   two  ', ' three'], 'one two three');
    assert.deepEqual(r, { startChunk: 0, startOffset: 0, endChunk: 1, endOffset: 6 });
});

test('findNormalizedRange returns null without a match', () => {
    assert.equal(findNormalizedRange(['abc', 'def'], 'xyz'), null);
    assert.equal(findNormalizedRange(['abc'], '   '), null);
});

test('findNormalizedRange handles a needle at the very start and end', () => {
    assert.deepEqual(findNormalizedRange(['start middle end'], 'start'), {
        startChunk: 0,
        startOffset: 0,
        endChunk: 0,
        endOffset: 5,
    });
    assert.deepEqual(findNormalizedRange(['start middle', ' end'], 'end'), {
        startChunk: 1,
        startOffset: 1,
        endChunk: 1,
        endOffset: 4,
    });
});

test('normalizePage treats slash and index.html variants as one page', () => {
    assert.equal(normalizePage('/cv'), '/cv');
    assert.equal(normalizePage('/cv/'), '/cv');
    assert.equal(normalizePage('/cv/index.html'), '/cv');
    assert.equal(normalizePage('/'), '/');
    assert.equal(normalizePage('/index.html'), '/');
});

test('runSafely reports a throwing step and still runs the steps after it', () => {
    const ran = [];
    const reported = [];
    const failed = runSafely(
        [
            ['first', () => ran.push('first')],
            [
                'broken',
                () => {
                    throw new Error('boom');
                },
            ],
            ['last', () => ran.push('last')],
        ],
        (name, error) => reported.push([name, error.message]),
    );
    assert.deepEqual(ran, ['first', 'last']);
    assert.deepEqual(failed, ['broken']);
    assert.deepEqual(reported, [['broken', 'boom']]);
});

/** A document as far as whenShown reads it: the prerendering flag, the event and the mark on <html>. */
function fakeDocument({ prerendering }) {
    const doc = new EventTarget();
    const attributes = new Set(prerendering ? [WAIT_ATTRIBUTE] : []);
    doc.prerendering = prerendering;
    doc.documentElement = {
        hasAttribute: (name) => attributes.has(name),
        removeAttribute: (name) => attributes.delete(name),
    };
    doc.show = () => {
        doc.prerendering = false;
        doc.dispatchEvent(new Event('prerenderingchange'));
    };
    return doc;
}

test('whenShown runs at once on a page that is loaded the ordinary way', () => {
    const doc = fakeDocument({ prerendering: false });
    let runs = 0;
    whenShown(() => runs++, doc);
    assert.equal(runs, 1);
    doc.dispatchEvent(new Event('prerenderingchange'));
    assert.equal(runs, 1);
});

test('whenShown runs at once in a browser that has no prerendering', () => {
    const doc = fakeDocument({ prerendering: undefined });
    let runs = 0;
    whenShown(() => runs++, doc);
    assert.equal(runs, 1);
});

test('whenShown holds a start on a prerendered page until it is shown, then runs it once', () => {
    const doc = fakeDocument({ prerendering: true });
    let runs = 0;
    whenShown(() => runs++, doc);
    assert.equal(runs, 0);
    assert.ok(doc.documentElement.hasAttribute(WAIT_ATTRIBUTE));
    doc.show();
    assert.equal(runs, 1);
    doc.dispatchEvent(new Event('prerenderingchange'));
    assert.equal(runs, 1);
});

test('whenShown lifts the wait mark before the held starts run, and runs them in order', () => {
    const doc = fakeDocument({ prerendering: true });
    const seen = [];
    whenShown(() => seen.push(['first', doc.documentElement.hasAttribute(WAIT_ATTRIBUTE)]), doc);
    whenShown(() => seen.push(['second', doc.documentElement.hasAttribute(WAIT_ATTRIBUTE)]), doc);
    doc.show();
    assert.deepEqual(seen, [
        ['first', false],
        ['second', false],
    ]);
});

test('whenShown keeps running the held starts after one of them throws', (t) => {
    const doc = fakeDocument({ prerendering: true });
    const logged = t.mock.method(console, 'error', () => {});
    const ran = [];
    whenShown(() => {
        throw new Error('boom');
    }, doc);
    whenShown(() => ran.push('after'), doc);
    doc.show();
    assert.deepEqual(ran, ['after']);
    assert.equal(logged.mock.callCount(), 1);
});

test('whenShown runs a start at once when it is asked for after the page was shown', () => {
    const doc = fakeDocument({ prerendering: true });
    const ran = [];
    whenShown(() => ran.push('held'), doc);
    doc.show();
    whenShown(() => ran.push('late'), doc);
    assert.deepEqual(ran, ['held', 'late']);
});

/** The two layouts are separate files, so their prerender set-up is pinned here against drift. */
const layouts = {
    astro: readFileSync(
        new URL('../src/components/layout/BaseLayout.astro', import.meta.url),
        'utf8',
    ),
    blade: readFileSync(
        new URL('../resources/views/layouts/workbench.blade.php', import.meta.url),
        'utf8',
    ),
};

test('both layouts set the wait mark before any stylesheet and lift it themselves', () => {
    for (const [name, source] of Object.entries(layouts)) {
        const head = source.slice(source.indexOf('<head>'));
        const mark = head.indexOf("setAttribute('data-kw-wait', '')");
        assert.ok(mark > 0, name + ' sets data-kw-wait');
        assert.ok(
            head.includes('if (document.prerendering)'),
            name + ' only marks a prerendered page',
        );
        assert.ok(
            head.includes("removeAttribute('data-kw-wait')") && head.includes('prerenderingchange'),
            name + ' lifts the mark without waiting for a module',
        );
        for (const later of ['<style', 'rel="stylesheet"', '@vite', '@livewireStyles']) {
            const at = head.indexOf(later);
            assert.ok(at === -1 || at > mark, name + ': the mark comes before ' + later);
        }
    }
});

test('the Laravel layout prerenders ordinary pages and only prefetches the heavy tool pages', () => {
    const json = layouts.blade.match(/<script type="speculationrules">\s*(\{.*\})\s*<\/script>/);
    assert.ok(json, 'the layout carries speculation rules');
    const rules = JSON.parse(json[1]);
    const heavy = ['/developer/*', '/lab/*', '/vault/preview/*'];
    const never = ['/raw/*', '/*.pdf', '/*.zip', '/*.json', '/*.md'];
    const excluded = (rule) =>
        rule.where.and.flatMap((part) => (part.not?.href_matches ? [part.not.href_matches] : []));

    assert.equal(rules.prerender.length, 1);
    assert.equal(rules.prerender[0].eagerness, 'moderate');
    assert.deepEqual(rules.prerender[0].where.and[0], { href_matches: '/*' });
    assert.deepEqual(excluded(rules.prerender[0]), [...heavy, ...never]);

    assert.equal(rules.prefetch.length, 1);
    assert.equal(rules.prefetch[0].eagerness, 'moderate');
    assert.deepEqual(rules.prefetch[0].where.and[0], { href_matches: heavy });
    assert.deepEqual(excluded(rules.prefetch[0]), never);

    for (const rule of [rules.prerender[0], rules.prefetch[0]])
        assert.deepEqual(rule.where.and.at(-1), {
            not: { selector_matches: '[download], [target=_blank]' },
        });
});

test('the Astro layout builds the same speculation rules', () => {
    const source = layouts.astro;
    assert.match(source, /prerender: \[/);
    assert.match(
        source,
        /const heavy = \['\/developer\/\*', '\/lab\/\*', '\/vault\/preview\/\*'\];/,
    );
    assert.match(source, /\['\/raw\/\*', '\/\*\.pdf', '\/\*\.zip', '\/\*\.json', '\/\*\.md'\]/);
    assert.match(source, /where: \{ and: \[\{ href_matches: heavy \}, \.\.\.notAhead\] \}/);
    assert.doesNotMatch(source, /eagerness: '(?!moderate)/);
});

test('motion.css holds every animation while the wait mark is set', () => {
    const css = readFileSync(new URL('../src/styles/kw/motion.css', import.meta.url), 'utf8');
    assert.match(
        css,
        /html\[data-kw-wait\] \*,\s*html\[data-kw-wait\] \*::before,\s*html\[data-kw-wait\] \*::after \{\s*animation-play-state: paused !important;/,
    );
});

test('splitFigure separates the numbers of a figure from the words round them', () => {
    assert.deepEqual(splitFigure('123'), [{ text: '123', number: true }]);
    assert.deepEqual(splitFigure('about 27,600'), [
        { text: 'about ', number: false },
        { text: '27,600', number: true },
    ]);
    assert.deepEqual(
        splitFigure('136 of 264').map((part) => part.text),
        ['136', ' of ', '264'],
    );
    assert.deepEqual(splitFigure('Laravel 10'), [
        { text: 'Laravel ', number: false },
        { text: '10', number: true },
    ]);
});

test('splitFigure keeps every character, and a closing full stop stays with the words', () => {
    for (const text of ['12 of 20 kits.', 'Showing 3 of 5', '', 'no figure here', '0', '1.5 s']) {
        assert.equal(
            splitFigure(text)
                .map((part) => part.text)
                .join(''),
            text,
        );
    }
    assert.deepEqual(splitFigure('12 of 20 kits.').at(-1), { text: ' kits.', number: false });
    assert.deepEqual(splitFigure('1.5 s')[0], { text: '1.5', number: true });
});

test('sharedStart keeps the letters two labels start with, from two letters up', () => {
    assert.equal(sharedStart('Copy email', 'Copied'), 3);
    assert.equal(sharedStart('Copied', 'Copy email'), 3);
    assert.equal(sharedStart('Expand demo', 'Exit expanded view'), 2);
    // One shared letter would read as a stutter, so nothing is held.
    assert.equal(sharedStart('Read', 'Run'), 0);
    assert.equal(sharedStart('flagship kits first', 'in catalogue order'), 0);
    assert.equal(sharedStart('', 'Source copied.'), 0);
});

test('sharedStart keeps every shared leading digit of two numbers', () => {
    assert.equal(sharedStart('01', '02'), 1);
    assert.equal(sharedStart('09', '10'), 0);
    assert.equal(sharedStart('120', '123'), 2);
    assert.equal(sharedStart('07', '07'), 2);
});

test('sharedStart never cuts a script whose letters join', () => {
    const copied = 'نُسخ إلى الحافظة.';
    assert.ok(hasJoinedScript(copied));
    assert.ok(!hasJoinedScript('Copied to clipboard.'));
    assert.equal(sharedStart(copied, copied + ' 2'), 0);
    assert.equal(sharedStart('نسخ', 'نسخة'), 0);
});

/** One word as the headline rise (M3) wraps it at build: the mask, and the word that moves in it. */
const risen = (i, word) => `<i class="kw-w"><i style="--i:${i}">${word}</i></i>`;
const stripTags = (html) => html.replace(/<[^>]+>/g, '');
const inMain = (h1) => `<!doctype html><html><body><main id="main">${h1}</main></body></html>`;

test('wrapTitleWords wraps each word of a plain title and counts them', () => {
    assert.deepEqual(wrapTitleWords('Ten projects'), {
        html: `${risen(0, 'Ten')} ${risen(1, 'projects')}`,
        words: 2,
    });
    assert.deepEqual(wrapTitleWords(''), { html: '', words: 0 });
    assert.deepEqual(wrapTitleWords(' \n '), { html: ' \n ', words: 0 });
});

test('wrapTitleWords keeps the tags inside a title and numbers the words across them', () => {
    const title = 'Ten projects and <span class="kw-mark" data-draw>the best work</span> in each';
    const { html, words } = wrapTitleWords(title);
    assert.equal(words, 8);
    assert.equal(
        html,
        `${risen(0, 'Ten')} ${risen(1, 'projects')} ${risen(2, 'and')} ` +
            `<span class="kw-mark" data-draw>${risen(3, 'the')} ${risen(4, 'best')} ${risen(5, 'work')}</span>` +
            ` ${risen(6, 'in')} ${risen(7, 'each')}`,
    );
    assert.deepEqual(
        [...html.matchAll(/--i:(\d+)/g)].map((m) => Number(m[1])),
        [0, 1, 2, 3, 4, 5, 6, 7],
    );
});

test('wrapTitleWords treats an entity as a word and leaves comments and line breaks alone', () => {
    assert.deepEqual(wrapTitleWords('Search &amp; filter'), {
        html: `${risen(0, 'Search')} ${risen(1, '&amp;')} ${risen(2, 'filter')}`,
        words: 3,
    });
    assert.deepEqual(wrapTitleWords('One<br><!-- two words -->\n  two'), {
        html: `${risen(0, 'One')}<br><!-- two words -->\n  ${risen(1, 'two')}`,
        words: 2,
    });
});

test('wrapTitleWords never changes the text of a title', () => {
    for (const title of [
        'Ten projects and <span class="kw-mark" data-draw>the best work</span> in each',
        'Search &amp; filter',
        '  Padded\n   over two lines  ',
        'A <em>nested <strong>pair</strong></em>, with a comma.',
        'Größe prüfen · 12 kits',
    ]) {
        assert.equal(stripTags(wrapTitleWords(title).html), stripTags(title));
    }
});

test('wrapPageTitle wraps a plain title and gives it the class and its word count', () => {
    assert.equal(
        wrapPageTitle(inMain('<h1>Our work</h1>')),
        inMain(`<h1 class="kw-rise" style="--n:2">${risen(0, 'Our')} ${risen(1, 'work')}</h1>`),
    );
});

test('wrapPageTitle adds to the class and the style a title already has', () => {
    const page = inMain(
        '<h1 id="t" class="kw-title-xl wide" style="max-width:20ch" data-x>Search &amp; filter</h1>',
    );
    assert.equal(
        wrapPageTitle(page),
        inMain(
            '<h1 id="t" class="kw-title-xl wide kw-rise" style="max-width:20ch;--n:3" data-x>' +
                `${risen(0, 'Search')} ${risen(1, '&amp;')} ${risen(2, 'filter')}</h1>`,
        ),
    );
    // A class without a style, and a style without a class.
    assert.match(wrapPageTitle(inMain('<h1 class="a">One</h1>')), /<h1 class="a kw-rise" style="--n:1">/);
    assert.match(
        wrapPageTitle(inMain('<h1 style="color:red">One two</h1>')),
        /<h1 style="color:red;--n:2" class="kw-rise">/,
    );
});

test('wrapPageTitle keeps the markup inside the title and counts every word in --n', () => {
    const inner = 'Ten projects and <span class="kw-mark" data-draw>the best work</span> in each';
    const out = wrapPageTitle(inMain(`<h1 class="kw-display">${inner}</h1>`));
    assert.ok(out.includes('<span class="kw-mark" data-draw>'));
    assert.ok(out.includes('style="--n:8"'));
    assert.equal(out.match(/class="kw-w"/g).length, 8);
    assert.equal(stripTags(out), stripTags(inMain(`<h1>${inner}</h1>`)));
});

test('wrapPageTitle wraps only the first h1 inside main', () => {
    const page =
        '<body><header><h1 class="brand">Site name</h1></header>' +
        '<main><p>Lead</p><h1>First title</h1><section><h1>Second title</h1></section></main>' +
        '<footer><h1>Foot</h1></footer></body>';
    const out = wrapPageTitle(page);
    assert.ok(out.includes('<h1 class="brand">Site name</h1>'));
    assert.ok(out.includes(`<h1 class="kw-rise" style="--n:2">${risen(0, 'First')} ${risen(1, 'title')}</h1>`));
    assert.ok(out.includes('<h1>Second title</h1>'));
    assert.ok(out.includes('<h1>Foot</h1>'));
    assert.equal(out.match(/kw-rise/g).length, 1);
});

test('wrapPageTitle leaves alone a title that something else fills or splits', () => {
    for (const h1 of [
        '<h1 class="hm-name kw-split-ready">Youssef</h1>',
        '<h1 x-text="title">Loading</h1>',
        '<h1 class="a" x-html="title">Loading</h1>',
        '<h1 wire:model="title">Live title</h1>',
        '<h1 class="a" wire:key="t">Live title</h1>',
        '<h1 data-no-rise>Still title</h1>',
        '<h1 class="kw-rise" style="--n:1">Done</h1>',
        '<h1></h1>',
        '<h1>  \n </h1>',
        '<h1><span class="icon"></span></h1>',
    ]) {
        assert.equal(wrapPageTitle(inMain(h1)), inMain(h1), h1);
    }
});

test('wrapPageTitle returns a page without main or without an h1 as it came', () => {
    for (const page of [
        '',
        '<html><body><h1>No main here</h1></body></html>',
        inMain('<h2>No title here</h2><p>Only text.</p>'),
        '<body><h1>Before</h1><main><p>Nothing after</p></main></body>',
    ]) {
        assert.equal(wrapPageTitle(page), page);
    }
});

test('wrapPageTitle wraps a title once, however often it runs', () => {
    for (const h1 of [
        '<h1>Our work</h1>',
        '<h1 id="t" class="kw-title-xl" style="max-width:20ch">Ten <span class="kw-mark" data-draw>best</span> kits</h1>',
    ]) {
        const once = wrapPageTitle(inMain(h1));
        assert.notEqual(once, inMain(h1));
        assert.equal(wrapPageTitle(once), once);
    }
});
