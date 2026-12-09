{{--
    The home page (T1 Story): the pinned name-first intro (M5), selected work as a stage that
    plays through six pieces, the thesis band with its values (M14), a deck of runnable proof,
    the playbook accordion, three Toolbox picks and the contact band.
    src/pages/index.astro is the static twin and renders the same markup
    (tests/Tall/home-parity.spec.mjs compares them). The copy lives in src/data/home.json.

    This whole view is the Livewire component, and only the approval race in the proof deck is live.
    src/lib/kw fits the name, splits the [data-rise] headings, moves the compare slider, plays
    the work stage, fills the thesis, reveals sections and runs the tab sets and the accordion by
    rewriting the DOM, so every static section carries wire:ignore and keeps that work through a
    round trip. Elements whose own attributes the scripts set while their children
    stay live carry wire:ignore.self (the proof section's deck and panels).
    Links use plain href (no wire:navigate) because initKw runs once per full page load.
--}}
@php
    $hero = $content['hero'];
    $compare = $content['compare'];
    $legacyHead = ['Request', 'Owner', 'Status', 'Due'];
    $cellKind = static fn (string $value): ?string => match (true) {
        str_starts_with($value, '#') => 'error',
        preg_match('/\?|ask|email/', $value) === 1 => 'warn',
        default => null,
    };
@endphp
<div>
    {{-- M5 · The intro is pinned, and the work sheet slides over it. --}}
    <div class="kw-pinwrap" wire:ignore>
        <div class="kw-pin">
            <section class="kw-wrap kw-intro" aria-labelledby="hero-h">
                <div class="kw-intro__top" data-enter style="--d: 0">
                    <p class="kw-eyebrow kw-intro__role">{{ $hero['role'] }}</p>
                    <ul class="kw-intro__stack" aria-label="The TALL stack">
                        @foreach ($hero['stack'] as $name)
                            <li><b aria-hidden="true">{{ mb_substr($name, 0, 1) }}</b>{{ $name }}</li>
                        @endforeach
                    </ul>
                </div>
                {{-- The cursor types the name in: src/lib/kw/home.ts fits it to the column and measures the sweep. --}}
                <h1 class="kw-intro__name" id="hero-h" aria-label="{{ $profile['fullName'] }}" data-fit>
                    <span class="kw-intro__letters" aria-hidden="true"><span>Youssef</span> <span>Kharbout</span></span>
                    <i class="kw-intro__caret" aria-hidden="true"></i>
                </h1>
                <div class="kw-intro__body">
                    <div class="kw-intro__copy">
                        <p class="kw-intro__claim" data-enter style="--d: 700">{{ $hero['claimBefore'] }} <span class="kw-mark" data-draw>{{ $hero['claimMark'] }}</span> {{ $hero['claimAfter'] }}</p>
                        <p class="kw-lead" data-enter style="--d: 820">{{ $hero['lead'] }}</p>
                        <div class="kw-cluster" data-enter style="--d: 940">
                            <a class="kw-btn kw-btn--primary" href="#work">See selected work <span class="kw-arrow" aria-hidden="true">↓</span></a>
                            <a class="kw-btn kw-btn--secondary" href="/cv/">Read my CV</a>
                        </div>
                    </div>

                    {{-- The cursor from the logo divides a legacy sheet from its modern replacement. Decorative panes; the range input is the control. --}}
                    <figure class="kw-comparewrap" data-enter style="--d: 900">
                        <div class="kw-compare" data-compare>
                        <div class="kw-compare__pane kw-compare__pane--legacy" aria-hidden="true">
                            <div class="kw-compare__bar">
                                <span class="kw-compare__file">{{ $compare['legacyFile'] }}</span>
                            </div>
                            <div class="kw-compare__grid">
                                @foreach ($legacyHead as $cell)<span data-cell="head">{{ $cell }}</span>@endforeach
                                @foreach ($compare['legacyRows'] as $row)@foreach ($row as $cell)<span @if ($kind = $cellKind($cell)) data-cell="{{ $kind }}"@endif>{{ $cell }}</span>@endforeach @endforeach
                            </div>
                            <p class="kw-compare__note">{{ $compare['legacyNote'] }}</p>
                        </div>
                        <div class="kw-compare__pane kw-compare__pane--modern" aria-hidden="true">
                            <div class="kw-compare__bar">
                                <span class="kw-compare__title">{{ $compare['modernTitle'] }}</span>
                                <span class="kw-compare__new">New request</span>
                            </div>
                            <div class="kw-compare__grid">
                                @foreach ($legacyHead as $cell)<span data-cell="head">{{ $cell }}</span>@endforeach
                                @foreach ($compare['modernRows'] as $row)
                                    <strong>{{ $row['name'] }}</strong><span>{{ $row['owner'] }}</span><span><span class="kw-pill kw-pill--{{ $row['tone'] }}">{{ $row['status'] }}</span></span><span>{{ $row['due'] }}</span>
                                @endforeach
                            </div>
                            <p class="kw-compare__note">{{ $compare['modernNote'] }}</p>
                        </div>
                        <div class="kw-compare__handle" aria-hidden="true">
                            <span class="kw-compare__grip">
                                <svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"></path></svg>
                            </span>
                        </div>
                            <input class="kw-compare__range" type="range" min="4" max="96" value="50" step="any" aria-label="{{ $compare['label'] }}">
                        </div>
                        <figcaption>
                            <span>{{ $compare['before'] }}</span>
                            <span>{{ $compare['after'] }}</span>
                        </figcaption>
                    </figure>
                </div>
            </section>
        </div>

        {{-- The work stage: one piece at a time, playing through on its own until the reader takes over --}}
        <section class="kw-sheet" id="work" aria-labelledby="work-h">
            <div class="kw-wrap kw-section">
                <div class="kw-sechead">
                    <div>
                        <p class="kw-eyebrow">Selected work · how I solved it</p>
                        <h2 id="work-h" data-rise>Six problems worth solving properly</h2>
                        <p>Design and backend decisions from production TALL stack work. Each one names the problem, shows the move that fixed it and links to something you can run.</p>
                    </div>
                    <a class="kw-btn kw-btn--ghost" href="/systems/">Read the case studies <span class="kw-arrow" aria-hidden="true">→</span></a>
                </div>
                <div class="kw-stage" data-tabs data-autoplay="7000">
                    <div class="kw-stage__list" role="tablist" aria-label="Selected work" aria-orientation="vertical">
                        @foreach ($content['craft'] as $item)
                            <button class="kw-stage__tab" type="button" role="tab" id="craft-tab-{{ $item['id'] }}" aria-controls="craft-{{ $item['id'] }}" aria-selected="{{ $loop->first ? 'true' : 'false' }}"><span class="kw-stage__short">{{ $item['short'] }}</span><span class="kw-stage__title">{{ $item['title'] }}</span></button>
                        @endforeach
                    </div>
                    <div class="kw-stage__screen">
                        @foreach ($content['craft'] as $item)
                            <x-kw.craft-card :item="$item" />
                        @endforeach
                        <button class="kw-stage__pause kw-btn kw-btn--ghost kw-btn--sm" type="button" data-autoplay-toggle aria-pressed="false" hidden>Pause</button>
                    </div>
                </div>
            </div>
        </section>
    </div>

    {{-- M14 · The thesis fills in as you read it, on the one dark band of the page --}}
    <x-kw.thesis wire:ignore class="kw-thesis--band" eyebrow="What I add to a team">
        I turn the systems a team has outgrown into <span class="kw-thesis__key">software it can grow on</span>, so the next change is <span class="kw-thesis__key">easy instead of frightening</span>.
        <x-slot:after>
            <ul class="kw-values" role="list">
                @foreach ($content['values'] as $value)
                    <li><h3>{{ $value['title'] }}</h3><p>{{ $value['text'] }}</p></li>
                @endforeach
            </ul>
        </x-slot:after>
    </x-kw.thesis>

    {{-- Proof: four runnable checks in one fixed stage. The race in the first panel is live. --}}
    <section class="kw-section" id="proof" aria-labelledby="proof-h">
        <div class="kw-wrap">
            <div class="kw-sechead" wire:ignore>
                <div>
                    <p class="kw-eyebrow">Proof you can run</p>
                    <h2 id="proof-h" data-rise>Run the code before you read the CV</h2>
                    <p>Four things I claim, each with code that runs in your browser. Pick one and try to break it.</p>
                </div>
                <a class="kw-btn kw-btn--ghost" href="/proof/">All the proof <span class="kw-arrow" aria-hidden="true">→</span></a>
            </div>
            <x-kw.proof-deck :proofs="$content['proofs']" :race-results="$raceResults" />
        </div>
    </section>

    {{-- How I work: the playbook --}}
    <section class="kw-section kw-section--band" id="approach" aria-labelledby="how-h" wire:ignore>
        <div class="kw-wrap">
            <div class="kw-sechead">
                <div>
                    <p class="kw-eyebrow">How I work</p>
                    <h2 id="how-h" data-rise>What changes on a team when I join it</h2>
                    <p>Good code is the minimum. These are the habits I bring with it, each one backed by something on this site.</p>
                </div>
                <a class="kw-btn kw-btn--ghost" href="/approach/">The full approach <span class="kw-arrow" aria-hidden="true">→</span></a>
            </div>
            <x-kw.playbook :items="$content['playbook']" />
        </div>
    </section>

    {{-- Toolbox: three picks, each saying what it shows --}}
    <section class="kw-section" aria-labelledby="tools-h" wire:ignore>
        <div class="kw-wrap">
            <div class="kw-sechead">
                <div>
                    <p class="kw-eyebrow">Toolbox</p>
                    <h2 id="tools-h" data-rise>Three places to look first</h2>
                    <p>The Toolbox holds everything reusable on this site. If you have five minutes, these three say the most about how I work.</p>
                </div>
                <a class="kw-btn kw-btn--ghost" href="/workbench/">Open the whole Toolbox <span class="kw-arrow" aria-hidden="true">→</span></a>
            </div>
            <div class="kw-picks">
                @foreach ($content['picks'] as $pick)
                    <article @class(['kw-pick', 'kw-pick--lead' => $loop->first])>
                        @isset($pick['chips'])
                            <ul class="kw-pick__chips" role="list" aria-label="Some of the kits">
                                @foreach ($pick['chips'] as $chip)
                                    <li class="kw-tag">{{ $chip }}</li>
                                @endforeach
                            </ul>
                        @endisset
                        <p class="kw-pick__meta">{{ $pick['meta'] }}</p>
                        <h3>{{ $pick['title'] }}</h3>
                        <p>{{ $pick['text'] }}</p>
                        <p class="kw-pick__shows">{{ $pick['shows'] }}</p>
                        <a class="kw-pick__link" href="{{ $pick['href'] }}">{{ $pick['cta'] }} <span class="kw-arrow" aria-hidden="true">→</span></a>
                    </article>
                @endforeach
            </div>
        </div>
    </section>

    <section class="kw-wrap" aria-labelledby="contact-h" wire:ignore>
        <div class="kw-contact">
            <h2 id="contact-h">Hiring a TALL stack developer for 2027?</h2>
            <p>The CV has my full work history, education and languages, in English and German. Or write to me directly and tell me what you are building.</p>
            <div class="kw-cluster">
                <a class="kw-btn kw-btn--primary" href="mailto:{{ $profile['email'] }}">Email Youssef</a>
                <a class="kw-btn kw-btn--secondary" href="/cv/">Read my CV</a>
            </div>
        </div>
    </section>
</div>
