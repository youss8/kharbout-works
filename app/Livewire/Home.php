<?php

declare(strict_types=1);

namespace App\Livewire;

use App\Support\SourceExcerpt;
use Illuminate\Support\Facades\File;
use Illuminate\View\View;
use Livewire\Attributes\Layout;
use Livewire\Attributes\Locked;
use Livewire\Component;

/**
 * The home page. Everything is server-rendered once from src/data/home.json; only the approval
 * race in the proof deck talks to Livewire. The view marks every other section wire:ignore so the
 * scripts that run the tabs, fill the thesis and reveal sections keep their DOM after each round trip.
 */
#[Layout('layouts.workbench')]
final class Home extends Component
{
    private const LANES = ['a', 'b'];

    private const SOURCE = 'kit/modules/approval-api/app/ApproveRequest.php';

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
            'source' => self::SOURCE,
            // The five lines that decide the race, without their indentation (as ProofDeck.astro prints them).
            'raceLines' => array_map(
                static fn (string $line): string => (string) preg_replace('/^ {12}/', '', $line),
                SourceExcerpt::lines(base_path(self::SOURCE), 49, 53),
            ),
        ])
            ->title($profile['fullName'].', TALL stack developer — Kharbout Works')
            ->layoutData([
                'description' => $profile['fullName'].' is a TALL stack developer who modernizes legacy systems into scalable web solutions with Tailwind CSS, Alpine.js, Laravel and Livewire.',
            ]);
    }
}
