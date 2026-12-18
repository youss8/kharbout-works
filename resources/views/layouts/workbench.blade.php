<!doctype html>
<html lang="en" data-theme="light" data-primary-stack="tall">
    <head>
        <meta charset="utf-8">
        {{-- A page that is prerendered on hover loads out of sight. Until the reader opens it, this mark
             holds every CSS animation on its first frame (kw/motion.css, "Held until shown"); scripts wait
             through whenShown (src/lib/kw/shown.ts). It is lifted here too, so a page whose script fails
             to load is never left frozen. First in <head>: it must be set before anything is styled. --}}
        <script>
            // A title that will morph from a card (M2) is not raised as well (kw/motion.css).
            try {
                if (sessionStorage.getItem('kw-morph') === '1')
                    document.documentElement.setAttribute('data-kw-morph', '');
            } catch {}
            if (document.prerendering) {
                document.documentElement.setAttribute('data-kw-wait', '');
                document.addEventListener(
                    'prerenderingchange',
                    () => {
                        // The reader may have changed the theme after this page was rendered.
                        try {
                            document.documentElement.dataset.theme =
                                localStorage.getItem('yok-theme') === 'dark' ? 'dark' : 'light';
                        } catch {}
                        document.documentElement.removeAttribute('data-kw-wait');
                    },
                    { once: true },
                );
            }
        </script>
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
        {{-- Render the next page out of sight when the reader hovers or presses its link, so it is
             shown at once and the M1 wipe starts without a wait. Its motion is held until then (the
             script at the top of this <head>). Heavy tool pages only have their HTML fetched.
             Downloads, raw files and new-tab links are left alone. Browsers without Speculation Rules skip this.
             The same rules as src/components/layout/BaseLayout.astro. --}}
        <script type="speculationrules">
            {"prerender":[{"where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":"/developer/*"}},{"not":{"href_matches":"/lab/*"}},{"not":{"href_matches":"/vault/preview/*"}},{"not":{"href_matches":"/raw/*"}},{"not":{"href_matches":"/*.pdf"}},{"not":{"href_matches":"/*.zip"}},{"not":{"href_matches":"/*.json"}},{"not":{"href_matches":"/*.md"}},{"not":{"selector_matches":"[download], [target=_blank]"}}]},"eagerness":"moderate"}],"prefetch":[{"where":{"and":[{"href_matches":["/developer/*","/lab/*","/vault/preview/*"]},{"not":{"href_matches":"/raw/*"}},{"not":{"href_matches":"/*.pdf"}},{"not":{"href_matches":"/*.zip"}},{"not":{"href_matches":"/*.json"}},{"not":{"href_matches":"/*.md"}},{"not":{"selector_matches":"[download], [target=_blank]"}}]},"eagerness":"moderate"}]}
        </script>
        @if (\Illuminate\Support\Facades\Vite::isRunningHot())
            {{-- In development the script brings the stylesheets, after the page has already painted
                 unstyled. Link them as well, so the first paint is styled. A build links them itself. --}}
            @vite(['src/styles/kw/fonts.css', 'resources/css/workbench.css'])
        @endif
        @vite('resources/js/workbench.ts', 'build')
        {{-- What one page needs and the others don't (the home film's stylesheet). It follows the shared stylesheet. --}}
        @stack('head')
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
