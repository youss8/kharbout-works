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

    public function test_the_home_page_tells_the_engineering_story(): void
    {
        $this->withoutVite();

        $this->get('/')
            ->assertOk()
            ->assertSee('<h1 class="kw-intro__name" id="hero-h" aria-label="Youssef Kharbout" data-fit>', false)
            ->assertSee('<span class="kw-intro__letters" aria-hidden="true"><span>Youssef</span> <span>Kharbout</span></span>', false)
            ->assertSee('<div class="kw-pinwrap" wire:ignore>', false)
            ->assertSee('<section class="kw-sheet" id="work" aria-labelledby="work-h">', false)
            ->assertSee('<div class="kw-stage" data-tabs data-autoplay="7000">', false)
            ->assertSee('id="craft-tab-race" aria-controls="craft-race" aria-selected="true"', false)
            ->assertSee('<article class="kw-craft kw-stage__panel" id="craft-race" role="tabpanel" aria-labelledby="craft-tab-race">', false)
            ->assertSee('data-autoplay-toggle aria-pressed="false" hidden>Pause</button>', false)
            ->assertSee('<h2 id="work-h" data-rise>Six problems worth solving properly</h2>', false)
            ->assertSee('value="50" step="any"', false)
            ->assertSee('class="kw-thesis kw-thesis--band"', false)
            ->assertDontSee('kw-reel', false)
            ->assertDontSee('data-chapter', false)
            ->assertDontSee('kw-code__line', false)
            ->assertDontSee('kw-split-ready', false)
            ->assertSee('modernizing legacy systems')
            ->assertSee('Six problems worth solving properly')
            ->assertSee('The double-click that can’t double-approve')
            ->assertSee('Run the code before you read the CV')
            ->assertSee('What changes on a team when I join it')
            ->assertSee('Three places to look first')
            ->assertSee('class="kw-compare" data-compare', false)
            ->assertSee('id="proof-tab-race"', false)
            ->assertSee('<div class="kw-playbook" data-accordion>', false)
            ->assertSee('id="play-head-resources" aria-expanded="true" aria-controls="play-resources"', false)
            ->assertSee('id="play-head-data" aria-expanded="false" aria-controls="play-data"', false)
            ->assertSee('Youssef Kharbout is a TALL stack developer who modernizes legacy systems into scalable web solutions with Tailwind CSS, Alpine.js, Laravel and Livewire.')
            ->assertDontSee('kw-brief', false)
            ->assertDontSee('kw-casefile', false);
    }

    public function test_the_values_sit_inside_the_thesis_band(): void
    {
        $this->withoutVite();

        $html = (string) $this->get('/')->assertOk()->getContent();
        $start = strpos($html, 'class="kw-thesis kw-thesis--band"');
        $this->assertNotFalse($start);
        $thesis = substr($html, $start, strpos($html, '</section>', $start) - $start);

        $this->assertStringContainsString('<ul class="kw-values" role="list">', $thesis);
        $this->assertSame(3, substr_count($thesis, '<h3>'));
        $this->assertSame(1, substr_count($html, 'class="kw-values"'));
        $this->assertLessThan(strpos($thesis, 'kw-values'), strpos($thesis, 'kw-thesis__text'));
    }

    public function test_each_proof_lists_what_its_run_does(): void
    {
        $this->withoutVite();

        $proofs = \Illuminate\Support\Facades\File::json(base_path('src/data/home.json'))['proofs'];
        $html = (string) $this->get('/')->assertOk()->getContent();

        $this->assertSame(count($proofs), substr_count($html, 'class="kw-deck__stage kw-console"'));
        $this->assertSame(
            array_sum(array_map(static fn (array $proof): int => count($proof['run']), $proofs)),
            substr_count($html, '<li data-k="'),
        );
        foreach ($proofs as $proof) {
            foreach ($proof['run'] as $line) {
                $this->assertStringContainsString('<li data-k="'.$line['k'].'">'.e($line['t']).'</li>', $html);
            }
        }
        // The console comes before the live race inside the first stage.
        $this->assertLessThan(strpos($html, 'data-race'), strpos($html, 'kw-console__lines'));
    }

    public function test_no_page_carries_the_retired_german_switch(): void
    {
        $this->withoutVite();

        foreach (['/', '/workbench'] as $path) {
            $this->get($path)
                ->assertOk()
                ->assertDontSee('data-i18n', false)
                ->assertDontSee('data-de-title', false)
                ->assertDontSee('data-de=', false)
                ->assertDontSee('data-de-label', false)
                ->assertDontSee('kw-lang', false);
        }
    }

    public function test_the_header_and_footer_follow_the_blueprint_shell(): void
    {
        $this->withoutVite();

        $this->get('/')
            ->assertOk()
            ->assertSeeInOrder(['>Work</a>', '>Proof</a>', '>Approach</a>', '>Toolbox</a>', '>CV</a>'], false)
            ->assertSee('<button class="kw-themeswitch" type="button" aria-label="Dark mode" aria-pressed="false" data-theme-toggle>', false)
            ->assertDontSee('kw-search', false)
            ->assertSee('class="kw-footer__email" href="mailto:youssefkharbout3@gmail.com"', false)
            ->assertSee('<h2 class="kw-footer__line" data-rise>Have a system that needs a future?</h2>', false)
            ->assertSee('<h3 id="footer-explore">Explore</h3>', false)
            ->assertSee('data-copy-text="youssefkharbout3@gmail.com"', false)
            ->assertDontSee('All demo data is synthetic.')
            ->assertSee('TALL stack developer who modernizes legacy systems.');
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

    public function test_the_proof_deck_reads_the_real_approval_source(): void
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
