<?php

declare(strict_types=1);

namespace App\Livewire;

use App\Support\SystemReadings;
use Illuminate\Support\Facades\File;
use Illuminate\View\View;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Locked;
use Livewire\Component;

#[Layout('layouts.workbench')]
final class Home extends Component
{
    private const SYSTEMS = [
        'tracking' => [
            'code' => 'SYS-03',
            'label' => 'Tracking',
            'title' => 'Project and funding tracking',
            'description' => 'Pool site numerators and denominators to find retention across participants.',
            'href' => '/systems/03-portfolio-kpi-engine/',
            'meter' => 'Pooled retention',
            'links' => ['kpi-cockpit' => 'Run KPI cockpit', 'funding-flow' => 'Funding flow'],
        ],
        'hr' => [
            'code' => 'SYS-02',
            'label' => 'HR lifecycle',
            'title' => 'HR lifecycle',
            'description' => 'A leave quote checks site hours, weekends and holidays before manager and HR approval.',
            'href' => '/systems/02-hr-lifecycle-crm/',
            'meter' => 'Quoted leave',
            'links' => ['leave-engine' => 'Price a leave request', 'attendance-amend' => 'Attendance & contracts'],
        ],
        'it' => [
            'code' => 'SYS-01',
            'label' => 'IT operations',
            'title' => 'IT operations',
            'description' => 'Inspect endpoint readings, sweep for stale check-ins or trace a service ticket to its SLA.',
            'href' => '/systems/01-it-ops-helpdesk/',
            'meter' => 'Sample endpoints',
            'links' => ['estate-overview' => 'Inspect endpoints', 'service-desk' => 'Service desk'],
        ],
    ];

    #[Locked]
    public string $system = 'tracking';

    #[Locked]
    public string $reading = '';

    public function selectSystem(string $system): void
    {
        abort_unless(isset(self::SYSTEMS[$system]), 422);

        $this->system = $system;
        $this->reading = '';
    }

    public function selectReading(string $reading, SystemReadings $systems): void
    {
        abort_unless(isset($this->readings($systems)[$reading]), 422);

        $this->reading = $reading;
    }

    private function readings(SystemReadings $systems): array
    {
        if ($this->system === 'tracking') {
            return array_replace_recursive(
                array_diff_key($systems->retention(), ['average' => true]),
                ['pooled' => ['label' => 'All sites']],
            );
        }

        if ($this->system === 'hr') {
            $quote = $systems->leave()['full'];

            return ['full' => array_replace($quote, ['label' => 'Full request']), ...$quote['days']];
        }

        $devices = $systems->telemetry();
        $readings = [
            'all' => [
                'label' => 'All endpoints',
                'value' => (string) count($devices),
                'detail' => 'Endpoints in the sample',
            ],
        ];
        foreach ($devices as $id => $device) {
            $readings[$id] = [
                'label' => $device['label'],
                'value' => $device['rows']['Disk'],
                'detail' => $device['rows']['CPU'].' CPU · '.$device['rows']['Memory'].' RAM',
            ];
        }

        return $readings;
    }

    public function render(): View
    {
        $profile = File::json(base_path('src/data/portfolio-home.json'));
        $readings = $this->readings(app(SystemReadings::class));

        return view('livewire.home', [
            'profile' => $profile,
            'systems' => self::SYSTEMS,
            'selectedSystem' => self::SYSTEMS[$this->system],
            'readings' => $readings,
            'activeReading' => $this->reading ?: array_key_first($readings),
            'approvalSource' => $profile['repoUrl'].'/blob/'.rawurlencode(config('workbench.source_ref')).'/kit/modules/approval-api',
        ])->title($profile['fullName'].' · '.$profile['headline']);
    }
}
