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
 * The home page. Everything is server-rendered once; only the approval race in the proof story
 * talks to Livewire. The view marks every other section wire:ignore so the scripts that split
 * the headline, fill the thesis and restore reader marks keep their DOM after each round trip.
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
            'source' => self::SOURCE,
            'sourceLines' => SourceExcerpt::lines(base_path(self::SOURCE), 13, 80),
            // The prompt builder link, gated like src/pages/index.astro (src/lib/prompt-builder/release.ts).
            'promptBuilder' => (bool) config('showcase.prompt_builder'),
            // The repository at the deployed commit, matching src/pages/index.astro.
            'approvalSource' => $profile['repoUrl'].'/blob/'.rawurlencode((string) config('workbench.source_ref')).'/kit/modules/approval-api',
        ])
            ->title($profile['fullName'].', TALL stack developer — Kharbout Works')
            ->layoutData([
                'description' => $profile['fullName'].' is a TALL stack developer: Tailwind CSS, Alpine.js, Laravel and Livewire systems for operations teams. Case studies, CV and runnable proof.',
                'translated' => true,
                'deTitle' => $profile['fullName'].', TALL-Stack-Entwickler — Kharbout Works',
            ]);
    }
}
