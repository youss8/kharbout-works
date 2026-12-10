import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');

function stylesheets(dir) {
    return readdirSync(join(root, dir)).flatMap((name) => {
        const path = dir + '/' + name;
        if (statSync(join(root, path)).isDirectory()) return stylesheets(path);
        return name.endsWith('.css') ? [path] : [];
    });
}

test('both token files hold the same frame', () => {
    for (const file of ['src/styles/theme.css', 'docs/design/redesign/kw.css']) {
        const css = read(file);
        assert.match(css, /--kw-gutter:\s*clamp\(1\.25rem, 4vw, 4\.5rem\);/, file + ' gutter');
        assert.match(css, /--kw-max:\s*1776px;/, file + ' max');
        assert.match(css, /--kw-edge:\s*max\(var\(--kw-gutter\), calc\(\(100% - var\(--kw-max\)\) \/ 2\)\);/, file + ' edge');
    }
});

test('full-bleed scenes take their edge from the frame', () => {
    assert.match(read('src/styles/kw/reel.css'), /--kw-reel-pad:\s*var\(--kw-edge\);/);
    assert.match(read('src/styles/kw/film.css'), /--c-pad:\s*var\(--kw-edge\);/);
});

test('no stylesheet sets a frame of its own, a colour blend or a thick box border', () => {
    for (const file of stylesheets('src/styles')) {
        const css = read(file);
        assert.doesNotMatch(css, /max-width:\s*calc\(1440px/, file + ' has its own page width');
        assert.doesNotMatch(css, /linear-gradient\(to right, var\(--kw-ink\), var\(--kw-signal\)\)/, file + ' blends two colours');
        assert.doesNotMatch(css, /border:\s*[2-9]px solid/, file + ' has a box border over 1px');
    }
});
