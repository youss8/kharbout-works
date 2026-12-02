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

const required = [
    'signal',
    'signal-strong',
    'steel',
    'logo-bracket',
    'logo-fold',
    'logo-cursor',
    'logo-cursor-shade',
];

test('theme.css and kw.css hold the same colour tokens', () => {
    for (const mode of ['light', 'dark']) {
        const fromKw = colourTokens(kw, kwBlocks[mode]);
        const fromTheme = colourTokens(theme, themeBlocks[mode]);
        assert.ok(Object.keys(fromTheme).length >= 30, mode + ' parsed too few tokens');
        for (const name of required) assert.ok(name in fromTheme, mode + ' missing ' + name);
        assert.equal(fromTheme['logo-cursor'], '#e8590c', mode + ' logo-cursor');
        assert.equal(fromTheme['logo-cursor-shade'], '#b5440a', mode + ' logo-cursor-shade');
        assert.deepEqual(fromKw, fromTheme, mode + ' tokens differ between kw.css and theme.css');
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
        // Chart colours (data-*) are intentionally not listed in the front matter.
        const listed = entries.map((m) => m[1]).sort();
        const held = Object.keys(expected)
            .filter((name) => !name.startsWith('data-'))
            .sort();
        assert.deepEqual(listed, held, mode + ' front matter keys differ from theme.css');
    }
});
