import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const text = (path) => read(path).toString('utf8');

test('the favicon is the Interlock K', () => {
    const svg = text('public/favicon.svg');
    assert.ok(svg.includes('#12304F'), 'primary tile colour missing');
    assert.ok(svg.includes('#E8590C'), 'signal cursor colour missing');
    assert.ok(svg.includes('70.65,24 87.75,24 62.55,60 45.45,60'), 'bracket points missing');
    for (const old of ['244aca', 'd7f879', '17379d']) {
        assert.ok(!svg.toLowerCase().includes(old), `old favicon colour ${old} is still there`);
    }
});

test('the favicon switches on dark browser chrome', () => {
    const svg = text('public/favicon.svg');
    const start = svg.indexOf('@media (prefers-color-scheme: dark)');
    assert.ok(start > -1, 'no dark media query');
    assert.ok(svg.slice(start).includes('#F4F1EA'), 'reversed tile colour missing inside the dark query');
});

test('every layout links all three icons', () => {
    for (const path of [
        'resources/views/layouts/workbench.blade.php',
        'src/components/layout/BaseLayout.astro',
        'src/pages/vault/preview/[slug].astro',
    ]) {
        const source = text(path);
        for (const href of ['/favicon.svg', '/favicon-32.png', '/apple-touch-icon.png']) {
            assert.ok(source.includes(`href="${href}"`), `${path} does not link ${href}`);
        }
    }
});

test('the PNG assets exist at the right size', () => {
    const expected = {
        'public/favicon-32.png': [32, 32],
        'public/apple-touch-icon.png': [180, 180],
        'public/portfolio-share.png': [1200, 630],
    };
    for (const [path, [width, height]] of Object.entries(expected)) {
        const png = read(path);
        assert.equal(png.subarray(1, 4).toString('latin1'), 'PNG', `${path} is not a PNG`);
        assert.equal(png.readUInt32BE(16), width, `${path} width`);
        assert.equal(png.readUInt32BE(20), height, `${path} height`);
    }
});
