<?php

declare(strict_types=1);

namespace App\Livewire;

use Illuminate\Support\Facades\File;
use Illuminate\View\View;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Locked;
use Livewire\Component;

/**
 * The home page, a film in eight scenes. Everything is server-rendered once from src/data/home.json;
 * only the approval race in the proof scene talks to Livewire. The view keeps every other scene in a
 * wire:ignore block so the script that pins, splits and animates them keeps its DOM after each round trip.
 */
#[Layout('layouts.workbench')]
final class Home extends Component
{
    private const LANES = ['a', 'b'];

    /** The request version both reviewers loaded. The first approval moves it to 2. */
    #[Locked]
    public int $raceVersion = 1;

    /** @var array<string, array{status: int, text: string}> */
    #[Locked]
    public array $raceResults = [];

    /** Reviewer $lane approves version 1, as ApproveRequest::run() would answer it. */
    public function approve(string $lane): void
    {
        abort_unless(in_array($lane, self::LANES, true), 422);

        // A lane that already has an answer gets it again, like an idempotent retry.
        if (isset($this->raceResults[$lane])) {
            return;
        }

        if ($this->raceVersion === 1) {
            $this->raceVersion = 2;
            $this->raceResults[$lane] = ['status' => 200, 'text' => '200 OK · approved, version 2 · 1 audit event'];

            return;
        }

        $this->raceResults[$lane] = ['status' => 409, 'text' => '409 Conflict · stale_version · state approved'];
    }

    public function resetRace(): void
    {
        $this->raceVersion = 1;
        $this->raceResults = [];
    }

    public function render(): View
    {
        $profile = File::json(base_path('src/data/portfolio-home.json'));

        return view('livewire.home', [
            'profile' => $profile,
            // The copy of every section, shared with src/pages/index.astro.
            'content' => File::json(base_path('src/data/home.json')),
        ])
            ->title($profile['fullName'].', TALL stack developer — Kharbout Works')
            ->layoutData([
                'description' => $profile['fullName'].' is a TALL stack developer who modernizes legacy systems into scalable web solutions with Tailwind CSS, Alpine.js, Laravel and Livewire.',
            ]);
    }
}
