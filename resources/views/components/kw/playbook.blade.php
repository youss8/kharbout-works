{{--
    The playbook (.kw-playbook): six working practices as a vertical tab set, each with a summary,
    three specifics and one link to evidence. src/lib/kw/home.ts runs the tabs.
    src/components/kw/Playbook.astro renders the same markup for the static pages.
--}}
@props(['items'])
<div class="kw-playbook" data-tabs>
    <div class="kw-playbook__list" role="tablist" aria-label="Working practices" aria-orientation="vertical">
        @foreach ($items as $item)
            <button class="kw-playbook__tab" type="button" role="tab" id="play-tab-{{ $item['id'] }}" aria-controls="play-{{ $item['id'] }}" aria-selected="{{ $loop->first ? 'true' : 'false' }}">{{ $item['title'] }}<span class="kw-arrow" aria-hidden="true">→</span></button>
        @endforeach
    </div>
    <div class="kw-stack" style="--space: var(--kw-s4)">
        @foreach ($items as $item)
            <div class="kw-playbook__panel" id="play-{{ $item['id'] }}" role="tabpanel" aria-labelledby="play-tab-{{ $item['id'] }}">
                <h3>{{ $item['title'] }}</h3>
                <p class="kw-playbook__summary">{{ $item['summary'] }}</p>
                <ul class="kw-playbook__points">
                    @foreach ($item['points'] as $point)
                        <li>{{ $point }}</li>
                    @endforeach
                </ul>
                <a class="kw-btn kw-btn--secondary" href="{{ $item['evidence']['href'] }}">{{ $item['evidence']['label'] }} <span class="kw-arrow" aria-hidden="true">{{ ($item['evidence']['external'] ?? false) ? '↗' : '→' }}</span></a>
            </div>
        @endforeach
    </div>
</div>
