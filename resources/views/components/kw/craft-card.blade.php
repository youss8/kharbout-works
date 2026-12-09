{{--
    One piece of selected work (.kw-craft): the problem, the move that solved it, a figure and a
    link to something runnable. It is a panel of the home work stage (.kw-stage), named by its tab.
    src/components/kw/CraftCard.astro renders the same markup for the static pages.
--}}
@props(['item'])
<article class="kw-craft kw-stage__panel" id="craft-{{ $item['id'] }}" role="tabpanel" aria-labelledby="craft-tab-{{ $item['id'] }}">
    <p class="kw-craft__kind">{{ $item['kind'] }}</p>
    <x-kw.fig :caption="$item['fig']['caption']" :rows="$item['fig']['rows']" />
    <div class="kw-craft__body">
        <p>{{ $item['problem'] }}</p>
        <p>{{ $item['move'] }}</p>
    </div>
    <div class="kw-craft__foot">
        <span class="kw-craft__tags">@foreach ($item['tags'] as $tag)<span class="kw-tag">{{ $tag }}</span>@endforeach</span>
        <a class="kw-btn kw-btn--secondary" href="{{ $item['href'] }}">{{ $item['cta'] }} <span class="kw-arrow" aria-hidden="true">→</span></a>
    </div>
</article>
