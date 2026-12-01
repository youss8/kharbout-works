import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

const files = [
    'src/styles/kw/components.css',
    'src/styles/kw/motion.css',
    'src/styles/kw/shell.css',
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
        '::view-transition-new(root)', '.kw-header__bar', '.kw-brand__mark', '.kw-nav', '.kw-search',
        '.kw-menu-btn', '.kw-drawer', '.kw-mobile-nav', '.kw-footer__grid', '.kw-footer__base',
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

test('the shell switches to its compact layout at 860px', () => {
    const shell = css['src/styles/kw/shell.css'];
    assert.match(shell, /@media \(max-width: 860px\)/);
    assert.match(shell, /@media \(min-width: 861px\)/);
});

test('the command palette uses Marked Up tokens only', () => {
    const palette = stripUrls(css['src/styles/ask-palette.css']);
    assert.doesNotMatch(palette, /var\(--(?!kw-)/, 'legacy custom properties');
    assert.doesNotMatch(palette, /\b(?:rgba?|hsla?)\(/, 'raw colours');
    const rule = (selector) =>
        palette.match(new RegExp(String.raw`(?:^|\})\s*${selector}\s*\{([^}]*)\}`))?.[1] ?? '';
    assert.match(rule(String.raw`\.ask-dialog`), /border-radius:\s*var\(--kw-r-lg\)/);
    assert.match(rule(String.raw`\.ask-dialog`), /box-shadow:\s*var\(--kw-shadow-2\)/);
    const selected = rule(String.raw`\.ask-option\[aria-selected='true'\]`);
    assert.match(selected, /background:\s*var\(--kw-sunken\)/);
    assert.match(selected, /box-shadow:\s*inset 4px 0 0 var\(--kw-marker\)/);
});
