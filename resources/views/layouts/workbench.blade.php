<!doctype html>
<html lang="en" data-theme="light" data-primary-stack="tall">
    <head>
        <meta charset="utf-8">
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
    <body id="page-top" class="flex min-h-dvh flex-col">
        <a class="skip-link no-print" href="#main-content">Skip to content</a>
        @include('layouts.workbench-navigation')
        <main id="main-content" tabindex="-1" class="min-w-0 flex-1">
            {{ $slot }}
        </main>
        <footer class="border-t border-hairline">
            <div class="mx-auto flex w-full max-w-[1510px] flex-wrap items-center justify-between gap-x-8 gap-y-2 px-[var(--page-gutter)] py-5 text-sm text-ink-secondary">
                <p>Youssef Kharbout · Kharbout Works</p>
                <nav class="flex flex-wrap gap-4" aria-label="Contact and source">
                    <a class="underline underline-offset-4" href="mailto:youssefkharbout3@gmail.com">Email</a>
                    <a class="underline underline-offset-4" href="https://www.linkedin.com/in/youssef-kharbout">LinkedIn</a>
                    <a class="underline underline-offset-4" href="https://github.com/youss8/kharbout-works">Source on GitHub</a>
                </nav>
            </div>
        </footer>
        @include('layouts.command-palette')
        @livewireScriptConfig
    </body>
</html>
