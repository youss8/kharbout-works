<?php

declare(strict_types=1);

namespace App\Livewire;

use App\Support\SystemReadings;
use Illuminate\Contracts\View\View;
use Livewire\Attributes\Computed;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Locked;
use Livewire\Attributes\Title;
use Livewire\Component;

#[Layout('layouts.workbench')]
#[Title('Toolbox — Kharbout Works')]
final class Workbench extends Component
{
    private const INSTRUMENTS = [
        'retention' => [
            'label' => 'Portfolio tracking',
            'title' => 'Placement retention at six months',
            'description' => 'Compare the rate across participants with the average of reporting sites.',
            'reading' => 'pooled',
            'controls' => 'Rollup method',
            'links' => [
                'Open KPI cockpit' => '/systems/03-portfolio-kpi-engine/#kpi-cockpit',
                'Funding flow' => '/systems/03-portfolio-kpi-engine/#funding-flow',
            ],
        ],
        'leave' => [
            'label' => 'HR workflows',
            'title' => 'Leave quote by calendar day',
            'description' => 'Price a 23–26 December 2026 request using the site’s workweek and holiday calendar.',
            'reading' => 'full',
            'controls' => 'Part of day',
            'links' => [
                'Open leave approval desk' => '/systems/02-hr-lifecycle-crm/#leave-engine',
                'Attendance and contracts' => '/systems/02-hr-lifecycle-crm/#attendance-amend',
            ],
        ],
        'telemetry' => [
            'label' => 'Endpoint telemetry',
            'title' => 'Endpoint telemetry',
            'description' => 'Inspect a device to see its resource readings and whether its check-in is current.',
            'reading' => 'e1',
            'controls' => 'Device',
            'links' => [
                'Estate monitor' => '/systems/01-it-ops-helpdesk/#estate-overview',
                'Service desk' => '/systems/01-it-ops-helpdesk/#service-desk',
            ],
        ],
    ];

    #[Locked]
    public string $instrument = 'retention';

    #[Locked]
    public array $selections = [];

    public function selectInstrument(string $instrument): void
    {
        if (!isset(self::INSTRUMENTS[$instrument]) || $this->instrument === $instrument) {
            return;
        }

        $this->instrument = $instrument;
        unset($this->readings);
    }

    public function selectReading(string $reading): void
    {
        if (isset($this->readings[$reading])) {
            $this->selections[$this->instrument] = $reading;
        }
    }

    #[Computed]
    public function readings(): array
    {
        $readings = app(SystemReadings::class);

        return match ($this->instrument) {
            'leave' => $readings->leave(),
            'telemetry' => $readings->telemetry(),
            default => $readings->retention(),
        };
    }

    public function render(): View
    {
        $activeInstrument = self::INSTRUMENTS[$this->instrument];
        $reading = $this->selections[$this->instrument] ?? $activeInstrument['reading'];

        return view('livewire.workbench', [
            'instruments' => self::INSTRUMENTS,
            'activeInstrument' => $activeInstrument,
            'reading' => $reading,
            'readings' => $this->readings,
            'result' => $this->readings[$reading],
        ]);
    }
}
