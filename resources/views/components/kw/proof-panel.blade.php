{{--
    One proof (.kw-deck__panel): the claim and what to check on one side, and on the other a
    console (.kw-console) listing what the run does, followed through the slot by something live.
    The home deck shows the panels as tabs. src/components/kw/ProofPanel.astro renders the same markup for the static pages.

    Inside a Livewire component the panel survives a round trip: src/lib/kw/home.ts owns its `hidden`
    attribute (wire:ignore.self), the copy and the console lines never change and the script numbers
    the lines (wire:ignore), and only the slot is left for Livewire to update.
--}}
@props(['proof', 'tabbed' => false])
<div class="kw-deck__panel" id="proof-{{ $proof['id'] }}"@if ($tabbed) role="tabpanel" aria-labelledby="proof-tab-{{ $proof['id'] }}"@endif wire:ignore.self>
    <div class="kw-deck__copy" wire:ignore>
        <h3>{{ $proof['title'] }}</h3>
        <p>{{ $proof['text'] }}</p>
        <ul class="kw-checks">
            @foreach ($proof['checks'] as $check)
                <li>{{ $check }}</li>
            @endforeach
        </ul>
        <div class="kw-cluster">
            @foreach ($proof['links'] as $link)
                <a @class(['kw-btn', $link['kind'] === 'primary' ? 'kw-btn--secondary' : 'kw-btn--ghost']) href="{{ $link['href'] }}"@if ($link['kind'] === 'download') download @endif>{{ $link['label'] }} <span class="kw-arrow" aria-hidden="true">{{ $link['kind'] === 'download' ? '↓' : '→' }}</span></a>
            @endforeach
        </div>
    </div>
    <div class="kw-deck__stage kw-console">
        <p class="kw-console__bar" wire:ignore><span>What the run does</span><span>{{ $proof['tab'] }}</span></p>
        <ol class="kw-console__lines" role="list" wire:ignore>
            @foreach ($proof['run'] as $line)
                <li data-k="{{ $line['k'] }}">{{ $line['t'] }}</li>
            @endforeach
        </ol>
        {{ $slot }}
    </div>
</div>
