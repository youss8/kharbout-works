<system-explorer id="architecture" class="ha-console" aria-labelledby="ha-explore-title">
    <div class="ha-console-head">
        <h2 id="ha-explore-title"><span aria-hidden="true"></span> System explorer</h2>
        <a href="/systems/">
            Compare all systems <x-icon name="arrow-up-right" :size="15" />
        </a>
    </div>
    <div class="ha-console-body">
        <nav class="ha-systems" aria-label="System architecture" data-system-navigation>
            @foreach ($systems as $system)
                <a href="#exhibit-{{ $system['code'] }}" id="selector-{{ $system['code'] }}"
                    data-system-tab @if ($loop->first) data-first @endif>
                    <x-icon :name="$system['icon']" :size="20" stroke-width="1.6" />
                    <span><small>{{ $system['code'] }}</small><b>{{ $system['tab'] }}</b></span>
                    <x-icon name="arrow-right" :size="16" class="ha-selector-arrow" />
                </a>
            @endforeach
        </nav>
        <div class="ha-scenes">
            @foreach ($systems as $system)
                <section id="exhibit-{{ $system['code'] }}" class="ha-scene"
                    aria-labelledby="selector-{{ $system['code'] }}" data-system-panel>
                    @include('pages.partials.system-artifact', ['code' => $system['code'], 'artifact' => $system['artifact']])
                    <div class="ha-scene-copy">
                        <div class="ha-system-meta"><i></i> {{ $system['code'] }} / Case study</div>
                        <h3 class="case-transition-title" style="--case-title: case-{{ strtolower($system['code']) }}">
                            {{ $system['title'] }} <span>.</span>
                        </h3>
                        <p>{{ $system['explanation'] }}</p>
                        <p class="ha-credit">{{ $system['context'] }}</p>
                        <div class="ha-demo-links">
                            @foreach ($system['links'] as [$id, $name])
                                <a @class(['ha-play' => $loop->first]) href="{{ $system['href'].'#'.$id }}">
                                    @if ($loop->first)
                                        <x-icon name="play" :size="14" style="fill: currentColor" />
                                    @endif
                                    {{ $name }}
                                    @unless ($loop->first)
                                        <x-icon name="arrow-up-right" :size="14" />
                                    @endunless
                                </a>
                            @endforeach
                            <a href="{{ $system['href'] }}">
                                Case study <x-icon name="arrow-up-right" :size="14" />
                            </a>
                        </div>
                    </div>
                </section>
            @endforeach
        </div>
    </div>
</system-explorer>
