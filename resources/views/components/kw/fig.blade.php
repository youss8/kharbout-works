{{--
    A small diagram built from labelled nodes (.kw-fig). `rows` is a list of rows; each cell has a
    kind `k` (node, hit, pass, fail, wait, muted, lock, arrow, arrow-down) and, except for arrows,
    a text `t`. src/components/kw/Fig.astro renders the same markup for the static pages.
--}}
@props(['caption', 'rows'])
<figure class="kw-fig">
    <figcaption>{{ $caption }}</figcaption>
    @foreach ($rows as $row)
        <div class="kw-fig__row">
            @foreach ($row as $cell)
                @if (str_starts_with($cell['k'], 'arrow'))
                    <span class="kw-fig__arrow" aria-hidden="true">{{ $cell['k'] === 'arrow-down' ? '↓' : '→' }}</span>
                @else
                    <span @class(['kw-fig__n', 'kw-fig__n--'.$cell['k'] => $cell['k'] !== 'node'])>{{ $cell['t'] ?? '' }}</span>
                @endif
            @endforeach
        </div>
    @endforeach
</figure>
