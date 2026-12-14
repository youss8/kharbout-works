<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Support\SourceExcerpt;
use Tests\TestCase;

final class HomeTest extends TestCase
{

    public function test_the_home_page_plays_the_film_in_six_scenes(): void
    {
        $this->withoutVite();

        $film = \Illuminate\Support\Facades\File::json(base_path('src/data/home.json'))['film'];
        $html = (string) $this->get('/')->assertOk()->getContent();

        $this->assertSame(6, substr_count($html, 'data-scene="'));
        $this->assertSame(
            $film['scenes'],
            array_map('html_entity_decode', $this->captures('/data-scene="([^"]+)"/', $html)),
        );

        $this->get('/')
            ->assertSee('class="cine" data-film', false)
            ->assertSee('<h1 class="cine-hero__name kw-split-ready" id="hero-h" aria-label="Youssef Kharbout">', false)
            ->assertSee('<img src="/portrait.webp" alt="Youssef Kharbout, smiling, in a black sweater and round glasses"', false)
            ->assertSee('<section class="cine-work" id="work" tabindex="-1" data-scene="Six problems" aria-labelledby="work-h">', false)
            ->assertSee('<h2 id="work-h" data-cine-rise>Six problems worth solving properly</h2>', false)
            ->assertSee('<article class="cine-card" id="craft-architecture">', false)
            ->assertSee('modernizing legacy systems')
            ->assertDontSee('Keep scrolling. You are migrating a spreadsheet.')
            ->assertDontSee('cine-cut', false)
            ->assertSee('The data model comes before the code')
            ->assertSee('The best code is the code I never had to write')
            // The work reel no longer retells the case studies, and the proof scene is gone.
            ->assertDontSee('The double-click that can’t double-approve')
            ->assertDontSee('Run the code before you read the CV')
            ->assertDontSee('cine-proof', false)
            ->assertDontSee('data-race', false)
            ->assertDontSee('wire:click', false)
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

    public function test_nothing_on_the_page_is_left_for_livewire_to_update(): void
    {
        $this->withoutVite();

        $html = (string) $this->get('/')->assertOk()->getContent();

        // Every scene sits in one frozen reel.
        $this->assertSame(1, substr_count($html, '<div class="cine__reel" wire:ignore>'));
    }

    public function test_the_three_numbered_statements_are_off_the_page(): void
    {
        $this->withoutVite();

        $html = (string) $this->get('/')->assertOk()->getContent();

        $this->assertStringNotContainsString('cine-values', $html);
        $this->assertStringNotContainsString('cine-marquee', $html);
        $this->assertStringNotContainsString('I read the legacy system before I replace it', $html);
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
            ->assertDontSee('footer-explore', false)
            ->assertSee('<h3>Elsewhere</h3>', false)
            ->assertSee('<h3>CV as PDF</h3>', false)
            ->assertSee('data-copy-text="youssefkharbout3@gmail.com"', false)
            ->assertDontSee('All demo data is synthetic.')
            ->assertSee('TALL stack developer who modernizes legacy systems.');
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
