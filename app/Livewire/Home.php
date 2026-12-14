<?php

declare(strict_types=1);

namespace App\Livewire;

use Illuminate\Support\Facades\File;
use Illuminate\View\View;
use Livewire\Attributes\Layout;
use Livewire\Component;

/**
 * The home page, a film in six scenes. Everything is server-rendered once from src/data/home.json and
 * nothing on it talks to Livewire. The view keeps every scene in a wire:ignore block, so the script
 * that pins, splits and animates them would keep its DOM after a round trip.
 */
#[Layout('layouts.workbench')]
final class Home extends Component
{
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
