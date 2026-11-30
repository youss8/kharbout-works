<?php

use App\Http\Controllers\PortfolioController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', [PortfolioController::class, 'home']);
Route::get('/cv', [PortfolioController::class, 'cv']);
Route::get('/systems/02-hr-lifecycle-crm', [PortfolioController::class, 'hr']);
Route::get('/search-index.json', [PortfolioController::class, 'searchIndex']);
Route::get('/developer/{archive}', [PortfolioController::class, 'approvalArchive'])
    ->whereIn('archive', ['approval-api.zip', 'kharbout-approval-api.zip']);

// Every route in the preview is explicit. Existing portfolio sections link back to production
// until their Blade pages are ready.
Route::get('/{path}', function (Request $request) {
    return redirect()->away(config('portfolio.current_url').$request->getRequestUri());
})->where('path', '(?:ai-kit|claude-code-skills|developer|lab|raw|scenarios|systems|templates|vault|workbench)(?:/.*)?');
