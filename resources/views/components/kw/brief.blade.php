{{--
    The 60-second brief: a modal dialog that any [data-open-brief] button opens and a
    [data-brief-story] link closes on its way to the story (src/lib/kw/brief.ts finds it by id="brief").
    Slots: `pills` (availability), `facts` (dt/dd pairs), `proofs` (li items) and `foot` (actions).
    Inside a Livewire component, pass wire:ignore so a round trip never closes it.
--}}
@props([
    'eyebrow',
    'eyebrowDe' => null,
    'title',
    'titleDe' => null,
    'proofsLabel',
    'proofsLabelDe' => null,
])
<dialog {{ $attributes->merge(['class' => 'kw-brief', 'id' => 'brief', 'aria-labelledby' => 'brief-h']) }}>
    <div class="kw-brief__head">
        <div class="kw-stack" style="--space: var(--kw-s2)">
            <p class="kw-eyebrow" @if ($eyebrowDe) data-de="{{ $eyebrowDe }}" @endif>{{ $eyebrow }}</p>
            <h2 id="brief-h" @if ($titleDe) data-de="{{ $titleDe }}" @endif>{{ $title }}</h2>
            <div class="kw-cluster">{{ $pills ?? '' }}</div>
        </div>
        <button class="kw-btn kw-btn--ghost kw-btn--icon" type="button" data-close-brief><svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span class="kw-sr" data-de="Schließen">Close</span></button>
    </div>
    <div class="kw-brief__body">
        <dl class="kw-brief__facts">
            {{ $facts }}
        </dl>
        <div class="kw-stack" style="--space: var(--kw-s2)">
            <p class="kw-eyebrow" @if ($proofsLabelDe) data-de="{{ $proofsLabelDe }}" @endif>{{ $proofsLabel }}</p>
            <ul class="kw-brief__proofs">
                {{ $proofs }}
            </ul>
        </div>
    </div>
    <div class="kw-brief__foot">
        {{ $foot }}
    </div>
</dialog>
