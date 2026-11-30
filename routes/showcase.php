<?php

use App\Http\Controllers\ShowcaseController;
use Illuminate\Support\Facades\Route;

Route::fallback(ShowcaseController::class);
