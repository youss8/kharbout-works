import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const files = ['src/styles/kw/components.css', 'src/styles/kw/motion.css'];
const css = Object.fromEntries(files.map((f) => [f, readFileSync(new URL(`../${f}`, import.meta.url), 'utf8')]));
const all = Object.values(css).join('\n');

const stripUrls = (text) => text.replace(/url\((?:[^()"']|"[^"]*"|'[^']*')*\)/g, 'url()').replace(/\/\*[\s\S]*?\*\//g, '');

test('kw stylesheets use no raw hex colours outside url()', () => {
    for (const [file, text] of Object.entries(css)) {
        assert.doesNotMatch(stripUrls(text), /#[0-9a-fA-F]{3,8}\b/, file);
    }
});

test('kw stylesheets make no external requests', () => {
    assert.doesNotMatch(all, /@import\s+url\(/);
    assert.doesNotMatch(stripUrls(all), /https?:/);
});

test('kw stylesheets define the shared component and motion selectors', () => {
    for (const selector of [
        '.kw-btn--primary', '.kw-card', '.kw-casefile', '.kw-screen', '.kw-brief', '.kw-thesis__w',
        '.kw-story__step', '.kw-journey__track', '.kw-dock', '.kw-notes', '.kw-progress',
        '::view-transition-new(root)',
    ]) {
        assert.ok(all.includes(selector), `missing ${selector}`);
    }
});

test('motion.css respects reduced motion and hides content only under .kw-js', () => {
    assert.match(css['src/styles/kw/motion.css'], /prefers-reduced-motion:\s*reduce/);
    assert.match(css['src/styles/kw/motion.css'], /\.kw-js \.kw-reveal\s*\{[^}]*opacity:\s*0/);
    assert.doesNotMatch(css['src/styles/kw/motion.css'], /(^|\n)\.kw-reveal\s*\{/);
});
