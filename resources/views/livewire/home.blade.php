{{--
    The home page: a film in eight scenes (.cine). Intro, thesis, the cutover, selected work, proof,
    reach, approach and contact. src/pages/index.astro is the static twin and renders the same markup
    (tests/Tall/home-parity.spec.mjs compares them). The copy lives in src/data/home.json.

    Everything is rendered here on the server, so the page reads top to bottom with scripts off.
    src/lib/kw/film-scenes.ts then adds the motion: it pins scenes, splits headings and wraps
    elements, which changes the DOM. This whole view is one Livewire component and only the approval
    race in scene 05 is live, so the scenes around it sit in two wire:ignore reels and keep that
    work through a round trip. Links use plain href (no wire:navigate) because initKw runs once per
    full page load.
--}}
@php
    $film = $content['film'];
    $hero = $content['hero'];
    $compare = $content['compare'];
    $legacyHead = ['Request', 'Owner', 'Status', 'Due'];
    $cellKind = static fn (string $value): ?string => match (true) {
        str_starts_with($value, '#') => 'error',
        preg_match('/\?|ask|email/', $value) === 1 => 'warn',
        default => null,
    };
    // The cells of the legacy sheet nobody can trust. The cutover counts them down to zero.
    $unknowns = collect($compare['legacyRows'])->flatten()->filter(static fn (string $cell): bool => $cellKind($cell) !== null)->count();
    $race = $content['proofs'][0];
    $won = $raceVersion === 2;
    $lost = in_array(409, array_column($raceResults, 'status'), true);
    $pad = static fn (int $number): string => str_pad((string) $number, 2, '0', STR_PAD_LEFT);
    // The claim names the role first. On the title card the role is set stronger than the words after it.
    $claimLink = str_starts_with($hero['claimBefore'], $hero['role'])
        ? substr($hero['claimBefore'], strlen($hero['role']))
        : ' '.$hero['claimBefore'];
