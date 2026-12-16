{{--
    The home page: a film in six scenes (.cine). Intro, thesis, six problems, reach,
    approach and contact. src/pages/index.astro is the static twin and renders the same markup
    (tests/Tall/home-parity.spec.mjs compares them). The copy lives in src/data/home.json.

    Everything is rendered here on the server, so the page reads top to bottom with scripts off.
    src/lib/kw/film-scenes.ts then adds the motion: it pins scenes, splits headings and wraps
    elements, which changes the DOM. This whole view is one Livewire component with nothing live in
    it, and every scene sits in one wire:ignore reel, so that work would survive a round trip.
    Links use plain href (no wire:navigate) because initKw runs once per
    full page load.
--}}
@php
    $film = $content['film'];
    $hero = $content['hero'];
    $pad = static fn (int $number): string => str_pad((string) $number, 2, '0', STR_PAD_LEFT);
    // The claim names the role first. On the title card the role is set stronger than the words after it.
    $claimLink = str_starts_with($hero['claimBefore'], $hero['role'])
        ? substr($hero['claimBefore'], strlen($hero['role']))
        : ' '.$hero['claimBefore'];
@endphp
{{-- Only this page has the film, so only this page loads its stylesheet (resources/css/home.css).
     The scene script is not preloaded here: measured on a slow connection it reached the page no
     sooner and held the stylesheet, and so the first paint, back by most of a second. --}}
@push('head')
    @vite('resources/css/home.css', 'build')
