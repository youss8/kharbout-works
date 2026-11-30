@extends('layouts.portfolio')

@section('title', $system['title'])
@section('description', $system['scopeNote'])
@php($presentation = $system['presentation'])

@section('content')
    <article class="flagship page-shell">
        <header class="case-hero">
            <div class="case-intro">
                <a class="systems-link" href="/systems/">All case studies</a>
                <h1 class="case-transition-title" style="--case-title: case-sys-02">{{ $presentation['headline'] }}</h1>
                <p>{{ $presentation['introduction'] }}</p>
                <dl class="case-facts">
                    <div><dt>Contribution</dt><dd>{{ $system['scopeNote'] }}</dd></div>
                    <div><dt>Who used it</dt><dd>{{ $system['realWorldScale'] }}</dd></div>
                </dl>
            </div>
            <nav class="workflow-picker" aria-label="Open a workflow">
                <div class="picker-heading"><x-icon name="play" :size="16" /> Try with sample data</div>
                @foreach ($presentation['workflows'] as $workflow)
                    <a href="#{{ $workflow['id'] }}">
                        <span><strong>{{ $workflow['title'] }}</strong><small>{{ $workflow['task'] }}</small></span>
                        <x-icon name="arrow-down" :size="17" />
                    </a>
                @endforeach
            </nav>
        </header>
        <div class="case-reader">
            <nav class="section-rail" aria-label="Case study contents">
                <p>In this case study</p>
                <a href="#sandboxes">Workflows</a>
                <a href="#scope">My contribution</a>
                <a href="#decisions">Design decisions</a>
                <a href="#technical-reference">Technical reference</a>
            </nav>
            <div class="case-chapters">
                <div class="case-band workflow-band">
                    <section id="sandboxes" class="featured-sandboxes">
                        <div class="workflows-heading">
                            <h2>Try the workflows</h2>
                            <p>These demos use sample data.</p>
                        </div>
                        @foreach ($system['demoIds'] as $id)
                            <section id="{{ $id }}" class="sandbox" aria-label="{{ $sandboxTitles[$id] }}">
                                <div class="sandbox-heading">
                                    <div>
                                        <span class="section-id">{{ $system['code'] }} / {{ $loop->first ? '2A' : '2C' }}</span>
                                        <h3>{{ $sandboxTitles[$id] }}</h3>
                                    </div>
                                    <button type="button" class="demo-expand" data-demo-expand aria-controls="{{ $id }}"
                                        aria-pressed="false" hidden>
                                        <x-icon name="maximize-2" :size="16" class="enter-icon" />
                                        <x-icon name="minimize-2" :size="16" class="exit-icon" />
                                        <span>Expand demo</span>
                                    </button>
                                    <span class="expand-status" aria-live="polite"></span>
                                </div>
                                @include('partials.hr-guide', ['challenge' => $sandboxChallenges[$id]])
                                @if ($id === 'leave-engine')
                                    @livewire('leave-approval-desk')
                                @else
                                    @include('partials.hr-attendance')
                                @endif
                                <div class="workflow-footer">
                                    @if ($loop->first)
                                        <a href="#attendance-amend">{{ $sandboxTitles['attendance-amend'] }} <x-icon name="arrow-right" :size="16" class="directional-icon" /></a>
                                    @else
                                        <a href="#scope">What I designed and built <x-icon name="arrow-right" :size="16" class="directional-icon" /></a>
                                    @endif
                                    <a href="#architecture">Read the architecture <x-icon name="arrow-right" :size="16" class="directional-icon" /></a>
                                </div>
                            </section>
                        @endforeach
                    </section>
                </div>

                <section id="scope" class="case-band" aria-labelledby="contribution-heading">
                    <h2 id="contribution-heading">What I designed and built</h2>
                    <div class="contribution-grid">
                        @foreach (['Designed' => 'boxes', 'Built' => 'code-xml'] as $label => $icon)
                            <section class="case-card">
                                <div class="card-title">
                                    <span><x-icon :name="$icon" :size="20" :stroke-width="1.7" /></span>
                                    <h3>{{ $label }}</h3>
                                </div>
                                <ul>
                                    @foreach ($presentation[strtolower($label)] as $item)
                                        <li>{{ $item }}</li>
                                    @endforeach
                                </ul>
                            </section>
                        @endforeach
                    </div>
                </section>

                <section id="decisions" class="case-band" aria-labelledby="decisions-heading">
                    <h2 id="decisions-heading">Design decisions</h2>
                    <div class="decision-grid">
                        @foreach ($presentation['decisions'] as $decision)
                            <section class="case-card decision">
                                <h3>{{ $decision['title'] }}</h3>
                                <p>{{ $decision['rationale'] }}</p>
                                <a href="#{{ $decision['workflow'] }}">{{ $decision['action'] }} <x-icon name="arrow-right" :size="15" class="directional-icon" /></a>
                            </section>
                        @endforeach
                    </div>
                </section>

                <section id="technical-reference" class="case-band" aria-labelledby="technical-heading">
                    <h2 id="technical-heading">Technical reference</h2>
                    <p class="technical-ownership"><strong>Contribution scope</strong> {{ $system['ownershipPercent'] }} · {{ $system['teamSize'] }}</p>
                    <nav class="technical-links" aria-label="Technical reference sections">
                        <a href="#architecture">Architecture</a>
                        <a href="#audit">Codebase audit</a>
                        <a href="#modeling">Data modeling</a>
                        <a href="#diagram">Entity relationships</a>
                        <a href="#permissions">Access and roles</a>
                    </nav>
                    <div class="study-copy technical-copy">
                        {!! $referenceIntro !!}
                        @include('partials.hr-diagram')
                        {!! $referenceEnd !!}
                    </div>
                </section>
            </div>
        </div>
    </article>
@endsection
