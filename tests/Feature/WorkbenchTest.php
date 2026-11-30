<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Livewire\Workbench;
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
