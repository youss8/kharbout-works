/*
 * The Work page's ten projects: the best work in each, read from the code and its history on
 * 14 December 2026. Every figure was counted in the repository it describes. The entries name the
 * software and the engineering only: no employer, client, department or colleague.
 *
 * `commits` is Youssef's own commits out of all commits, on every branch. It is left out where an
 * AI coding agent authored most commits under his direction; `made` says so instead.
 */

export interface WorkPiece {
    title: string;
    /** What was wrong or missing. */
    problem: string;
    /** What he built, and why it holds. */
    move: string;
}

export interface WorkProject {
    slug: string;
    name: string;
    /** One sentence: what the software is. */
    line: string;
    /** His part in it, in a few words. */
    role: string;
    /** How it was made, where that needs saying: team size, AI assistance. */
    made: string;
    period: string;
    stack: string[];
    commits?: { mine: number; total: number };
    /** value, label */
    figures: [string, string][];
    best: WorkPiece[];
    /**
     * A real screen. `phone` is a portrait phone capture; `still` is one that already has the face's
     * shape, so it does not move. Without a screen the face is a plate.
     */
    screen?: { src: string; alt: string; url: string; phone?: boolean; still?: boolean };
    /** The case study on this site, for the three systems that have runnable demos. */
    study?: string;
    live?: { label: string; href: string };
}

