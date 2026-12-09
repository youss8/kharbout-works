{{--
    One piece of selected work (.kw-craft): the problem, the move that solved it, a figure and a
    link to something runnable. Used in the home reel (M7).
    src/components/kw/CraftCard.astro renders the same markup for the static pages.
--}}
@props(['item'])
<li class="kw-craft" id="craft-{{ $item['id'] }}">
    <p class="kw-craft__kind">{{ $item['kind'] }}</p>
    <x-kw.fig :caption="$item['fig']['caption']" :rows="$item['fig']['rows']" />
    <h3>{{ $item['title'] }}</h3>
    <div class="kw-craft__body">
        <p>{{ $item['problem'] }}</p>
        <p>{{ $item['move'] }}</p>
    </div>
    <div class="kw-craft__foot">
        <span class="kw-craft__tags">@foreach ($item['tags'] as $tag)<span class="kw-tag">{{ $tag }}</span>@endforeach</span>
        <a class="kw-craft__link" href="{{ $item['href'] }}">{{ $item['cta'] }} <span class="kw-arrow" aria-hidden="true">→</span></a>
    </div>
</li>
