@extends('layouts.portfolio')

@section('title', $profile['fullName'].' · '.$profile['headline'])
@section('description', $profile['fullName'].' · '.$profile['headline'].'. '.$profile['subheadline'].' '.$profile['availability']['mobility'])

@section('content')
    <div class="ha-home">
        <header class="ha-masthead" aria-labelledby="home-title">
            <div>
                <p class="ha-byline"><i aria-hidden="true"></i> {{ $profile['fullName'] }}</p>
                <h1 id="home-title">{{ $profile['headline'] }} <span aria-hidden="true">.</span></h1>
            </div>
            <div class="ha-intro">
                <p>{{ $profile['subheadline'] }}</p>
                <ul class="ha-availability" aria-label="Location and availability">
                    <li>{{ $profile['availability']['location'] }}</li>
                    <li>{{ $profile['availability']['remote'] }}</li>
                    <li>{{ $profile['availability']['relocation'] }}</li>
                </ul>
                <nav aria-label="Hiring and work samples">
                    <a class="ha-primary-link" href="/cv/#hiring-brief">
                        Read my CV <x-icon name="arrow-up-right" :size="15" />
                    </a>
                    <a href="#selected-work">
                        See selected work <x-icon name="arrow-down" :size="15" />
                    </a>
                    <a class="ha-mobile-contact" href="mailto:{{ $profile['contact']['email'] }}">
                        Email me <x-icon name="mail" :size="15" />
                    </a>
                </nav>
            </div>
        </header>

        <section class="ha-selected-work" id="selected-work" aria-labelledby="selected-work-heading">
            <h2 id="selected-work-heading">Selected work</h2>
            <ul>
                @foreach ($selectedWork as $work)
                    <li>
                        <h3>
                            <a href="{{ $work['href'] }}">
                                {{ $work['title'] }} <x-icon name="arrow-up-right" :size="17" />
                            </a>
                        </h3>
                        <p>{{ $work['summary'] }}</p>
                    </li>
                @endforeach
            </ul>
        </section>

        <section class="ha-code-sample" id="approval-debugger" aria-labelledby="approval-sample-title">
            <div>
                <h2 id="approval-sample-title">Laravel approval workflow and tests</h2>
                <p>
                    When two reviewers approve the same request, this Laravel endpoint saves one
                    approval and one audit event. The other reviewer receives a conflict response.
                </p>
            </div>
            <ul aria-label="Approval sample evidence">
                <li>
                    <a href="/developer/request-trace/">
                        Replay the recorded test <x-icon name="arrow-right" :size="15" />
                    </a>
                </li>
                <li>
                    <a href="{{ $approvalSource }}/app/ApproveRequest.php">
                        Read PHP source <x-icon name="arrow-up-right" :size="15" />
                    </a>
                </li>
                <li>
                    <a href="{{ $approvalSource }}/tests/ApprovalTest.php">
                        Read acceptance tests <x-icon name="arrow-up-right" :size="15" />
                    </a>
                </li>
                <li>
                    <a href="/developer/kharbout-approval-api.zip" download>
                        Download Laravel app and tests <x-icon name="download" :size="15" />
                    </a>
                </li>
            </ul>
        </section>

        @include('pages.partials.system-explorer', ['systems' => app(\App\Support\HomeExhibits::class)->all()])

        <section class="ha-workbench-link" id="featured-workflows" aria-labelledby="home-workbench-title">
            <div>
                <h2 id="home-workbench-title">Workbench</h2>
                <p>Explore more workflow demos, developer tools and reusable code.</p>
            </div>
            <a href="/workbench/">
                Explore the workbench <x-icon name="arrow-right" :size="15" />
            </a>
        </section>
    </div>
@endsection
