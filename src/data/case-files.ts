/*
 * The case-file copy of the Work index and the case-study pages, following
 * docs/design/redesign/work.html. Every figure comes from src/content/systems/*.mdx; this file only
 * words it outcome first, in sentence case, and carries the German for pages with body[data-i18n].
 */

export interface CaseScreen {
    src: string;
    alt: string;
    url: string;
    focus: string;
}

export interface CaseFileCopy {
    title: string;
    titleDe: string;
    eyebrow: string;
    eyebrowDe: string;
    outcome: string;
    outcomeDe: string;
    /** dt, dt (German), dd, dd (German) */
    facts: [string, string, string, string][];
    tags: string[];
    /** The demo buttons on the case file. */
    demos: { id: string; label: string; labelDe: string }[];
    /** The problem the Work index picker offers, and its German. */
    problem: string;
    problemDe: string;
    /** Workflow copy for demos the mdx presentation does not describe, and German for every demo. */
    workflows: Record<string, { title?: string; titleDe: string; task?: string; taskDe: string }>;
    /** The screen on the Work index case file. */
    indexScreen: CaseScreen;
    /** The screen on the case study. */
    studyScreen: CaseScreen & { caption: string };
}

export const caseFiles: Record<string, CaseFileCopy> = {
    'SYS-03': {
        title: 'Project, donor and funding tracking',
        titleDe: 'Projekt-, Spender- und Fördermittelverwaltung',
        eyebrow: 'SYS-03 · Hope Center',
        eyebrowDe: 'SYS-03 · Hope Center',
        outcome:
            'Replaced spreadsheets, email and verbal handoffs for nearly 20 people across five teams.',
        outcomeDe:
            'Ersetzte Tabellen, E-Mails und mündliche Übergaben für fast 20 Personen in fünf Teams.',
        facts: [
            ['My role', 'Rolle', 'Lead full-stack developer', 'Lead Full-Stack-Entwickler'],
            [
                'Ownership',
                'Anteil',
                '≈80% of core features and UX (estimated)',
                '≈80 % der Kernfunktionen und UX (geschätzt)',
            ],
            ['Team', 'Team', '3 developers', '3 Entwickler'],
            [
                'Toughest problem',
                'Schwierigstes Problem',
                'A pooled ratio calculated identically in PHP and SQL reconciles site reports with sponsor exports.',
                'Eine gepoolte Kennzahl, in PHP und SQL identisch berechnet, gleicht Standortberichte mit Exporten für Geldgeber ab.',
            ],
        ],
        tags: ['PHP 8.5', 'Laravel 13', 'Livewire 4', 'MySQL', 'Alpine.js'],
        demos: [
            {
                id: 'kpi-cockpit',
                label: 'Compare KPI rollups',
                labelDe: 'KPI-Auswertungen vergleichen',
            },
            {
                id: 'funding-flow',
                label: 'Trace the funding flow',
                labelDe: 'Mittelfluss verfolgen',
            },
        ],
        problem: 'Track funding and performance',
        problemDe: 'Fördermittel und Leistung verfolgen',
        workflows: {
            'kpi-cockpit': {
                titleDe: 'KPI-Berichte',
                taskDe: 'Vergleichen Sie ein gepooltes Ergebnis mit dem Durchschnitt der Standortquoten.',
            },
            'funding-flow': {
                titleDe: 'Mittelfluss',
                taskDe: 'Verfolgen Sie Zusagen nach Währung und verbuchen Sie eine Tranche.',
            },
        },
        indexScreen: {
            src: '/screens/funding-flow.jpg',
            alt: 'The funding flow demo: money flowing from donors to projects by currency, with agreement health',
            url: 'kharbout-works / systems / funding-flow',
            focus: '30%',
        },
        studyScreen: {
            src: '/screens/kpi-cockpit.jpg',
            alt: 'The KPI cockpit demo: pooled and site-average retention for each site, with the rows behind each rate',
            url: 'kharbout-works / systems / kpi-cockpit',
            focus: '22%',
            caption:
                'The KPI cockpit demo, with synthetic data. The pooled rate and the average of site percentages sit side by side, with the rows behind each one.',
        },
    },
    'SYS-02': {
        title: 'HR lifecycle platform',
        titleDe: 'HR-Lebenszyklus-Plattform',
        eyebrow: 'SYS-02 · Hope Center',
        eyebrowDe: 'SYS-02 · Hope Center',
        outcome:
            'Moved contracts, employee records and leave off paper for 5 HR staff and about 50 team members.',
        outcomeDe:
            'Verträge, Personalakten und Urlaub vom Papier in die Software geholt – für 5 HR-Mitarbeitende und rund 50 Beschäftigte.',
        facts: [
            ['My role', 'Rolle', 'HR core and UX contributor', 'HR-Kern- und UX-Entwickler'],
            [
                'Ownership',
                'Anteil',
                'Core pre-RMS contributor, co-architect',
                'Kernentwickler vor dem RMS, Mitarchitekt',
            ],
            ['Team', 'Team', '3 developers', '3 Entwickler'],
            [
                'Toughest problem',
                'Schwierigstes Problem',
                'Signed contract terms remain reconstructible while working hours, pay tiers and leave balances change.',
                'Unterschriebene Vertragsbedingungen bleiben rekonstruierbar, während Arbeitszeiten, Gehaltsstufen und Urlaubskonten sich ändern.',
            ],
        ],
        tags: ['PHP 8.5', 'Laravel 13', 'Livewire 4', 'Alpine.js', 'MySQL'],
        demos: [
            { id: 'leave-engine', label: 'Try the leave quote', labelDe: 'Urlaubsangebot testen' },
            {
                id: 'attendance-amend',
                label: 'Open attendance and contracts',
                labelDe: 'Anwesenheit und Verträge öffnen',
            },
        ],
        problem: 'Manage leave and attendance',
        problemDe: 'Urlaub und Anwesenheit verwalten',
        workflows: {
            'leave-engine': {
                titleDe: 'Urlaubsgenehmigung',
                taskDe: 'Berechnen Sie einen Antrag und handeln Sie dann als Führungskraft oder HR.',
            },
            'attendance-amend': {
                titleDe: 'Anwesenheit und unterschriebene Verträge',
                taskDe: 'Klären Sie fehlende Stempelungen und vergleichen Sie die aktuellen mit den unterschriebenen Bedingungen.',
            },
        },
        indexScreen: {
            src: '/screens/attendance.jpg',
            alt: 'The attendance month demo: a calendar of punches with exceptions to resolve before the month is locked',
            url: 'kharbout-works / systems / attendance',
            focus: '28%',
        },
        studyScreen: {
            src: '/screens/leave-engine.jpg',
            alt: 'The leave desk demo: leave balances, the request composer with a day-by-day quote, and the decision timeline',
            url: 'kharbout-works / systems / leave-desk',
            focus: '32%',
            caption:
                'The leave desk demo, with synthetic data. The quote skips the weekend and the holiday, and approval uses exactly the quoted hours.',
        },
    },
    'SYS-01': {
        title: 'IT operations and asset helpdesk',
        titleDe: 'IT-Betrieb und Asset-Helpdesk',
        eyebrow: 'SYS-01 · Prototype',
        eyebrowDe: 'SYS-01 · Prototyp',
        outcome:
            'One system of record for ~900–1,000 assets and ~150 staff, designed and built alone.',
        outcomeDe:
            'Ein zentrales System für rund 900–1.000 Geräte und ~150 Mitarbeitende – allein entworfen und gebaut.',
        facts: [
            [
                'My role',
                'Rolle',
                'Architect and sole builder',
                'Architekt und alleiniger Entwickler',
            ],
            ['Ownership', 'Anteil', '100% solo', '100 % allein'],
            [
                'Scope',
                'Umfang',
                'SLA service desk, asset and custody register, licence seats and twelve registers',
                'SLA-Servicedesk, Asset- und Verwahrungsregister, Lizenzen und zwölf Register',
            ],
            [
                'Toughest problem',
                'Schwierigstes Problem',
                'One database trigger captures immutable field-level changes across twelve registers.',
                'Ein Datenbank-Trigger erfasst unveränderliche Feldänderungen in zwölf Registern.',
            ],
        ],
        tags: ['TypeScript 5.8', 'React 19', 'TanStack Start', 'Supabase PostgreSQL'],
        demos: [
            {
                id: 'service-desk',
                label: 'Open the SLA service desk',
                labelDe: 'SLA-Servicedesk öffnen',
            },
            {
                id: 'estate-overview',
                label: 'Inspect the endpoint estate',
                labelDe: 'Endpoint-Bestand prüfen',
            },
        ],
        problem: 'Run an IT service desk',
        problemDe: 'Einen IT-Servicedesk betreiben',
        workflows: {
            'service-desk': {
                titleDe: 'SLA-gesteuerter Servicedesk',
                task: 'Filter the queue, assign requests and follow one ticket to resolution.',
                taskDe: 'Filtern Sie die Warteschlange, weisen Sie Anfragen zu und begleiten Sie ein Ticket bis zur Lösung.',
            },
            'estate-overview': {
                titleDe: 'Geräte- und Endpunktüberwachung',
                task: 'Simulate agent check-ins and see repeated alerts merge into one.',
                taskDe: 'Simulieren Sie Agent-Check-ins und sehen Sie, wie wiederholte Warnungen zu einer zusammenfallen.',
            },
        },
        indexScreen: {
            src: '/screens/estate.jpg',
            alt: 'The endpoint estate demo: branch devices with health and patch status',
            url: 'kharbout-works / systems / endpoint-estate',
            focus: '24%',
        },
        studyScreen: {
            src: '/screens/service-desk.jpg',
            alt: 'The service desk demo: an SLA-ordered queue of tickets with priority and time remaining',
            url: 'kharbout-works / systems / service-desk',
            focus: '26%',
            caption:
                'The service desk demo, with synthetic data. Requests are ordered by the time left on their SLA.',
        },
    },
};
