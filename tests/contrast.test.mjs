import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');
const themes = {
    light: /^:root\s*\{([^}]+)\}/m,
    dark: /^\[data-theme=['"]dark['"]\]\s*\{([^}]+)\}/m,
};

function luminance(hex) {
    assert.match(hex ?? '', /^#[\da-f]{6}$/i);
    const [r, g, b] = hex
        .slice(1)
        .match(/../g)
        .map((channel) => {
            const s = parseInt(channel, 16) / 255;
            return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
        });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first, second) {
    const a = luminance(first),
        b = luminance(second);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

for (const [theme, selector] of Object.entries(themes)) {
    const block = css.match(selector)?.[1];
    assert.ok(block, 'Missing palette for ' + theme);
    const colors = Object.fromEntries(
        [...block.matchAll(/--([\w-]+):\s*(#[\da-f]{6});/gi)].map((m) => [m[1], m[2]]),
    );
    const strongTextPairs = [];
    const surfaces = ['bg-surface', 'bg-canvas', 'bg-subtle'];
    const textPairs = ['ink-primary', 'ink-secondary', 'ink-muted', 'accent-primary'].flatMap(
        (fg) => surfaces.map((bg) => [fg, bg]),
    );
    textPairs.push(['accent-primary', 'accent-tint']);
    for (const tone of ['ok', 'warn', 'crit'])
        textPairs.push(
            ['status-' + tone, 'status-' + tone + '-tint'],
            ['status-' + tone, 'bg-surface'],
        );
    const controls = surfaces.map((bg) => ['border-strong', bg]);
    for (const fg of ['kw-ink', 'kw-ink-2'])
        for (const bg of ['kw-paper', 'kw-surface']) strongTextPairs.push([fg, bg]);
    textPairs.push(['kw-ink-3', 'kw-surface']);
    textPairs.push(
        ['kw-on-action', 'kw-action'],
        ['kw-ink-3', 'kw-paper'],
        ['kw-ink-3', 'kw-sunken'],
        ['kw-ink-2', 'kw-sunken'],
        ['kw-pass', 'kw-surface'],
        ['kw-fail', 'kw-surface'],
    );
    strongTextPairs.push(['kw-marker-ink', 'kw-marker']);
    for (const tone of ['pass', 'wait', 'fail', 'info'])
        textPairs.push(['kw-' + tone, 'kw-' + tone + '-bg']);
    controls.push(['kw-control', 'kw-paper'], ['kw-control', 'kw-surface']);
    controls.push(
        ['kw-signal', 'kw-paper'],
        ['kw-signal', 'kw-surface'],
        ['kw-signal', 'kw-marker-tint'],
        ['kw-signal-strong', 'kw-sunken'],
        ['kw-signal-on-action', 'kw-action'],
        ['kw-logo-cursor', 'kw-action'],
        ['kw-logo-bracket', 'kw-action'],
        ['kw-logo-fold', 'kw-action'],
        ['kw-steel', 'kw-paper'],
    );
    textPairs.push(['kw-signal-strong', 'kw-paper'], ['kw-signal-strong', 'kw-surface']);
    for (const [name, minimum, pairs] of [
        ['text', 4.5, textPairs],
        ['body text at 7:1', 7, strongTextPairs],
        ['control boundaries', 3, controls],
    ]) {
        test(theme + ' ' + name + ' meet their minimum', (t) => {
            const measurements = pairs.map(([fg, bg]) => {
                const ratio = contrast(colors[fg], colors[bg]);
                assert.ok(ratio >= minimum, [theme, fg, bg, ratio].join(' '));
                return ratio;
            });
            t.diagnostic(
                pairs.length + ' pairs, minimum ' + Math.min(...measurements).toFixed(2) + ':1',
            );
        });
    }
}
