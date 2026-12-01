{{--
    A case file: the system, the outcome it delivered and the facts behind it, beside a real screen.
    Slots: `badge` (evidence or status beside the eyebrow), `facts` (the dt/dd pairs), `screen`
    (usually <x-kw.screen>) and the default slot for what follows the facts, such as tags or demo links.
    The *De props carry the German copy for pages with body[data-i18n].
--}}
@props([
    'eyebrow',
    'eyebrowDe' => null,
    'title',
    'titleDe' => null,
    'titleId' => null,
    'href',
    'outcome',
    'outcomeDe' => null,
])
<article {{ $attributes->merge(['class' => 'kw-card kw-card--work kw-casefile', 'aria-labelledby' => $titleId]) }}>
    <div class="kw-casefile__main">
        <div class="kw-card__meta"><span class="kw-eyebrow" @if ($eyebrowDe) data-de="{{ $eyebrowDe }}" @endif>{{ $eyebrow }}</span>{{ $badge ?? '' }}</div>
        <h3 class="kw-card__title" @if ($titleId) id="{{ $titleId }}" @endif><a class="kw-card__link" href="{{ $href }}" @if ($titleDe) data-de="{{ $titleDe }}" @endif>{{ $title }}</a></h3>
        <p class="kw-outcome" @if ($outcomeDe) data-de="{{ $outcomeDe }}" @endif>{{ $outcome }}</p>
        <dl class="kw-casefile__facts">
            {{ $facts }}
        </dl>
        {{ $slot }}
    </div>
    {{ $screen ?? '' }}
</article>
