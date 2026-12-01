<?php

use Illuminate\Foundation\Application;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        health: '/up',
        then: static function (): void {
            require __DIR__.'/../routes/showcase.php';
        },
    )
    ->withMiddleware()
    ->withExceptions()
    ->create();