export const workProjects: WorkProject[] = [
    {
        slug: 'funding-results-platform',
        name: 'Funding and results tracking platform',
        line: 'One bilingual system for strategies, annual plans, projects, proposals, funding agreements and monthly reporting against a results framework.',
        role: 'Largest contributor; created the repository',
        made: 'Team project, with AI coding agents in my workflow',
        period: 'Sep to Dec 2026',
        stack: ['PHP 8.5', 'Laravel 13', 'Livewire 4', 'MySQL', 'Tailwind CSS 4'],
        commits: { mine: 425, total: 1175 },
        figures: [
            ['136 of 264', 'migrations'],
            ['82 of 105', 'models'],
            ['412 of 516', 'test files'],
        ],
        best: [
            {
                title: 'A report workflow that survives stale tabs',
                problem:
                    'Several roles move one monthly report from draft to validation, and a double click or an old tab must not corrupt it.',
                move: 'One guard reloads the row under a lock, refuses a status that has moved on, then authorises on the locked row. Seventeen actions go through it, so the decision is always made on the state that gets written.',
            },
            {
                title: 'Supervision loops refused by the schema',
                problem: 'Two administrators could add A over B and B over A at the same moment.',
                move: 'Stored generated columns hold each pair in a fixed order under a unique index, so the database itself rejects the loop. A test runs the race on purpose.',
            },
            {
                title: 'Alerts that fire once',
                problem: 'Overlapping scheduler runs must never notify the same person twice.',
                move: 'A ledger claims each rule, subject, stage and user with an insert-or-ignore on a unique index. About seventeen scanners sit on that one atomic claim, with no application locks.',
            },
            {
                title: 'A workspace you arrange, in either direction',
                problem:
                    'The home screen had to fit every role, in a right-to-left language and a left-to-right one.',
                move: 'A 12-column grid in plain JavaScript with swap-on-drag, resize from four edges and the corner, press and hold on touch and right-to-left support, plus Arabic text normalisation so a search matches every letter form.',
            },
        ],
        screen: {
            src: '/screens/funding-flow.jpg',
            alt: 'The funding flow demo: money flowing from sponsors to projects by currency, with agreement health',
            url: 'demo / funding-flow',
        },
        study: '/work/03-portfolio-kpi-engine/',
    },
    {
        slug: 'staff-contracts-platform',
        name: 'Staff records and contracts platform',
        line: 'A bilingual platform for employee records, contracts and renewals, position headcount, leave, role-based access and document archives.',
        role: 'Contracts, access control, dashboards and most of the test suite',
        made: 'Team project',
        period: 'Jul 2025 to Aug 2026',
        stack: ['PHP 8.2', 'Laravel 12', 'Livewire 3', 'Alpine.js', 'MySQL'],
        commits: { mine: 369, total: 1609 },
        figures: [
            ['25 of 33', 'test files'],
            ['about 250', 'tests written'],
            ['33,684', 'lines of PHP'],
        ],
        best: [
            {
                title: 'Delegated access that cannot escalate',
                problem:
                    'Every public Livewire method is a callable endpoint, and a delegated administrator could hand out more than they held.',
                move: 'A permission catalogue maps each method to a permission and enforces “you cannot grant what you do not hold”. One test reflects over every component and fails the build if a public method is neither mapped nor exempted.',
            },
            {
                title: 'Renewals that keep the headcount right',
                problem:
                    'Renewing a contract on a one-seat position was blocked by the capacity check, and concurrent writes could corrupt the seat count.',
                move: 'An observer locks position rows in a fixed order and exempts a renewal in place. The renew dialog re-authorises against the database on every action. Fifty-three tests cover it.',
            },
            {
                title: 'A contract form with three round trips',
                problem: 'The creation form called the server for every dropdown.',
                move: 'A custom Alpine combobox and renderless Livewire calls leave one request per city change, a debounced leave preview and one submit. The server still rejects tampered choices and full positions.',
            },
            {
                title: 'Dashboards from grouped queries',
                problem:
                    'Statistics loaded every employee and contract into memory, and an eager-load limit returned one contract for the whole page.',
                move: 'A latest-per-employee scope that reads the same on MySQL and SQLite, and a cache invalidated by version number, keyed by language and city so nothing leaks between them.',
            },
        ],
        screen: {
            src: '/screens/attendance.jpg',
            alt: 'The attendance month demo: a calendar of punches with exceptions to resolve before the month is locked',
            url: 'demo / attendance',
        },
        study: '/work/02-hr-lifecycle-crm/',
    },
    {
        slug: 'it-operations-console',
        name: 'Dayside, an IT operations console',
        line: 'An SLA service desk, asset and licence registers, an endpoint agent and an MCP server that exposes the estate to AI clients under the same permissions.',
        role: 'Architect and sole builder',
        made: 'Solo build on a generated scaffold, with AI coding agents',
        period: 'Aug 2026',
        stack: ['TypeScript 5.8', 'React 19', 'TanStack Start', 'Supabase PostgreSQL'],
        commits: { mine: 54, total: 54 },
        figures: [
            ['28', 'SQL migrations'],
            ['118', 'row-level security policies'],
            ['121', 'tests'],
        ],
        best: [
            {
                title: 'Field-level history from one trigger',
                problem: 'Replacing spreadsheets loses the revision history people relied on.',
                move: 'One generic trigger diffs each row key by key and stores the changed fields, before and after, with who changed them. A table opts in with one call; nineteen do. Clients can read the history and cannot write it.',
            },
            {
                title: 'The ticket lifecycle lives in the database',
                problem:
                    'The interface, the agent and the AI tools all change tickets, and each could apply the rules differently.',
                move: 'A trigger canonicalises status and priority, rejects unknown values, sets the SLA deadline and keeps the resolved time consistent. A pure TypeScript mirror orders the queue and is unit-tested.',
            },
            {
                title: 'One open alert, and commands claimed once',
                problem:
                    'Devices check in repeatedly and concurrently, so alerts duplicate and commands can run twice.',
                move: 'Partial unique indexes allow one open alert per device and rule, and the route treats the conflict as success. Commands are claimed with skip-locked row locks.',
            },
            {
                title: 'Permissions that follow the user into AI tools',
                problem: 'An AI client must see no more of the estate than its user does.',
                move: 'The MCP tools forward the user’s own token, so row-level security applies to every call. Agent tokens are stored only as hashes, and a test scans the migrations to keep it that way.',
            },
        ],
        screen: {
            src: '/screens/estate.jpg',
            alt: 'The endpoint estate demo: branch devices with health and patch status',
            url: 'demo / endpoint-estate',
        },
        study: '/work/01-it-ops-helpdesk/',
    },
    {
        slug: 'member-profiles-platform',
        name: 'Member profiles and approvals platform',
        line: 'A bilingual platform where members build detailed profiles, administrators approve accounts by city, and members share a directory, a calendar, timed profile passes and protected PDFs.',
        role: 'The whole server, every test, the audit and the deployment',
        made: 'Two developers',
        period: 'Aug to Sep 2026',
        stack: ['TypeScript', 'React 19', 'Express', 'MariaDB', 'Vite'],
        commits: { mine: 66, total: 78 },
        figures: [
            ['345', 'tests in 52 files'],
            ['36', 'API routes'],
            ['39,021', 'lines of TypeScript'],
        ],
        best: [
            {
                title: 'An audit that found what a green suite hid',
                problem: 'Three features shipped broken inside a passing, type-checked test suite.',
                move: 'A written audit named the pattern, the untested seam between client and server, and I tested exactly that: contract tests, a render harness and a real database in CI before type check, build, bundle budget and dependency audit.',
            },
            {
                title: 'Sign-in that holds when a whole cohort arrives',
                problem:
                    'A strong password hash is slow, so many people signing in together were refused.',
                move: 'Hashing runs behind a bounded queue, so people wait instead of failing and memory stays capped. Sessions store only token hashes, expire in SQL, and two rate limiters keep one shared network from locking everyone out.',
            },
            {
                title: 'A database port with a migration runner',
                problem:
                    'The app had to move from PostgreSQL to MariaDB without losing its history.',
                move: 'A versioned runner with a checksum ledger and an advisory lock refuses to run if an applied migration was edited. A test performs a real dump and restore.',
            },
            {
                title: 'PDFs checked before they are served',
                problem: 'Members upload PDFs that other members open.',
                move: 'A scanner inflates each stream to find scripts and embedded files, with caps against decompression bombs. Downloads are sandboxed, and profile fields are allow-listed per viewer.',
            },
        ],
    },
    {
        slug: 'newsroom',
        name: 'Newsroom for a public website',
        line: 'The news system, statistics page and staff publishing tools of a two-language public website.',
        role: 'News, statistics, gated sections and every test',
        made: 'Small team on an inherited codebase',
        period: 'Mar to Oct 2026',
        stack: ['PHP 8.2', 'Laravel 11', 'Livewire 3', 'Chart.js'],
        commits: { mine: 176, total: 238 },
        figures: [
            ['263', 'Blade views'],
            ['4 of 4', 'test files'],
            ['about 27,600', 'lines added'],
        ],
        best: [
            {
                title: 'A news page that filters without redrawing',
                problem: 'The old page had no filtering and no editorial order.',
                move: 'A Livewire component keeps draft filters apart from applied ones, shows a live count before applying, leads with one important story and interleaves pinned items as more load.',
            },
            {
                title: 'A third content state that touches no public query',
                problem:
                    'Anything offline counted as waiting to publish, so parked items clogged the queues.',
                move: 'A hidden flag under a composite index, added by a reversible migration, with a written trade-off. Rows move between tables in the background and the confirmation survives a reload.',
            },
            {
                title: 'A media pipeline editors do not think about',
                problem: 'Covers, video lengths and view counts were set by hand or not at all.',
                move: 'Drag images to reorder and the first becomes the cover. Video length is fetched when a story is saved, with a command to backfill, and unique views are counted beside total views.',
            },
            {
                title: 'A gated section with safe redirects',
                problem: 'Part of a public page had to show only to authorised staff.',
                move: 'A gate on the section and a redirect check that accepts same-site paths and rejects protocol-relative and off-site addresses.',
            },
        ],
    },
    {
        slug: 'future-os',
        name: 'Future OS, an offline planning workspace',
        line: 'An offline-first planner that turns long-term goals into a capacity-aware daily schedule, with no build step, packaged for Android.',
        role: 'Designed and directed, with a 647-line design system',
        made: 'My own product, built with AI coding agents',
        period: 'Dec 2026',
        stack: ['JavaScript', 'HTML and CSS', 'Capacitor 8', 'Service worker'],
        commits: { mine: 25, total: 28 },
        figures: [
            ['about 118', 'tests'],
            ['138', 'design tokens'],
            ['35', 'routes'],
        ],
        best: [
            {
                title: 'Saving that is safe across tabs',
                problem: 'Two tabs both reported a successful save and one edit was lost.',
                move: 'Web Locks serialise a compare-and-write, and a receipt holding a digest and revision is reserved first and rolled back on failure. The losing tab keeps its draft for export.',
            },
            {
                title: 'A scheduler that explains itself',
                problem:
                    'A plan changes, and the person needs to see the cost before accepting it.',
                move: 'One scheduler allocates work over up to 90 days from capacity, dependencies and deadlines. It runs twice to show the difference before a change is applied, and refuses an undo if the records have since moved.',
            },
            {
                title: 'An Android release that cannot break an update',
                problem: 'A wrong signing key or version code silently blocks every later update.',
                move: 'A release script checks the application id, the signing certificate and a strictly rising version code against earlier builds, then upgrades in place on an emulator before publishing.',
            },
            {
                title: 'Exports that never claim “saved”',
                problem:
                    'Sharing a file on Android can be cancelled after the app says it is done.',
                move: 'The export reports shared, closed or cancelled, and the interface says only what happened.',
            },
        ],
        screen: {
            src: '/screens/future-os.jpg',
            alt: 'Future OS on a phone: today’s date, the hours suggested against the hours available, and the next step with a focus timer',
            url: 'future-os / today',
            phone: true,
        },
    },
    {
        slug: 'kaldan-scouts',
        name: 'Kaldan Scouts, a group management app',
        line: 'An installable, Arabic-first app for units, attendance, the year’s programme, money and meetings, with access enforced in the database.',
        role: 'Designed and specified: roles, scenarios and the design system',
        made: 'My own product, built with AI coding agents; no automated tests yet',
        period: 'Oct 2026',
        stack: ['Next.js', 'Supabase PostgreSQL', 'PL/pgSQL', 'Service worker'],
        figures: [
            ['21', 'screens'],
            ['12', 'row-level security policies'],
            ['15', 'SQL functions'],
        ],
        best: [
            {
                title: 'Scoped permissions decided in Postgres',
                problem: 'A unit leader must see their own unit’s children and nobody else’s.',
                move: 'Every record carries a kind and a scope. SQL functions decide whether a grant at group, section or unit level reaches a record, the policies call them, and file paths reuse the same rule. Privacy does not depend on the interface.',
            },
            {
                title: 'Offline first, merged by field',
                problem:
                    'Leaders work in halls with no signal, and two phones edit the same child.',
                move: 'A local cache and an upload queue with optimistic writes, and a SQL function that merges JSON by field, so both phones keep their change.',
            },
            {
                title: 'Notifications as one pure function',
                problem: 'Reminders must not repeat and must respect quiet hours.',
                move: 'One function of rows, members and time runs on the server and in the demo, with a log of what has fired, quiet hours and per-person mutes.',
            },
            {
                title: 'Money that needs a second person',
                problem: 'Unit funds are entered by one leader and must be confirmed by another.',
                move: 'Entries wait for the treasurer’s confirmation and are asked again if the amount changes. Rejected entries stay out of balances, and money and role changes are audited.',
            },
        ],
    },
    {
        slug: 'ember',
        name: 'Ember, an offline life dashboard for Android',
        line: 'A phone app that plans the day around fixed commitments and tracks habits, food, training, money and study, with everything stored on the phone.',
        role: 'Designed and directed',
        made: 'My own product, built with AI coding agents; no automated tests',
        period: 'Oct to Nov 2026',
        stack: ['JavaScript', 'Capacitor', 'Java', 'Android widgets'],
        figures: [
            ['4', 'home-screen widgets'],
            ['2', 'custom native plugins'],
            ['8', 'screens'],
        ],
        best: [
            {
                title: 'A day plan that heals itself',
                problem:
                    'A to-do list ignores work, class and meals, and a missed slot stays missed.',
                move: 'Fixed blocks, events and timed tasks become busy intervals; flexible habits are placed in the first free gap with buffers. Today’s unfinished items are placed from now onward, so a missed slot moves itself.',
            },
            {
                title: 'Widgets you can tick without opening the app',
                problem: 'The data lives in the web view’s storage, which a widget cannot read.',
                move: 'The app pushes a snapshot to native storage. A tap on a widget updates it, redraws every widget and queues the tick, which the app replays on its next launch.',
            },
            {
                title: 'A bridge to the phone’s calendar',
                problem: 'Planned blocks should appear in the calendar the person already uses.',
                move: 'A custom plugin picks the best writable calendar, upserts through a key map, handles recurrence and all-day time zones, and filters its own events on the way back in.',
            },
            {
                title: 'A coach made of rules',
                problem: 'Raw logs do not tell you what to do next.',
                move: 'About twenty rules over the last seven days, each scored by severity, with the most important first and a one-tap action.',
            },
        ],
    },
    {
        slug: 'arpa',
        name: 'ARPA Choir & Orchestra website',
        line: 'A dark, candlelit site for a Baroque ensemble: hand-written HTML, CSS and JavaScript, with nothing to build on deploy.',
        role: 'Design, front end and tooling',
        made: 'Solo, with an AI coding agent in my workflow',
        period: 'Aug to Sep 2026',
        stack: ['HTML', 'CSS', 'JavaScript', 'Web Audio', 'Python'],
        commits: { mine: 13, total: 15 },
        figures: [
            ['7', 'pages from one script'],
            ['12', 'generated artworks'],
            ['0', 'runtime dependencies'],
        ],
        best: [
            {
                title: 'Artwork drawn by code',
                problem: 'There was no photography to build the site on.',
                move: 'Twelve composition functions, one per recording, draw SVG from a seeded random generator and render to images, so every plate is on palette and can be redrawn exactly.',
            },
            {
                title: 'A lyre you can pluck',
                problem: 'The logo is a lyre, and the first screen should sound like one.',
                move: 'A click plays an arpeggio from three oscillator partials through a filter sweep and a reverb whose impulse is generated in code. No audio files, and silent with reduced motion.',
            },
            {
                title: 'The grey video placeholder',
                problem:
                    'A missing video thumbnail still returns a small grey image, so the error handler never fires.',
                move: 'The loader checks the image’s real width and steps down through the sizes to a locally drawn plate.',
            },
            {
                title: 'The room gains light as you read',
                problem: 'A dark page can feel flat from top to bottom.',
                move: 'One scroll value drives the warm wash, the vignette and 21 flames that light one by one. Built with an AI coding agent on my direction.',
            },
        ],
        screen: {
            src: '/screens/arpa.jpg',
            alt: 'The ARPA home page: a gold lyre mark on a dark ground, with the line “Bringing the Baroque era to life from the oldest streets on earth”',
            url: 'arpa-choir-orchestra.vercel.app',
            still: true,
        },
        live: { label: 'Open the live site', href: 'https://arpa-choir-orchestra.vercel.app/' },
    },
    {
        slug: 'job-board',
        name: 'Front-end features on a bilingual job board',
        line: 'An existing job board in Arabic and English, where companies post jobs and review applicants.',
        role: 'Front-end polish and features on the public site',
        made: 'Team project; I joined an existing codebase',
        period: 'Apr to Oct 2025',
        stack: ['PHP 8.1', 'Laravel 10', 'Alpine.js', 'Tailwind CSS 3'],
        commits: { mine: 76, total: 679 },
        figures: [
            ['3,404', 'lines added'],
            ['2', 'languages, one right to left'],
            ['Laravel 10', 'framework'],
        ],
        best: [
            {
                title: 'Cropping without a backend change',
                problem: 'Uploaded photos arrived distorted or badly framed.',
                move: 'A crop dialog with fixed ratios writes its result back into the existing file input, so the normal form submit is unchanged. The cover crop shows where the avatar will sit.',
            },
            {
                title: 'Every CV for a job in one download',
                problem: 'Companies downloaded applicants’ CVs one at a time.',
                move: 'One action zips them under a dated name, skips missing files and removes the archive once sent.',
            },
            {
                title: 'Work schedules by contract type',
                problem: 'Freelance work does not fit a fixed weekly timetable.',
                move: 'Conditional validation and a form that switches between day-and-hour ranges and free text in both languages.',
            },
        ],
    },
];

/** The projects where a commit count says something about his share. */
export const workCommits = workProjects.filter(
    (project): project is WorkProject & { commits: { mine: number; total: number } } =>
        Boolean(project.commits),
);
