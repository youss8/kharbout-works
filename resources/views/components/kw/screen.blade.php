{{--
    A real product screen in a browser frame. `url` is the text in the address bar, `focus` the
    vertical crop point and `ratio` an optional aspect ratio. The default slot, when given, is the caption.
--}}
@props(['src', 'alt', 'url', 'focus' => '50%', 'ratio' => null])
<figure {{ $attributes->merge(['class' => 'kw-screen', 'style' => '--focus: '.$focus.($ratio ? '; --ratio: '.$ratio : '')]) }}>
    <div class="kw-screen__bar" aria-hidden="true"><span class="kw-screen__dots"><i></i><i></i><i></i></span><span class="kw-screen__url">{{ $url }}</span></div>
    <img src="{{ $src }}" alt="{{ $alt }}" loading="lazy" decoding="async">
    @if ($slot->isNotEmpty())
        <figcaption>{{ $slot }}</figcaption>
    @endif
</figure>
