{{--
    Proof told line by line (M8): real code beside the steps that explain it. The step in view
    lights the lines named in its data-lines (src/lib/kw/motion.ts).

    `lines` holds raw source lines keyed by line number (App\Support\SourceExcerpt::lines());
    SourceExcerpt::highlight() escapes and colours each one. Slots: `action` (the link in the code
    bar) and the default slot for the li.kw-story__step items.

    The script sets data-active on the root and line classes in the code panel, so the root keeps
    its attributes (wire:ignore.self) and the code panel is never morphed (wire:ignore). Steps stay
    the caller's: a static step takes wire:ignore, a step holding live Livewire markup takes
    wire:ignore.self and wire:ignore on its static children.
--}}
@props(['path', 'lines' => []])
<div {{ $attributes->merge(['class' => 'kw-story']) }} wire:ignore.self>
    <div class="kw-code kw-story__code" wire:ignore>
        <div class="kw-code__bar"><span>{{ $path }}</span>{{ $action ?? '' }}</div>
        <pre><code>@foreach ($lines as $number => $line)<span class="kw-code__line" data-line="{{ $number }}"><span class="kw-code__gutter">{{ $number }}</span>  {{ \App\Support\SourceExcerpt::highlight($line) }}</span>@endforeach</code></pre>
    </div>
    <ol class="kw-story__steps">
        {{ $slot }}
    </ol>
</div>
