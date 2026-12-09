{{--
    The home page (T1 Story): the name-first intro, selected work as a sideways reel (M7), the
    thesis (M14), a deck of runnable proof, the playbook, three Toolbox picks and the contact band.
    src/pages/index.astro is the static twin and renders the same markup
    (tests/Tall/home-parity.spec.mjs compares them). The copy lives in src/data/home.json.

    This whole view is the Livewire component, and only the approval race in the proof deck is live.
    src/lib/kw moves the compare slider, drives the reel, fills the thesis, reveals sections and runs
    the tab sets by rewriting the DOM, so every static section carries wire:ignore and keeps that
    work through a round trip. Elements whose own attributes the scripts set while their children
    stay live carry wire:ignore.self (the proof section's deck and panels).
    Links use plain href (no wire:navigate) because initKw runs once per full page load.
--}}
@php
    $hero = $content['hero'];
    $compare = $content['compare'];
    $cellKind = static fn (string $value): ?string => match (true) {
        str_starts_with($value, '#') => 'error',
        preg_match('/\?|ask|email/', $value) === 1 => 'warn',
        default => null,
    };
@endphp
<div>
    <section class="kw-wrap kw-intro" aria-labelledby="hero-h" wire:ignore>
        <div class="kw-intro__copy">
            <p class="kw-eyebrow kw-intro__role" data-enter style="--d: 0">{{ $hero['role'] }}</p>
            <h1 class="kw-intro__name kw-split-ready" id="hero-h" aria-label="{{ $profile['fullName'] }}"><span class="kw-w" style="--i: 0" aria-hidden="true"><span>Youssef</span></span><span class="kw-w" style="--i: 2" aria-hidden="true"><span>Kharbout<i class="kw-intro__caret"></i></span></span></h1>
            <p class="kw-intro__claim" data-enter style="--d: 350">{{ $hero['claimBefore'] }} <span class="kw-mark" data-draw>{{ $hero['claimMark'] }}</span> {{ $hero['claimAfter'] }}</p>
            <p class="kw-lead" data-enter style="--d: 500">{{ $hero['lead'] }}</p>
            <div class="kw-cluster" data-enter style="--d: 650">
                <a class="kw-btn kw-btn--primary" href="#work">See selected work <span class="kw-arrow" aria-hidden="true">↓</span></a>
                <a class="kw-btn kw-btn--secondary" href="/cv/">Read my CV</a>
            </div>
            <ul class="kw-intro__stack" data-enter style="--d: 750" aria-label="The TALL stack">
                @foreach ($hero['stack'] as $name)
                    <li><b aria-hidden="true">{{ mb_substr($name, 0, 1) }}</b>{{ $name }}</li>
                @endforeach
            </ul>
        </div>

        {{-- The cursor from the logo divides a legacy sheet from its modern replacement. Decorative panes; the range input is the control. --}}
        <figure class="kw-comparewrap" data-enter style="--d: 600">
            <div class="kw-compare" data-compare>
                <div class="kw-compare__pane kw-compare__pane--legacy" aria-hidden="true">
                    <span class="kw-compare__file">{{ $compare['legacyFile'] }}</span>
                    <div class="kw-compare__sheet">
                        @foreach (['Request', 'Owner', 'Status', 'Due'] as $cell)<span data-cell="head">{{ $cell }}</span>@endforeach
                        @foreach ($compare['legacyRows'] as $row)@foreach ($row as $cell)<span @if ($kind = $cellKind($cell)) data-cell="{{ $kind }}"@endif>{{ $cell }}</span>@endforeach @endforeach
                    </div>
                    <span class="kw-compare__note">who changed row 4?? do not sort!!</span>
                </div>
                <div class="kw-compare__pane kw-compare__pane--modern" aria-hidden="true">
                    <div class="kw-compare__top">
                        <span class="kw-compare__title">{{ $compare['modernTitle'] }}</span>
                        <span class="kw-compare__new">New request</span>
                    </div>
                    <ul class="kw-compare__rows">
                        @foreach ($compare['modernRows'] as $row)
                            <li><strong>{{ $row['name'] }}</strong><small>{{ $row['owner'] }}</small><span class="kw-pill kw-pill--{{ $row['tone'] }}">{{ $row['status'] }}</span></li>
                        @endforeach
                    </ul>
                </div>
                <div class="kw-compare__handle" aria-hidden="true">
                    <span class="kw-compare__grip">
                        <svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m9 7-5 5 5 5M15 7l5 5-5 5"></path></svg>
                    </span>
                </div>
                <input class="kw-compare__range" type="range" min="4" max="96" value="30" step="any" aria-label="{{ $compare['label'] }}">
            </div>
            <figcaption>
                <span>{{ $compare['before'] }}</span>
                <span>{{ $compare['after'] }}</span>
            </figcaption>
        </figure>
    </section>

    {{-- M7 · Selected work: engineering decisions, not job titles --}}
    <section class="kw-reel" id="work" aria-labelledby="work-h" wire:ignore>
        <div class="kw-reel__view">
            <div class="kw-wrap">
                <div class="kw-sechead">
                    <div>
                        <p class="kw-eyebrow">Selected work · how I solved it</p>
                        <h2 id="work-h">Six problems worth solving properly</h2>
                        <p>Design and backend decisions from production TALL stack work. Each one names the problem, shows the move that fixed it and links to something you can run.</p>
                    </div>
                    <a class="kw-btn kw-btn--ghost" href="/systems/">Read the case studies <span class="kw-arrow" aria-hidden="true">→</span></a>
                </div>
            </div>
            <ol class="kw-reel__track" role="list">
                @foreach ($content['craft'] as $item)
                    <x-kw.craft-card :item="$item" />
                @endforeach
            </ol>
            <div class="kw-reel__rail" aria-hidden="true"></div>
        </div>
    </section>

    {{-- M14 · The thesis fills in as you read it --}}
    <x-kw.thesis wire:ignore eyebrow="What I add to a team">I turn the systems a team has outgrown into <span class="kw-thesis__key">software it can grow on</span>, so the next change is <span class="kw-thesis__key">easy instead of frightening</span>.</x-kw.thesis>
    <section class="kw-section" aria-label="What a team gains" wire:ignore>
        <div class="kw-wrap">
            <ul class="kw-values" role="list">
                @foreach ($content['values'] as $value)
                    <li><h3>{{ $value['title'] }}</h3><p>{{ $value['text'] }}</p></li>
                @endforeach
            </ul>
        </div>
    </section>

    {{-- Proof: four runnable checks in one fixed stage. The race in the first panel is live. --}}
    <section class="kw-section" id="proof" aria-labelledby="proof-h">
        <div class="kw-wrap">
            <div class="kw-sechead" wire:ignore>
                <div>
                    <p class="kw-eyebrow">Proof you can run</p>
                    <h2 id="proof-h">Run the code before you read the CV</h2>
                    <p>Four things I claim, each with code that runs in your browser. Pick one and try to break it.</p>
                </div>
                <a class="kw-btn kw-btn--ghost" href="/proof/">All the proof <span class="kw-arrow" aria-hidden="true">→</span></a>
            </div>
            <x-kw.proof-deck :proofs="$content['proofs']" :source="$source" :lines="$raceLines" :race-results="$raceResults" />
        </div>
    </section>

    {{-- How I work: the playbook --}}
    <section class="kw-section kw-section--band" id="approach" aria-labelledby="how-h" wire:ignore>
        <div class="kw-wrap">
            <div class="kw-sechead">
                <div>
                    <p class="kw-eyebrow">How I work</p>
                    <h2 id="how-h">What changes on a team when I join it</h2>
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
                    <h2 id="tools-h">Three places to look first</h2>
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
