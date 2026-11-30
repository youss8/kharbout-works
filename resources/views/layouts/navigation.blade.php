@php
    $primary = [
        ['Case studies', 'systems', 'Tracking, HR and IT projects', 'layers-3'],
        ['Developer tools', 'developer', 'Debug requests, write tests and install code', 'code-xml'],
        ['CV', 'cv', 'Experience and printable profiles', 'file-text'],
    ];
    $workbench = [
        ['Workbench overview', 'workbench', 'Browse demos, code and resources', 'layout-grid'],
        ['Vault', 'vault', 'Components with live previews and source', 'blocks'],
        ['AI Kit', 'ai-kit', 'Build, test and export prompts', 'boxes'],
        ['Skills', 'claude-code-skills', 'Find an agent skill by task', 'book-open'],
        ['Templates', 'templates', 'Architecture and operations documents', 'folder-open'],
        ['Lab', 'lab', 'Try the personal prototypes', 'flask-conical'],
    ];
    $current = request()->segment(1);
    $isResource = in_array($current, array_column($workbench, 1), true);
    $contact = 'mailto:'.$profile['contact']['email'];
@endphp
<header class="site-header no-print">
    <div class="nav-shell">
        <a class="brand" href="/" aria-label="{{ $siteName }} home">
            <img src="/favicon.svg" width="34" height="34" alt="">
            <bdi dir="ltr">{{ $siteName }}</bdi>
        </a>
        <nav class="desktop-links" aria-label="Primary navigation">
            @foreach ($primary as [$label, $slug])
                <a class="nav-link" href="/{{ $slug }}/" @if ($current === $slug) aria-current="page" @endif>{{ $label }}</a>
            @endforeach
            <details class="resource-menu" data-resource-menu>
                <summary @class(['nav-link', 'resource-current' => $isResource])>
                    Workbench <x-icon name="chevron-down" :size="14" />
                </summary>
                <div class="resource-pane">
                    @foreach ($workbench as [$label, $slug, $description, $icon])
                        <a href="/{{ $slug }}/" @if ($current === $slug) aria-current="page" @endif>
                            <x-icon :name="$icon" :size="20" />
                            <span><strong>{{ $label }}</strong><small>{{ $description }}</small></span>
                        </a>
                    @endforeach
                </div>
            </details>
        </nav>
        <div class="utilities">
            <button class="search-button" type="button" aria-label="Open command search"
                title="Search (Ctrl+K or Cmd+K)" aria-keyshortcuts="Control+K Meta+K" aria-haspopup="dialog" data-ask-open>
                <x-icon name="search" :size="16" />
                <span>Search</span>
                <kbd aria-hidden="true" data-search-key>Ctrl K</kbd>
            </button>
            <button class="icon-button theme" type="button" aria-label="Dark mode" aria-pressed="false"
                title="Toggle dark mode" data-theme-toggle>
                <x-icon name="moon" :size="18" class="moon-icon" />
                <x-icon name="sun" :size="18" class="sun-icon" />
            </button>
            <a class="contact" href="{{ $contact }}">Get in touch <x-icon name="arrow-up-right" :size="15" /></a>
            <button class="icon-button menu-trigger" type="button" aria-label="Open navigation" aria-haspopup="dialog"
                aria-expanded="false" aria-controls="mobile-nav" data-menu-open>
                <x-icon name="menu" :size="21" />
            </button>
        </div>
    </div>
    <dialog id="mobile-nav" aria-labelledby="mobile-heading">
        <div class="drawer-head">
            <strong id="mobile-heading">Navigation</strong>
            <button class="icon-button" type="button" aria-label="Close navigation" data-menu-close>
                <x-icon name="x" :size="20" />
            </button>
        </div>
        <nav aria-label="Mobile navigation">
            @foreach ($primary as [$label, $slug, $description, $icon])
                <a href="/{{ $slug }}/" @if ($current === $slug) aria-current="page" @endif>
                    <x-icon :name="$icon" :size="21" />
                    <span><strong>{{ $label }}</strong><small>{{ $description }}</small></span>
                    <x-icon name="arrow-up-right" :size="16" class="directional-icon" />
                </a>
            @endforeach
            <a class="drawer-contact" href="{{ $contact }}">
                <x-icon name="mail" :size="21" />
                <span><strong>Get in touch</strong></span>
            </a>
            <details class="drawer-workbench">
                <summary @class(['resource-current' => $isResource])>
                    Workbench <x-icon name="chevron-down" :size="16" />
                </summary>
                @foreach ($workbench as [$label, $slug, $description, $icon])
                    <a href="/{{ $slug }}/" @if ($current === $slug) aria-current="page" @endif>
                        <x-icon :name="$icon" :size="21" />
                        <span><strong>{{ $label }}</strong><small>{{ $description }}</small></span>
                        <x-icon name="arrow-up-right" :size="16" class="directional-icon" />
                    </a>
                @endforeach
            </details>
        </nav>
    </dialog>
    <noscript>
        <style>.site-header :is([data-menu-open], [data-ask-open], [data-theme-toggle]) { display: none; }</style>
        <details class="mobile-fallback">
            <summary>Navigation</summary>
            <nav aria-label="Mobile navigation">
                @foreach ($primary as [$label, $slug])
                    <a href="/{{ $slug }}/" @if ($current === $slug) aria-current="page" @endif>{{ $label }}</a>
                @endforeach
                <a href="{{ $contact }}">Get in touch</a>
                <details>
                    <summary>Workbench <x-icon name="chevron-down" :size="14" /></summary>
                    <div class="fallback-resources">
                        @foreach ($workbench as [$label, $slug])
                            <a href="/{{ $slug }}/" @if ($current === $slug) aria-current="page" @endif>{{ $label }}</a>
                        @endforeach
                    </div>
                </details>
            </nav>
        </details>
    </noscript>
</header>
