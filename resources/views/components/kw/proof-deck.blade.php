{{--
    The proof deck (.kw-deck): every proof in src/data/home.json as a tab, in one fixed stage.
    src/components/kw/ProofDeck.astro renders the same markup for the static pages, where the Alpine
    component homeRace answers the race. Here Livewire does: Home::approve() answers each lane.

    `lines` are the source lines that decide the race, keyed by line number. `raceResults` is
    Home::$raceResults. src/lib/kw/home.ts runs the tabs and src/lib/kw/motion.ts reveals the deck,
    so the deck keeps its own attributes (wire:ignore.self) and the tabs are left alone (wire:ignore).
--}}
@props(['proofs', 'source', 'lines', 'raceResults' => []])
<div class="kw-deck" data-tabs wire:ignore.self>
    <div class="kw-tabs" role="tablist" aria-label="Proofs" wire:ignore>
        @foreach ($proofs as $proof)
            <button type="button" role="tab" id="proof-tab-{{ $proof['id'] }}" aria-controls="proof-{{ $proof['id'] }}" aria-selected="{{ $loop->first ? 'true' : 'false' }}">{{ $proof['tab'] }}</button>
        @endforeach
    </div>
    @foreach ($proofs as $proof)
        <x-kw.proof-panel :proof="$proof" tabbed>
            @if (($proof['live'] ?? null) === 'race')
                <div class="kw-code" wire:ignore>
                    <div class="kw-code__bar"><span>{{ $source }}</span></div>
                    <pre><code>@foreach ($lines as $number => $line)<span class="kw-code__line" data-line="{{ $number }}"><span class="kw-code__gutter">{{ $number }}</span>  {{ \App\Support\SourceExcerpt::highlight($line) }}</span>@endforeach</code></pre>
                </div>
                {{-- Live: Home::approve() answers each lane. --}}
                <div class="kw-race" data-race>
                    <div class="kw-race__lanes">
                        @foreach (['a' => 'Reviewer A', 'b' => 'Reviewer B'] as $lane => $reviewer)
                            <div class="kw-race__lane">
                                <strong>{{ $reviewer }}</strong>
                                <button class="kw-btn kw-btn--secondary kw-btn--sm" type="button" data-lane="{{ $lane }}" wire:click="approve('{{ $lane }}')" @disabled(isset($raceResults[$lane]))>Approve v1</button>
                                @isset($raceResults[$lane])
                                    <p class="kw-race__out" data-out="{{ $lane }}" data-status="{{ $raceResults[$lane]['status'] }}" aria-live="polite">{{ $raceResults[$lane]['text'] }}</p>
                                @else
                                    <p class="kw-race__out" data-out="{{ $lane }}" aria-live="polite">Waiting</p>
                                @endisset
                            </div>
                        @endforeach
                    </div>
                    <div class="kw-cluster"><x-kw.evidence kind="recorded">Matches the recorded test</x-kw.evidence><button class="kw-btn kw-btn--ghost kw-btn--sm" type="button" data-race-reset wire:click="resetRace">Reset</button></div>
                </div>
            @endif
        </x-kw.proof-panel>
    @endforeach
</div>
