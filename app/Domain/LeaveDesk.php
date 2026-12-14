<?php

declare(strict_types=1);

namespace App\Domain;

use DateTimeImmutable;
use DateTimeZone;

final class LeaveDesk
{
    public const TODAY = '2026-11-23';

    public const ROLES = ['Employee', 'Direct Manager', 'Regional Personnel'];

    public const DEFAULT_FORM = [
        'type' => 'annual',
        'from' => '2026-12-23',
        'to' => '2026-12-26',
        'partOfDay' => 'full',
        'standIn' => '',
    ];

    private readonly array $fixture;

    public function __construct()
    {
        $source = file_get_contents(base_path('src/data/demos/hr-leave-desk.json'));
        $this->fixture = json_decode($source, true, flags: JSON_THROW_ON_ERROR);
    }

    public function fixture(): array
    {
        return $this->fixture;
    }

    public function initialState(): array
    {
        $balances = $this->fixture['balances'];
        $requests = $this->fixture['requests'];
        foreach ($balances as &$balance) {
            $reserved = 0;
            foreach ($requests as $request) {
                if ($request['employeeId'] === $this->fixture['employee']['id']
                    && $request['type'] === $balance['type']
                    && $request['status'] === 'pending') {
                    $reserved += $request['hours'];
                }
            }
            // The opening ledger understates its pending request. Keep the frozen reservation.
            $balance['pendingHours'] = max($balance['pendingHours'], $reserved);
        }

        return [
            'balances' => $balances,
            'requests' => $requests,
            'role' => 'Employee',
            'selected' => $requests[0]['id'],
            'history' => false,
            'notice' => '',
        ];
    }

    public function quote(array $form): array
    {
        $start = $this->date($form['from']);
        $end = $this->date($form['to']);
        if (! $start || ! $end || $end < $start) {
            return ['days' => [], 'hours' => null, 'error' => 'Choose a valid date range.'];
        }
        if ($start->diff($end)->days > 365) {
            return ['days' => [], 'hours' => null, 'error' => 'Quote one year at a time.'];
        }
        if (! in_array($form['partOfDay'], ['full', 'am', 'pm'], true)) {
            return ['days' => [], 'hours' => null, 'error' => 'Choose a part of day.'];
        }

        $site = $this->fixture['site'];
        $holidays = array_column($this->fixture['holidays'], 'name', 'date');
        $workdayHours = $form['partOfDay'] === 'full' ? $site['dailyHours'] : $site['dailyHours'] / 2;
        $days = [];
        $hours = 0;
        for ($day = $start; $day <= $end; $day = $day->modify('+1 day')) {
            $date = $day->format('Y-m-d');
            $holiday = $holidays[$date] ?? null;
            $weekend = in_array($day->format('D'), $site['weekend'], true);
            $billed = $holiday || $weekend ? 0 : $workdayHours;
            $days[] = [
                'date' => $date,
                'label' => $holiday ? 'Holiday excluded' : ($weekend ? 'Weekend excluded' : 'Working'),
                'hours' => $billed,
                'holiday' => $holiday,
            ];
            $hours += $billed;
        }

        return [
            'days' => $days,
            'hours' => $hours,
            'error' => $hours > 0 ? '' : 'No chargeable working days in this range.',
        ];
    }

    public static function remaining(array $balance): int|float
    {
        return $balance['deservedHours'] + $balance['overtimeCreditHours']
            - $balance['usedHours'] - $balance['pendingHours'];
    }

