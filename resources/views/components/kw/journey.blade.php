{{--
    The road so far (M7): on wide screens the stops slide sideways while the reader scrolls down
    (src/lib/kw/motion.ts). Slots: `head` (the section heading and its link) and the default slot
    for the li.kw-journey__stop items. Inside a Livewire component, pass wire:ignore.
--}}
@props(['headingId'])
<section {{ $attributes->merge(['class' => 'kw-journey', 'aria-labelledby' => $headingId]) }}>
    <div class="kw-journey__view">
        <div class="kw-wrap">
            <div class="kw-sechead" data-no-reveal>
                {{ $head }}
            </div>
        </div>
        <div class="kw-journey__rail" aria-hidden="true"></div>
        <ol class="kw-journey__track kw-wrap">
            {{ $slot }}
        </ol>
    </div>
</section>