@endpush
<div class="cine" data-film>
    <div class="cine__reel" wire:ignore>
        {{-- The opening title: the brand writes itself in the middle of the screen, then takes its place in the header. The inline script skips it on a return visit. --}}
        <div class="cine-pre" aria-hidden="true">
            <i class="cine-pre__veil"></i>
            <span class="kw-brand cine-pre__brand">
                <svg class="kw-brand__mark" width="42" height="42" viewBox="0 0 120 120" focusable="false">
                    <rect class="kw-brand__tile" width="120" height="120" rx="22"></rect>
                    <polygon class="kw-brand__fold" points="45.45,60 62.55,60 87.75,96 70.65,96"></polygon>
                    <rect class="kw-brand__cursor" x="38" y="24" width="14" height="72"></rect>
                    <polygon class="kw-brand__shade" points="48.25,60 52,60 52,64 45.45,64"></polygon>
                    <polygon class="kw-brand__bracket" points="70.65,24 87.75,24 62.55,60 45.45,60"></polygon>
                </svg>
                <span class="kw-brand__name" data-ink="Kharbout Works">Kharbout Works</span>
                <i class="cine-pre__caret"></i>
            </span>
        </div>
        {{-- The title card is built by the film script. Until it arrives the card waits unseen (cine-arming), so it never shows finished and then starts over. --}}
        {{-- A link to a scene (/#work) opens on that scene, so it skips the title. --}}
        <script>if (location.hash) document.currentScript.previousElementSibling.remove(); else { try { if (sessionStorage.getItem('kw-film-seen')) document.currentScript.previousElementSibling.remove(); else document.documentElement.classList.add('cine-opening'); } catch { document.documentElement.classList.add('cine-opening'); } if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('cine-arming'); }</script>
        <noscript><style>.cine-pre { display: none; }</style></noscript>

        {{-- 01 · Intro: the title card. The name at poster size, the claim, and the portrait standing on the TALL stack. --}}
        <section class="cine-hero" data-scene="{{ $film['scenes'][0] }}" aria-labelledby="hero-h">
            <div class="cine-hero__lead">
                {{-- kw-split-ready keeps src/lib/kw/motion.ts from splitting the name: the film inks it in place. --}}
                <h1 class="cine-hero__name kw-split-ready" id="hero-h" aria-label="{{ $profile['fullName'] }}">
                    <span class="cine-hero__line cine-hero__line--a" aria-hidden="true" data-ink="Youssef">Youssef</span>
                    <span class="cine-hero__line cine-hero__line--b" aria-hidden="true" data-ink="Kharbout">Kharbout</span>
                </h1>
                <p class="cine-hero__claim">{{ $film['claimJoin'] }} <strong>{{ $hero['role'] }}</strong>{{ $claimLink }} <mark>{{ $hero['claimMark'] }}</mark> {{ $hero['claimAfter'] }}</p>
            </div>
            <div class="cine-hero__tower">
                <figure class="cine-hero__star">
                    <i class="cine-hero__tile"></i>
                    <span class="cine-hero__bust"><img src="/portrait.webp" alt="{{ $profile['fullName'] }}, smiling, in a black sweater and round glasses" width="1024" height="920" fetchpriority="high" draggable="false"></span>
                </figure>
                <ul class="cine-hero__stack" role="list" aria-label="{{ $film['stackLabel'] }}">
                    @foreach ($hero['stack'] as $name)
                        <li><b>{{ $name }}</b> <span class="cine-mono">{{ $film['slate']['layers'][$loop->index] }}</span></li>
                    @endforeach
                </ul>
                <span class="cine-hero__dim cine-mono" aria-hidden="true"><i>{{ $film['slate']['tall'] }}</i></span>
            </div>
            <i class="cine-hero__ground" aria-hidden="true"></i>
            <p class="cine-hero__actions">
                @foreach ($film['heroActions'] as $action)
                    <a class="{{ $loop->first ? 'cine-hero__go' : 'cine-hero__more' }}" href="{{ $action['href'] }}">{{ $action['label'] }} <span aria-hidden="true">{{ $action['arrow'] }}</span></a>
                @endforeach
            </p>
            <a class="cine-hero__cue cine-mono" href="#thesis" aria-label="{{ $film['cue'] }}"><span>{{ $film['cue'] }}</span><i></i></a>
        </section>

        {{-- 02 · Thesis --}}
        <section class="cine-thesis cine-band" id="thesis" tabindex="-1" data-scene="{{ $film['scenes'][1] }}" aria-label="{{ $film['thesisEyebrow'] }}">
            <p class="cine-eyebrow">{{ $film['thesisEyebrow'] }}</p>
            <h2 class="cine-thesis__text" data-cine-fill>I turn the systems a team has outgrown into <span class="cine-key">software it can grow on</span>, so the next change is <span class="cine-key">easy instead of frightening</span>.</h2>
        </section>

        {{-- 03 · Six problems: a reel of six cards on how I engineer. Swiped at rest; pinned and driven by scroll on wide screens. --}}
        <section class="cine-work" id="work" tabindex="-1" data-scene="{{ $film['scenes'][2] }}" aria-labelledby="work-h">
            <div class="cine-work__head">
                <div>
                    <p class="cine-eyebrow">{{ $film['work']['eyebrow'] }}</p>
                    <h2 id="work-h" data-cine-rise>{{ $film['work']['title'] }}</h2>
                </div>
                <p class="cine-work__count cine-mono" aria-live="polite" aria-atomic="true"><b data-cine-work-no>01</b> / {{ $pad(count($film['work']['items'])) }}</p>
            </div>
            <div class="cine-work__controls kw-cluster">
                <button class="kw-btn kw-btn--secondary" type="button" aria-controls="work-cards" data-cine-prev>{{ $film['work']['previous'] }}</button>
                <button class="kw-btn kw-btn--secondary" type="button" aria-controls="work-cards" data-cine-next>{{ $film['work']['next'] }}</button>
            </div>
            <div class="cine-work__viewport" id="work-cards">
                <div class="cine-work__track">
                    @foreach ($film['work']['items'] as $item)
                        <article class="cine-card" id="craft-{{ $item['id'] }}">
                            <span class="cine-card__no" aria-hidden="true">{{ $pad($loop->iteration) }}</span>
                            <div class="cine-card__body">
                                <p class="cine-mono cine-card__kind">{{ $item['kind'] }}</p>
                                <h3>{{ $item['title'] }}</h3>
                                <dl>
                                    <div><dt class="cine-mono">{{ $film['work']['problem'] }}</dt><dd>{{ $item['problem'] }}</dd></div>
                                    <div><dt class="cine-mono">{{ $film['work']['move'] }}</dt><dd>{{ $item['move'] }}</dd></div>
                                </dl>
                                <ul class="cine-tags cine-mono" role="list">
                                    @foreach ($item['tags'] as $tag)
                                        <li>{{ $tag }}</li>
                                    @endforeach
                                </ul>
                            </div>
                            <div class="cine-card__fig">
                                <x-kw.fig :caption="$item['fig']['caption']" :rows="$item['fig']['rows']" />
                            </div>
                        </article>
                    @endforeach
                    <a class="cine-card cine-card--end" href="{{ $film['work']['endHref'] }}" data-cine-cursor="Read">
                        {{-- One line: the static build puts no space between these two, and the parity test compares link text. --}}
                        <p class="cine-mono">{{ $film['work']['endKicker'] }}</p><h3>{{ $film['work']['endTitle'] }} <span aria-hidden="true">→</span></h3>
                    </a>
                </div>
            </div>
            <div class="cine-work__bar" aria-hidden="true"><i></i></div>
        </section>

        {{-- 04 · Reach: only numbers the CV can back --}}
        <section class="cine-reach cine-band" data-scene="{{ $film['scenes'][3] }}" aria-label="{{ $film['reach']['eyebrow'] }}">
            <p class="cine-eyebrow">{{ $film['reach']['eyebrow'] }}</p>
            <ul class="cine-reach__grid" role="list">
                {{-- M30: the figures are set down in one run across the row, 80 ms a digit and 60 ms between figures. --}}
                @php $reachAt = 0; @endphp
                @foreach ($film['reach']['items'] as $item)
                    <li style="--kw-pop-at: {{ $reachAt }}ms"><b data-pop>{{ $item['n'] }}</b><p>{{ $item['text'] }}</p><a class="cine-link" href="{{ $item['href'] }}">{{ $item['cta'] }} <span aria-hidden="true">→</span></a></li>
                    @php $reachAt += strlen((string) $item['n']) * 80 + 60; @endphp
                @endforeach
            </ul>
        </section>

        {{-- 05 · Approach: six habits that stack like a review queue --}}
        <section class="cine-approach" id="approach" tabindex="-1" data-scene="{{ $film['scenes'][4] }}" aria-labelledby="how-h">
            <div class="cine-approach__head">
                <p class="cine-eyebrow">{{ $film['approach']['eyebrow'] }}</p>
                <h2 id="how-h" data-cine-rise>{{ $film['approach']['title'] }}</h2>
                <p>{{ $film['approach']['text'] }}</p>
                <a class="cine-link" href="{{ $film['approach']['allHref'] }}">{{ $film['approach']['all'] }} <span aria-hidden="true">→</span></a>
            </div>
            <div class="cine-approach__stack">
                @foreach ($content['playbook'] as $item)
                    <article class="cine-habit" style="--i: {{ $loop->index }}">
                        <span class="cine-habit__no cine-mono">{{ $pad($loop->iteration) }} / {{ $pad($loop->count) }}</span>
                        <div>
                            <h3>{{ $item['title'] }}</h3>
                            <p class="cine-habit__sum">{{ $item['summary'] }}</p>
                        </div>
                        <div>
                            <ul role="list">
                                @foreach ($item['points'] as $point)
                                    <li>{{ $point }}</li>
                                @endforeach
                            </ul>
                            <a class="cine-link" href="{{ $item['evidence']['href'] }}" data-cine-cursor="Open">{{ $item['evidence']['label'] }} <span aria-hidden="true">{{ ($item['evidence']['external'] ?? false) ? '↗' : '→' }}</span></a>
                        </div>
                    </article>
                @endforeach
            </div>
        </section>

        {{-- 06 · Contact: the last frame before the footer --}}
        <section class="cine-contact" id="contact" tabindex="-1" data-scene="{{ $film['scenes'][5] }}" aria-labelledby="contact-h">
            <div class="cine-contact__ask">
                <p class="cine-eyebrow">{{ $film['contact']['eyebrow'] }}</p>
                <h2 class="cine-contact__title" id="contact-h" data-cine-rise>{{ $film['contact']['title'] }}</h2>
            </div>
            <div class="cine-contact__cta">
                <a class="cine-contact__cv" href="/cv/" data-cine-cursor="Read" data-inkwell-yield>{{ $film['contact']['cv'] }} <span aria-hidden="true">→</span></a>
                {{-- An ink well (M32): pressed, it lets out the ways to reach Youssef. --}}
                <span class="kw-inkwell kw-inkwell--round">
                    <a class="cine-bigbtn kw-inkwell__btn" href="mailto:{{ $profile['email'] }}" data-cine-magnetic data-cine-cursor="Write"><span>{{ $film['contact']['email'] }}</span> <i class="cine-bigbtn__go" aria-hidden="true">↗</i><i class="kw-inkwell__plus" aria-hidden="true"></i></a>
                    <x-kw.inkwell-drops :round="true" />
                </span>
            </div>
        </section>
    </div>
</div>
