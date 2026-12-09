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

    public function test_the_home_page_plays_the_film_in_eight_scenes(): void
    {
        $this->withoutVite();

        $film = \Illuminate\Support\Facades\File::json(base_path('src/data/home.json'))['film'];
        $html = (string) $this->get('/')->assertOk()->getContent();

        $this->assertSame(8, substr_count($html, 'data-scene="'));
        $this->assertSame(
            $film['scenes'],
            array_map('html_entity_decode', $this->captures('/data-scene="([^"]+)"/', $html)),
        );

        $this->get('/')
            ->assertSee('class="cine" data-film', false)
            ->assertSee('<h1 class="cine-hero__name kw-split-ready" id="hero-h" aria-label="Youssef Kharbout">', false)
            ->assertSee('<img src="/portrait.webp" alt="Youssef Kharbout, smiling, in a black sweater and round glasses"', false)
            ->assertSee('<section class="cine-work" id="work" data-scene="Selected work" aria-labelledby="work-h">', false)
            ->assertSee('<h2 id="work-h" data-cine-rise>Six problems worth solving properly</h2>', false)
            ->assertSee('<article class="cine-card" id="craft-race">', false)
            ->assertSee('data-cine-stage data-unknowns="6"', false)
            ->assertSee('modernizing legacy systems')
            ->assertSee('Keep scrolling. You are migrating a spreadsheet.')
            ->assertSee('The double-click that can’t double-approve')
            ->assertSee('Run the code before you read the CV')
            ->assertSee('What changes on a team when I join it')
            ->assertSee('Hiring a TALL stack developer for 2027?')
            ->assertSee('Youssef Kharbout is a TALL stack developer who modernizes legacy systems into scalable web solutions with Tailwind CSS, Alpine.js, Laravel and Livewire.')
            // The page before the film: its intro, work stage, proof deck and accordion are gone.
            ->assertDontSee('kw-intro', false)
            ->assertDontSee('kw-stage', false)
            ->assertDontSee('kw-deck', false)
            ->assertDontSee('kw-playbook', false)
            ->assertDontSee('kw-brief', false)
            ->assertDontSee('kw-casefile', false);

        $this->assertSame(6, substr_count($html, '<article class="cine-card"'));
        $this->assertSame(6, substr_count($html, '<figure class="kw-fig">'));
        $this->assertSame(6, substr_count($html, '<article class="cine-habit"'));
        $this->assertSame(4, substr_count($html, 'data-cine-count'));
    }

    public function test_only_the_race_is_left_for_livewire_to_update(): void
    {
        $this->withoutVite();

        $html = (string) $this->get('/')->assertOk()->getContent();

        // Two reels and the proof copy are frozen; the rig between them stays live.
        $this->assertSame(2, substr_count($html, '<div class="cine__reel" wire:ignore>'));
        $this->assertStringContainsString('<div class="cine-proof__copy" wire:ignore>', $html);
        $this->assertStringContainsString('<div class="cine-rig" data-race>', $html);
        $rig = substr($html, (int) strpos($html, '<div class="cine-rig" data-race>'));
        $this->assertStringNotContainsString('wire:ignore', substr($rig, 0, (int) strpos($rig, '</section>')));
    }

    public function test_the_values_sit_inside_the_thesis_band(): void
    {
        $this->withoutVite();

        $html = (string) $this->get('/')->assertOk()->getContent();
        $start = strpos($html, 'class="cine-thesis cine-band"');
        $this->assertNotFalse($start);
        $thesis = substr($html, $start, strpos($html, '</section>', $start) - $start);

        $this->assertStringContainsString('<ul class="cine-values" role="list">', $thesis);
        $this->assertSame(3, substr_count($thesis, '<h3>'));
        $this->assertSame(1, substr_count($html, 'class="cine-values"'));
        $this->assertLessThan(strpos($thesis, 'cine-values'), strpos($thesis, 'cine-thesis__text'));
    }

    public function test_the_proof_scene_starts_with_one_log_line_and_links_every_other_proof(): void
    {
        $this->withoutVite();

        $content = \Illuminate\Support\Facades\File::json(base_path('src/data/home.json'));
        $log = $content['film']['proof']['log'];
        $html = (string) $this->get('/')->assertOk()->getContent();

        $this->assertStringContainsString('<li data-k="cmd">'.e($log[0]).'</li>', $html);
        $this->assertCount(3, $this->captures('/<li data-k="(\w+)"\s+hidden\s*>/', $html));
        foreach (array_slice($content['proofs'], 1) as $proof) {
            $this->assertStringContainsString('href="'.$proof['links'][0]['href'].'">'.e($proof['tab']), $html);
        }
        // The stored answers never appear in the log, so the race test can tell an answer from a log line.
        $this->assertStringNotContainsString('409 Conflict', implode(' ', $log));
        $this->assertStringNotContainsString('200 OK', implode(' ', $log));
    }

    public function test_the_log_follows_the_race(): void
    {
        $log = \Illuminate\Support\Facades\File::json(base_path('src/data/home.json'))['film']['proof']['log'];

        Livewire::test(Home::class)
            ->assertSeeHtml('<li data-k="ok"  hidden >'.e($log[1]).'</li>')
            ->assertSeeHtml('<li data-k="warn"  hidden >'.e($log[3]).'</li>')
            ->call('approve', 'b')
            ->assertSeeHtml('<li data-k="ok" >'.e($log[1]).'</li>')
            ->assertSeeHtml('<li data-k="ok" >'.e($log[2]).'</li>')
            ->assertSeeHtml('<li data-k="warn"  hidden >'.e($log[3]).'</li>')
            ->assertSeeHtml('data-tone="pass"')
            ->call('approve', 'a')
            ->assertSeeHtml('<li data-k="warn" >'.e($log[3]).'</li>')
            ->call('resetRace')
            ->assertSeeHtml('<li data-k="ok"  hidden >'.e($log[1]).'</li>')
            ->assertSeeHtml('data-tone="wait"');
    }

    /** @return list<string> */
    private function captures(string $pattern, string $html): array
    {
        preg_match_all($pattern, $html, $found);

        return $found[1];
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
