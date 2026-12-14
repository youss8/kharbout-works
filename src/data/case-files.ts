/*
 * The copy of the Work page and the case-study pages. Every figure comes from
 * src/content/systems/*.mdx; this file only words it outcome first, in sentence case.
 */

export interface CaseScreen {
    src: string;
    alt: string;
    url: string;
    focus: string;
}

export interface CaseFileCopy {
    title: string;
    eyebrow: string;
    outcome: string;
    /** dt, dd */
    facts: [string, string][];
    tags: string[];
    /** The demo links beside the system on the Work page. */
    demos: { id: string; label: string }[];
    /** The problem this system answers, as the Work page's wiring names it. */
    problem: string;
    /** Workflow copy for demos the mdx presentation does not describe. */
    workflows: Record<string, { title?: string; task?: string }>;
    /** The screen on the Work page: a face of the board and the system's own figure. */
    indexScreen: CaseScreen;
    /** The screen on the case study. */
    studyScreen: CaseScreen & { caption: string };
}

export const caseFiles: Record<string, CaseFileCopy> = {
    'SYS-03': {
        title: 'Project, donor and funding tracking',
        eyebrow: 'SYS-03 · Team build',
        outcome:
            'Replaced spreadsheets, email and verbal handoffs for nearly 20 people across five teams.',
        facts: [
            ['My role', 'Lead full-stack developer'],
            ['Ownership', '≈80% of core features and UX (estimated)'],
            ['Team', '3 developers'],
            [
                'Toughest problem',
                'A pooled ratio calculated identically in PHP and SQL reconciles site reports with sponsor exports.',
            ],
        ],
        tags: ['PHP 8.5', 'Laravel 13', 'Livewire 4', 'MySQL', 'Alpine.js'],
        demos: [
            { id: 'kpi-cockpit', label: 'Compare KPI rollups' },
            { id: 'funding-flow', label: 'Trace the funding flow' },
        ],
        problem: 'Track funding and performance',
        workflows: {},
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
        title: 'Staff records and contracts platform',
        eyebrow: 'SYS-02 · Team build',
        outcome:
            'Moved contracts, employee records and leave off paper for 5 personnel staff and about 50 team members.',
        facts: [
            ['My role', 'Core workflows and UX contributor'],
            ['Ownership', 'Core pre-RMS contributor, co-architect'],
            ['Team', '3 developers'],
            [
                'Toughest problem',
                'Signed contract terms remain reconstructible while working hours, pay tiers and leave balances change.',
            ],
        ],
        tags: ['PHP 8.5', 'Laravel 13', 'Livewire 4', 'Alpine.js', 'MySQL'],
        demos: [
            { id: 'leave-engine', label: 'Try the leave quote' },
            { id: 'attendance-amend', label: 'Open attendance and contracts' },
        ],
        problem: 'Manage leave and attendance',
        workflows: {},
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
        eyebrow: 'SYS-01 · Prototype',
        outcome:
            'One system of record for ~900–1,000 assets and ~150 staff, designed and built alone.',
        facts: [
            ['My role', 'Architect and sole builder'],
            ['Ownership', '100% solo'],
            [
                'Scope',
                'SLA service desk, asset and custody register, licence seats and twelve registers',
            ],
            [
                'Toughest problem',
                'One database trigger captures immutable field-level changes across twelve registers.',
            ],
        ],
        tags: ['TypeScript 5.8', 'React 19', 'TanStack Start', 'Supabase PostgreSQL'],
        demos: [
            { id: 'service-desk', label: 'Open the SLA service desk' },
            { id: 'estate-overview', label: 'Inspect the endpoint estate' },
        ],
        problem: 'Run an IT service desk',
        workflows: {
            'service-desk': {
                task: 'Filter the queue, assign requests and follow one ticket to resolution.',
            },
            'estate-overview': {
                task: 'Simulate agent check-ins and see repeated alerts merge into one.',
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
