{{--
    One proof (.kw-deck__panel): the claim and what to check on one side, and a stage on the other
    holding either a figure or, through the slot, something live. The home deck shows the panels as
    tabs. src/components/kw/ProofPanel.astro renders the same markup for the static pages.

    Inside a Livewire component the panel survives a round trip: src/lib/kw/home.ts owns its `hidden`
    attribute (wire:ignore.self), the copy and a figure never change (wire:ignore), and only a
    slotted stage is left for Livewire to update.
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
    @isset($proof['fig'])
        <div class="kw-deck__stage" wire:ignore>
            <x-kw.fig :caption="$proof['fig']['caption']" :rows="$proof['fig']['rows']" />
        </div>
    @else
        <div class="kw-deck__stage">{{ $slot }}</div>
    @endisset
</div>
