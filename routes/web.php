<?php

use App\Livewire\Home;
use App\Livewire\StatusGatePreview;
use App\Livewire\Workbench;
use Illuminate\Support\Facades\Route;

Route::livewire('/', Home::class)->name('home');
Route::livewire('/workbench', Workbench::class)->name('workbench');

// The Work page and its case studies moved from /systems to /work on 14 December 2026.
Route::get('/systems/{path?}', fn (string $path = '') => redirect('/work/'.($path === '' ? '' : $path.'/'), 301))
    ->where('path', '.*');
Route::livewire('/vault/livewire/status-gate-lifecycle', StatusGatePreview::class)
    ->name('vault.livewire.status-gate-lifecycle');
