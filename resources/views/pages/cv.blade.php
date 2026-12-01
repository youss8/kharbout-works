@extends('layouts.portfolio')

@php
    $fullName = $profile['fullName'];
    $headline = $profile['headline'];
    $contact = $profile['contact'];
    $availability = $profile['availability'];
    $coreStack = $profile['coreStack'];
    $position = $profile['experience'][0];
    $degree = $profile['education'][0];
    $employer = $position['defaultOrgLabel'];
    $localized = static fn (string $english, string $german): string =>
        'dach ? '.\Illuminate\Support\Js::from($german).' : '.\Illuminate\Support\Js::from($english);
    $germanLocation = 'Aleppo, Syrien';
    $germanRemote = 'Remote-Arbeit aus Aleppo ab Februar 2027';
    $germanRelocation = 'Umzug nach Deutschland für Ende 2027 oder Anfang 2028 geplant';

    $stackRows = [
        ['Languages', 'Programmiersprachen', $coreStack['languages']],
        ['Backend & data', 'Backend und Datenbanken', $coreStack['backendAndData']],
        ['Frontend & UX', 'Frontend und UX', $coreStack['frontendAndUx']],
        ['Testing & tools', 'Tests und Werkzeuge', $coreStack['aiAndQuality']],
    ];
    $linkedin = parse_url($contact['linkedin']);
    $contacts = [
        [$contact['email'], 'mailto:'.$contact['email']],
        ['github.com/'.$contact['githubHandle'], $contact['github']],
        [str_replace('www.', '', $linkedin['host']).$linkedin['path'], $contact['linkedin']],
        [parse_url($contact['portfolioUrl'], PHP_URL_HOST), $contact['portfolioUrl']],
    ];
    $chapters = [
        ['hiring-brief', 'Hiring brief'],
        ['experience', 'Experience'],
        ['technical-stack', 'Technical stack'],
        ['education', 'Education'],
        ['languages', 'Languages'],
        ['leadership', 'Leadership'],
    ];
    $projectEvidence = [
        [...$selectedWork['tracking'], 'label' => 'Read the Tracking case study'],
        [...$selectedWork['hr'], 'label' => 'Read the HR case study'],
        [
            'title' => 'Laravel approval API',
            'summary' => 'Explore a reproducible test of concurrent approvals and request retries.',
            'label' => 'Open the replay and tests',
            'href' => '/developer/request-trace/',
        ],
    ];
    $germanHighlights = [
        'Tracking: Laravel-Backend, Routen, Registerkarten und automatisierte Tests für eine gemeinsame Anwendung entwickelt. Sie ersetzte Excel-Listen, E-Mails und mündliche Absprachen für knapp 20 Mitarbeitende aus Leitung, Finanzen, MEAL, Öffentlichkeitsarbeit und Projektteams.',
        'Personalverwaltung: Grundstruktur, Design und Bedienoberfläche vor der Einführung des RMS mitentwickelt. Fünf HR-Mitarbeitende und rund 50 weitere Mitarbeitende nutzten die Anwendung, die Abläufe für Verträge, Personaldaten und Urlaubsanträge erstmals digital abbildete.',
    ];
    $projectLinks = [
        ['Tracking case study', 'Fallstudie zu Tracking', $selectedWork['tracking']['href']],
        ['HR case study', 'Fallstudie zur Personalverwaltung', $selectedWork['hr']['href']],
    ];
    $germanLanguages = [
        'Arabic' => ['Arabisch', 'Muttersprache'],
        'English' => ['Englisch', 'C1 (EF SET)'],
        'German' => ['Deutsch', 'A1.2 (laufender Kurs), auf dem Weg zu B1'],
        'French' => ['Französisch', 'Grundkenntnisse'],
    ];
@endphp

@section('title', 'CV · '.$fullName)
@section('description', $fullName.' · '.$headline.'. English and German CV, Tracking case study, and Laravel work samples.')

@push('styles')
    @include('pages.partials.cv-styles')
@endpush

