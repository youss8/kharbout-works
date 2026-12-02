{{--
    A real product screen in a browser frame. `url` is the text in the address bar, `focus` the
    vertical crop point and `ratio` an optional aspect ratio. The default slot, when given, is the caption.
    `eager` loads the image at once, for a screen in the first viewport.
    A .jpg capture is offered as WebP first (about half the bytes); capture-screens.mjs writes both files.
--}}
@props(['src', 'alt', 'url', 'focus' => '50%', 'ratio' => null, 'eager' => false])
<figure {{ $attributes->merge(['class' => 'kw-screen', 'style' => '--focus: '.$focus.($ratio ? '; --ratio: '.$ratio : '')]) }}>
    <div class="kw-screen__bar" aria-hidden="true"><span class="kw-screen__dots"><i></i><i></i><i></i></span><span class="kw-screen__url">{{ $url }}</span></div>
    <picture>
        @if (str_ends_with($src, '.jpg'))
            <source type="image/webp" srcset="{{ substr($src, 0, -4) }}.webp">
        @endif
        <img src="{{ $src }}" alt="{{ $alt }}" @if ($eager) fetchpriority="high" @else loading="lazy" @endif decoding="async">
    </picture>
    @if ($slot->isNotEmpty())
        <figcaption>{{ $slot }}</figcaption>
    @endif
</figure>
