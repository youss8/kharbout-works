{{--
    The closing card of every inner page: the next of the five destinations. The layout places it at
    the foot of main. src/components/kw/NextReel.astro renders the same markup for the static pages,
    and src/lib/kw/reel.ts holds the same lookup.
--}}
@php
    $navigation = \Illuminate\Support\Facades\File::json(base_path('src/data/navigation.json'));
    $key = $navigation['sections'][explode('/', trim(request()->path(), '/'))[0]] ?? null;
    $index = array_search($key, array_column($navigation['primary'], 'key'), true);
    $next = $index === false ? null : $navigation['primary'][($index + 1) % count($navigation['primary'])];
    $no = $index === false ? null : str_pad((string) (($index + 1) % count($navigation['primary']) + 1), 2, '0', STR_PAD_LEFT);
@endphp
@if ($next)
    <a class="kw-next no-print" href="{{ $next['href'] }}" data-next-reel><span class="kw-next__kicker">Next · {{ $no }} / 05</span><span class="kw-next__title">{{ $next['label'] }}<span class="kw-next__arrow" aria-hidden="true">→</span></span><span class="kw-next__line">{{ $next['line'] }}</span></a>
@endif