    public function problem(array $state, array $form, array $price): string
    {
        if ($price['error']) {
            return $price['error'];
        }
        if ($form['standIn'] !== '' && ! in_array($form['standIn'], array_column($this->fixture['team'], 'id'), true)) {
            return 'Choose a stand-in colleague from this team.';
        }
        $index = array_search($form['type'], array_column($state['balances'], 'type'), true);
        if ($index === false || $price['hours'] > self::remaining($state['balances'][$index])) {
            return 'The quote exceeds the available balance.';
        }
        if ($this->fixture['employee']['onProbation'] && $form['type'] === 'annual') {
            return 'Personnel must confirm the probation allowance before this request can be reserved.';
        }

        foreach ($state['requests'] as $request) {
            if ($request['employeeId'] !== $this->fixture['employee']['id']
                || $request['status'] === 'rejected'
                || ! self::overlaps($request, $form)
                || ($request['partOfDay'] !== 'full' && $form['partOfDay'] !== 'full' && $request['partOfDay'] !== $form['partOfDay'])) {
                continue;
            }
            foreach ($price['days'] as $day) {
                if ($day['hours'] && $request['from'] <= $day['date'] && $request['to'] >= $day['date']) {
                    return 'An existing request covers a working period in this range.';
                }
            }
        }

        return '';
    }

    public function inbox(array $state): array
    {
        return array_values(array_filter($state['requests'], fn (array $request): bool => match ($state['role']) {
            'Employee' => $request['employeeId'] === $this->fixture['employee']['id'],
            'Direct Manager' => $state['history'] || $request['status'] === 'pending',
            'Regional Personnel' => $state['history'] || ($request['status'] === 'accepted' && ! $request['hrReview']),
            default => false,
        }));
    }

    public function summary(array $requests): array
    {
        $lateAfter = new DateTimeImmutable(self::TODAY.'T12:00:00Z')->modify('-3 days');
        $open = $late = 0;
        $absent = [];
        foreach ($requests as $request) {
            if ($request['status'] === 'pending' || ($request['status'] === 'accepted' && ! $request['hrReview'])) {
                $open++;
                $last = $request['timeline'][array_key_last($request['timeline'])]['at'];
                if (new DateTimeImmutable($last, new DateTimeZone('UTC')) < $lateAfter) {
                    $late++;
                }
            }
            if ($request['status'] === 'accepted' && $request['from'] <= self::TODAY && $request['to'] >= self::TODAY) {
                $absent[$request['employeeId']] = true;
            }
        }
        foreach ($this->fixture['team'] as $member) {
            $leave = $member['leave'];
            if ($leave && $leave['status'] === 'accepted' && $leave['from'] <= self::TODAY && $leave['to'] >= self::TODAY) {
                $absent[$member['id']] = true;
            }
        }
        $nextHoliday = 'None';
        foreach ($this->fixture['holidays'] as $holiday) {
            if ($holiday['date'] >= self::TODAY) {
                $nextHoliday = $holiday['date'];
                break;
            }
        }

        return [
            'Pending decisions' => $open,
            'Late >3 days' => $late,
            'Out today' => count($absent),
            'Next holiday' => $nextHoliday,
        ];
    }

    public function teamOverlaps(array $range): array
    {
        $members = array_filter($this->fixture['team'], static fn (array $member): bool => $member['id'] !== ($range['employeeId'] ?? null)
            && ($member['leave']['status'] ?? null) === 'accepted'
            && self::overlaps($member['leave'], $range)
        );

        return array_column($members, 'name');
    }

    public function decisionActions(string $role, ?array $request): array
    {
        // This desk changes the fixture employee's balance at the fixed Northgate site.
        if (! $request || $request['employeeId'] !== $this->fixture['employee']['id']) {
            return [];
        }

        return match (true) {
            $role === 'Direct Manager' && $request['status'] === 'pending' => ['approve', 'reject'],
            $role === 'Regional Personnel' && $request['status'] === 'accepted' && ! $request['hrReview'] => ['review', 'send-back'],
            default => [],
        };
    }

