<div class="kw-wrap kw-wrap--wide">
    {{-- The kw scripts animate the page head, so Livewire leaves it alone. --}}
    <header class="kw-pagehead kw-pagehead--compact" wire:ignore>
        <nav class="kw-crumbs" aria-label="Breadcrumb">
            <ol>
                <li><a href="/vault/">Vault</a></li>
                <li><a href="/vault/#status-gate-lifecycle">Lifecycle Stepper &amp; Status Gate</a></li>
                <li aria-current="page">Livewire preview</li>
            </ol>
        </nav>
        <h1>Proposal lifecycle</h1>
        <p class="kw-muted">Move a sample proposal out of review. Approval requires a signed agreement, a confirmed budget and a reason.</p>
        <div class="kw-cluster">
            <span class="kw-evidence kw-evidence--synthetic">Sample proposal</span>
            <span class="kw-small">Rendered by Livewire on this Laravel server.</span>
            <a class="kw-small" href="/vault/source/status-gate-lifecycle/livewire/">View the Livewire source</a>
        </div>
    </header>

    <div class="kw-workspace">
        <section class="kw-pane" aria-labelledby="status-gate-stage">
            <div class="kw-pane__head">
                <h2 id="status-gate-stage">Live example</h2>
                <span class="kw-small kw-mono">status-gate-lifecycle</span>
            </div>
            <div class="kw-pane__body kw-kit-stage">
                <livewire:status-gate-lifecycle />
            </div>
        </section>
        <p class="kw-statusbar">
            <span>App\Livewire\StatusGateLifecycle</span>
            <span>Signed agreement, confirmed budget and a reason before approval</span>
            <span>Version check on every transition</span>
        </p>
    </div>
</div>

@assets
    @vite('src/styles/kw/pages/t10a.css')
@endassets
