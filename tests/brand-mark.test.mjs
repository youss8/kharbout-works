import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const files = [
    'resources/views/components/kw/header.blade.php',
    'resources/views/components/kw/footer.blade.php',
    'src/components/kw/Header.astro',
    'src/components/kw/Footer.astro',
];

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

function markOf(path) {
    // Prettier may wrap the tag and its attributes, so allow any whitespace and compare the collapsed form.
    const match = read(path).match(/<svg\s+class="kw-brand__mark"[\s\S]*?<\/svg>/);
    assert.ok(match, `${path} has no <svg class="kw-brand__mark">`);
    return match[0].replace(/\s+/g, ' ').replace(/\s+>/g, '>').replace(/> </g, '><').trim();
}

test('the four brand marks are identical', () => {
    const marks = files.map(markOf);
    for (const mark of marks.slice(1)) assert.equal(mark, marks[0]);
    for (const part of [
        'viewBox="0 0 120 120"',
        'aria-hidden="true"',
        'points="45.45,60 62.55,60 87.75,96 70.65,96"',
        'x="38" y="24" width="14" height="72"',
        'points="48.25,60 52,60 52,64 45.45,64"',
        'points="70.65,24 87.75,24 62.55,60 45.45,60"',
    ]) {
        assert.ok(marks[0].includes(part), `mark is missing ${part}`);
    }
});

test('no file still shows the YK tile', () => {
    for (const path of files) {
        const source = read(path);
        assert.ok(!source.includes('>YK<'), `${path} still has >YK<`);
        assert.ok(!/YK\s*\n/.test(source), `${path} still has a YK line`);
    }
});

test('the mark is styled with tokens', () => {
    const css = read('src/styles/kw/shell.css');
    const rule = (selector) => {
        const start = css.indexOf(`${selector} {`);
        const match = start === -1 ? null : [null, css.slice(start, css.indexOf('}', start))];
        assert.ok(match, `shell.css has no ${selector} rule`);
        return match[1];
    };
    assert.match(rule('.kw-brand__tile'), /var\(--kw-action\)/);
    assert.match(rule('.kw-brand__bracket'), /var\(--kw-logo-bracket\)/);
    assert.match(rule('.kw-brand__fold'), /var\(--kw-logo-fold\)/);
    assert.match(rule('.kw-brand__cursor'), /var\(--kw-logo-cursor\)/);
    assert.match(rule('.kw-brand__shade'), /var\(--kw-logo-cursor-shade\)/);
    assert.ok(!css.includes('.kw-brand__mark::after'), 'the ::after underline rule is still there');
});
