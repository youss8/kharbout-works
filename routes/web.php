<?php

use App\Livewire\Home;
use App\Livewire\StatusGatePreview;
use App\Livewire\Workbench;
use Illuminate\Support\Facades\Route;

Route::livewire('/', Home::class)->name('home');
Route::livewire('/workbench', Workbench::class)->name('workbench');
Route::livewire('/vault/livewire/status-gate-lifecycle', StatusGatePreview::class)
    ->name('vault.livewire.status-gate-lifecycle');
