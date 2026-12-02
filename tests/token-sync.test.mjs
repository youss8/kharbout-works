import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const theme = read('../src/styles/theme.css');
const kw = read('../docs/design/redesign/kw.css');
const design = read('../DESIGN.md');

const themeBlocks = {
    light: /^:root\s*\{([^}]+)\}/m,
    dark: /^\[data-theme=['"]dark['"]\]\s*\{([^}]+)\}/m,
};
const kwBlocks = {
    light: /^:root,\s*\[data-theme=['"]light['"]\]\s*\{([^}]+)\}/m,
    dark: /^\[data-theme=['"]dark['"]\]\s*\{([^}]+)\}/m,
};

function colourTokens(css, selector) {
    const block = css.match(selector)?.[1];
    assert.ok(block, 'Missing token block ' + selector);
    return Object.fromEntries(
        [...block.matchAll(/--kw-([\w-]+):\s*(#[\da-f]{6})\b/gi)].map((m) => [
            m[1],
            m[2].toLowerCase(),
        ]),
    );
}

test('theme.css and kw.css hold the same colour tokens', () => {
    for (const mode of ['light', 'dark']) {
        assert.deepEqual(
            colourTokens(kw, kwBlocks[mode]),
            colourTokens(theme, themeBlocks[mode]),
            mode + ' tokens differ between kw.css and theme.css',
        );
    }
});

test('DESIGN.md front matter matches theme.css', () => {
    const front = design.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
    assert.ok(front, 'Missing DESIGN.md front matter');
    for (const mode of ['light', 'dark']) {
        const section = front.match(
            new RegExp('^  ' + mode + ':\\r?\\n((?:    [\\w-]+: "#[\\da-fA-F]{6}"\\r?\\n?)+)', 'm'),
        )?.[1];
        assert.ok(section, 'Missing colors.' + mode);
        const expected = colourTokens(theme, themeBlocks[mode]);
        const entries = [...section.matchAll(/([\w-]+): "(#[\da-fA-F]{6})"/g)];
        assert.ok(entries.length > 0, 'No colours listed for ' + mode);
        for (const [, name, hex] of entries)
            assert.equal(hex.toLowerCase(), expected[name], mode + ' ' + name);
    }
});
