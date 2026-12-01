<?php

declare(strict_types=1);

namespace App\Livewire;

use App\Domain\LeaveDesk;
use Illuminate\Contracts\View\View;
use Livewire\Attributes\Locked;
use Livewire\Component;

final class LeaveApprovalDesk extends Component
{
    #[Locked]
    public array $state = [];

    public string $type = LeaveDesk::DEFAULT_FORM['type'];

    public string $from = LeaveDesk::DEFAULT_FORM['from'];

    public string $to = LeaveDesk::DEFAULT_FORM['to'];

    public string $partOfDay = LeaveDesk::DEFAULT_FORM['partOfDay'];

    public string $standIn = LeaveDesk::DEFAULT_FORM['standIn'];

    public string $note = '';

    private LeaveDesk $desk;

    public function boot(LeaveDesk $desk): void
    {
        $this->desk = $desk;
    }

    public function mount(): void
    {
        $this->state = $this->desk->initialState();
    }

    public function pickRole(string $role): void
    {
        abort_unless(in_array($role, LeaveDesk::ROLES, true), 422);

        $this->state['role'] = $role;
        $this->state['history'] = false;
        $this->state['notice'] = '';
        $this->state['selected'] = $this->desk->inbox($this->state)[0]['id'] ?? '';
        $this->note = '';
    }

    public function selectRequest(string $id): void
    {
        abort_unless(in_array($id, array_column($this->desk->inbox($this->state), 'id'), true), 404);

        $this->state['selected'] = $id;
        $this->note = '';
    }

    public function toggleHistory(): void
    {
        abort_if($this->state['role'] === 'Employee', 403);

        $this->state['history'] = ! $this->state['history'];
        $inbox = $this->desk->inbox($this->state);
        if (! in_array($this->state['selected'], array_column($inbox, 'id'), true)) {
            $this->state['selected'] = $inbox[0]['id'] ?? '';
            $this->note = '';
        }
    }

    public function submitRequest(): void
    {
        $this->state = $this->desk->submit($this->state, $this->form());
    }

    public function decide(string $action): void
    {
        $previous = $this->state['requests'];
        $this->state = $this->desk->decide($this->state, $action, trim($this->note));
        if ($this->state['requests'] !== $previous) {
            $this->note = '';
        }
    }

    public function resetDemo(): void
    {
        $this->state = $this->desk->initialState();
        $this->state['notice'] = 'Leave demo reset.';
        foreach (LeaveDesk::DEFAULT_FORM as $property => $value) {
            $this->{$property} = $value;
        }
        $this->note = '';
    }

    public function render(): View
    {
        $form = $this->form();
        $fixture = $this->desk->fixture();
        $role = $this->state['role'];
        $requestIndex = array_search($this->state['selected'], array_column($this->state['requests'], 'id'), true);
        $request = $requestIndex === false ? null : $this->state['requests'][$requestIndex];
        $quote = $this->desk->quote($form);
        $teamNames = array_column($fixture['team'], 'name', 'id');

        return view('livewire.leave-approval-desk', [
            'roles' => LeaveDesk::ROLES,
            'role' => $role,
            'site' => $fixture['site'],
            'employee' => $fixture['employee'],
            'today' => LeaveDesk::TODAY,
            'teamNames' => $teamNames,
            'summary' => $this->desk->summary($this->state['requests']),
            'inbox' => $this->desk->inbox($this->state),
            'request' => $request,
            'requestStandIn' => $teamNames[$request['standIn'] ?? ''] ?? null,
            'requestOverlaps' => $request ? $this->desk->teamOverlaps($request) : [],
            'actions' => $this->desk->decisionActions($role, $request),
            'quote' => $quote,
            'formOverlaps' => $quote['days'] ? $this->desk->teamOverlaps($form) : [],
            'problem' => $this->desk->problem($this->state, $form, $quote),
        ]);
    }

    private function form(): array
    {
        return [
            'type' => $this->type,
            'from' => $this->from,
            'to' => $this->to,
            'partOfDay' => $this->partOfDay,
            'standIn' => $this->standIn,
        ];
    }
}
