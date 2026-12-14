<div>
    @php
        // src/pages/workbench.astro renders the same groups for the static build and checks the counts.
        $toolbox = \Illuminate\Support\Facades\File::json(base_path('src/data/toolbox.json'));
        $evidence = array_column($toolbox['evidence'], 'label', 'tag');
        // The Prompt Builder page exists only when the Astro build released it.
        $promptBuilder = is_file(config('showcase.path').'/ai-kit/prompt-builder/index.html');
    @endphp
    <noscript><style>[data-workbench-controls], .kw-pagehead [data-ask-open] { display: none !important; }</style></noscript>

    {{-- src/lib/kw splits the headline and reveals these cards, so Livewire leaves them alone. --}}
    <div wire:ignore>
        <div class="kw-wrap pb-16">
            <header class="kw-pagehead" data-reel="Toolbox" data-reel-no="04">
                <p class="kw-eyebrow">Toolbox</p>
                <h1>Everything you can take and reuse</h1>
                <p class="kw-lead">Kits, developer tools, templates, prompts and side projects in six groups. Copy anything here into your own project.</p>
                <div class="kw-cluster">
                    <button class="kw-btn kw-btn--primary" type="button" aria-haspopup="dialog" data-ask-open>Search the Toolbox</button>
                    <a class="kw-btn kw-btn--secondary" href="/vault/">Browse the {{ $toolbox['counts']['vaultKits'] }} Vault kits</a>
                </div>
                <nav aria-label="Toolbox groups">
                    <ul class="kw-cluster" role="list">
                        @foreach ($toolbox['groups'] as $group)
                            <li><a href="#{{ $group['id'] }}">{{ $group['name'] }}</a></li>
                        @endforeach
                    </ul>
                </nav>
            </header>

            <section class="kw-callout" aria-labelledby="legend-h">
                <strong id="legend-h">Every item carries an evidence tag that says how far it has been proven</strong>
                <dl class="kw-cards kw-legend" style="--min: 13rem">
                    @foreach ($toolbox['evidence'] as $tag)
                        <div class="kw-stack" style="--space: var(--kw-s2)">
                            <dt><span class="kw-evidence kw-evidence--{{ $tag['tag'] }}">{{ $tag['label'] }}</span></dt>
                            <dd class="kw-small">{{ $tag['meaning'] }}</dd>
                        </div>
                    @endforeach
                </dl>
            </section>
        </div>

        {{-- The index wall: the six names stand beside the groups as a sticky index (.tb-wall in scenes.css). --}}
        <div class="tb-wall">
        <nav class="tb-rail" aria-label="Jump to a group" data-spy>
            <p class="kw-eyebrow">Six groups</p>
            <ol role="list">
                @foreach ($toolbox['groups'] as $group)
                    <li><a href="#{{ $group['id'] }}"><span aria-hidden="true">{{ str_pad((string) $loop->iteration, 2, '0', STR_PAD_LEFT) }}</span>{{ $group['name'] }}</a></li>
                @endforeach
            </ol>
        </nav>
        <div class="tb-groups">
        @foreach ($toolbox['groups'] as $group)
            <section @class(['kw-section', 'kw-section--band' => $loop->odd]) id="{{ $group['id'] }}" aria-labelledby="{{ $group['id'] }}-h">
                <div class="kw-wrap kw-split" style="--cols: 4fr 8fr">
                    <div class="kw-stack kw-aside" style="--space: var(--kw-s3)">
                        <span class="kw-bignum" aria-hidden="true">{{ str_pad((string) $loop->iteration, 2, '0', STR_PAD_LEFT) }}</span>
                        <p class="kw-door__count">{{ $group['count'] }}</p>
                        <h2 id="{{ $group['id'] }}-h">{{ $group['name'] }}</h2>
                        <p class="kw-muted">{{ $group['summary'] }}</p>
                    </div>
                    <div class="kw-cards" style="--min: 16rem">
                        @foreach ($group['items'] as $item)
                            @continue(($item['release'] ?? null) === 'prompt-builder' && ! $promptBuilder)
                            <article class="kw-card">
                                <div class="kw-card__meta">
                                    <span class="kw-eyebrow">{{ $item['eyebrow'] }}</span>
                                    <span class="kw-evidence kw-evidence--{{ $item['evidence'] }}">{{ $evidence[$item['evidence']] }}</span>
                                </div>
                                <h3 class="kw-card__title kw-card__title--sm">
                                    <a class="kw-card__link" @isset($item['id']) id="{{ $item['id'] }}" @endisset href="{{ $item['href'] }}">{{ $item['title'] }}</a>
                                </h3>
                                <p class="kw-card__text">{{ $item['text'] }}</p>
                            </article>
                        @endforeach
                    </div>
                </div>
            </section>
        @endforeach
        </div>
        </div>
    </div>

    {{-- data-no-reveal: the motion engine must not add reveal classes to markup Livewire morphs. --}}
    <section class="kw-section kw-section--band" id="live-reading" aria-labelledby="live-reading-h" data-no-reveal>
        <div class="kw-wrap kw-split" style="--cols: 4fr 8fr">
            <div class="kw-stack" style="--space: var(--kw-s3)" wire:ignore>
                <p><span class="kw-evidence kw-evidence--synthetic">{{ $evidence['synthetic'] }}</span></p>
                <h2 id="live-reading-h">Try a live reading</h2>
                <p class="kw-muted">Change an input to see what a rule does with fictional data. Open the full demo to trace the rule behind the result.</p>
                <nav class="kw-door" aria-label="Try a system demo">
                    <div class="kw-door__head">
                        <strong>Full demos</strong>
                        <span class="kw-door__count">{{ count($toolbox['demos']) }} demos</span>
                    </div>
                    <ul>
                        @foreach ($toolbox['demos'] as $demo)
                            <li>
                                <a href="{{ $demo['href'] }}">
                                    <span>{{ $demo['title'] }}<span class="block font-normal text-ink-secondary">{{ $demo['text'] }}</span></span>
                                    <span class="kw-arrow" aria-hidden="true">→</span>
                                </a>
                            </li>
                        @endforeach
                    </ul>
                </nav>
                <ul class="kw-stack" role="list" style="--space: var(--kw-s1)">
                    @foreach ($toolbox['scenarios'] as $scenario)
                        <li><a class="inline-flex min-h-11 items-center font-semibold" href="{{ $scenario['href'] }}">{{ $scenario['label'] }}</a></li>
                    @endforeach
                </ul>
            </div>

            <section id="featured-workflows" class="kw-pane" aria-labelledby="instrument-title" x-data="readingPanel($wire)">
                <div class="kw-pane__head" data-workbench-controls>
                    <div class="kw-seg flex-wrap" role="group" aria-label="Choose a workflow">
                        @foreach ($instruments as $id => $option)
                            <button
                                type="button"
                                wire:key="workbench-instrument-{{ $id }}"
                                x-on:click="choose('selectInstrument', '{{ $id }}')"
                                x-bind:disabled="pending"
                                aria-pressed="{{ $instrument === $id ? 'true' : 'false' }}"
                            >{{ $option['label'] }}</button>
                        @endforeach
                    </div>
                </div>

                <div class="kw-pane__body" wire:key="workbench-panel-{{ $instrument }}" x-data="{ expanded: false }">
                    <div>
                        <h3 id="instrument-title" class="kw-title-xl">{{ $activeInstrument['title'] }}</h3>
                        <p class="mt-2 text-ink-secondary">{{ $activeInstrument['description'] }}</p>
                    </div>

                    <div class="flex flex-wrap gap-1.5" role="group" aria-label="{{ $activeInstrument['controls'] }}" data-workbench-controls>
                        @foreach ($readings as $id => $option)
                            <button
                                type="button"
                                class="min-h-11 cursor-pointer rounded-md border border-strong bg-surface px-3 text-sm font-semibold text-ink-secondary hover:border-accent hover:text-ink aria-pressed:border-accent aria-pressed:bg-accent-tint aria-pressed:text-accent"
                                wire:key="workbench-reading-{{ $instrument }}-{{ $id }}"
                                x-on:click="choose('selectReading', '{{ $id }}')"
                                x-bind:disabled="pending"
                                aria-pressed="{{ $reading === $id ? 'true' : 'false' }}"
                            >{{ $option['label'] }}</button>
                        @endforeach
                    </div>

                    <div class="kw-cluster" x-cloak x-show="failed" data-workbench-controls>
                        <p role="alert" class="kw-pill kw-pill--fail">Update failed. Showing the previous reading.</p>
                        <button type="button" class="kw-btn kw-btn--secondary" x-on:click="retry()">Retry</button>
                    </div>
                    <div class="rounded-md bg-subtle p-4" x-bind:aria-busy="pending">
                        <span class="kw-sr" aria-live="polite" x-text="pending ? 'Updating reading…' : ''"></span>
                        <output class="block" role="status" aria-live="polite" aria-atomic="true">
                            <span class="block text-sm font-semibold text-ink-secondary">{{ $result['label'] }}</span>
                            <strong class="mt-1 block font-display text-4xl leading-tight font-bold text-ink" data-reading-value>{{ $result['value'] }}</strong>
                            <span class="mt-1 block text-sm text-ink-secondary">{{ $result['detail'] }}</span>
                        </output>

                        @if (isset($result['days']))
                            <ul role="list" aria-label="Day-by-day quote" class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                                @foreach ($result['days'] as $date => $day)
                                    <li class="min-w-0 rounded-md border border-hairline bg-surface p-2 text-sm">
                                        <time class="block text-ink-secondary" datetime="{{ $date }}">{{ $day['label'] }}</time>
                                        <strong class="text-ink">{{ $day['value'] === '0h' ? $day['detail'] : $day['value'] }}</strong>
                                    </li>
                                @endforeach
                            </ul>
                        @else
                            <button
                                type="button"
                                class="mt-2 min-h-11 cursor-pointer text-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"
                                x-on:click="expanded = !expanded"
                                x-bind:aria-expanded="expanded"
                                aria-expanded="false"
                                aria-controls="workbench-breakdown"
                                data-workbench-controls
                            >Reading breakdown</button>
                            <dl id="workbench-breakdown" class="grid gap-2 border-t border-hairline pt-3 text-sm" x-show="expanded" style="display: none">
                                @foreach ($result['rows'] as $label => $value)
                                    <div class="flex flex-wrap justify-between gap-x-4 gap-y-1">
                                        <dt class="font-semibold text-ink">{{ $label }}</dt>
                                        <dd class="m-0 text-ink-secondary"><bdi>{{ $value }}</bdi></dd>
                                    </div>
                                @endforeach
                            </dl>
                        @endif
                    </div>

                    <nav class="flex flex-wrap gap-x-5" aria-label="Full system demonstrations">
                        @foreach ($activeInstrument['links'] as $label => $href)
                            <a href="{{ $href }}" class="inline-flex min-h-11 items-center gap-1.5 font-bold">
                                {{ $label }} <span class="kw-arrow" aria-hidden="true">→</span>
                            </a>
                        @endforeach
                    </nav>
                </div>
            </section>
        </div>
    </section>
</div>
