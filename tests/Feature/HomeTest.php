<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Livewire\Home;
use App\Support\SourceExcerpt;
use Livewire\Livewire;
use Tests\TestCase;

final class HomeTest extends TestCase
{
    private const WIN = '200 OK · approved, version 2 · 1 audit event';

    private const CONFLICT = '409 Conflict · stale_version · state approved';

    public function test_the_home_page_tells_the_marked_up_story(): void
    {
        $this->withoutVite();

        $this->get('/')
            ->assertOk()
            ->assertSee('developer for operations teams')
            ->assertSee('The 60-second version')
            ->assertSee('Replaced spreadsheets, email and verbal handoffs for nearly 20 people across five teams.')
            ->assertSee('data-line="49"', false)
            ->assertSee('/screens/kpi-cockpit.jpg', false)
            ->assertSee('<dialog class="kw-brief" id="brief"', false);
    }

    public function test_only_the_home_page_offers_german(): void
    {
        $this->withoutVite();

        $this->get('/')
            ->assertSee('data-i18n', false)
            ->assertSee('data-de-title="Youssef Kharbout, TALL-Stack-Entwickler — Kharbout Works"', false)
            ->assertSee('data-de="Die 60-Sekunden-Version"', false);

        $this->get('/workbench')
            ->assertOk()
            ->assertDontSee('data-i18n', false)
            ->assertDontSee('data-de-title', false);
    }

    public function test_the_race_saves_one_approval_and_rejects_the_second(): void
    {
        Livewire::test(Home::class)
            ->assertSet('raceVersion', 1)
            ->assertDontSee(self::WIN)
            ->call('approve', 'a')
            ->assertSee('200 OK')
            ->assertSee(self::WIN)
            ->assertSet('raceVersion', 2)
            ->call('approve', 'b')
            ->assertSee('409 Conflict')
            ->assertSee(self::CONFLICT)
            ->assertSet('raceResults.a.status', 200)
            ->assertSet('raceResults.b.status', 409)
            ->call('approve', 'a')
            ->assertSet('raceResults.a.status', 200)
            ->call('resetRace')
            ->assertSet('raceVersion', 1)
            ->assertSet('raceResults', [])
            ->assertDontSee(self::CONFLICT);
    }

    public function test_the_race_rejects_unknown_lanes(): void
    {
        Livewire::test(Home::class)
            ->call('approve', 'x')
            ->assertStatus(422);
    }

    public function test_the_proof_story_reads_the_real_approval_source(): void
    {
        $lines = SourceExcerpt::lines(base_path('kit/modules/approval-api/app/ApproveRequest.php'), 13, 80);

        $this->assertSame(range(13, 80), array_keys($lines));
        $this->assertStringStartsWith('    public function run(', $lines[13]);
        $this->assertStringStartsWith("            \$updated = DB::table('approval_requests')", $lines[49]);
    }

    public function test_a_missing_source_file_gives_empty_lines_instead_of_an_error(): void
    {
        $lines = SourceExcerpt::lines(base_path('kit/modules/approval-api/app/Missing.php'), 3, 5);

        $this->assertSame([3 => '', 4 => '', 5 => ''], $lines);
    }

    public function test_source_lines_are_escaped_before_they_are_coloured(): void
    {
        $this->assertSame(
            '<span class="k">return</span> <span class="s">&#039;&lt;b&gt;&#039;</span> . <span class="f">strlen</span>($x &amp;&amp; <span class="k">null</span>); <span class="c">// &lt;i&gt;&quot;&lt;/i&gt;</span>',
            (string) SourceExcerpt::highlight("return '<b>' . strlen(\$x && null); // <i>\"</i>"),
        );
        $this->assertSame(
            '$a = <span class="s">&quot;// not a comment&quot;</span>;',
            (string) SourceExcerpt::highlight('$a = "// not a comment";'),
        );
    }
}