    public function submit(array $state, array $form): array
    {
        abort_unless($state['role'] === 'Employee', 403);

        $price = $this->quote($form);
        $problem = $this->problem($state, $form, $price);
        if ($problem !== '') {
            $state['notice'] = $problem;

            return $state;
        }

        $hours = $price['hours'];
        $index = array_search($form['type'], array_column($state['balances'], 'type'), true);
        $number = max(array_map(static fn (array $request): int => (int) substr($request['id'], 3), $state['requests'])) + 1;
        $id = 'LR-'.$number;
        $state['balances'][$index]['pendingHours'] += $hours;
        array_unshift($state['requests'], $form + [
            'id' => $id,
            'employeeId' => $this->fixture['employee']['id'],
            'hours' => $hours,
            'status' => 'pending',
            'managerDecision' => null,
            'hrReview' => null,
            'timeline' => [$this->event($state['requests'], 'submitted', $this->fixture['employee']['name'])],
        ]);
        $state['selected'] = $id;
        $state['notice'] = "{$id} submitted. {$hours} hours reserved.";

        return $state;
    }

    public function decide(array $state, string $action, string $note): array
    {
        $requestIndex = array_search($state['selected'], array_column($state['requests'], 'id'), true);
        $request = $requestIndex === false ? null : $state['requests'][$requestIndex];
        abort_unless(in_array($action, $this->decisionActions($state['role'], $request), true), 403);

        if (in_array($action, ['reject', 'send-back'], true) && $note === '') {
            $state['notice'] = 'Enter a decision note first.';

            return $state;
        }
        if (mb_strlen($note) > 500) {
            $state['notice'] = 'Use 500 characters or fewer for the decision note.';

            return $state;
        }

        $balanceIndex = array_search($request['type'], array_column($state['balances'], 'type'), true);
        abort_if($balanceIndex === false, 409);
        $balance = $state['balances'][$balanceIndex];
        $hours = $request['hours'];

        if ($action === 'approve' || $action === 'reject') {
            abort_if($balance['pendingHours'] < $hours, 409);
            $balance['pendingHours'] -= $hours;
            if ($action === 'approve') {
                $balance['usedHours'] += $hours;
            }
            $request['status'] = $action === 'approve' ? 'accepted' : 'rejected';
            $request['managerDecision'] = $action === 'approve' ? 'approved' : 'rejected';
            $event = $action === 'approve' ? 'Manager approved · Personnel review requested' : 'Manager rejected';
        } elseif ($action === 'send-back') {
            abort_if($balance['usedHours'] < $hours, 409);
            $balance['usedHours'] -= $hours;
            $balance['pendingHours'] += $hours;
            $request['status'] = 'pending';
            $request['managerDecision'] = null;
            $event = 'Personnel sent back · reservation restored';
        } else {
            $request['hrReview'] = 'seen';
            $event = 'Personnel review completed';
        }

        $request['timeline'][] = $this->event($state['requests'], $event, $state['role'], $note);
        $state['requests'][$requestIndex] = $request;
        $state['balances'][$balanceIndex] = $balance;
        $state['notice'] = $request['id'].' · '.$event.'.';

        return $state;
    }

    private function date(string $input): ?DateTimeImmutable
    {
        if (! preg_match('/\A[0-9]{4}-[0-9]{2}-[0-9]{2}\z/', $input) || str_starts_with($input, '0000-')) {
            return null;
        }
        $date = DateTimeImmutable::createFromFormat('!Y-m-d', $input, new DateTimeZone('UTC'));

        return $date && $date->format('Y-m-d') === $input ? $date : null;
    }

    private static function overlaps(array $first, array $second): bool
    {
        return $first['from'] <= $second['to'] && $first['to'] >= $second['from'];
    }

    private function event(array $requests, string $event, string $actor, string $note = ''): array
    {
        $count = array_sum(array_map(static fn (array $request): int => count($request['timeline']), $requests));
        $at = new DateTimeImmutable(self::TODAY.'T12:00:00Z')->modify("+{$count} minutes")->format('Y-m-d\TH:i');

        return compact('event', 'actor', 'note', 'at');
    }
}
