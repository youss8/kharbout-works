import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const files = [
    'src/styles/kw/components.css',
    'src/styles/kw/motion.css',
    'src/styles/kw/shell.css',
    'src/styles/kw/home.css',
    'src/styles/kw/film.css',
    'src/styles/kw/reel.css',
    'src/styles/kw/scenes.css',
    'src/styles/ask-palette.css',
    // Page-family stylesheets (vault, catalogue, workspace, case study) follow the same rules.
    ...readdirSync(new URL('../src/styles/kw/pages/', import.meta.url))
        .filter((name) => name.endsWith('.css'))
        .map((name) => `src/styles/kw/pages/${name}`),
];
const css = Object.fromEntries(files.map((f) => [f, readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')]));
const all = Object.values(css).join('\n');

const stripUrls = (text) => text.replace(/url\((?:[^()"']|"[^"]*"|'[^']*')*\)/g, 'url()').replace(/\/\*[\s\S]*?\*\//g, '');

test('kw stylesheets use no raw hex colours outside url()', () => {
    for (const [file, text] of Object.entries(css)) {
        assert.doesNotMatch(stripUrls(text), /#[0-9a-fA-F]{3,8}\b/, file);
    }
});

test('page-family stylesheets are named after their pages, not after rollout tasks', () => {
    const pages = files.filter((file) => file.startsWith('src/styles/kw/pages/'));
    assert.ok(pages.length >= 4, 'expected the vault, catalogue, workspace and case-study files');
    for (const file of pages) assert.doesNotMatch(file, /\/t\d+[a-z]?\.css$/, file);
});

test('kw stylesheets make no external requests', () => {
    assert.doesNotMatch(all, /@import\s+url\(/);
    assert.doesNotMatch(stripUrls(all), /https?:/);
});

test('kw stylesheets define the shared component and motion selectors', () => {
    for (const selector of [
        '.kw-btn--primary', '.kw-card', '.kw-casefile', '.kw-screen', '.kw-brief', '.kw-thesis__w',
        '.kw-story__step', '.kw-journey__track', '.kw-dock', '.kw-notes', '.kw-progress',
        '::view-transition-new(root)', '.kw-header__bar', '.kw-brand__mark', '.kw-nav', '.kw-themeswitch',
        '.kw-menu-btn', '.kw-drawer', '.kw-mobile-nav', '.kw-footer__rows', '.kw-footer__base',
        '.kw-intro', '.kw-compare', '.kw-stage__panel', '.kw-craft__body', '.kw-fig', '.kw-deck', '.kw-console', '.kw-play__head', '.kw-pick',
    ]) {
        assert.ok(all.includes(selector), `missing ${selector}`);
    }
});

test('motion.css respects reduced motion and hides content only under .kw-js', () => {
    assert.match(css['src/styles/kw/motion.css'], /prefers-reduced-motion:\s*reduce/);
    assert.match(css['src/styles/kw/motion.css'], /\.kw-js \.kw-reveal\s*\{[^}]*opacity:\s*0/);
    assert.doesNotMatch(css['src/styles/kw/motion.css'], /(^|\n)\.kw-reveal\s*\{/);
});

test('thesis words and drawn marks hide their start state only under .kw-js', () => {
    const text = stripUrls(css['src/styles/kw/components.css']);
    const rules = [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    let checked = 0;
    for (const [, selector, body] of rules) {
        if (!/\.kw-thesis__w|\.kw-mark\[data-draw/.test(selector)) continue;
        if (/--p:\s*0%|background-size:\s*0%|var\(--kw-ink-3\)/.test(body)) {
            checked += 1;
            assert.match(selector, /\.kw-js/, selector.trim());
        }
    }
    assert.ok(checked >= 3, 'expected dim and zero start states to exist');
});

test('reduced motion also zeroes delays, and focus ring does not change shape', () => {
    assert.match(css['src/styles/kw/motion.css'], /animation-delay:\s*0ms !important/);
    assert.match(css['src/styles/kw/motion.css'], /transition-delay:\s*0ms !important/);
    const focus = css['src/styles/kw/components.css'].match(/:focus-visible,\s*\.kw-focus\s*\{([^}]*)\}/)[1];
    assert.doesNotMatch(focus, /border-radius/);
});

test('the shell switches to its compact layout below 1024px', () => {
    const shell = css['src/styles/kw/shell.css'];
    assert.match(shell, /@media \(max-width: 1023px\)/);
    assert.match(shell, /@media \(min-width: 1024px\)/);
});

test('the command palette uses kw tokens only', () => {
    const palette = stripUrls(css['src/styles/ask-palette.css']);
    assert.doesNotMatch(palette, /var\(--(?!kw-)/, 'legacy custom properties');
    assert.doesNotMatch(palette, /\b(?:rgba?|hsla?)\(/, 'raw colours');
    const rule = (selector) =>
        palette.match(new RegExp(String.raw`(?:^|\})\s*${selector}\s*\{([^}]*)\}`))?.[1] ?? '';
    assert.match(rule(String.raw`\.ask-dialog`), /border-radius:\s*var\(--kw-r-lg\)/);
    assert.match(rule(String.raw`\.ask-dialog`), /box-shadow:\s*var\(--kw-shadow-2\)/);
    const selected = rule(String.raw`\.ask-option\[aria-selected='true'\]`);
    assert.match(selected, /background:\s*var\(--kw-sunken\)/);
    // The selected-option edge shows state, so it is signal. It sits on sunken, so it is the strong step.
    assert.match(selected, /box-shadow:\s*inset 4px 0 0 var\(--kw-signal-strong\)/);
});

// ---------- Blueprint: marker is a fill behind text, signal shows state ----------

const canonical = readFileSync(new URL('../docs/design/redesign/kw.css', import.meta.url), 'utf8');

/** Every innermost rule block as [selectors, body], with quotes and whitespace normalised in the selectors. */
const rulesOf = (text) =>
    [...stripUrls(text).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => [
        selector
            .split(',')
            .map((s) => s.replace(/"/g, "'").replace(/\s+/g, ' ').trim())
            .filter(Boolean),
        body,
    ]);

/** The bodies of every rule whose selector list names `selector` exactly, joined. */
const blockFor = (text, selector) =>
    rulesOf(text)
        .filter(([selectors]) => selectors.includes(selector))
        .map(([, body]) => body)
        .join('\n');

const sheets = { production: all, 'kw.css': canonical };
const signal = /var\(--kw-signal\)/;
const marker = /var\(--kw-marker\)/;

test('the old yellow is gone', () => {
    const text = /\.(?:css|astro|html|js|mjs|ts|tsx|jsx|php|json|md|mdx|svg|ya?ml)$/;
    const walk = (dir) =>
        readdirSync(new URL(`../${dir}/`, import.meta.url), { withFileTypes: true }).flatMap((entry) => {
            const path = `${dir}/${entry.name}`;
            if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : walk(path);
            return text.test(entry.name) ? [path] : [];
        });
    for (const file of ['src', 'resources', 'docs/design/redesign'].flatMap(walk)) {
        // Case-insensitive, so the URL-encoded %23FFE14D form is caught too.
        assert.doesNotMatch(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), /ffe14d/i, file);
    }
});

test('state indicators use signal', () => {
    for (const [name, text] of Object.entries(sheets)) {
        for (const selector of [
            ".kw-nav a[aria-current='page']::after",
            ".kw-tabs [role='tab'][aria-selected='true']::after",
            ".kw-track li[data-state='current']::after",
            '.kw-outcome',
            '.kw-progress',
            ".kw-choice:has(input:checked)",
        ]) {
            const body = blockFor(text, selector);
            assert.ok(body, `${name}: missing ${selector}`);
            assert.match(body, signal, `${name}: ${selector} should use signal`);
            assert.doesNotMatch(body, marker, `${name}: ${selector} should not use marker`);
        }
    }
    // Production-only components (kw.css has no door links or link switch).
    for (const selector of [".kw-door li a[aria-current='page']", ".kw-switch a[aria-current='page']::after"]) {
        assert.match(blockFor(all, selector), signal, `production: ${selector} should use signal`);
    }
});

test('signal drawn on an action fill uses signal-on-action', () => {
    for (const [name, text] of Object.entries(sheets)) {
        const chip = blockFor(text, ".kw-chip[aria-pressed='true']");
        assert.match(chip, /var\(--kw-signal-on-action\)/, `${name}: selected chip underline`);
        // Plain dark signal is 2.3:1 on the dark action fill.
        for (const [selectors, body] of rulesOf(text)) {
            if (/background:\s*var\(--kw-action\)/.test(body)) {
                assert.doesNotMatch(body, signal, `${name}: ${selectors.join(', ')} needs signal-on-action`);
            }
        }
    }
});

test('the focus halo is translucent signal at 8px behind the ink outline', () => {
    for (const [name, text] of Object.entries(sheets)) {
        const focus = blockFor(text, ':focus-visible');
        assert.match(focus, /outline:\s*3px solid var\(--kw-ink\)/, name);
        assert.match(focus, /0 0 0 8px color-mix\(in srgb, var\(--kw-signal\) 70%, transparent\)/, name);
    }
});

test('text highlights keep marker', () => {
    for (const [name, text] of Object.entries(sheets)) {
        for (const selector of ['.kw-mark', '::selection', '.kw-thesis__w.is-key']) {
            assert.match(blockFor(text, selector), marker, `${name}: ${selector} should use marker`);
        }
        // Reader marks are `.kw-mark .kw-mark--reader` (the retired reviewer mode), so they take the
        // .kw-mark fill. Their own block must not paint over it with anything else.
        const reader = blockFor(text, '.kw-mark--reader');
        assert.ok(reader, `${name}: missing .kw-mark--reader`);
        assert.doesNotMatch(reader, /background(?:-image|-color)?:|--kw-signal/, `${name}: .kw-mark--reader`);
    }
});

/*
 * Static check, not a renderer. A selector is read as a base element plus a set of states
 * (:hover, :focus*, :checked, :dir(), [aria-*], [data-state] and ::before/::after). It fails when
 *   - one rule block sets both `background: var(--kw-sunken)` and plain signal, or
 *   - a rule on the same base sets that background in some state (say `.kw-nav a:hover`) while
 *     another shows plain signal (say `.kw-nav a[aria-current='page']::after`), unless a third
 *     rule covering both sets of states switches to signal-strong (`...[aria-current='page']:hover::after`),
 * and it requires signal-strong for anything inside .kw-code or a .kw-table header.
 * It can't see a sunken background inherited from an ancestor written in another rule (a chip
 * inside a sunken well), markup that places a component on sunken, or backgrounds set from
 * script. It only reads the kw stylesheets and kw.css: src/components/tools/*.css,
 * src/styles/operations-scenarios.css, src/styles/prompt-builder.css and component <style>
 * blocks (such as WorkbenchPicker.astro) are not covered. Selector lists are split on every
 * comma, so a selector with a comma inside :is() or :has() is read as broken pieces.
 * Review all of those by eye.
 */
test('signal is not used on sunken', () => {
    const sunken = /background:\s*var\(--kw-sunken\)/;
    const stateRe = /::?(?:before|after)\b|:(?:hover|focus-visible|focus-within|focus|active|checked|dir\([^)]*\))|\[(?:aria-[a-z]+|data-state)(?:=[^\]]*)?\]/g;
    const parse = (selector) => ({
        base: selector.replace(stateRe, '').trim(),
        states: new Set(selector.match(stateRe) ?? []),
    });
    const covers = (outer, inner) => [...inner].every((state) => outer.has(state));
    for (const [name, text] of Object.entries(sheets)) {
        const rules = rulesOf(text).flatMap(([selectors, body]) => selectors.map((s) => ({ s, ...parse(s), body })));
        const onSunken = rules.filter((rule) => sunken.test(rule.body));
        for (const rule of rules) {
            if (!signal.test(rule.body)) continue;
            assert.doesNotMatch(rule.body, sunken, `${name}: ${rule.s} puts signal on sunken`);
            assert.doesNotMatch(rule.s, /\.kw-code|\.kw-table thead/, `${name}: ${rule.s} needs signal-strong`);
            for (const well of onSunken.filter((w) => w.base === rule.base)) {
                const both = new Set([...rule.states, ...well.states]);
                const fixed = rules.some(
                    (r) => r.base === rule.base && covers(r.states, both) && /var\(--kw-signal-strong\)/.test(r.body),
                );
                assert.ok(fixed, `${name}: ${rule.s} shows signal on sunken under ${well.s}`);
            }
        }
    }
});

test('print keeps highlights from printing as blocks', () => {
    /** The text inside every `@media print { ... }` block, found by balancing braces. */
    const printBlocks = (text) => {
        const out = [];
        for (const match of text.matchAll(/@media[^{]*\bprint\b[^{]*\{/g)) {
            let depth = 1;
            let i = match.index + match[0].length;
            const start = i;
            for (; i < text.length && depth > 0; i++) {
                if (text[i] === '{') depth++;
                else if (text[i] === '}') depth--;
            }
            out.push(text.slice(start, i - 1));
        }
        return out;
    };
    const sources = {
        ...css,
        'src/styles/print-cv.css': readFileSync(new URL('../src/styles/print-cv.css', import.meta.url), 'utf8'),
        'docs/design/redesign/kw.css': canonical,
    };
    let checked = 0;
    for (const [file, text] of Object.entries(sources)) {
        for (const block of printBlocks(text)) {
            for (const [selectors, body] of rulesOf(block)) {
                checked++;
                // A signal fill would print as an orange block.
                assert.doesNotMatch(body, /background[^;]*var\(--kw-signal/, `${file}: ${selectors.join(', ')}`);
                if (selectors.some((s) => /\.kw-mark\b/.test(s))) {
                    assert.match(body, /background(?:-color|-image)?:\s*(?:none|transparent)\b/, `${file}: ${selectors.join(', ')} must clear its background`);
                }
            }
        }
    }
    assert.ok(checked > 10, 'expected to find print rules');
});
