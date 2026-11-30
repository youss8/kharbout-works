<?php

declare(strict_types=1);

namespace App\Support;

use DateTimeImmutable;
use DateTimeZone;
use Illuminate\Support\Facades\File;

final class SystemReadings
{
    public function retention(): array
    {
        $fixture = File::json(base_path('src/data/demos/pt-kpi-cockpit.json'));
        $kpi = $this->findRetentionKpi($fixture['tree']);
        $targets = array_column($kpi['targets'] ?? [], null, 'site');
        $month = substr($fixture['asOf'], 0, 7);
        $numerator = 0;
        $denominator = 0;
        $siteRates = [];
        $rows = [];
        $sites = [];

        foreach ($fixture['sites'] as $site) {
            $periods = array_column($targets[$site['id']]['readings'] ?? [], null, 'month');
            $period = $periods[$month] ?? null;
            if (!isset($period['numerator'], $period['denominator']) || $period['denominator'] <= 0 || $period['numerator'] < 0) {
                $rows[$site['name']] = 'No usable denominator';
                $sites[$site['id']] = [
                    'label' => $site['name'],
                    'value' => '—',
                    'detail' => 'No usable denominator for the reporting month.',
                    'rows' => ['Reporting month' => $month],
                ];

                continue;
            }

            $numerator += $period['numerator'];
            $denominator += $period['denominator'];
            $rate = 100 * $period['numerator'] / $period['denominator'];
            $siteRates[] = $rate;
            $rows[$site['name']] = "{$period['numerator']} of {$period['denominator']} · ".$this->percent($rate);
            $sites[$site['id']] = [
                'label' => $site['name'],
                'value' => $this->percent($rate),
                'detail' => "{$period['numerator']} of {$period['denominator']} participants at {$site['name']}.",
                'rows' => [
                    'Reporting month' => $month,
                    'Retained' => (string) $period['numerator'],
                    'Participants' => (string) $period['denominator'],
                ],
            ];
        }

        return [
            'pooled' => [
                'label' => 'Pooled rate',
                'value' => $denominator ? $this->percent(100 * $numerator / $denominator) : '—',
                'detail' => "$numerator of $denominator participants across reporting sites.",
                'rows' => $rows,
            ],
            'average' => [
                'label' => 'Site average',
                'value' => $siteRates ? $this->percent(array_sum($siteRates) / count($siteRates)) : '—',
                'detail' => 'Each reporting site receives equal weight regardless of size.',
                'rows' => $rows,
            ],
            ...$sites,
        ];
    }

    private function findRetentionKpi(array $nodes): ?array
    {
        foreach ($nodes as $node) {
            foreach ($node['kpis'] ?? [] as $kpi) {
                if ($kpi['id'] === 'K2') {
                    return $kpi;
                }
            }

            $match = $this->findRetentionKpi($node['children'] ?? []);
            if ($match !== null) {
                return $match;
            }
        }

        return null;
    }

    public function leave(): array
    {
        $fixture = File::json(base_path('src/data/demos/hr-leave-desk.json'));
        $holidays = array_column($fixture['holidays'], 'name', 'date');
        $timezone = new DateTimeZone('UTC');
        $start = new DateTimeImmutable('2026-12-23', $timezone);
        $end = new DateTimeImmutable('2026-12-26', $timezone);
        $readings = [];

        foreach (['full' => 'Full day', 'morning' => 'Morning only'] as $key => $label) {
            $hours = 0;
            $rows = [];
            $days = [];
            $workdayHours = $fixture['site']['dailyHours'] / ($key === 'full' ? 1 : 2);

            for ($day = $start; $day <= $end; $day = $day->modify('+1 day')) {
                $date = $day->format('Y-m-d');
                $holiday = $holidays[$date] ?? null;
                $isWeekend = in_array($day->format('D'), $fixture['site']['weekend'], true);
                $charged = $holiday || $isWeekend ? 0 : $workdayHours;
                $reason = $holiday ?? ($isWeekend ? 'Weekend' : 'Working day');
                $hours += $charged;
                $rows[$day->format('D, M j')] = "{$charged}h · $reason";
                $days[$date] = [
                    'label' => $day->format('M j'),
                    'value' => $charged.'h',
                    'detail' => $reason,
                    'rows' => [],
                ];
            }

            $readings[$key] = [
                'label' => $label,
                'value' => $hours.'h',
                'detail' => 'Chargeable leave at '.$fixture['site']['name'].'.',
                'rows' => $rows,
                'days' => $days,
            ];
        }

        return $readings;
    }

    public function telemetry(): array
    {
        $fixture = File::json(base_path('src/data/demos/it-estate-ops.json'));
        $branches = array_column($fixture['branches'], 'name', 'id');
        $sampleTime = new DateTimeImmutable($fixture['now']);
        $readings = [];

        foreach ($fixture['endpoints'] as $endpoint) {
            $lastSeen = $endpoint['last_seen'] ? new DateTimeImmutable($endpoint['last_seen']) : null;
            $age = $lastSeen ? $sampleTime->getTimestamp() - $lastSeen->getTimestamp() : null;
            $status = match (true) {
                $age === null => 'Never seen',
                $age > $fixture['staleAfterMinutes'] * 60 => 'Stale',
                default => 'Online',
            };

            $readings[$endpoint['id']] = [
                'label' => $endpoint['name'],
                'value' => $status,
                'detail' => $branches[$endpoint['branch']].' · '.$endpoint['type'],
                'rows' => [
                    'CPU' => $this->percent($endpoint['cpu']),
                    'Memory' => $this->percent($endpoint['ram']),
                    'Disk' => $this->percent($endpoint['disk']),
                    'Last check-in' => $lastSeen?->format('j M Y, H:i:s T') ?? 'No reading',
                    'Stale after' => $fixture['staleAfterMinutes'].' minutes',
                ],
            ];
        }

        return $readings;
    }

    private function percent(float $value): string
    {
        return rtrim(rtrim(number_format($value, 1), '0'), '.').'%';
    }
}
