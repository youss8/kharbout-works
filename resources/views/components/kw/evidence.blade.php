{{--
    How far a claim has been checked. Kinds: tested, recorded, synthetic, planned.
--}}
@props(['kind' => 'tested'])
<span {{ $attributes->merge(['class' => 'kw-evidence kw-evidence--'.$kind]) }}>{{ $slot }}</span>
