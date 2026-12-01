import assert from 'node:assert/strict';
import test from 'node:test';
import { approveLane, initialRace } from '../src/lib/home-race.ts';
import { highlightSourceLine, readSourceLines } from '../src/lib/source-excerpt.ts';

// The static home mirrors App\Livewire\Home and App\Support\SourceExcerpt (tests/Feature/HomeTest.php).
const WIN = '200 OK · approved, version 2 · 1 audit event';
const CONFLICT = '409 Conflict · stale_version · state approved';

test('the first approval wins version 2 and the second gets 409', () => {
    const start = initialRace();
    assert.deepEqual(start, { version: 1, results: {} });

    const first = approveLane(start, 'a');
    assert.equal(first.version, 2);
    assert.deepEqual(first.results.a, { status: 200, text: WIN });
    assert.deepEqual(start, { version: 1, results: {} }, 'the previous state is left alone');

    const second = approveLane(first, 'b');
    assert.deepEqual(second.results.b, { status: 409, text: CONFLICT });
    assert.equal(second.version, 2);
});

test('a lane that already has an answer gets the same answer again', () => {
    const answered = approveLane(approveLane(initialRace(), 'a'), 'b');
    assert.deepEqual(approveLane(answered, 'a'), answered);
    assert.deepEqual(approveLane(answered, 'b'), answered);
});

test('whichever reviewer goes first after a reset wins', () => {
    const race = approveLane(approveLane(initialRace(), 'b'), 'a');
    assert.equal(race.results.b?.status, 200);
    assert.equal(race.results.a?.status, 409);
});

test('an unknown lane changes nothing', () => {
    const start = initialRace();
    assert.deepEqual(approveLane(start, 'x'), start);
});

test('source lines are escaped before they are coloured, as SourceExcerpt::highlight does', () => {
    assert.equal(
        highlightSourceLine("return '<b>' . strlen($x && null); // <i>\"</i>"),
        '<span class="k">return</span> <span class="s">&#039;&lt;b&gt;&#039;</span> . <span class="f">strlen</span>($x &amp;&amp; <span class="k">null</span>); <span class="c">// &lt;i&gt;&quot;&lt;/i&gt;</span>',
    );
    assert.equal(
        highlightSourceLine('$a = "// not a comment";'),
        '$a = <span class="s">&quot;// not a comment&quot;</span>;',
    );
    assert.equal(highlightSourceLine(''), '');
    assert.equal(
        highlightSourceLine("fn() => self::X . 'it\\'s'"),
        '<span class="k">fn</span>() =&gt; <span class="k">self</span>::X . <span class="s">&#039;it\\&#039;s&#039;</span>',
    );
});

test('the proof story reads the real approval source, keyed by line number', () => {
    const lines = readSourceLines('kit/modules/approval-api/app/ApproveRequest.php', 13, 80);
    assert.deepEqual(
        lines.map(([number]) => number),
        Array.from({ length: 68 }, (_, i) => i + 13),
    );
    assert.ok(lines[0][1].startsWith('    public function run('));
    assert.ok(lines[49 - 13][1].startsWith("            $updated = DB::table('approval_requests')"));
    assert.ok(lines.every(([, line]) => !line.endsWith('\r')));

    const past = readSourceLines('kit/modules/approval-api/app/ApproveRequest.php', 9998, 9999);
    assert.deepEqual(past, [
        [9998, ''],
        [9999, ''],
    ]);
});
