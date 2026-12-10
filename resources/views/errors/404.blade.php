{{--
    The page a reader reaches through an old or mistyped link. It keeps the shared shell (header,
    footer, command palette), says what happened and offers the five destinations and search.
--}}
@php
    $navigation = \Illuminate\Support\Facades\File::json(base_path('src/data/navigation.json'));
@endphp
@component('layouts.workbench', ['title' => 'Page not found — Kharbout Works', 'description' => 'This address does not lead to a page on Kharbout Works.'])
    <div class="kw-wrap pb-16">
        <header class="kw-pagehead">
            <p class="kw-eyebrow">Error 404</p>
            <h1>This page isn’t here</h1>
            <p class="kw-lead">The link may be out of date or mistyped. Search the site, or pick up from one of the five destinations below.</p>
            <div class="kw-cluster">
                <button class="kw-btn kw-btn--primary" type="button" aria-haspopup="dialog" data-ask-open>Search the site</button>
                <a class="kw-btn kw-btn--secondary" href="/">Go to the home page</a>
            </div>
        </header>
        <section aria-labelledby="destinations-h" class="kw-stack" style="--space: var(--kw-s5)">
            <h2 id="destinations-h">Where to go from here</h2>
            <div class="kw-cards" style="--min: 14rem">
                @foreach ($navigation['primary'] as $destination)
                    <article class="kw-card">
                        <h3 class="kw-card__title kw-card__title--sm">
                            <a class="kw-card__link" href="{{ $destination['href'] }}">{{ $destination['label'] }}</a>
                        </h3>
                        <p class="kw-card__text">{{ $destination['line'] }}</p>
                    </article>
                @endforeach
            </div>
        </section>
    </div>
@endcomponent
