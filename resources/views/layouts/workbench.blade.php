<!doctype html>
<html lang="en" data-theme="light" data-primary-stack="tall">
    <head>
        <meta charset="utf-8">
        @unless (Vite::isRunningHot())
            <link rel="preload" href="{{ Vite::asset('node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wdth-normal.woff2') }}" as="font" type="font/woff2" crossorigin="anonymous">
            <link rel="preload" href="{{ Vite::asset('node_modules/@fontsource/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-400-normal.woff2') }}" as="font" type="font/woff2" crossorigin="anonymous">
        @endunless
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
        <meta property="og:site_name" content="Kharbout Works">
        <meta property="og:image" content="{{ asset('portfolio-share.png') }}">
        <meta property="og:image:type" content="image/png">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:image:alt" content="Kharbout Works logo beside the headline: TALL stack developer who modernizes legacy systems.">
        <meta name="twitter:card" content="summary_large_image">
        <meta name="twitter:image:alt" content="Kharbout Works logo beside the headline: TALL stack developer who modernizes legacy systems.">
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <title>{{ $title ?? config('app.name') }}</title>
        <script>
            try {
                if (localStorage.getItem('yok-theme') === 'dark') {
                    document.documentElement.dataset.theme = 'dark';
                }
            } catch {}
        </script>
        {{-- Fetch a page's HTML when the reader hovers or presses its link, so the M1 wipe starts at once.
             Prefetch only: a prerendered page would play its headline rise (M3) before anyone sees it.
             Downloads, raw files and new-tab links are left alone. Browsers without Speculation Rules skip this. --}}
        <script type="speculationrules">
            {"prefetch":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/raw/*"}},{"not":{"href_matches":"/*.pdf"}},{"not":{"href_matches":"/*.zip"}},{"not":{"href_matches":"/*.json"}},{"not":{"href_matches":"/*.md"}},{"not":{"selector_matches":"[download], [target=_blank]"}}]},"eagerness":"moderate"}]}
        </script>
        @vite('resources/js/workbench.ts', 'build')
        @livewireStyles
    </head>
    <body id="page-top" class="kw-curtain flex min-h-dvh flex-col">
        <x-kw.header />
        <main id="main-content" tabindex="-1" class="min-w-0 flex-1">
            {{ $slot }}
            <x-kw.next />
        </main>
        <x-kw.footer />
        @include('layouts.command-palette')
        @livewireScriptConfig
    </body>
</html>
