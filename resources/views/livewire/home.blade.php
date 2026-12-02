{{--
    The home page, following docs/design/redesign/index.html section by section.

    This whole view is the Livewire component, and only the approval race is live. src/lib/kw splits
    the headline, fills the thesis, reveals sections and restores reader marks by rewriting the DOM,
    so every static section carries wire:ignore and keeps that work through a round trip. Elements
    whose own attributes the scripts set while their children stay live carry wire:ignore.self.
    Links use plain href (no wire:navigate) because initKw runs once per full page load.
--}}
<div>
    {{-- M5 · The hero is pinned, and the work sheet slides over it. --}}
    <div class="kw-pinwrap" wire:ignore>
        <div class="kw-pin">
            <section class="kw-wrap kw-hero2" aria-labelledby="hero-h">
                <div class="kw-hero2__grid">
                    <div class="kw-stack" style="--space: var(--kw-s5)">
                        <p class="kw-eyebrow" data-enter style="--d: 0" data-de="{{ $profile['fullName'] }} · TALL-Stack-Entwickler">{{ $profile['fullName'] }} · TALL stack developer</p>
                        <h1 class="kw-hero-title" id="hero-h" data-split data-de='<span class="kw-mark" data-draw>TALL-Stack-Entwickler</span> für operative Teams'><span class="kw-mark" data-draw>TALL stack</span> developer for operations teams</h1>
                        <p class="kw-lead" data-enter style="--d: 500" data-de="Bei Hope Center habe ich Projektsteuerung, Fördermittel und Personalakten aus Tabellen und E-Mails in gemeinsame Webanwendungen überführt, die Finanz-, Projekt- und HR-Teams täglich nutzen.">At Hope Center I moved project tracking, funding and staff records off spreadsheets and email, into shared web apps used every day by finance, project and HR teams.</p>
                        {{-- U1 · Two doors: the fast path and the full story --}}
                        <div class="kw-cluster" data-enter style="--d: 650">
                            <button class="kw-btn kw-btn--primary" type="button" data-open-brief aria-haspopup="dialog" data-de="Die 60-Sekunden-Version">The 60-second version</button>
                            <a class="kw-btn kw-btn--secondary" href="#work" data-de='Die ganze Geschichte <span class="kw-arrow" aria-hidden="true">↓</span>'>Read the full story <span class="kw-arrow" aria-hidden="true">↓</span></a>
                        </div>
                        {{-- The four parts of the stack, spelled out. It follows the doors so they stay in the first screen on a phone. --}}
                        <ul class="kw-tall" data-enter style="--d: 750" aria-label="The TALL stack" data-de-label="Der TALL-Stack">
                            <li><span class="kw-tall__letter" aria-hidden="true">T</span>Tailwind CSS 4</li>
                            <li><span class="kw-tall__letter" aria-hidden="true">A</span>Alpine.js 3</li>
                            <li><span class="kw-tall__letter" aria-hidden="true">L</span>Laravel 13</li>
                            <li><span class="kw-tall__letter" aria-hidden="true">L</span>Livewire 4</li>
                        </ul>
                    </div>

                    {{-- Real screens of the three systems. The first shows without scripts; src/lib/kw/showcase.ts adds the switcher. --}}
                    <div class="kw-showcase kw-hero2__card" data-showcase role="group" aria-label="Three systems I built, shown as real screens" data-de-label="Drei Systeme, die ich gebaut habe, als echte Bildschirmansichten">
                        <div class="kw-showcase__stage">
                            <x-kw.screen class="kw-showcase__panel" data-showcase-panel="tracking" data-active :eager="true" src="/screens/funding-flow.jpg" focus="30%" url="kharbout-works / systems / funding-flow" alt="The funding flow demo: money flowing from donors to projects by currency, with agreement health">
                                <a class="kw-showcase__title" href="/systems/03-portfolio-kpi-engine/" data-de="Projekt-, Spender- und Fördermittelverwaltung">Project, donor and funding tracking</a>
                                <span data-de="Ersetzte Tabellen, E-Mails und mündliche Übergaben für fast 20 Personen in fünf Teams.">Replaced spreadsheets, email and verbal handoffs for nearly 20 people across five teams.</span>
                            </x-kw.screen>
                            <x-kw.screen class="kw-showcase__panel" data-showcase-panel="it" src="/screens/estate.jpg" focus="24%" url="kharbout-works / systems / endpoint-estate" alt="The endpoint estate demo: branch devices with health and patch status">
                                <a class="kw-showcase__title" href="/systems/01-it-ops-helpdesk/" data-de="IT-Betrieb und Asset-Helpdesk">IT operations and asset helpdesk</a>
                                <span data-de="Ein zentrales System für rund 900–1.000 Geräte und ~150 Mitarbeitende – architektonisch geprüft und mit Tests abgesichert.">One system of record designed for ~900–1,000 assets and ~150 staff, architecture-verified and covered by tests.</span>
                            </x-kw.screen>
                            <x-kw.screen class="kw-showcase__panel" data-showcase-panel="hr" src="/screens/attendance.jpg" focus="28%" url="kharbout-works / systems / attendance" alt="The attendance month demo: a calendar of punches with exceptions to resolve before the month is locked">
                                <a class="kw-showcase__title" href="/systems/02-hr-lifecycle-crm/" data-de="HR-Lebenszyklus-Plattform">HR lifecycle platform</a>
                                <span data-de="Verträge, Personalakten und Urlaub vom Papier in die Software geholt – für 5 HR-Mitarbeitende und rund 50 Beschäftigte.">Moved contracts, employee records and leave off paper for 5 HR staff and about 50 employees.</span>
                            </x-kw.screen>
                        </div>
                        <div class="kw-showcase__bar">
                            <div class="kw-seg" role="group" aria-label="Choose a system" data-de-label="System auswählen" data-showcase-tabs hidden>
                                <button type="button" data-showcase-show="tracking" aria-pressed="true">Tracking</button>
                                <button type="button" data-showcase-show="it" aria-pressed="false" data-de="IT-Helpdesk">IT helpdesk</button>
                                <button type="button" data-showcase-show="hr" aria-pressed="false">HR</button>
                            </div>
                            <x-kw.evidence kind="synthetic" de="Demo-Ansichten mit synthetischen Daten">Demo screens, synthetic data</x-kw.evidence>
                        </div>
                    </div>
                </div>

                <div class="kw-stack" style="--space: var(--kw-s5); --d: 800" data-enter>
                    <dl class="kw-facts" aria-label="Availability" data-de-label="Verfügbarkeit">
                        <div><dt data-de="Verfügbar">Available</dt><dd data-de="Remote ab Februar 2027">{{ $profile['remote'] }}</dd></div>
                        <div><dt data-de="Umzug">Relocation</dt><dd data-de="Deutschland, Ende 2027 oder Anfang 2028">{{ $profile['relocation'] }}</dd></div>
                        <div><dt>Stack</dt><dd>PHP, Laravel 13, Livewire 4, Alpine, MySQL</dd></div>
                        <div><dt data-de="Sprachen">Languages</dt><dd data-de="Arabisch Muttersprache · Englisch C1 · Deutsch A1.2 → B1">Arabic native · English C1 · German A1.2 → B1</dd></div>
                    </dl>
                    <a class="kw-scrollcue" href="#work"><span aria-hidden="true"></span><em style="font-style:normal" data-de="Weiter zu den Projekten">Scroll to read the work</em></a>
                </div>
            </section>
        </div>

        {{-- Sheet: the work as a folder stack (M6), each file showing the real product (U3) and leading with its outcome (U4) --}}
        <section class="kw-sheet" id="work" aria-labelledby="work-h">
            <div class="kw-wrap kw-section">
                <div class="kw-sechead">
                    <div>
                        <p class="kw-eyebrow" data-de="Ausgewählte Arbeit · drei Fallakten">Selected work · three case files</p>
                        <h2 id="work-h" data-de="Systeme, mit denen eine echte Organisation arbeitet">Systems a real organisation ran on</h2>
                        <p data-de="Was ich verantwortet habe, das schwierigste Problem und eine Demo mit synthetischen Daten. Öffnen Sie eine Akte für die ganze Fallstudie.">What I owned, the hardest problem and a demo you can run with synthetic data. Open a file to read the full case study.</p>
                    </div>
                    <a class="kw-btn kw-btn--ghost" href="/systems/" data-de='Alle drei vergleichen <span class="kw-arrow" aria-hidden="true">→</span>'>Compare all three <span class="kw-arrow" aria-hidden="true">→</span></a>
                </div>

                <div class="kw-stack-cards">
                    <x-kw.case-file
                        eyebrow="SYS-03 · Hope Center · in daily use"
                        eyebrow-de="SYS-03 · Hope Center · im täglichen Einsatz"
                        title="Project, donor and funding tracking"
                        title-de="Projekt-, Spender- und Fördermittelverwaltung"
                        href="/systems/03-portfolio-kpi-engine/"
                        outcome="Replaced spreadsheets, email and verbal handoffs for nearly 20 people across five teams."
                        outcome-de="Ersetzte Tabellen, E-Mails und mündliche Übergaben für fast 20 Personen in fünf Teams."
                    >
                        <x-slot:badge><x-kw.evidence kind="tested" de="Lauffähige Demo">Runnable demo</x-kw.evidence></x-slot:badge>
                        <x-slot:facts>
                            <div><dt data-de="Anteil">Ownership</dt><dd data-de='<span data-count="80" data-prefix="≈" data-suffix=" %">≈80 %</span> der Kernfunktionen'><span data-count="80" data-prefix="≈" data-suffix="%">≈80%</span> of core features</dd></div>
                            <div><dt data-de="Rolle">Role</dt><dd data-de="Lead Full-Stack-Entwickler">Lead full-stack developer</dd></div>
                            <div><dt data-de="Team">Team</dt><dd data-de="3 Entwickler">3 developers</dd></div>
                            <div><dt data-de="Schwierigstes Problem">Hardest problem</dt><dd data-de="Eine gepoolte Kennzahl, in PHP und SQL identisch berechnet">A pooled ratio calculated identically in PHP and SQL</dd></div>
                        </x-slot:facts>
                        <div class="kw-card__foot"><span class="kw-tag">PHP 8.5</span><span class="kw-tag">Laravel 13</span><span class="kw-tag">Livewire 4</span><span class="kw-tag">MySQL</span></div>
                        <x-slot:screen>
                            <x-kw.screen src="/screens/kpi-cockpit.jpg" focus="22%" url="kharbout-works / systems / kpi-cockpit" alt="The KPI cockpit demo: pooled and site-average retention for each site, with the rows behind each rate" />
                        </x-slot:screen>
                    </x-kw.case-file>

                    <x-kw.case-file
                        eyebrow="SYS-02 · Hope Center · in daily use"
                        eyebrow-de="SYS-02 · Hope Center · im täglichen Einsatz"
                        title="HR lifecycle platform"
                        title-de="HR-Lebenszyklus-Plattform"
                        href="/systems/02-hr-lifecycle-crm/"
                        outcome="Moved contracts, employee records and leave off paper for 5 HR staff and about 50 employees."
                        outcome-de="Verträge, Personalakten und Urlaub vom Papier in die Software geholt – für 5 HR-Mitarbeitende und rund 50 Beschäftigte."
                    >
                        <x-slot:badge><x-kw.evidence kind="tested" de="Lauffähige Demo">Runnable demo</x-kw.evidence></x-slot:badge>
                        <x-slot:facts>
                            <div><dt data-de="Rolle">Role</dt><dd data-de="HR-Kern- und UX-Entwickler">HR core and UX contributor</dd></div>
                            <div><dt data-de="Team">Team</dt><dd data-de='<span data-count="3">3</span> Entwickler'><span data-count="3">3</span> developers</dd></div>
                            <div><dt data-de="Genutzt von">Used by</dt><dd data-de='5 HR-Mitarbeitende, rund <span data-count="50">50</span> Beschäftigte'>5 HR staff, about <span data-count="50">50</span> employees</dd></div>
                            <div><dt data-de="Schwierigstes Problem">Hardest problem</dt><dd data-de="Unterschriebene Vertragsbedingungen, die spätere Änderungen überstehen">Signed contract terms that survive later changes</dd></div>
                        </x-slot:facts>
                        <div class="kw-card__foot"><span class="kw-tag">Laravel 13</span><span class="kw-tag">Livewire 4</span><span class="kw-tag">Alpine.js</span><span class="kw-tag">MySQL</span></div>
                        <x-slot:screen>
                            <x-kw.screen src="/screens/leave-engine.jpg" focus="30%" url="kharbout-works / systems / leave-desk" alt="The leave desk demo: leave balances, the request composer with a day-by-day quote, and the decision timeline" />
                        </x-slot:screen>
                    </x-kw.case-file>

                    <x-kw.case-file
                        eyebrow="SYS-01 · Solo build"
                        eyebrow-de="SYS-01 · Alleinentwicklung"
                        title="IT operations and asset helpdesk"
                        title-de="IT-Betrieb und Asset-Helpdesk"
                        href="/systems/01-it-ops-helpdesk/"
                        outcome="One system of record designed for ~900–1,000 assets and ~150 staff, architecture-verified and covered by tests."
                        outcome-de="Ein zentrales System für rund 900–1.000 Geräte und ~150 Mitarbeitende – architektonisch geprüft und mit Tests abgesichert."
                    >
                        <x-slot:badge><span class="kw-pill kw-pill--wait" data-de="Vor dem Rollout angehalten">Held from live rollout</span></x-slot:badge>
                        <x-slot:facts>
                            <div><dt data-de="Anteil">Ownership</dt><dd data-de='<span data-count="100" data-suffix=" %">100 %</span> allein'><span data-count="100" data-suffix="%">100%</span> solo</dd></div>
                            <div><dt data-de="Rolle">Role</dt><dd data-de="Architekt und alleiniger Entwickler">Architect and sole builder</dd></div>
                            <div><dt data-de="Status">Status</dt><dd data-de="Vom Management vor dem Flotten-Rollout angehalten">Held by management before fleet rollout</dd></div>
                            <div><dt data-de="Schwierigstes Problem">Hardest problem</dt><dd data-de="Ein Trigger erfasst jede Feldänderung in zwölf Registern">One trigger captures every field change across twelve registers</dd></div>
                        </x-slot:facts>
                        <div class="kw-card__foot"><span class="kw-tag">TypeScript</span><span class="kw-tag">React 19</span><span class="kw-tag">PostgreSQL</span></div>
                        <x-slot:screen>
                            <x-kw.screen src="/screens/service-desk.jpg" focus="26%" url="kharbout-works / systems / service-desk" alt="The service desk demo: an SLA-ordered queue of tickets with priority and time remaining" />
                        </x-slot:screen>
                    </x-kw.case-file>
                </div>
            </div>
        </section>
    </div>

    {{-- U2 · M14 · The thesis fills in as you read it --}}
    <x-kw.thesis
        wire:ignore
        eyebrow="What I do"
        eyebrow-de="Was ich mache"
        text-de='Ich verwandle Tabellen, E-Mails und mündliche Übergaben in <span class="kw-thesis__key">Systeme, denen Menschen vertrauen</span> – und belege das mit <span class="kw-thesis__key">Tests für die Fälle, an denen Software sonst scheitert</span>.'
    >I turn spreadsheets, email and verbal handoffs into <span class="kw-thesis__key">systems people trust</span>, and I prove it with <span class="kw-thesis__key">tests for the cases that usually break them</span>.</x-kw.thesis>

    {{-- M8 · Proof, told line by line. The last step holds the live race. --}}
    <section class="kw-section" aria-labelledby="proof-h">
        <div class="kw-wrap">
            <div class="kw-sechead" wire:ignore>
                <div>
                    <p class="kw-eyebrow" data-de="Lauffähiger Beweis · ApproveRequest.php">Proof you can run · ApproveRequest.php</p>
                    <h2 id="proof-h" data-de="Zwei Prüfer klicken in derselben Sekunde auf „Freigeben“">Two reviewers press Approve at the same second</h2>
                    <p data-de="Scrollen Sie durch den echten Laravel-Code. Eine Freigabe wird gespeichert, ein Audit-Ereignis geschrieben, und der zweite Prüfer erhält 409 Conflict statt eines stillen Überschreibens.">Scroll through the real Laravel code. One approval is saved, one audit event is written, and the second reviewer gets a 409 Conflict instead of a silent overwrite.</p>
                </div>
            </div>
            <x-kw.proof-story :path="$source" :lines="$sourceLines">
                <x-slot:action><a class="kw-btn kw-btn--ghost kw-btn--sm" href="/developer/request-trace/" data-de='Abspielen <span class="kw-arrow" aria-hidden="true">→</span>'>Replay <span class="kw-arrow" aria-hidden="true">→</span></a></x-slot:action>
                <li class="kw-story__step" data-lines="15" wire:ignore><span class="kw-story__lines" data-de="Zeile 15">Line 15</span><h3 data-de="Nur Prüfer kommen hinein">Only reviewers get in</h3><p class="kw-muted" data-de="Die Aktion weist alle ab, die keine Prüfer sind, bevor sie die Datenbank berührt.">The action refuses anyone who isn’t a reviewer before it touches the database.</p></li>
                <li class="kw-story__step" data-lines="17,21-26" wire:ignore><span class="kw-story__lines" data-de="Zeilen 17–26">Lines 17–26</span><h3 data-de="Zuerst den Anfrage-Schlüssel reservieren">Reserve the request key first</h3><p class="kw-muted" data-de="Jeder Klick trägt einen Idempotenz-Schlüssel. Weil er innerhalb der Transaktion reserviert wird, reihen sich gleichzeitige Schreibvorgänge hintereinander ein.">Each click carries an idempotency key. Reserving it inside the transaction makes concurrent writes queue behind each other.</p></li>
                <li class="kw-story__step" data-lines="28-33" wire:ignore><span class="kw-story__lines" data-de="Zeilen 28–33">Lines 28–33</span><h3 data-de="Zuständigkeit und Urheberschaft prüfen">Check scope and authorship</h3><p class="kw-muted" data-de="Die Anfrage muss zur Filiale des Prüfers gehören, und niemand darf die eigene Anfrage freigeben.">The request must be in the reviewer’s branch, and authors can’t approve their own work.</p></li>
                <li class="kw-story__step" data-lines="35-47" wire:ignore><span class="kw-story__lines" data-de="Zeilen 35–47">Lines 35–47</span><h3 data-de="Ein Retry liefert die gespeicherte Antwort">A retry replays, it doesn’t repeat</h3><p class="kw-muted" data-de="Geht die Antwort verloren und der Browser sendet erneut, kommt die gespeicherte Antwort mit dem Header &lt;code&gt;Idempotency-Replayed&lt;/code&gt; zurück.">If the response was lost and the browser retries, the stored answer is returned with an <code>Idempotency-Replayed</code> header.</p></li>
                <li class="kw-story__step" data-lines="49-53" wire:ignore><span class="kw-story__lines" data-de="Zeilen 49–53">Lines 49–53</span><h3 data-de="Nur ein Update kann greifen">Only one update can match</h3><p class="kw-muted" data-de="Das Update verlangt den Status &lt;code&gt;in_review&lt;/code&gt; und die Version, die der Prüfer gesehen hat. Der erste Schreibvorgang erhöht die Version, also findet der zweite keine Zeile mehr.">The update requires state <code>in_review</code> and the version the reviewer saw. The first writer bumps the version, so the second finds no row.</p></li>
                <li class="kw-story__step" data-lines="55-65" wire:ignore><span class="kw-story__lines" data-de="Zeilen 55–65">Lines 55–65</span><h3 data-de="Der Gewinner schreibt ein Audit-Ereignis">The winner writes one audit event</h3><p class="kw-muted" data-de="Freigabe und Ereignis werden gemeinsam festgeschrieben, von Version zu Version.">The approval and its event commit together, from version to version.</p></li>
                <li class="kw-story__step" data-lines="66-78" wire:ignore.self>
                    <span class="kw-story__lines" data-de="Zeilen 66–78" wire:ignore>Lines 66–78</span>
                    <h3 data-de="Der zweite Prüfer erhält 409" wire:ignore>The second reviewer gets 409</h3>
                    <p class="kw-muted" data-de="Er sieht &lt;code&gt;stale_version&lt;/code&gt; und den aktuellen Status. Probieren Sie es aus:" wire:ignore>They see <code>stale_version</code> and the current state. Try it:</p>
                    {{-- Live: Home::approve() answers each lane. The reveal classes on this element survive (wire:ignore.self). --}}
                    <div class="kw-race" data-race wire:ignore.self>
                        <div class="kw-race__lanes">
                            @foreach (['a' => ['Reviewer A', 'Prüfer A'], 'b' => ['Reviewer B', 'Prüfer B']] as $lane => [$reviewer, $reviewerDe])
                                <div class="kw-race__lane">
                                    <strong data-de="{{ $reviewerDe }}">{{ $reviewer }}</strong>
                                    <button class="kw-btn kw-btn--secondary kw-btn--sm" type="button" data-lane="{{ $lane }}" data-de="v1 freigeben" wire:click="approve('{{ $lane }}')" @disabled(isset($raceResults[$lane]))>Approve v1</button>
                                    @isset($raceResults[$lane])
                                        <p class="kw-race__out" data-out="{{ $lane }}" data-status="{{ $raceResults[$lane]['status'] }}" aria-live="polite">{{ $raceResults[$lane]['text'] }}</p>
                                    @else
                                        <p class="kw-race__out" data-out="{{ $lane }}" aria-live="polite" data-de="Wartet">Waiting</p>
                                    @endisset
                                </div>
                            @endforeach
                        </div>
                        <div class="kw-cluster"><x-kw.evidence kind="recorded" de="Entspricht dem aufgezeichneten Test">Matches the recorded test</x-kw.evidence><button class="kw-btn kw-btn--ghost kw-btn--sm" type="button" data-race-reset data-de="Zurücksetzen" wire:click="resetRace">Reset</button></div>
                    </div>
                </li>
            </x-kw.proof-story>
            <div class="kw-cluster" style="margin-block-start: var(--kw-s7)" wire:ignore>
                <a class="kw-btn kw-btn--primary" href="/developer/request-trace/" data-de="Aufgezeichneten Lauf abspielen">Replay the recorded run</a>
                <a class="kw-btn kw-btn--secondary" href="/developer/kharbout-approval-api.zip" download data-de='App und Tests herunterladen <span class="kw-arrow" aria-hidden="true">↓</span>'>Download the app and tests <span class="kw-arrow" aria-hidden="true">↓</span></a>
                <a class="kw-btn kw-btn--ghost" href="{{ $approvalSource }}/app/ApproveRequest.php" data-de='PHP-Quellcode lesen <span class="kw-arrow" aria-hidden="true">↗</span>'>Read the PHP source <span class="kw-arrow" aria-hidden="true">↗</span></a>
                <a class="kw-btn kw-btn--ghost" href="{{ $approvalSource }}/tests/ApprovalTest.php" data-de='Abnahmetests lesen <span class="kw-arrow" aria-hidden="true">↗</span>'>Read the acceptance tests <span class="kw-arrow" aria-hidden="true">↗</span></a>
                <p class="kw-small" data-de="PHP 8.4 und PDO SQLite. Erst &lt;code&gt;composer install&lt;/code&gt;, dann &lt;code&gt;composer test&lt;/code&gt;.">PHP 8.4 and PDO SQLite. Run <code>composer install</code>, then <code>composer test</code>.</p>
            </div>
        </div>
    </section>

    {{-- How I work --}}
    <section class="kw-section kw-section--band" aria-labelledby="how-h" wire:ignore>
        <div class="kw-wrap">
            <div class="kw-sechead"><div><p class="kw-eyebrow" data-de="Wie ich arbeite">How I work</p><h2 id="how-h" data-de="Was ein Team bekommt, wenn es mich einstellt">What a team gets when they hire me</h2></div></div>
            <ul class="kw-principles" role="list">
                <li><h3 data-de="Regeln, die in jeder Oberfläche gelten">Rules that hold across interfaces</h3><p class="kw-muted" data-de="Ich modelliere Daten- und Workflow-Regeln einmal, damit Oberfläche, Hintergrundjobs und Berichte dieselbe Entscheidung treffen.">I model data and workflow rules once, so the interface, background jobs and reports all make the same decision.</p></li>
                <li><h3 data-de="Abläufe, denen alle folgen können">Workflows everyone can follow</h3><p class="kw-muted" data-de="Aus Übergaben, die über Dokumente, E-Mails und Tabellen verstreut sind, mache ich sichtbare Schritte mit klarer Verantwortung.">I turn handoffs spread across documents, email and spreadsheets into visible steps, each with a clear owner.</p></li>
                <li><h3 data-de="Tests für die Fälle, die zählen">Tests for the cases that matter</h3><p class="kw-muted" data-de="Berechtigungen, gleichzeitige Anfragen, Wiederholungen und Berichtssummen werden automatisch geprüft, bevor sie Nutzer erreichen.">Permissions, concurrent requests, retries and reporting totals get automated checks before they reach a user.</p></li>
            </ul>
        </div>
    </section>

    {{-- M7 · The road to Germany --}}
    <x-kw.journey heading-id="road-h" wire:ignore>
        <x-slot:head>
            <div><p class="kw-eyebrow" data-de="Der Weg bisher · Aleppo → Deutschland">The road so far · Aleppo → Germany</p><h2 id="road-h" data-de="Vom Pfadfinderleiter zu Ihrem Team 2027">From scout leader to your team in 2027</h2></div>
            <a class="kw-btn kw-btn--ghost" href="/cv/" data-de='Ganzer Lebenslauf <span class="kw-arrow" aria-hidden="true">→</span>'>Full CV <span class="kw-arrow" aria-hidden="true">→</span></a>
        </x-slot:head>
        <li class="kw-journey__stop" data-state="done"><span class="kw-journey__where">Aleppo</span><span class="kw-journey__when">2015</span><h3 data-de="Pfadfinder-Jugendleiter">Scout youth leader</h3><p class="kw-small" data-de="Mentoring für junge Menschen und Leitung von Trainings-Workshops. Bis heute.">Mentoring young people and leading training workshops. Still going.</p></li>
        <li class="kw-journey__stop" data-state="now"><span class="kw-journey__where">Hope Center, Aleppo</span><span class="kw-journey__when">2024</span><h3 data-de="Full-Stack-Entwickler &amp; IT-Systeme">Full-stack developer &amp; IT systems</h3><p class="kw-small" data-de="November 2024 bis Januar 2027. Projekt- und HR-Systeme im täglichen Einsatz.">November 2024 to January 2027. Tracking and HR systems in daily use.</p></li>
        <li class="kw-journey__stop" data-state="done"><span class="kw-journey__where" data-de="Universität Aleppo">University of Aleppo</span><span class="kw-journey__when">2025</span><h3 data-de="Ingenieur der Informatik">Computer Science Engineer</h3><p class="kw-small" data-de="Fünfjähriges Studium, abgeschlossen im September 2025.">Five-year degree, completed September 2025.</p></li>
        <li class="kw-journey__stop" data-state="next"><span class="kw-journey__where">Remote</span><span class="kw-journey__when">2027</span><h3 data-de="Verfügbar ab Februar">Available from February</h3><p class="kw-small" data-de="Offen für Remote-Stellen mit Laravel und Livewire.">Open to remote Laravel and Livewire roles.</p></li>
        <li class="kw-journey__stop" data-state="next"><span class="kw-journey__where" data-de="Deutschland">Germany</span><span class="kw-journey__when">2027/28</span><h3 data-de="Umzug">Relocating</h3><p class="kw-small" data-de="Geplant für Ende 2027 oder Anfang 2028. Deutsch auf A1.2, Ziel B1.">Targeting late 2027 or early 2028. German at A1.2, studying toward B1.</p></li>
    </x-kw.journey>

    {{-- Toolbox doors --}}
    <section class="kw-section" aria-labelledby="tools-h" wire:ignore>
        <div class="kw-wrap">
            <div class="kw-sechead">
                <div><p class="kw-eyebrow">Toolbox</p><h2 id="tools-h" data-de="Code und Werkzeuge zum Mitnehmen">Code and tools you can take with you</h2><p data-de="Alles ist frei kopierbar, und jedes Element zeigt, wie weit es getestet ist.">Everything is free to copy, and every item says how far it has been tested.</p></div>
                <a class="kw-btn kw-btn--ghost" href="/workbench/" data-de='Alle sechs Gruppen <span class="kw-arrow" aria-hidden="true">→</span>'>All six groups <span class="kw-arrow" aria-hidden="true">→</span></a>
            </div>
            <div class="kw-cards" style="--min: 17rem">
                <div class="kw-door"><div class="kw-door__head"><h3 data-de="Wiederverwendbarer Code">Reusable code</h3><span class="kw-door__count"><span data-count="20">20</span> kits</span></div><p class="kw-small" data-de="Interface-Muster aus echten Systemen, in Alpine, React und Livewire.">Interface patterns from real systems, in Alpine, React and Livewire.</p><ul><li><a href="/vault/" data-de='Den Vault durchsuchen <span aria-hidden="true">→</span>'>Browse the Vault <span aria-hidden="true">→</span></a></li><li><a href="/vault/#status-gate-lifecycle" data-de='Lifecycle-Stepper und Status-Gate <span aria-hidden="true">→</span>'>Lifecycle stepper and status gate <span aria-hidden="true">→</span></a></li></ul></div>
                <div class="kw-door"><div class="kw-door__head"><h3 data-de="Entwickler-Tools">Developer tools</h3><span class="kw-door__count"><span data-count="5">5</span> tools</span></div><p class="kw-small" data-de="Requests abspielen, Workflow-Änderungen vergleichen und SQL-Ergebnisse prüfen.">Replay requests, compare workflow changes and check SQL results.</p><ul><li><a href="/developer/request-trace/" data-de='Einen Freigabe-Wettlauf abspielen <span aria-hidden="true">→</span>'>Replay an approval race <span aria-hidden="true">→</span></a></li><li><a href="/developer/csv-test-packs/" data-de='Ein CSV-Testpaket bauen <span aria-hidden="true">→</span>'>Build a CSV test pack <span aria-hidden="true">→</span></a></li></ul></div>
                <div class="kw-door"><div class="kw-door__head"><h3 data-de="KI-Workflows">AI workflows</h3><span class="kw-door__count"><span data-count="123">123</span> <span data-de="Guides">guides</span></span></div>@if ($promptBuilder)<p class="kw-small" data-de="Ein Prompt-Builder, 11 Prompt-Vorlagen und 123 Claude-Code-Skill-Guides.">A prompt builder, 11 prompt blueprints and 123 Claude Code skill guides.</p>@else<p class="kw-small" data-de="11 Prompt-Vorlagen und 123 Claude-Code-Skill-Guides.">11 prompt blueprints and 123 Claude Code skill guides.</p>@endif<ul>@if ($promptBuilder)<li><a href="/ai-kit/prompt-builder/" data-de='Einen Prompt bauen <span aria-hidden="true">→</span>'>Build a prompt <span aria-hidden="true">→</span></a></li>@else<li><a href="/ai-kit/" data-de='Prompt-Vorlagen ansehen <span aria-hidden="true">→</span>'>Browse prompt blueprints <span aria-hidden="true">→</span></a></li>@endif<li><a href="/claude-code-skills/" data-de='Claude-Code-Skills <span aria-hidden="true">→</span>'>Claude Code skills <span aria-hidden="true">→</span></a></li></ul></div>
            </div>
        </div>
    </section>

    <section class="kw-wrap" aria-labelledby="contact-h" wire:ignore>
        <div class="kw-contact">
            <h2 id="contact-h" data-de="Sie suchen 2027 einen TALL-Stack-Entwickler?">Hiring a TALL stack developer for 2027?</h2>
            <p data-de="Im Lebenslauf stehen Berufserfahrung, Ausbildung und Sprachen, auf Englisch und Deutsch. Oder markieren Sie mit dem Textmarker, was Ihnen wichtig ist, und schicken Sie mir Ihre Notizen.">The CV has my full work history, education and languages, in English and German. Or mark anything on this site with the highlighter and send me your notes.</p>
            <div class="kw-cluster">
                <a class="kw-btn kw-btn--primary" href="mailto:{{ $profile['email'] }}" data-de="Youssef schreiben">Email Youssef</a>
                <a class="kw-btn kw-btn--secondary" href="/cv/" data-de="Lebenslauf lesen">Read my CV</a>
            </div>
        </div>
    </section>

    {{-- U1 · The 60-second version --}}
    <x-kw.brief
        wire:ignore
        eyebrow="The 60-second version"
        eyebrow-de="Die 60-Sekunden-Version"
        :title="$profile['fullName'].', TALL stack developer'"
        :title-de="$profile['fullName'].', TALL-Stack-Entwickler'"
        proofs-label="Three proofs"
        proofs-label-de="Drei Belege"
    >
        <x-slot:pills><span class="kw-pill kw-pill--pass" data-de="Remote ab Februar 2027">Remote from February 2027</span><span class="kw-pill kw-pill--info" data-de="Umzug nach Deutschland 2027/28">Moving to Germany 2027/28</span></x-slot:pills>
        <x-slot:facts>
            <div><dt data-de="Aktuell">Now</dt><dd data-de="Full-Stack-Webentwickler &amp; IT-Systeme, Hope Center (Nov. 2024 – Jan. 2027)">Full-stack web developer &amp; IT systems, Hope Center (Nov 2024 – Jan 2027)</dd></div>
            <div><dt>Stack</dt><dd>PHP, Laravel 13, Livewire 4, Alpine.js, MySQL, PHPUnit</dd></div>
            <div><dt data-de="Ausbildung">Education</dt><dd data-de="Ingenieur der Informatik, Universität Aleppo (2025)">Computer Science Engineer, University of Aleppo (2025)</dd></div>
            <div><dt data-de="Sprachen">Languages</dt><dd data-de="Arabisch Muttersprache · Englisch C1 · Deutsch A1.2, Ziel B1">Arabic native · English C1 · German A1.2, studying for B1</dd></div>
        </x-slot:facts>
        <x-slot:proofs>
            <li><a href="/systems/03-portfolio-kpi-engine/"><span><strong data-de="Projekt- und Fördermittelsystem">Tracking and funding system</strong><span data-de="≈80 % der Kernfunktionen · fast 20 Nutzer in 5 Teams">≈80% of core features · nearly 20 users across 5 teams</span></span><span aria-hidden="true">→</span></a></li>
            <li><a href="/systems/02-hr-lifecycle-crm/"><span><strong data-de="HR-Plattform">HR platform</strong><span data-de="Verträge, Personalakten und Urlaub für 5 HR-Mitarbeitende und rund 50 Beschäftigte">Contracts, records and leave for 5 HR staff and about 50 employees</span></span><span aria-hidden="true">→</span></a></li>
            <li><a href="/developer/request-trace/"><span><strong data-de="Race-sichere Freigabe-API">Race-safe approval API</strong><span data-de="Laravel-Code und Tests, die Sie selbst ausführen können">Laravel code and tests you can run yourself</span></span><span aria-hidden="true">→</span></a></li>
        </x-slot:proofs>
        <x-slot:foot>
            <a class="kw-btn kw-btn--primary" href="/cv-international.pdf" download data-de='Lebenslauf herunterladen (PDF) <span class="kw-arrow" aria-hidden="true">↓</span>'>Download CV (PDF) <span class="kw-arrow" aria-hidden="true">↓</span></a>
            <a class="kw-btn kw-btn--secondary" href="mailto:{{ $profile['email'] }}" data-de="Youssef schreiben">Email Youssef</a>
            <a class="kw-btn kw-btn--ghost" href="#work" data-brief-story data-de="Die ganze Geschichte lesen">Read the full story</a>
        </x-slot:foot>
    </x-kw.brief>
</div>