@endphp
<div class="cine" data-film>
    <div class="cine__reel" wire:ignore>
        {{-- The opening title: the brand writes itself in the middle of the screen, then takes its place in the header. The inline script skips it on a return visit. --}}
        <div class="cine-pre" aria-hidden="true">
            <i class="cine-pre__veil"></i>
            <span class="kw-brand cine-pre__brand">
                <svg class="kw-brand__mark" viewBox="0 0 120 120" focusable="false">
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
        <script>try { if (sessionStorage.getItem('kw-film-seen')) document.currentScript.previousElementSibling.remove(); else document.documentElement.classList.add('cine-opening'); } catch { document.documentElement.classList.add('cine-opening'); } if (!matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('cine-arming');</script>
        <noscript><style>.cine-pre { display: none; }</style></noscript>

        {{-- 01 · Intro: the title card. The name at poster size, the claim, and the portrait standing on the TALL stack. --}}
        <section class="cine-hero" data-scene="{{ $film['scenes'][0] }}" aria-labelledby="hero-h">
            <p class="cine-hero__slate cine-mono" aria-hidden="true">
                <span class="cine-hero__rec">{{ $film['slate']['rec'] }} <b data-cine-timecode>00:00:00:00</b></span>
                <span>{{ $film['slate']['scene'] }} 01 / {{ $pad(count($film['scenes'])) }} <em>— {{ $film['scenes'][0] }}</em></span>
            </p>
            <div class="cine-hero__lead">
                {{-- kw-split-ready keeps src/lib/kw/motion.ts from splitting the name: the film inks it in. --}}
                <h1 class="cine-hero__name kw-split-ready" id="hero-h" aria-label="{{ $profile['fullName'] }}">
                    <span class="cine-hero__line cine-hero__line--a" aria-hidden="true" data-ink="Youssef">Youssef</span>
                    <span class="cine-hero__line cine-hero__line--b" aria-hidden="true" data-ink="Kharbout">Kharbout</span>
                </h1>
                <p class="cine-hero__claim">{{ $film['claimJoin'] }} <strong>{{ $hero['role'] }}</strong>{{ $claimLink }} <mark>{{ $hero['claimMark'] }}</mark> {{ $hero['claimAfter'] }}</p>
            </div>
            <div class="cine-hero__tower">
                <figure class="cine-hero__star">
                    <i class="cine-hero__tile"></i>
                    <span class="cine-hero__bust"><img src="/portrait.webp" alt="{{ $profile['fullName'] }}, smiling, in a black sweater and round glasses" width="1024" height="920" fetchpriority="high"></span>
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
        <section class="cine-thesis cine-band" id="thesis" data-scene="{{ $film['scenes'][1] }}" aria-label="{{ $film['thesisEyebrow'] }}">
            <p class="cine-eyebrow">{{ $film['thesisEyebrow'] }}</p>
            <h2 class="cine-thesis__text" data-cine-fill>I turn the systems a team has outgrown into <span class="cine-key">software it can grow on</span>, so the next change is <span class="cine-key">easy instead of frightening</span>.</h2>
            <ul class="cine-values" role="list">
                @foreach ($content['values'] as $value)
                    <li><span class="cine-mono">{{ $pad($loop->iteration) }}</span><h3>{{ $value['title'] }}</h3><p>{{ $value['text'] }}</p></li>
                @endforeach
            </ul>
        </section>

        {{-- 03 · The cutover: scrolling performs the migration. At rest the two panes sit half and half. --}}
        <section class="cine-cut" id="cutover" data-scene="{{ $film['scenes'][2] }}" aria-labelledby="cut-h">
            <div class="cine-cut__inner">
                <div class="cine-cut__copy">
                    <p class="cine-eyebrow">{{ $film['cutover']['eyebrow'] }}</p>
                    <h2 id="cut-h" data-cine-rise>{{ $film['cutover']['title'] }}</h2>
                    <p class="cine-cut__lead">{{ $film['cutover']['lead'] }}</p>
                    <dl class="cine-cut__meter cine-mono">
                        <div><dt>{{ $film['cutover']['migrated'] }}</dt><dd><span data-cine-pct>50</span>%</dd></div>
                        <div><dt>{{ $film['cutover']['left'] }}</dt><dd data-cine-left>{{ intdiv($unknowns, 2) }}</dd></div>
                    </dl>
                </div>
                <div class="cine-cut__stage" data-cine-stage data-unknowns="{{ $unknowns }}">
                    <div class="cine-pane cine-pane--legacy" aria-hidden="true">
                        <div class="cine-pane__bar"><span>{{ $compare['legacyFile'] }}</span><span>{{ $film['cutover']['legacyMeta'] }}</span></div>
                        <div class="cine-sheet">
                            @foreach ($legacyHead as $cell)<b>{{ $cell }}</b>@endforeach
                            @foreach ($compare['legacyRows'] as $row)@foreach ($row as $cell)<span @if ($kind = $cellKind($cell)) data-cell="{{ $kind }}"@endif>{{ $cell }}</span>@endforeach @endforeach
                        </div>
                        <p class="cine-pane__note">{{ $compare['legacyNote'] }}</p>
                    </div>
                    <div class="cine-pane cine-pane--modern">
                        <div class="cine-pane__bar"><strong>{{ $compare['modernTitle'] }}</strong><span class="cine-pane__new">{{ $film['cutover']['newRequest'] }}</span></div>
                        <div class="cine-sheet cine-sheet--modern">
                            @foreach ($legacyHead as $cell)<b>{{ $cell }}</b>@endforeach
                            @foreach ($compare['modernRows'] as $row)
                                <strong>{{ $row['name'] }}</strong><span>{{ $row['owner'] }}</span><span><i class="cine-pill" data-tone="{{ $row['tone'] }}">{{ $row['status'] }}</i></span><span>{{ $row['due'] }}</span>
                            @endforeach
                        </div>
                        <p class="cine-pane__note">{{ $compare['modernNote'] }}</p>
                    </div>
                    <div class="cine-cut__handle" aria-hidden="true"><span class="cine-mono">{{ $film['cutover']['handle'] }}</span></div>
                </div>
            </div>
        </section>

        {{-- 04 · Selected work: a reel of six. Swiped at rest; pinned and driven by scroll on wide screens. --}}
        <section class="cine-work" id="work" data-scene="{{ $film['scenes'][3] }}" aria-labelledby="work-h">
            <div class="cine-work__head">
                <div>
                    <p class="cine-eyebrow">{{ $film['work']['eyebrow'] }}</p>
                    <h2 id="work-h" data-cine-rise>{{ $film['work']['title'] }}</h2>
                </div>
                <p class="cine-work__count cine-mono" aria-hidden="true"><b data-cine-work-no>01</b> / {{ $pad(count($content['craft'])) }}</p>
            </div>
            <div class="cine-work__viewport">
                <div class="cine-work__track">
                    @foreach ($content['craft'] as $item)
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
                                <a class="cine-link" href="{{ $item['href'] }}" data-cine-cursor="Open">{{ $item['cta'] }} <span aria-hidden="true">→</span></a>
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
    </div>

    {{-- 05 · Proof: the reader runs the race. The rig is the one live part of the page. --}}
    <section class="cine-proof" id="proof" data-scene="{{ $film['scenes'][4] }}" aria-labelledby="proof-h">
        <div class="cine-proof__copy" wire:ignore>
            <p class="cine-eyebrow">{{ $film['proof']['eyebrow'] }}</p>
            <h2 id="proof-h" data-cine-rise>{{ $film['proof']['title'] }}</h2>
            <p class="cine-proof__lead">{{ $race['text'] }}</p>
            <ul class="cine-checks" role="list">
                @foreach ($race['checks'] as $check)
                    <li>{{ $check }}</li>
                @endforeach
            </ul>
            <p class="cine-proof__links">
                @foreach ($race['links'] as $link)
                    <a class="cine-link" href="{{ $link['href'] }}"@if ($link['kind'] === 'download') download @endif>{{ $link['label'] }} <span aria-hidden="true">{{ $link['kind'] === 'download' ? '↓' : '→' }}</span></a>
                @endforeach
            </p>
            <div class="cine-proof__more">
                <p class="cine-mono">{{ $film['proof']['more'] }}</p>
                <ul role="list">
                    @foreach (array_slice($content['proofs'], 1) as $proof)
                        <li><a class="cine-link" href="{{ $proof['links'][0]['href'] }}">{{ $proof['tab'] }} <span aria-hidden="true">→</span></a></li>
                    @endforeach
                    <li><a class="cine-link" href="{{ $film['proof']['allHref'] }}">{{ $film['proof']['all'] }} <span aria-hidden="true">→</span></a></li>
                </ul>
            </div>
        </div>
        {{-- Live: Home::approve() answers each lane. The static page answers with src/lib/home-race.ts. --}}
        <div class="cine-rig" data-race>
            <div class="cine-rig__record cine-mono">
                <span>{{ $film['proof']['record'] }}</span>
                <span>{{ $film['proof']['version'] }} <b data-version="{{ $raceVersion }}">{{ $raceVersion }}</b></span>
                <span class="cine-pill" data-tone="{{ $won ? 'pass' : 'wait' }}">{{ $won ? $film['proof']['done'] : $film['proof']['open'] }}</span>
            </div>
            <div class="cine-rig__lanes">
                @foreach (['a', 'b'] as $lane)
                    <div class="cine-lane">
                        <p class="cine-mono">{{ $film['proof']['reviewer'] }} {{ strtoupper($lane) }} · {{ $film['proof']['loaded'] }}</p>
                        <button class="cine-btn" type="button" data-lane="{{ $lane }}" data-cine-cursor="Fire" wire:click="approve('{{ $lane }}')" @disabled(isset($raceResults[$lane]))>{{ $film['proof']['approve'] }}</button>
                        @isset($raceResults[$lane])
                            <p class="cine-lane__out" data-out="{{ $lane }}" data-status="{{ $raceResults[$lane]['status'] }}" aria-live="polite">{{ $raceResults[$lane]['text'] }}</p>
                        @else
                            <p class="cine-lane__out" data-out="{{ $lane }}" aria-live="polite">{{ $film['proof']['waiting'] }}</p>
                        @endisset
                    </div>
                @endforeach
            </div>
            <ol class="cine-term" role="list" aria-label="What the server did">
                <li data-k="cmd">{{ $film['proof']['log'][0] }}</li>
                <li data-k="ok" @if (! $won) hidden @endif>{{ $film['proof']['log'][1] }}</li>
                <li data-k="ok" @if (! $won) hidden @endif>{{ $film['proof']['log'][2] }}</li>
                <li data-k="warn" @if (! $lost) hidden @endif>{{ $film['proof']['log'][3] }}</li>
            </ol>
            <button class="cine-rig__reset cine-mono" type="button" data-race-reset wire:click="resetRace" @if (! $raceResults) hidden @endif>{{ $film['proof']['reset'] }}</button>
        </div>
    </section>

    <div class="cine__reel" wire:ignore>
        {{-- 06 · Reach: only numbers the CV can back --}}
        <section class="cine-reach cine-band" data-scene="{{ $film['scenes'][5] }}" aria-label="{{ $film['reach']['eyebrow'] }}">
            <p class="cine-eyebrow">{{ $film['reach']['eyebrow'] }}</p>
            <ul class="cine-reach__grid" role="list">
                @foreach ($film['reach']['items'] as $item)
                    <li><b data-cine-count>{{ $item['n'] }}</b><p>{{ $item['text'] }}</p><a class="cine-link" href="{{ $item['href'] }}">{{ $item['cta'] }} <span aria-hidden="true">→</span></a></li>
                @endforeach
            </ul>
        </section>

        {{-- 07 · Approach: six habits that stack like a review queue --}}
        <section class="cine-approach" id="approach" data-scene="{{ $film['scenes'][6] }}" aria-labelledby="how-h">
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

        {{-- 08 · Contact: the last frame before the footer --}}
        <section class="cine-contact" id="contact" data-scene="{{ $film['scenes'][7] }}" aria-labelledby="contact-h">
            <div class="cine-marquee cine-mono" aria-hidden="true">
                <div>
                    @foreach ([1, 2, 3, 4] as $pass)@foreach ($hero['stack'] as $name)<span>{{ $name }}</span>@endforeach @endforeach
                </div>
            </div>
            <p class="cine-eyebrow">{{ $film['contact']['eyebrow'] }}</p>
            <h2 class="cine-contact__title" id="contact-h" data-cine-rise>{{ $film['contact']['title'] }}</h2>
            <p class="cine-contact__lead">{{ $film['contact']['text'] }}</p>
            <div class="cine-contact__cta">
                <a class="cine-bigbtn" href="mailto:{{ $profile['email'] }}" data-cine-magnetic data-cine-cursor="Write">{{ $film['contact']['email'] }}</a>
                <a class="cine-link" href="/cv/">{{ $film['contact']['cv'] }} <span aria-hidden="true">→</span></a>
                <a class="cine-link" href="{{ $profile['github'] }}">GitHub <span aria-hidden="true">↗</span></a>
                <a class="cine-link" href="{{ $profile['linkedin'] }}">LinkedIn <span aria-hidden="true">↗</span></a>
            </div>
        </section>
    </div>
</div>
