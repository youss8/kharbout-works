<div class="ha-home ha-workbench">
    <noscript><style>[data-workbench-controls] { display: none !important; }</style></noscript>
    <header class="ha-workbench-heading">
        <h1>Workbench</h1>
        <p>Try a workflow or find reusable code and tools for your own project.</p>
    </header>

    <section class="ha-workflow-section" aria-labelledby="workbench-workflows">
        <div class="ha-workflow-intro">
            <h2 id="workbench-workflows">Try a workflow<span>.</span></h2>
            <p>Change an input to see what a rule does with fictional data.</p>
            <nav class="mb-4 flex flex-wrap gap-x-5" aria-label="Workflow scenarios">
                <a href="/scenarios/sponsor-report/" class="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">Run the sponsor report scenario</a>
                <a href="/scenarios/close-timesheet/" class="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">Try the timesheet scenario</a>
                <a href="/developer/" class="inline-flex min-h-11 items-center text-sm font-semibold text-accent underline underline-offset-4">Developer tools</a>
            </nav>
            <nav class="ha-demo-index" aria-label="Try a system demo">
                <a href="/systems/03-portfolio-kpi-engine/#kpi-cockpit">
                    <span class="col-span-2"><b>KPI cockpit</b><small>Compare portfolio rollups</small></span>
                    <span aria-hidden="true">↗</span>
                </a>
                <a href="/systems/02-hr-lifecycle-crm/#leave-engine">
                    <span class="col-span-2"><b>Leave approval desk</b><small>Price and approve a request</small></span>
                    <span aria-hidden="true">↗</span>
                </a>
                <a href="/systems/03-portfolio-kpi-engine/#funding-flow">
                    <span class="col-span-2"><b>Funding flow</b><small>Trace funding by currency</small></span>
                    <span aria-hidden="true">↗</span>
                </a>
                <a href="/systems/02-hr-lifecycle-crm/#attendance-amend">
                    <span class="col-span-2"><b>Attendance &amp; contracts</b><small>Review timesheets and signed terms</small></span>
                    <span aria-hidden="true">↗</span>
                </a>
            </nav>
        </div>

        <section id="featured-workflows" class="min-w-0 border border-hairline bg-surface" aria-labelledby="instrument-title">
            <div class="flex flex-wrap gap-2 p-2" role="group" aria-label="Choose a workflow" data-workbench-controls>
                @foreach ($instruments as $id => $option)
                    <button
                        type="button"
                        class="min-h-11 cursor-pointer border border-transparent px-3 text-sm font-semibold text-slate-100 hover:border-slate-300"
                        wire:key="workbench-instrument-{{ $id }}"
                        wire:click="selectInstrument('{{ $id }}')"
                        aria-pressed="{{ $instrument === $id ? 'true' : 'false' }}"
                    >{{ $option['label'] }}</button>
                @endforeach
            </div>

            <div class="p-4 sm:p-6" wire:key="workbench-panel-{{ $instrument }}" x-data="{ expanded: false }">
                <h3 id="instrument-title" class="text-xl font-bold text-ink sm:text-2xl">{{ $activeInstrument['title'] }}</h3>
                <p class="mt-2 text-sm/6 text-ink-secondary">{{ $activeInstrument['description'] }}</p>

                <div class="mt-4 flex flex-wrap gap-2" role="group" aria-label="{{ $activeInstrument['controls'] }}" data-workbench-controls>
                    @foreach ($readings as $id => $option)
                        <button
                            type="button"
                            class="min-h-11 cursor-pointer rounded-lg border border-hairline px-3 text-sm font-semibold text-ink-secondary hover:border-accent aria-pressed:border-accent aria-pressed:bg-accent-tint aria-pressed:text-accent"
                            wire:key="workbench-reading-{{ $instrument }}-{{ $id }}"
                            wire:click="selectReading('{{ $id }}')"
                            aria-pressed="{{ $reading === $id ? 'true' : 'false' }}"
                        >{{ $option['label'] }}</button>
                    @endforeach
                </div>

                <div class="mt-5 rounded-xl bg-subtle p-4 sm:p-5">
                    <output class="block" role="status" aria-live="polite" aria-atomic="true">
                        <span class="block text-sm font-semibold text-ink-secondary">{{ $result['label'] }}</span>
                        <strong class="mt-2 block font-display text-4xl text-ink" data-reading-value>{{ $result['value'] }}</strong>
                        <span class="mt-2 block text-sm/6 text-ink-secondary">{{ $result['detail'] }}</span>
                    </output>

                    @if (isset($result['days']))
                        <ul role="list" aria-label="Day-by-day quote" class="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                            @foreach ($result['days'] as $date => $day)
                                <li class="min-w-0 border border-hairline bg-surface p-2 text-sm">
                                    <time class="block text-ink-secondary" datetime="{{ $date }}">{{ $day['label'] }}</time>
                                    <strong class="text-ink">{{ $day['value'] === '0h' ? $day['detail'] : $day['value'] }}</strong>
                                </li>
                            @endforeach
                        </ul>
                    @else
                        <button
                            type="button"
                            class="mt-1 min-h-11 cursor-pointer text-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"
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

                <nav class="mt-3 flex flex-wrap gap-x-5" aria-label="Full system demonstrations">
                    @foreach ($activeInstrument['links'] as $label => $href)
                        <a href="{{ $href }}" class="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent underline underline-offset-4 hover:text-accent-hover">
                            {{ $label }} <span aria-hidden="true">↗</span>
                        </a>
                    @endforeach
                </nav>
            </div>
        </section>
    </section>

    <section class="ha-library" aria-labelledby="workbench-directory">
        <div class="ha-section-head">
            <h2 id="workbench-directory">Tools and resources</h2>
            <a href="/vault/livewire/status-gate-lifecycle/" class="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4">Try the Livewire lifecycle demo</a>
        </div>
        <div class="ha-resource-list">
            <a href="/systems/" id="directory-systems">
                <h3>System sandboxes <span aria-hidden="true">↗</span></h3>
                <p>Case studies and working demos</p>
            </a>
            <a href="/vault/" id="directory-vault">
                <h3>Component Vault <span aria-hidden="true">↗</span></h3>
                <p>Reusable operational interfaces</p>
            </a>
            <a href="/ai-kit/" id="directory-ai-kit">
                <h3>AI engineering toolkit <span aria-hidden="true">↗</span></h3>
                <p>Prompt blueprints and a builder</p>
            </a>
            <a href="/claude-code-skills/" id="directory-claude-code-skills">
                <h3>Claude Code skills <span aria-hidden="true">↗</span></h3>
                <p>Guides, examples and agent support</p>
            </a>
            <a href="/templates/" id="directory-templates">
                <h3>Operations templates <span aria-hidden="true">↗</span></h3>
                <p>Architecture and handover documents</p>
            </a>
            <a href="/lab/" id="directory-lab">
                <h3>R&amp;D lab <span aria-hidden="true">↗</span></h3>
                <p>Independent working prototypes</p>
            </a>
        </div>
    </section>

    <section class="ha-principles" aria-labelledby="workbench-principles">
        <div class="ha-section-head">
            <h2 id="workbench-principles">Engineering principles<span>.</span></h2>
        </div>
        <div>
            <details>
                <summary>Rules that hold across interfaces <span aria-hidden="true">+</span></summary>
                <p>I model data and workflow rules so the interface, background jobs and reporting use the same decisions.</p>
            </details>
            <details>
                <summary>Workflows everyone can follow <span aria-hidden="true">+</span></summary>
                <p>I turn handoffs spread across documents, email and spreadsheets into visible steps with clear responsibilities.</p>
            </details>
            <details>
                <summary>Tests for the cases that matter <span aria-hidden="true">+</span></summary>
                <p>I write automated checks for permissions, concurrent requests, retries and reporting totals.</p>
            </details>
        </div>
    </section>
</div>
