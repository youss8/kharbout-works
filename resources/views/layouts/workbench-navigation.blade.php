@php
    $links = [
        'Case studies' => '/systems/',
        'Developer tools' => '/developer/',
        'CV' => '/cv/',
        'Workbench' => route('workbench'),
    ];
@endphp
<header class="no-print sticky top-0 z-30 border-b border-hairline bg-surface" x-data="workbenchNavigation" x-on:keydown.escape.window="open = false">
    <div class="mx-auto flex w-full max-w-[1510px] flex-wrap items-center gap-x-6 px-[var(--page-gutter)] py-2">
        <a class="me-auto inline-flex min-h-11 items-center gap-2 font-display text-xl font-bold" href="{{ route('home') }}" wire:navigate>
            <img src="/favicon.svg" width="34" height="34" alt="">
            Kharbout Works
        </a>
        <nav class="hidden items-center gap-5 text-sm font-semibold md:flex" aria-label="Primary navigation">
            @foreach ($links as $label => $href)
                <a class="inline-flex min-h-11 items-center hover:text-accent" href="{{ $href }}"
                    @if ($label === 'Workbench') wire:navigate @endif
                    @if ($label === 'Workbench' && request()->routeIs('workbench')) aria-current="page" @endif>
                    {{ $label }}
                </a>
            @endforeach
        </nav>
        <div class="flex items-center gap-2 text-sm font-semibold">
            <button type="button" class="min-h-11 px-1.5 hover:text-accent" x-on:click="$dispatch('yok-open-ask')" aria-haspopup="dialog" aria-controls="ask-workbench">
                Search <kbd class="ms-1 hidden text-xs text-ink-secondary lg:inline">Ctrl+K</kbd>
            </button>
            <button type="button" class="min-h-11 min-w-11 hover:text-accent" data-theme-toggle x-on:click="toggleTheme()" x-bind:aria-pressed="dark" aria-label="Dark mode">
                <span aria-hidden="true" x-text="dark ? '☀' : '◐'">◐</span>
            </button>
            <button type="button" class="min-h-11 hover:text-accent md:hidden" x-on:click="open = !open" x-bind:aria-expanded="open" aria-controls="mobile-workbench-navigation">
                Menu
            </button>
        </div>
        <nav id="mobile-workbench-navigation" class="basis-full border-t border-hairline py-2 text-sm font-semibold md:hidden" aria-label="Mobile navigation" x-cloak x-show="open" x-on:click.outside="open = false">
            @foreach ($links as $label => $href)
                <a class="flex min-h-11 items-center hover:text-accent" href="{{ $href }}"
                    @if ($label === 'Workbench') wire:navigate @endif
                    @if ($label === 'Workbench' && request()->routeIs('workbench')) aria-current="page" @endif>
                    {{ $label }}
                </a>
            @endforeach
        </nav>
    </div>
</header>
