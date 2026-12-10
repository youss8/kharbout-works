<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Livewire\Workbench;
use DOMDocument;
use DOMXPath;
use Livewire\Livewire;
use Tests\TestCase;

final class WorkbenchTest extends TestCase
{
    public function test_workbench_updates_sample_readings_on_the_server(): void
    {
        Livewire::test(Workbench::class)
            ->assertSee('67.8%')
            ->call('selectReading', 'average')
            ->assertSet('selections.retention', 'average')
            ->assertSee('59.6%')
            ->call('selectReading', 'S3')
            ->assertSee('No usable denominator for the reporting month.')
            ->call('selectInstrument', 'leave')
            ->assertSee('16h')
            ->call('selectReading', 'morning')
            ->assertSee('8h')
            ->assertSee('Winter Holiday')
            ->call('selectInstrument', 'telemetry')
            ->assertSee('Online')
            ->call('selectReading', 'e3')
            ->assertSee('Stale')
            ->call('selectReading', 'e5')
            ->assertSee('Never seen')
            ->call('selectInstrument', 'retention')
            ->assertSet('selections.retention', 'S3')
            ->assertSee('No usable denominator for the reporting month.');
    }

    public function test_workbench_page_is_the_toolbox(): void
    {
        $this->withoutVite();

        $this->get('/workbench')
            ->assertOk()
            ->assertSee('<title>Toolbox — Kharbout Works</title>', false)
            ->assertSee('<p class="kw-eyebrow">Toolbox</p>', false)
            ->assertSee('<h1>Everything you can take and reuse</h1>', false)
            ->assertSeeInOrder([
                'Reusable code',
                'Developer tools',
                'Planning templates',
                'AI workflows',
                'Decision scenarios',
                'Side projects',
                'Try a live reading',
                '67.8%',
            ]);
    }

    public function test_static_toolbox_markup_sits_outside_livewire_morphing(): void
    {
        $html = Livewire::test(Workbench::class)->html();
        $dom = new DOMDocument();
        $dom->loadHTML('<?xml encoding="utf-8"?>'.$html, LIBXML_NOERROR);
        $xpath = new DOMXPath($dom);
        $ignored = '//*[@*[name()="wire:ignore"]]';

        // src/lib/kw splits the headline and reveals cards, so Livewire must not morph them.
        $this->assertSame(1, $xpath->query($ignored.'//h1')->length);
        $this->assertSame(6, $xpath->query($ignored.'//section[contains(@class, "kw-section")]//h2')->length);
        $this->assertSame(1, $xpath->query('//section[@id="live-reading"][not(ancestor::*[@*[name()="wire:ignore"]])]//output[@role="status"]')->length);
        $this->assertStringNotContainsString('slate-', $html);
    }

    public function test_workbench_rejects_unknown_instruments_and_readings(): void
    {
        Livewire::test(Workbench::class)
            ->call('selectInstrument', 'unknown')
            ->call('selectReading', 'morning')
            ->assertSet('instrument', 'retention')
            ->assertSet('selections', [])
            ->assertSee('67.8%');
    }
}
