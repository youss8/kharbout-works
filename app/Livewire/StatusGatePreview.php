<?php

declare(strict_types=1);

namespace App\Livewire;

use Illuminate\Contracts\View\View;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Title;
use Livewire\Component;

#[Layout('layouts.workbench')]
#[Title('Proposal lifecycle — Kharbout Works')]
final class StatusGatePreview extends Component
{
    public function render(): View
    {
        return view('livewire.status-gate-preview');
    }
}
