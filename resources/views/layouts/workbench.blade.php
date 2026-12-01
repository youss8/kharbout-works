<!doctype html>
<html lang="en" data-theme="light" data-primary-stack="tall">
    <head>
        <meta charset="utf-8">
        {{-- M1 opt-in, inline so it is active before the arriving page resolves its view transition.
             In an external stylesheet it can still be loading at that point, and Chromium then skips
             the wipe with "ViewTransition opt-in disabled". kw/motion.css keeps the same rule. --}}
        <style>@view-transition { navigation: auto; }</style>
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="description" content="{{ $description ?? 'Youssef Kharbout’s Laravel and Livewire engineering portfolio.' }}">
        <link rel="canonical" href="{{ url()->current() }}">
        <meta property="og:type" content="website">
        <meta property="og:title" content="{{ $title ?? config('app.name') }}">
        <meta property="og:description" content="{{ $description ?? 'Youssef Kharbout’s Laravel and Livewire engineering portfolio.' }}">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta property="og:image" content="{{ asset('portfolio-share.png') }}">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <title>{{ $title ?? config('app.name') }}</title>
        <script>
            try {
                if (localStorage.getItem('yok-theme') === 'dark') {
                    document.documentElement.dataset.theme = 'dark';
                }
            } catch {}
        </script>
        @vite('resources/js/workbench.ts', 'build')
        @livewireStyles
    </head>
    {{-- Pages with German copy pass translated and deTitle through ->layoutData(); the rest render without them. --}}
    <body id="page-top" class="kw-curtain flex min-h-dvh flex-col" @if ($translated ?? false) data-i18n @endif @isset($deTitle) data-de-title="{{ $deTitle }}" @endisset>
        <x-kw.header :translated="$translated ?? false" />
        <main id="main-content" tabindex="-1" class="min-w-0 flex-1">
            {{ $slot }}
        </main>
        <x-kw.footer />
        @include('layouts.command-palette')
        @livewireScriptConfig
    </body>
</html>
