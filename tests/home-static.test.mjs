import assert from 'node:assert/strict';
import test from 'node:test';
import { highlightSourceLine, readSourceLines } from '../src/lib/source-excerpt.ts';

// The static home mirrors App\Livewire\Home and App\Support\SourceExcerpt (tests/Feature/HomeTest.php).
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

test('the source excerpt reads the real approval source, keyed by line number', () => {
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
