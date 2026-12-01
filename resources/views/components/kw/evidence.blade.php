{{--
    How far a claim has been checked. Kinds: tested, recorded, synthetic, planned.
    `de` is the German label for pages with body[data-i18n].
--}}
@props(['kind' => 'tested', 'de' => null])
<span {{ $attributes->merge(['class' => 'kw-evidence kw-evidence--'.$kind, 'data-de' => $de]) }}>{{ $slot }}</span>
