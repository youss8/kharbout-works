<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        health: '/up',
        then: static function (): void {
            require __DIR__.'/../routes/showcase.php';
        },
    )
    ->withMiddleware(static function (Middleware $middleware): void {
        if (filter_var(getenv('PORTFOLIO_TRUST_PROXY'), FILTER_VALIDATE_BOOLEAN)) {
            $middleware->trustProxies(at: '*', headers: Request::HEADER_X_FORWARDED_PROTO);
        }
    })
    ->withExceptions()
    ->create();
