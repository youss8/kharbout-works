import assert from 'node:assert/strict';
import test from 'node:test';
import {
    findNormalizedRange,
    fitFontSize,
    normalizePage,
    notesToText,
    parseLineRanges,
    progressThrough,
    runSafely,
    shouldCaptureSelection,
} from '../src/lib/kw/pure.ts';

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
        startChunk: 0, startOffset: 6, endChunk: 1, endOffset: 2,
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
        startChunk: 0, startOffset: 0, endChunk: 0, endOffset: 5,
    });
    assert.deepEqual(findNormalizedRange(['start middle', ' end'], 'end'), {
        startChunk: 1, startOffset: 1, endChunk: 1, endOffset: 4,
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
