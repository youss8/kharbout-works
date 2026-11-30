@php
    $pageTitle = trim($__env->yieldContent('title', $profile['fullName'].' · '.$profile['headline']));
    $description = trim($__env->yieldContent('description', $profile['subheadline']));
    $origin = config('portfolio.current_url');
    $canonical = rtrim($origin.'/'.ltrim(request()->path(), '/'), '/').'/';
@endphp
<!doctype html>
<html lang="en" data-theme="light" prefix="og: https://ogp.me/ns#">
    <head>
        <meta charset="utf-8">
        <script>
            try {
                if (localStorage.getItem('yok-theme') === 'dark') document.documentElement.dataset.theme = 'dark';
            } catch {
                // Light is the default when storage is unavailable.
            }
        </script>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        @if (app()->isLocal() || config('portfolio.preview'))
            <meta name="robots" content="noindex, follow">
        @endif
        <meta name="description" content="{{ $description }}">
        <link rel="canonical" href="{{ $canonical }}">
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="{{ $siteName }}">
        <meta property="og:title" content="{{ $pageTitle }}">
        <meta property="og:description" content="{{ $description }}">
        <meta property="og:url" content="{{ $canonical }}">
        <meta property="og:image" content="{{ $origin }}/portfolio-share.png">
        <meta property="og:image:type" content="image/png">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:image:alt" content="Youssef Kharbout, TALL Stack Developer, beside a synthetic-data Tracking retention demo.">
        <meta name="twitter:card" content="summary_large_image">
        <link rel="icon" type="image/svg+xml" href="/favicon.svg">
        <title>{{ $pageTitle }} · {{ $siteName }}</title>
        @livewireStyles
        @vite('resources/js/portfolio.ts')
        @stack('styles')
    </head>
    <body id="page-top">
        <a class="skip-link no-print" href="#main-content">Skip to content</a>
        @include('layouts.navigation')
        <main id="main-content" tabindex="-1">
            @yield('content')
        </main>
        @include('layouts.footer')
        @include('layouts.command-search')
        @livewireScriptConfig
    </body>
</html>
