{{--
    The thesis (M14): its words fill in as the reader scrolls (src/lib/kw/thesis.ts). Put the key
    phrases in span.kw-thesis__key inside the slot, and anything that follows the passage in the
    `after` slot; `textDe` is the same passage in German, as HTML.
    src/components/kw/Thesis.astro renders the same markup for the static pages.
    Inside a Livewire component, pass wire:ignore so the wrapped words survive a round trip.
--}}
@props(['eyebrow', 'eyebrowDe' => null, 'textDe' => null, 'headingId' => 'thesis-h'])
<section {{ $attributes->merge(['class' => 'kw-thesis', 'aria-labelledby' => $headingId]) }}>
    <div class="kw-wrap kw-stack" style="--space: var(--kw-s5)">
        <p class="kw-eyebrow" id="{{ $headingId }}" @if ($eyebrowDe) data-de="{{ $eyebrowDe }}" @endif>{{ $eyebrow }}</p>
        <p class="kw-thesis__text" @if ($textDe) data-de="{{ $textDe }}" @endif>{{ $slot }}</p>
        {{ $after ?? '' }}
    </div>
</section>