@section('content')
    <div class="cv-page" x-data="{ dach: false, employer: {{ \Illuminate\Support\Js::from($employer) }} }">
        <div class="cv-reader">
            @include('pages.partials.cv-rail')

            <article class="cv-sheet" lang="en" x-bind:lang="dach ? 'de' : 'en'" aria-labelledby="cv-name">
                <header class="cv-masthead">
                    <div>
                        <p class="cv-kicker" x-text="{{ $localized('Curriculum vitae', 'Lebenslauf') }}">
                            Curriculum vitae
                        </p>
                        <h1 id="cv-name">{{ $fullName }}</h1>
                        <p class="cv-headline">{{ $headline }}</p>
                        <div class="cv-mobility">
                            <p x-text="{{ $localized($availability['remote'], $germanRemote) }}">
                                {{ $availability['remote'] }}
                            </p>
                            <p x-text="{{ $localized($availability['relocation'], $germanRelocation) }}">
                                {{ $availability['relocation'] }}
                            </p>
                        </div>
                        <address class="cv-contacts">
                            <span x-text="{{ $localized($availability['location'], $germanLocation) }}">
                                {{ $availability['location'] }}
                            </span>
                            @foreach ($contacts as [$label, $href])
                                <a href="{{ $href }}">{{ $label }}</a>
                            @endforeach
                        </address>
                    </div>
                    @if (is_file(public_path('photo.jpg')))
                        <div class="cv-portrait" x-show="dach" x-cloak>
                            <img src="{{ asset('photo.jpg') }}" alt="{{ $fullName }}" width="96" height="116">
                        </div>
                    @endif
                </header>

                <section class="cv-brief no-print" id="hiring-brief" aria-labelledby="brief-title" tabindex="-1" lang="en">
                    <div class="cv-brief-header">
                        <h2 id="brief-title">Hiring brief</h2>
                        <nav aria-label="Download public CV">
                            <a href="/cv-international.pdf" download>English CV (PDF)</a>
                            <a href="/cv-dach.pdf" download lang="de" hreflang="de">Deutscher Lebenslauf (PDF)</a>
                        </nav>
                    </div>
                    <ul>
                        @foreach ($projectEvidence as $evidence)
                            <li>
                                <h3>{{ $evidence['title'] }}</h3>
                                <p>{{ $evidence['summary'] }}</p>
                                <a href="{{ $evidence['href'] }}">
                                    {{ $evidence['label'] }} <span aria-hidden="true">↗</span>
                                </a>
                            </li>
                        @endforeach
                    </ul>
                </section>

                <div class="cv-toolbar no-print" aria-label="CV settings" lang="en" x-cloak>
                    <fieldset class="cv-fieldset">
                        <legend>CV language</legend>
                        <div class="cv-formats">
                            <button type="button" aria-pressed="true" x-bind:aria-pressed="!dach" x-on:click="dach = false">
                                English / International
                            </button>
                            <button type="button" aria-pressed="false" x-bind:aria-pressed="dach" x-on:click="dach = true" lang="de">
                                Deutsch / DACH
                            </button>
                        </div>
                    </fieldset>
                    <label class="cv-employer-setting" for="cv-employer">
                        Employer for private PDF
                        <input id="cv-employer" name="cv-employer" type="text" autocomplete="off" value="{{ $employer }}" x-model="employer">
                    </label>
                    <button type="button" class="cv-print" x-on:click="window.print()">
                        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round">
                            <path d="M7 8V3h10v5M7 17H4V8h16v9h-3" />
                            <path d="M7 14h10v7H7zM16 11h1" />
                        </svg>
                        Print / Save PDF
                    </button>
                </div>

                <section class="cv-section cv-experience" id="experience" tabindex="-1">
                    <h2 x-text="{{ $localized('Professional experience', 'Berufserfahrung') }}">
                        Professional experience
                    </h2>
                    <div>
                        <p class="cv-period" x-text="{{ $localized($position['period'], 'Nov. 2024 – heute (geplantes Ende: Jan. 2027)') }}">
                            {{ $position['period'] }}
                        </p>
                        <h3 x-text="{{ $localized($position['role'], 'Full-Stack-Webentwickler und Spezialist für IT-Systeme') }}">
                            {{ $position['role'] }}
                        </h3>
                        <p class="cv-employer" x-text="employer.trim() || {{ \Illuminate\Support\Js::from($employer) }}">
                            {{ $employer }}
                        </p>
                        <p class="cv-job-location" x-text="{{ $localized($position['location'], $germanLocation) }}">
                            {{ $position['location'] }}
                        </p>
                        <ul class="cv-projects">
                            @foreach ($position['highlights'] as $index => $highlight)
                                <li x-text="{{ $localized($highlight, $germanHighlights[$index] ?? $highlight) }}">
                                    {{ $highlight }}
                                </li>
                            @endforeach
                        </ul>
                        <ul class="cv-project-links" aria-label="Project case studies" x-bind:aria-label="{{ $localized('Project case studies', 'Fallstudien') }}">
                            @foreach ($projectLinks as [$english, $german, $href])
                                <li>
                                    <a href="{{ rtrim($contact['portfolioUrl'], '/').$href }}" x-text="{{ $localized($english, $german) }}">
                                        {{ $english }}
                                    </a>
                                </li>
                            @endforeach
                        </ul>
                    </div>
                </section>

                <section class="cv-section" id="technical-stack" tabindex="-1">
                    <h2 x-text="{{ $localized('Technical skills', 'Technische Kenntnisse') }}">Technical skills</h2>
                    <dl class="cv-stack">
                        @foreach ($stackRows as [$english, $german, $tools])
                            <div>
                                <dt x-text="{{ $localized($english, $german) }}">{{ $english }}</dt>
                                <dd>{{ implode(' · ', $tools) }}</dd>
                            </div>
                        @endforeach
                    </dl>
                </section>

                <section class="cv-section" id="education" tabindex="-1">
                    <h2 x-text="{{ $localized('Education', 'Ausbildung') }}">Education</h2>
                    <div>
                        <p>
                            <strong lang="en">{{ $degree['degree'] }}</strong> ·
                            <span x-text="{{ $localized($degree['institution'], 'Universität Aleppo') }}">{{ $degree['institution'] }}</span> ·
                            <span x-text="{{ $localized($degree['details'], 'September 2025 · Fünfjähriges Studium') }}">{{ $degree['details'] }}</span>
                        </p>
                    </div>
                </section>

                <section class="cv-section" id="languages" tabindex="-1">
                    <h2 x-text="{{ $localized('Languages', 'Sprachen') }}">Languages</h2>
                    <dl class="cv-languages">
                        @foreach ($profile['languages'] as ['name' => $name, 'level' => $level])
                            @php([$translatedName, $translatedLevel] = $germanLanguages[$name] ?? [$name, $level])
                            <div>
                                <dt x-text="{{ $localized($name, $translatedName) }}">{{ $name }}</dt>
                                <dd>
                                    @if ($name === 'English')
                                        <a href="{{ $contact['englishCertificateUrl'] }}" x-text="{{ $localized($level, $translatedLevel) }}">{{ $level }}</a>
                                    @else
                                        <span x-text="{{ $localized($level, $translatedLevel) }}">{{ $level }}</span>
                                    @endif
                                </dd>
                            </div>
                        @endforeach
                    </dl>
                </section>

                <section class="cv-section cv-leadership" id="leadership" tabindex="-1">
                    <h2 x-text="{{ $localized('Volunteering', 'Ehrenamt') }}">Volunteering</h2>
                    <p x-text="{{ $localized($profile['leadership']['sections'][0], 'Seit 2015 ehrenamtliche Jugendarbeit bei den Pfadfindern und Leitung von Workshops.') }}">
                        {{ $profile['leadership']['sections'][0] }}
                    </p>
                </section>
            </article>
        </div>
    </div>
@endsection
