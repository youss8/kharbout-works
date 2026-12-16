{{--
    The Blueprint header: a floating bar with the brand, four links, the theme switch and Contact.
    src/components/kw/Header.astro renders the same markup for the static pages, and
    tests/Tall/application.spec.mjs compares the two. Behaviour (theme switch, drawer) lives in
    src/lib/kw/shell.ts. Contact is an ink well (M32, src/lib/kw/inkwell.ts): with scripts it opens the
    ways to reach Youssef in place, and without them it is the link to the CV's contact block.
--}}
@props(['current' => null])
@php
    $navigation = \Illuminate\Support\Facades\File::json(base_path('src/data/navigation.json'));
    $current ??= $navigation['sections'][explode('/', trim(request()->path(), '/'))[0]] ?? null;
    $primary = $navigation['primary'];
    $contact = $navigation['contact'];
@endphp
<header class="kw-header no-print" data-kw-head>
    <div class="kw-wrap">
        <div class="kw-header__bar">
            <a class="kw-brand" href="/" aria-label="Kharbout Works, home">
                <svg class="kw-brand__mark" width="42" height="42" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
                    <rect class="kw-brand__tile" width="120" height="120" rx="22"></rect>
                    <polygon class="kw-brand__fold" points="45.45,60 62.55,60 87.75,96 70.65,96"></polygon>
                    <rect class="kw-brand__cursor" x="38" y="24" width="14" height="72"></rect>
                    <polygon class="kw-brand__shade" points="48.25,60 52,60 52,64 45.45,64"></polygon>
                    <polygon class="kw-brand__bracket" points="70.65,24 87.75,24 62.55,60 45.45,60"></polygon>
                </svg>
                <span class="kw-brand__name">Kharbout Works</span>
            </a>
            <nav class="kw-nav" aria-label="Primary navigation">
                <ul>
                    @foreach ($primary as $item)
                        <li><a href="{{ $item['href'] }}"@if ($item['key'] === $current) aria-current="page"@endif>{{ $item['label'] }}</a></li>
                    @endforeach
                </ul>
            </nav>
            <div class="kw-header__tools">
                <button class="kw-themeswitch" type="button" aria-label="Dark mode" aria-pressed="false" data-theme-toggle>
                    <svg class="kw-icon kw-themeswitch__sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>
                    <svg class="kw-icon kw-themeswitch__moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"></path></svg>
                </button>
                <span class="kw-inkwell kw-inkwell--head">
                    <a class="kw-btn kw-btn--secondary kw-btn--sm kw-header__contact kw-inkwell__btn" href="{{ $contact['href'] }}"><span class="kw-inkwell__label">{{ $contact['label'] }}</span><i class="kw-inkwell__plus" aria-hidden="true"></i></a>
                    <x-kw.inkwell-drops />
                </span>
                <button class="kw-btn kw-btn--ghost kw-btn--icon kw-menu-btn" type="button" aria-label="Open navigation" aria-haspopup="dialog" aria-expanded="false" aria-controls="mobile-nav" data-menu-open>
                    <span class="kw-iconswap"><svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg><svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></span>
                </button>
            </div>
        </div>
        <noscript>
            <style>
                .kw-header :is([data-theme-toggle], [data-menu-open]) {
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
            <button class="kw-btn kw-btn--ghost kw-btn--icon" type="button" aria-label="Close navigation" data-menu-close>
                <span class="kw-iconswap"><svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg><svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></span>
            </button>
        </div>
        <nav class="kw-mobile-nav" aria-label="Mobile navigation">
            <ul>
                @foreach ($primary as $item)
                    <li><a href="{{ $item['href'] }}"@if ($item['key'] === $current) aria-current="page"@endif><span>{{ $item['label'] }}</span><span class="kw-arrow" aria-hidden="true">→</span></a></li>
                @endforeach
                <li><a href="{{ $contact['href'] }}"><span>{{ $contact['label'] }}</span><span class="kw-arrow" aria-hidden="true">→</span></a></li>
            </ul>
        </nav>
    </dialog>
</header>
