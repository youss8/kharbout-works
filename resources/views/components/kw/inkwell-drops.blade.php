{{--
    The drops of an ink well (M32): the ways to reach Youssef, as a list of small buttons. The header
    shows all of them; the home film's round button (`round`) leaves out the ones marked `headerOnly`.
    The list comes from navigation.json and the addresses from portfolio-home.json.
    src/components/kw/InkwellDrops.astro renders the same markup for the static pages, and
    tests/Tall/application.spec.mjs compares the two headers.
--}}
@props(['round' => false])
@php
    $home = \Illuminate\Support\Facades\File::json(base_path('src/data/portfolio-home.json'));
    $contact = \Illuminate\Support\Facades\File::json(base_path('src/data/navigation.json'))['contact'];
    $ways = array_filter($contact['ways'], fn ($way) => ! ($round && ($way['headerOnly'] ?? false)));
@endphp
<ul class="kw-inkwell__drops" aria-label="{{ $contact['waysLabel'] }}">
    @foreach ($ways as $way)
        <li>
            @if ($way['key'] === 'email')
                <button class="kw-inkwell__drop" type="button" data-copy-text="{{ $home['email'] }}" data-copied="{{ $way['copied'] }}">{{ $way['label'] }}</button>
            @else
                <a class="kw-inkwell__drop" href="{{ $way['href'] ?? $home[$way['key']] }}"{!! ($way['download'] ?? false) ? ' download' : '' !!}>{{ $way['label'] }} <span aria-hidden="true">{{ $way['mark'] }}</span></a>
            @endif
        </li>
    @endforeach
</ul>
