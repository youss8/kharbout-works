<div class="ha-home">
    <header class="ha-masthead" aria-labelledby="home-title">
        <div>
            <p class="ha-byline"><i aria-hidden="true"></i> {{ $profile['fullName'] }}</p>
            <h1 id="home-title">{{ $profile['headline'] }}<span aria-hidden="true">.</span></h1>
        </div>
        <div class="ha-intro">
            <p>{{ $profile['subheadline'] }}</p>
            <ul class="ha-availability" aria-label="Location and availability">
                <li>{{ $profile['location'] }}</li>
                <li>{{ $profile['remote'] }}</li>
                <li>{{ $profile['relocation'] }}</li>
            </ul>
            <nav aria-label="Hiring and work samples">
                <a class="ha-primary-link" href="/cv/#hiring-brief">Read my CV <span aria-hidden="true">↗</span></a>
                <a href="#selected-work">See selected work <span aria-hidden="true">↓</span></a>
                <a class="ha-mobile-contact" href="mailto:{{ $profile['email'] }}">Email me</a>
            </nav>
        </div>
    </header>

    <section class="ha-selected-work" id="selected-work" aria-labelledby="selected-work-heading">
        <h2 id="selected-work-heading">Selected work</h2>
        <ul>
            @foreach ($profile['selectedWork'] as $work)
                <li>
                    <h3><a href="{{ $work['href'] }}">{{ $work['title'] }} <span aria-hidden="true">↗</span></a></h3>
                    <p>{{ $work['summary'] }}</p>
                </li>
            @endforeach
        </ul>
    </section>

    <section class="ha-code-sample" id="approval-debugger" aria-labelledby="approval-sample-title">
        <div>
            <h2 id="approval-sample-title">Laravel approval workflow and tests</h2>
            <p>When two reviewers approve the same request, this Laravel endpoint saves one approval and one audit event. The other reviewer receives a conflict response.</p>
        </div>
        <ul aria-label="Approval sample evidence">
            <li><a href="/developer/request-trace/">Replay the recorded test <span aria-hidden="true">→</span></a></li>
            <li><a href="{{ $approvalSource }}/app/ApproveRequest.php">Read PHP source <span aria-hidden="true">↗</span></a></li>
            <li><a href="{{ $approvalSource }}/tests/ApprovalTest.php">Read acceptance tests <span aria-hidden="true">↗</span></a></li>
            <li><a href="/developer/kharbout-approval-api.zip" download>Download Laravel app and tests <span aria-hidden="true">↓</span></a></li>
        </ul>
    </section>

    <section id="architecture" class="ha-console" data-enhanced aria-labelledby="ha-explore-title" x-data="systemExplorer" x-init="syncSystem()" x-on:hashchange.window="syncSystem()">
        <div class="ha-console-head">
            <h2 id="ha-explore-title"><span aria-hidden="true"></span> System explorer</h2>
            <a href="/systems/">Compare all systems <span aria-hidden="true">↗</span></a>
        </div>
        <div class="ha-console-body">
            <nav class="ha-systems" role="tablist" aria-label="System architecture" x-on:keydown="navigateTabs($event)">
                @foreach ($systems as $id => $option)
                    <a href="#exhibit-{{ $option['code'] }}" id="selector-{{ $option['code'] }}" role="tab"
                        aria-selected="{{ $system === $id ? 'true' : 'false' }}"
                        aria-controls="{{ $system === $id ? 'exhibit-'.$option['code'] : 'system-explorer-panel' }}"
                        tabindex="{{ $system === $id ? '0' : '-1' }}" data-system-tab data-system="{{ $id }}"
                        x-on:click.prevent="activateSystem($el)">
                        <span><small>{{ $option['code'] }}</small><b>{{ $option['label'] }}</b></span>
                        <span class="ha-selector-arrow" aria-hidden="true">→</span>
                    </a>
                @endforeach
            </nav>
            <div class="ha-scenes" id="system-explorer-panel">
                <section id="exhibit-{{ $selectedSystem['code'] }}" class="ha-scene" role="tabpanel" aria-labelledby="selector-{{ $selectedSystem['code'] }}" wire:key="home-system-{{ $system }}">
                    @include('livewire.home-instrument')
                    <div class="ha-scene-copy">
                        <div class="ha-system-meta"><i></i> {{ $selectedSystem['code'] }} / Case study</div>
                        <h3>{{ $selectedSystem['title'] }}<span aria-hidden="true">.</span></h3>
                        <p>{{ $selectedSystem['description'] }}</p>
                        <div class="ha-demo-links">
                            @foreach ($selectedSystem['links'] as $anchor => $label)
                                <a @class(['ha-play' => $loop->first]) href="{{ $selectedSystem['href'].'#'.$anchor }}">{{ $label }} <span aria-hidden="true">↗</span></a>
                            @endforeach
                            <a href="{{ $selectedSystem['href'] }}">Case study <span aria-hidden="true">↗</span></a>
                        </div>
                    </div>
                </section>
            </div>
        </div>
        <noscript>
            <ul class="flex flex-wrap gap-4 border-t border-hairline p-4 text-sm">
                @foreach ($systems as $option)
                    <li><a class="underline underline-offset-4" href="{{ $option['href'] }}">{{ $option['title'] }}</a></li>
                @endforeach
            </ul>
        </noscript>
    </section>

    <section class="ha-workbench-link" id="featured-workflows" aria-labelledby="home-workbench-title">
        <div>
            <h2 id="home-workbench-title">Workbench</h2>
            <p>Explore more workflow demos, developer tools and reusable code.</p>
        </div>
        <a href="/workbench/" wire:navigate>Explore the workbench <span aria-hidden="true">→</span></a>
    </section>
</div>
