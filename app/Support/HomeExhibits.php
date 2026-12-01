<?php

namespace App\Support;

use App\Domain\LeaveDesk;
use DateTimeImmutable;
use LogicException;

final class HomeExhibits
{
    public function __construct(private LeaveDesk $leaveDesk) {}

    public function all(): array
    {
        return [
            [
                'code' => 'SYS-03',
                'tab' => 'Tracking',
                'title' => 'Project and funding tracking',
                'icon' => 'chart-no-axes-combined',
                'context' => 'Laravel · Livewire',
                'explanation' => 'Pool site numerators and denominators to find the retention rate across participants.',
                'href' => '/systems/03-portfolio-kpi-engine/',
                'links' => [
                    ['kpi-cockpit', 'Run KPI cockpit'],
                    ['funding-flow', 'Funding flow'],
                ],
                'artifact' => $this->retention(),
            ],
            [
                'code' => 'SYS-02',
                'tab' => 'HR lifecycle',
                'title' => 'HR lifecycle',
                'icon' => 'calendar-days',
                'context' => 'Laravel · Livewire',
                'explanation' => 'A leave quote checks site hours, weekends and holidays before manager and HR approval.',
                'href' => '/systems/02-hr-lifecycle-crm/',
                'links' => [
                    ['leave-engine', 'Price a leave request'],
                    ['attendance-amend', 'Attendance & contracts'],
                ],
                'artifact' => $this->leave(),
            ],
            [
                'code' => 'SYS-01',
                'tab' => 'IT operations',
                'title' => 'IT operations',
                'icon' => 'cpu',
                'context' => 'Solo prototype · held from fleet rollout',
                'explanation' => 'Inspect endpoint readings, sweep for stale check-ins or trace a service ticket to its SLA.',
                'href' => '/systems/01-it-ops-helpdesk/',
                'links' => [
                    ['estate-overview', 'Inspect endpoints'],
                    ['service-desk', 'Service desk'],
                ],
                'artifact' => $this->endpoints(),
            ],
        ];
    }

    private function retention(): array
    {
        $fixture = $this->fixture('pt-kpi-cockpit');
        $indicator = $this->indicator($fixture['tree'], 'EMP-02')
            ?? throw new LogicException('The KPI fixture must include placement retention.');
        $cutoff = substr($fixture['asOf'], 0, 7);
        $totals = [];

        foreach ($indicator['targets'] as $target) {
            $latest = null;
            foreach ($target['readings'] as $reading) {
                if ($reading['month'] <= $cutoff && $reading['month'] >= ($latest['month'] ?? '')) {
                    $latest = $reading;
                }
            }

            if (($latest['denominator'] ?? 0) > 0 && ($latest['numerator'] ?? -1) >= 0) {
                $site = $target['site'];
                $totals[$site]['numerator'] = ($totals[$site]['numerator'] ?? 0) + $latest['numerator'];
                $totals[$site]['denominator'] = ($totals[$site]['denominator'] ?? 0) + $latest['denominator'];
            }
        }

        $readings = [];
        foreach ($fixture['sites'] as $site) {
            $numerator = $totals[$site['id']]['numerator'] ?? 0;
            $denominator = $totals[$site['id']]['denominator'] ?? 0;
            $readings[] = [
                'label' => $site['name'],
                'reading' => $denominator ? "$numerator / $denominator" : 'No denominator',
                'display' => $this->percent($numerator, $denominator),
                'detail' => $denominator ? "$numerator of $denominator participants" : 'Excluded from pooled retention',
                'numerator' => $numerator,
                'denominator' => $denominator,
            ];
        }

        $participants = array_sum(array_column($readings, 'denominator'));

        return [
            'title' => 'Placement retention at six months',
            'indicator' => $indicator['code'],
            'overview' => [
                'label' => 'All sites',
                'display' => $this->percent(array_sum(array_column($readings, 'numerator')), $participants),
                'detail' => "$participants participants",
            ],
            'readings' => $readings,
        ];
    }

    private function leave(): array
    {
        $form = LeaveDesk::DEFAULT_FORM;
        $quote = $this->leaveDesk->quote($form);
        $readings = [];
        foreach ($quote['days'] as $day) {
            $hours = $day['hours'].'h';
            $readings[] = [
                'label' => $day['date'],
                'reading' => $hours.' · '.$day['label'],
                'display' => $hours,
                'detail' => $day['label'],
                'hours' => $day['hours'],
                'weekday' => (new DateTimeImmutable($day['date']))->format('D'),
            ];
        }

        return [
            'title' => 'Leave quote by calendar day',
            'site' => $this->leaveDesk->fixture()['site']['name'],
            'dateLabel' => strtoupper((new DateTimeImmutable($form['from']))->format('M Y')),
            'overview' => [
                'label' => 'Full request',
                'display' => $quote['hours'].'h',
                'detail' => 'Quoted hours',
            ],
            'readings' => $readings,
        ];
    }

    private function endpoints(): array
    {
        $fixture = $this->fixture('it-estate-ops');
        $readings = [];
        foreach ($fixture['endpoints'] as $device) {
            $readings[] = [
                'label' => $device['name'],
                'reading' => $device['disk'].'% disk',
                'display' => $device['disk'].'%',
                'detail' => $device['cpu'].'% CPU · '.$device['ram'].'% RAM',
            ];
        }

        return [
            'title' => 'Endpoint telemetry',
            'overview' => [
                'label' => 'All endpoints',
                'display' => (string) count($readings),
                'detail' => 'Endpoints across '.count($fixture['branches']).' branches',
            ],
            'readings' => $readings,
        ];
    }

    private function fixture(string $name): array
    {
        return json_decode(file_get_contents(base_path('src/data/demos/'.$name.'.json')), true, flags: JSON_THROW_ON_ERROR);
    }

    private function indicator(array $objectives, string $code): ?array
    {
        foreach ($objectives as $objective) {
            foreach ($objective['kpis'] ?? [] as $kpi) {
                if ($kpi['code'] === $code) {
                    return $kpi;
                }
            }

            $indicator = $this->indicator($objective['children'] ?? [], $code);
            if ($indicator !== null) {
                return $indicator;
            }
        }

        return null;
    }

    private function percent(int $numerator, int $denominator): string
    {
        if ($denominator <= 0) {
            return '—';
        }

        return rtrim(rtrim(number_format(100 * $numerator / $denominator, 1, '.', ','), '0'), '.').'%';
    }
}
