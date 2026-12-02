{{--
    The Marked Up header. src/components/kw/Header.astro renders the same markup for the static
    pages, and tests/Tall/application.spec.mjs compares the two. Behaviour lives in src/lib/kw/shell.ts.
--}}
@props(['current' => null, 'translated' => false])
@php
    $navigation = \Illuminate\Support\Facades\File::json(base_path('src/data/navigation.json'));
    $current ??= $navigation['sections'][explode('/', trim(request()->path(), '/'))[0]] ?? null;
    $primary = $navigation['primary'];
    $contact = $navigation['contact'];
@endphp
<a class="kw-skip no-print" href="#main-content" data-de="Zum Inhalt springen">Skip to content</a>
<header class="kw-header no-print" data-kw-head>
    <div class="kw-wrap">
        <div class="kw-header__bar">
            <a class="kw-brand" href="/" aria-label="Kharbout Works, home" data-de-label="Kharbout Works, Startseite">
                <svg class="kw-brand__mark" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
                    <rect class="kw-brand__tile" width="120" height="120" rx="22"></rect>
                    <polygon class="kw-brand__fold" points="45.45,60 62.55,60 87.75,96 70.65,96"></polygon>
                    <rect class="kw-brand__cursor" x="38" y="24" width="14" height="72"></rect>
                    <polygon class="kw-brand__shade" points="48.25,60 52,60 52,64 45.45,64"></polygon>
                    <polygon class="kw-brand__bracket" points="70.65,24 87.75,24 62.55,60 45.45,60"></polygon>
                </svg>
                <span class="kw-brand__name">Kharbout Works</span>
            </a>
            <nav class="kw-nav" aria-label="Primary navigation" data-de-label="Hauptnavigation">
                <ul>
                    @foreach ($primary as $item)
                        <li><a href="{{ $item['href'] }}"@if ($item['key'] === $current) aria-current="page"@endif data-de="{{ $item['de'] }}">{{ $item['label'] }}</a></li>
                    @endforeach
                </ul>
            </nav>
            <div class="kw-header__tools">
                <button class="kw-search" type="button" aria-label="Open command search" data-de-label="Website durchsuchen" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" data-ask-open>
                    <svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
                    <span class="kw-search__label" data-de="Suche">Search</span>
                    <kbd aria-hidden="true" data-search-key>Ctrl K</kbd>
                </button>
                @if ($translated)
                    <div class="kw-lang" role="group" aria-label="Language" data-de-label="Sprache"><button type="button" data-lang="en" aria-pressed="true" lang="en">EN</button><button type="button" data-lang="de" aria-pressed="false" lang="de">DE</button></div>
                @endif
                <button class="kw-btn kw-btn--ghost kw-btn--icon kw-theme" type="button" aria-label="Dark mode" data-de-label="Dunkler Modus" aria-pressed="false" data-theme-toggle>
                    <svg class="kw-icon kw-theme__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"></path></svg>
                    <svg class="kw-icon kw-theme__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>
                </button>
                <a class="kw-btn kw-btn--secondary kw-btn--sm kw-header__contact" href="{{ $contact['href'] }}" data-de="{{ $contact['de'] }}">{{ $contact['label'] }}</a>
                <button class="kw-btn kw-btn--ghost kw-btn--icon kw-menu-btn" type="button" aria-label="Open navigation" data-de-label="Navigation öffnen" aria-haspopup="dialog" aria-expanded="false" aria-controls="mobile-nav" data-menu-open>
                    <svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>
                </button>
            </div>
        </div>
        <noscript>
            <style>
                .kw-header :is([data-ask-open], [data-theme-toggle], [data-menu-open], .kw-lang) {
                    display: none;
                }
            </style>
            <details class="kw-nojs-nav">
                <summary>Navigation</summary>
                <nav aria-label="Mobile navigation">
                    <ul>
                        @foreach ($primary as $item)
                            <li><a href="{{ $item['href'] }}"@if ($item['key'] === $current) aria-current="page"@endif>{{ $item['label'] }}</a></li>
                        @endforeach
                        <li><a href="{{ $contact['href'] }}">{{ $contact['label'] }}</a></li>
                    </ul>
                </nav>
            </details>
        </noscript>
    </div>
    <dialog id="mobile-nav" class="kw-drawer" aria-labelledby="mobile-nav-title">
        <div class="kw-drawer__head">
            <h2 class="kw-drawer__title" id="mobile-nav-title">Navigation</h2>
            <button class="kw-btn kw-btn--ghost kw-btn--icon" type="button" aria-label="Close navigation" data-de-label="Navigation schließen" data-menu-close>
                <svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg>
            </button>
        </div>
        <nav class="kw-mobile-nav" aria-label="Mobile navigation" data-de-label="Mobile Navigation">
            <ul>
                @foreach ($primary as $item)
                    <li><a href="{{ $item['href'] }}"@if ($item['key'] === $current) aria-current="page"@endif><span data-de="{{ $item['de'] }}">{{ $item['label'] }}</span><span class="kw-arrow" aria-hidden="true">→</span></a></li>
                @endforeach
                <li><a href="{{ $contact['href'] }}"><span data-de="{{ $contact['de'] }}">{{ $contact['label'] }}</span><span class="kw-arrow" aria-hidden="true">→</span></a></li>
            </ul>
        </nav>
        @if ($translated)
            <div class="kw-lang" role="group" aria-label="Language" data-de-label="Sprache"><button type="button" data-lang="en" aria-pressed="true" lang="en">EN</button><button type="button" data-lang="de" aria-pressed="false" lang="de">DE</button></div>
        @endif
    </dialog>
</header>
