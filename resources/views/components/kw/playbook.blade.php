{{--
    The playbook (.kw-playbook): six working practices as an accordion, each with a summary, three
    specifics and one link to evidence. The first row starts open; src/lib/kw/home.ts keeps one row
    open at a time ([data-accordion]). Without scripts every row is readable.
    src/components/kw/Playbook.astro renders the same markup for the static pages.
    Inside a Livewire component keep it in a wire:ignore subtree: the script owns aria-expanded.
--}}
@props(['items'])
<div class="kw-playbook" data-accordion>
    @foreach ($items as $item)
        <div class="kw-play">
            <h3>
                <button class="kw-play__head" type="button" id="play-head-{{ $item['id'] }}" aria-expanded="{{ $loop->first ? 'true' : 'false' }}" aria-controls="play-{{ $item['id'] }}">
                    <span class="kw-play__title">{{ $item['title'] }}</span>
                    <span class="kw-play__sign" aria-hidden="true"></span>
                </button>
            </h3>
            <div class="kw-play__body" id="play-{{ $item['id'] }}" role="region" aria-labelledby="play-head-{{ $item['id'] }}">
                <div class="kw-play__inner">
                    <p class="kw-play__summary">{{ $item['summary'] }}</p>
                    <div class="kw-play__detail">
                        <ul class="kw-play__points">
                            @foreach ($item['points'] as $point)
                                <li>{{ $point }}</li>
                            @endforeach
                        </ul>
                        <a class="kw-btn kw-btn--secondary" href="{{ $item['evidence']['href'] }}">{{ $item['evidence']['label'] }} <span class="kw-arrow" aria-hidden="true">{{ ($item['evidence']['external'] ?? false) ? '↗' : '→' }}</span></a>
                    </div>
                </div>
            </div>
        </div>
    @endforeach
</div>
