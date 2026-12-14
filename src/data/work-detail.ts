/*
 * What Youssef built in each of the Work page's ten projects, layer by layer, what it changed, and
 * two short excerpts of his own code from each. Read from the repositories and their git history
 * on 14 December 2026. The same rule as src/data/work.ts: the software and the engineering only,
 * no employer, client, department or colleague, no secrets, thresholds or addresses.
 *
 * An excerpt is copied from the project's repository: only indentation is removed, and two lines
 * over 74 characters are broken at a space. A dropped stretch is marked with a comment line
 * ("// …"). No identifier was renamed. In the team projects the lines are from his own commits;
 * in the products that AI coding agents wrote to his specification (Kaldan Scouts, parts of Ember
 * and Future OS) they may be the agent's lines, and `made` in work.ts says how each was built.
 */

export type WorkLayer =
    | 'tailwind'
    | 'alpine'
    | 'laravel'
    | 'livewire'
    | 'frontend'
    | 'backend'
    | 'database'
    | 'tests'
    | 'delivery';

/** The layers, in the order the stack map shows them. The first four are the TALL stack. */
export const workLayers: { key: WorkLayer; label: string; short: string; tall?: boolean }[] = [
    { key: 'tailwind', label: 'Tailwind CSS', short: 'Tailwind', tall: true },
    { key: 'alpine', label: 'Alpine.js', short: 'Alpine', tall: true },
    { key: 'laravel', label: 'Laravel', short: 'Laravel', tall: true },
    { key: 'livewire', label: 'Livewire', short: 'Livewire', tall: true },
    { key: 'frontend', label: 'Other front end', short: 'Front end' },
    { key: 'backend', label: 'Other back end', short: 'Back end' },
    { key: 'database', label: 'Database', short: 'Database' },
    { key: 'tests', label: 'Tests', short: 'Tests' },
    { key: 'delivery', label: 'Delivery', short: 'Delivery' },
];

export interface WorkCode {
    side: 'front' | 'back';
    title: string;
    /** A neutral label of where the lines live. */
    file: string;
    lang: string;
    /** Why it is written that way. */
    note: string;
    source: string;
}

export interface WorkDetail {
    slug: string;
    /** His exact share, in one sentence. */
    part: string;
    did: { layer: WorkLayer; tag: string; what: string }[];
    effect: { before: string; after: string }[];
    code: WorkCode[];
}

export const workDetails: WorkDetail[] = [
    {
        slug: 'funding-results-platform',
        part: 'Created the repository and wrote the largest share: the workspace grid, the monthly report workflow, supervision, scheduled alerts and most tests.',
        did: [
            {
                layer: 'tailwind',
                tag: 'RTL layout',
                what: 'Workspace stylesheet built on CSS logical properties and custom-property tokens, so one set of rules serves Arabic and English.',
            },
            {
                layer: 'livewire',
                tag: 'Stale-page check',
                what: 'Report pages send the status and approval step they rendered, so the server refuses an action taken from an out-of-date page.',
            },
            {
                layer: 'laravel',
                tag: 'Locked workflow guard',
                what: 'One guard reloads the report under a row lock, checks the expected status, then authorises on the locked row; seventeen actions start with it.',
            },
            {
                layer: 'frontend',
                tag: 'Workspace grid',
                what: 'Twelve-column card grid in plain JavaScript: swap on drag, resize from four edges and the corner, press and hold on touch, RTL aware.',
            },
            {
                layer: 'database',
                tag: 'Generated columns',
                what: 'Stored generated columns order each supervisor pair under a unique index, so the schema itself refuses duplicates and two-way loops.',
            },
            {
                layer: 'tests',
                tag: 'Workflow tests',
                what: 'Pest feature tests for the two-step report approval, stale pages, supervision rules and the alert ledger.',
            },
            {
                layer: 'delivery',
                tag: 'CI checks',
                what: 'GitHub Actions workflow that sets up PHP 8.5 and Node 22 and runs the project check script on each change.',
            },
        ],
        effect: [
            {
                before: 'Two reviewers could act on one monthly report from pages showing an older status.',
                after: 'Each action reloads the row under a lock and refuses a status or step that has moved on.',
            },
            {
                before: 'Overlapping scheduled scans could send the same alert twice.',
                after: 'A unique index lets one scan claim each rule, record, stage and user; later inserts are ignored.',
            },
            {
                before: 'Resizing a workspace card could leave gaps between cards.',
                after: 'Rows always fill twelve columns, and cards resize from every edge.',
            },
        ],
        code: [
            {
                side: 'front',
                title: 'Find the card under a dragged card, in either direction',
                file: 'resources/js/desk-grid.js',
                lang: 'js',
                note: 'The carried card ignores the pointer for one hit test, and the inline distance is measured from the right edge in RTL.',
                source: String.raw`function reflow(x, y) {
    const { panel, grid } = move;
    panel.style.pointerEvents = 'none';
    let target = panelOf(document.elementFromPoint(x, y));
    panel.style.pointerEvents = '';
    // …
    let place = 'swap';
    if (target) {
        const box = target.getBoundingClientRect();
        const along = metrics(grid).rtl ? box.right - x : x - box.left;
        const edge = Math.min(box.width / 4, 120);
        // …
    }
    // …
}`,
            },
            {
                side: 'back',
                title: 'Claim an alert once with insert-or-ignore',
                file: 'app/Notifications/Alerts/AlertLedger.php',
                lang: 'php',
                note: 'The unique index decides the winner, so two scanner runs that overlap cannot both send the same alert stage to one user.',
                source: String.raw`/**
 * The once-per-stage memory of scheduled alerts. The unique key makes a
 * claim atomic, so overlapping scanner runs can never double-send.
 */
final class AlertLedger
{
    // …
        return DB::table('notification_alert_ledger')->insertOrIgnore([
            'rule' => $rule,
            'subject_type' => $subjectType,
            'subject_id' => $subjectId,
            'stage' => $stage,
            'user_id' => $userId,
            // …
        ]) === 1;`,
            },
        ],
    },
    {
        slug: 'staff-contracts-platform',
        part: 'Contracts, access control, dashboards and most of the test suite: the contract form, the permission catalogue and the headcount rules are mine.',
        did: [
            {
                layer: 'tailwind',
                tag: 'Mirrored controls',
                what: 'Form controls styled with logical start and end utilities, so padding and the trailing button mirror in Arabic.',
            },
            {
                layer: 'alpine',
                tag: 'Custom combobox',
                what: 'Searchable combobox with ARIA listbox roles, arrow keys that skip full positions, a seat bar per option and a clear button.',
            },
            {
                layer: 'laravel',
                tag: 'Permission catalogue',
                what: 'Config map from each public Livewire method to a permission, with a rule that a user cannot grant a permission they do not hold.',
            },
            {
                layer: 'livewire',
                tag: 'Three round trips',
                what: 'Alpine owns the contract form; renderless Livewire methods serve options per city, a debounced leave preview and one submit.',
            },
            {
                layer: 'database',
                tag: 'Latest-per-employee scope',
                what: 'Dashboard figures from grouped queries with a NOT EXISTS scope for the newest contract per employee, behind a versioned cache.',
            },
            {
                layer: 'tests',
                tag: 'Reflection test',
                what: 'A test reflects over every Livewire component and fails when a public method is neither mapped to a permission nor marked exempt.',
            },
            {
                layer: 'delivery',
                tag: 'Security workflow',
                what: 'GitHub Actions workflow that scans for secrets, audits Composer and npm dependencies and runs the test suite.',
            },
        ],
        effect: [
            {
                before: 'Creating a contract was a three-step wizard built on Select2.',
                after: 'One page where Alpine holds the form and only three kinds of request reach the server.',
            },
            {
                before: 'Dashboard cards loaded every employee and counted in PHP on each view.',
                after: 'Grouped queries with a latest-per-employee scope, cached and versioned per language and city.',
            },
            {
                before: 'A new public Livewire method could ship without a permission decision.',
                after: 'The test suite fails until every public method is mapped or marked exempt.',
            },
        ],
        code: [
            {
                side: 'front',
                title: 'Load options for a city and drop late replies',
                file: 'resources/js/contract-composer.js',
                lang: 'js',
                note: 'Each call takes a sequence number, so a slow reply for a city the user has already left cannot overwrite the current options.',
                source: String.raw`async loadCityOptions(clearDownstream = true) {
    const cityId = Number(this.selected.city);
    const request = (this.requestSequence += 1);
    // …
    this.loading = true;
    try {
        const payload = await this.$wire.locationOptions(cityId);
        if (request !== this.requestSequence) {
            return;
        }
        // …
    } finally {
        if (request === this.requestSequence) {
            this.loading = false;
        }
    }`,
            },
            {
                side: 'back',
                title: 'Lock both positions in one order before a move',
                file: 'app/Observers/ContractObserver.php',
                lang: 'php',
                note: 'Sorting the two ids before locking means two contracts moving in opposite directions cannot deadlock on the headcount rows.',
                source: String.raw`public function updating(Contract $contract): void
{
    if (! $contract->isDirty('position_id')) {
        return;
    }

    $oldId = (int) $contract->getOriginal('position_id');
    $newId = (int) $contract->position_id;

    [$a, $b] = $oldId < $newId ? [$oldId, $newId] : [$newId, $oldId];

    $locked = Position::query()
        ->whereIn('id', [$a, $b])
        ->lockForUpdate()
        ->get()
        ->keyBy('id');`,
            },
        ],
    },
    {
        slug: 'it-operations-console',
        part: 'Architect and sole builder: the schema and triggers, the React console, the endpoint agent API, the MCP server, the tests and the CI gate.',
        did: [
            {
                layer: 'frontend',
                tag: 'Service desk queue',
                what: 'React 19 and TanStack Query queue: debounced search, rows kept while refetching, bulk selection, pressed-state slice tiles, Arabic RTL.',
            },
            {
                layer: 'backend',
                tag: 'MCP server',
                what: 'MCP tools that forward the signed-in user’s own token so row-level security applies; agent tokens are checked by hash.',
            },
            {
                layer: 'database',
                tag: 'Generic history trigger',
                what: 'One trigger diffs each row key by key into a history table; partial unique indexes; commands claimed with skip-locked row locks.',
            },
            {
                layer: 'tests',
                tag: 'Unit and axe checks',
                what: 'Node test runner suites for queue ordering, ticket lifecycle and schema, plus Playwright runs with axe WCAG tags and RTL checks.',
            },
            {
                layer: 'delivery',
                tag: 'Security gate',
                what: 'GitHub Actions gate: type check, lint, unit tests, build, a dependency audit and a software bill of materials on every push.',
            },
        ],
        effect: [
            {
                before: 'The overview ranked tickets by deadline; the service desk listed the same tickets in creation order.',
                after: 'One pure module orders both: breached first, then closing, then the soonest deadline.',
            },
            {
                before: 'The dashboard downloaded three whole tables on every poll to count rows it never rendered.',
                after: 'Headline numbers are counted in Postgres, still subject to row-level security.',
            },
            {
                before: 'A three-day breach rendered as “breached 4320m”.',
                after: 'Durations render in days, hours or minutes, whichever keeps the number small.',
            },
        ],
        code: [
            {
                side: 'front',
                title: 'Debounced search that keeps the queue on screen',
                file: 'src/routes/_authenticated/tickets.tsx',
                lang: 'tsx',
                note: 'The request follows the settled search term, and the previous rows stay up while the next page loads, so triage never flashes to a skeleton.',
                source: String.raw`/* The request follows the settled term, not every keystroke. */
const [term, setTerm] = useState("");
useEffect(() => {
  const timer = setTimeout(() => setTerm(query), SEARCH_DEBOUNCE_MS);
  return () => clearTimeout(timer);
}, [query]);
// …
const tickets = useQuery({
  queryKey: ["tickets", ticketQuery, visible],
  queryFn: () => listTicketsPage({ ...ticketQuery, limit: visible }),
  // …
  placeholderData: keepPreviousData,
});`,
            },
            {
                side: 'back',
                title: 'One trigger diffs every register row key by key',
                file: 'supabase/migrations/record_history.sql',
                lang: 'sql',
                note: 'Comparing the row as JSON lets one function serve every table, and a touch that only moved the timestamp writes no history.',
                source: String.raw`declare
  changed text[] := '{}';
  key text;
begin
  if tg_op = 'UPDATE' then
    for key in select jsonb_object_keys(to_jsonb(new)) loop
      if to_jsonb(new) -> key is distinct from to_jsonb(old) -> key
         and key not in ('updated_at', 'created_at') then
        changed := changed || key;
      end if;
    end loop;
    -- A touch that changed nothing but the timestamp is not history.
    if array_length(changed, 1) is null then return new; end if;
  end if;`,
            },
        ],
    },
    {
        slug: 'member-profiles-platform',
        part: 'The whole Express server, the migration runner, every test, the written audit, CI and deployment, plus fixes and a paging hook in the React client.',
        did: [
            {
                layer: 'frontend',
                tag: 'Paged directory hook',
                what: 'React hook that pages the directory and ignores out-of-order responses; a modal focus trap; the wizard split into three section files.',
            },
            {
                layer: 'backend',
                tag: 'Bounded hashing queue',
                what: 'Express server: password hashing behind a first-in, first-out queue with a concurrency cap, and sessions stored as token hashes.',
            },
            {
                layer: 'database',
                tag: 'Migration runner',
                what: 'Versioned migrations with a checksum ledger and a connection-scoped advisory lock; queries ported from PostgreSQL to MariaDB.',
            },
            {
                layer: 'tests',
                tag: 'Render harness',
                what: '52 test files on the Node test runner: jsdom and Testing Library render tests, contract tests and suites against a real database.',
            },
            {
                layer: 'delivery',
                tag: 'CI with a database',
                what: 'GitHub Actions run with a MariaDB service; a systemd service and backup timer, a web server config and a tested restore drill.',
            },
        ],
        effect: [
            {
                before: 'Concurrent sign-ins were rejected with a busy error once the hashing slots were full.',
                after: 'Sign-ins wait their turn in a bounded queue, with the same peak memory.',
            },
            {
                before: 'The profile wizard stayed on section 1 while its header advanced; nothing could render a component in a test.',
                after: 'Every section is reachable, and render tests now cover the wizard and the views.',
            },
            {
                before: 'The directory read whole profile documents, and the client looped every page on start.',
                after: 'The directory filters, searches and counts in SQL and loads one page at a time.',
            },
        ],
        code: [
            {
                side: 'front',
                title: 'Directory paging that ignores stale responses',
                file: 'src/utils/useProfileDirectory.ts',
                lang: 'ts',
                note: 'Search requests can resolve out of order, so only the latest request may replace the visible page or clear the loading state.',
                source: String.raw`const loadPage = useCallback(async (query: DirectoryQuery = {}) => {
  const requestId = ++requestSequence.current;
  const normalizedQuery = { limit: 24, ...query };
  currentQuery.current = normalizedQuery;
  setLoading(true);
  setError(null);
  try {
    const next = await fetchProfilePage(normalizedQuery);
    // …
    if (requestId === requestSequence.current) setPage(next);
    return next;
  // …
  } finally {
    if (requestId === requestSequence.current) setLoading(false);
  }
}, []);`,
            },
            {
                side: 'back',
                title: 'Password hashing waits in a bounded queue',
                file: 'server/security.ts',
                lang: 'ts',
                note: 'Each derivation is memory-heavy, so concurrency stays capped, but callers wait for a slot instead of failing.',
                source: String.raw`let activeHashes = 0;
const waiting: Array<() => void> = [];

async function acquireHashSlot(): Promise<void> {
  if (activeHashes < MAX_CONCURRENT_HASHES) { activeHashes++; return; }
  if (waiting.length >= MAX_QUEUE_DEPTH) {
    // …
  }
  await new Promise<void>(resolve => waiting.push(resolve));
  activeHashes++;
}

function releaseHashSlot(): void {
  activeHashes--;
  waiting.shift()?.();
}`,
            },
        ],
    },
    {
        slug: 'newsroom',
        part: 'The news system, the statistics page, the gated section and all four test files, on an inherited codebase.',
        did: [
            {
                layer: 'alpine',
                tag: 'Filter panel state',
                what: 'Dropdowns and date pickers push choices with $wire.set and reset on a browser event the component dispatches when filters clear.',
            },
            {
                layer: 'laravel',
                tag: 'Safe redirect check',
                what: 'Sign-in for the gated section returns only to same-site paths; video length is fetched on save, with a command to backfill old rows.',
            },
            {
                layer: 'livewire',
                tag: 'Draft and applied filters',
                what: 'News page keeps draft filters apart from applied ones, counts matches before applying and interleaves pinned stories as more load.',
            },
            {
                layer: 'frontend',
                tag: 'Rows move live',
                what: 'Hide and unhide post in the background, move the row between two tables and keep the confirmation across a reload.',
            },
            {
                layer: 'database',
                tag: 'Hidden flag index',
                what: 'Reversible migration adds a hidden flag and a composite index on state and hidden to three content tables, skipping tables already done.',
            },
            {
                layer: 'tests',
                tag: 'Publishing rules',
                what: 'Feature tests cover which story stays important when a draft is published, which places an editor sees and how places are labelled.',
            },
        ],
        effect: [
            {
                before: 'Hiding an item was a form post and redirect that re-rendered a heavy admin index.',
                after: 'The post runs in the background and the row moves between the pending and hidden tables.',
            },
            {
                before: 'Anything offline was treated as waiting to be published.',
                after: 'A hidden flag adds a third state; public queries are untouched because hidden rows stay offline.',
            },
            {
                before: 'Six image forms each carried their own copy of the reorder script.',
                after: 'One shared Blade partial handles drag reorder, the cover badge and the delete confirmation.',
            },
        ],
        code: [
            {
                side: 'front',
                title: 'Filter panel resets on a Livewire event',
                file: 'resources/views/livewire/news-page.blade.php',
                lang: 'blade',
                note: 'Labels and date pickers live outside Livewire’s DOM diff, so the component dispatches an event and Alpine clears them itself.',
                source: String.raw`x-data="{
      placeOpen: false,
      // …
      clearAll() {
          this.placeName = 'All Locations...';
          this.tagName = 'All Tags...';
          this.typeName = 'All News';
          // …
      }
  }"
  x-init="init()"
  @filters-cleared.window="clearAll()">`,
            },
            {
                side: 'back',
                title: 'Query scopes that keep hidden rows out of pending',
                file: 'app/Models/News.php',
                lang: 'php',
                note: 'Hidden rows are also offline, so the pending list must exclude them by name; both scopes filter on the indexed column pair.',
                source: String.raw`public function scopePending($query)
{
    return $query->where('online', '0')->where('hidden', 0);
}

/**
 * Offline and deliberately parked, never to be published.
 */
public function scopeHiddenOnly($query)
{
    return $query->where('online', '0')->where('hidden', 1);
}`,
            },
        ],
    },
    {
        slug: 'job-board',
        part: 'Front-end features and polish on the public site of an existing two-language codebase: image cropping, tabs, responsive and Arabic layout.',
        did: [
            {
                layer: 'tailwind',
                tag: 'Arabic layout',
                what: 'Responsive home page and footer, an Arabic typeface on both languages and logical margins so spacing follows the reading direction.',
            },
            {
                layer: 'alpine',
                tag: 'Hash-driven tabs',
                what: 'How-it-works tabs read the wanted tab from the URL hash, switch on hashchange and scroll into view, so a link can open a given tab.',
            },
            {
                layer: 'laravel',
                tag: 'Zip of all CVs',
                what: 'One action zips every CV for a job under a dated name and skips missing files; form requests switch rules by contract type.',
            },
            {
                layer: 'frontend',
                tag: 'Crop dialog',
                what: 'Crop dialog with fixed ratios writes its result back into the file input through DataTransfer, so the normal form submit is unchanged.',
            },
        ],
        effect: [
            {
                before: 'Applicant CVs were downloaded one at a time.',
                after: 'One button downloads every CV for a job as a single dated zip, removed from disk once sent.',
            },
            {
                before: 'Cover and avatar images were uploaded as chosen.',
                after: 'A crop dialog fixes the ratio and shows where the avatar will sit on the cover.',
            },
            {
                before: 'Any job that was not full time had to give custom hours.',
                after: 'Freelance and service-agreement jobs choose per-day hours or free text in Arabic and English.',
            },
        ],
        code: [
            {
                side: 'front',
                title: 'Cropped image written back into the file input',
                file: 'resources/views/website/company/form.blade.php',
                lang: 'js',
                note: 'Replacing the input’s FileList means the existing form post and server validation receive the cropped file with no new endpoint.',
                source: String.raw`$('#cropperConfirm').on('click', function () {
    if (!cropper) return;
    const canvas = cropper.getCroppedCanvas({
        width: currentTarget === 'cover' ? 1200 : 400,
        height: currentTarget === 'cover' ? 288 : 400,
        // …
        canvas.toBlob(blob => {
            const fileInput = document.getElementById('cover');
            // …
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(file);
            fileInput.files = dataTransfer.files;
    // …
    $('#cropperModal').removeClass('flex').addClass('hidden');
    cropper.destroy();
    cropper = null;`,
            },
            {
                side: 'back',
                title: 'Validation rules that follow the chosen work mode',
                file: 'app/Http/Requests/Job/StoreJobRequest.php',
                lang: 'php',
                note: 'Rules are added only for the branch the form shows, so hidden inputs never block a submit and free text is required in both languages.',
                source: String.raw`$rules['city_id'] = $workPlace !== WorkPlace::Remotely->value
    ? 'required|exists:' . TableConstants::CITIES . ',id'
    : 'nullable';
// …
    $rules['work_mode'] = 'required|in:custom_hours,custom_text';

    if ($workMode === 'custom_hours') {
        // …
    }

    if ($workMode === 'custom_text') {
        $rules += [
            'custom_schedule_en' => 'required|string',
            'custom_schedule_ar' => 'required|string',
        ];
    }`,
            },
        ],
    },
    {
        slug: 'future-os',
        part: 'Designed and directed the product and its design system, and wrote the save protection, the phone shell and the release checks, with AI coding agents.',
        did: [
            {
                layer: 'frontend',
                tag: 'Phone-first shell',
                what: 'Rebuilt the phone shell around one add button and a single next step, with sheets that stay usable above the keyboard.',
            },
            {
                layer: 'frontend',
                tag: 'Design system',
                what: 'A 647-line design system backed by CSS custom properties for colour, type, spacing, motion and safe areas, light and dark.',
            },
            {
                layer: 'frontend',
                tag: 'Capacity scheduler',
                what: 'One scheduler allocates work over up to 90 days from capacity, dependencies and deadlines, and runs twice to show a change.',
            },
            {
                layer: 'database',
                tag: 'Locked saves',
                what: 'Web Locks serialise a compare-and-write between tabs; a digest and revision receipt in IndexedDB rejects stale writes.',
            },
            {
                layer: 'tests',
                tag: 'Ten test files',
                what: 'Node tests for planning, persistence, forms, goals, offline caching, the shell and the Android identity checks.',
            },
            {
                layer: 'delivery',
                tag: 'Release checks',
                what: 'An Android release script checks the application id, the signing certificate and a strictly rising version code.',
            },
        ],
        effect: [
            {
                before: 'Two open tabs could each save the plan, and the later write replaced the earlier one.',
                after: 'Saves run under one lock, and a tab holding an older revision is refused and shown a conflict.',
            },
            {
                before: 'On a phone, adding or logging anything meant finding the right screen first.',
                after: 'One centre button opens a single sheet for adding an action, timing, logging time and changing hours.',
            },
            {
                before: 'The list of open actions ran to six screens on a phone.',
                after: 'Open actions group by past date and next 7 days, then by month, eight rows at a time.',
            },
        ],
        code: [
            {
                side: 'front',
                title: 'Let a sheet scroll when the keyboard shrinks the viewport',
                file: 'www/assets/app.css',
                lang: 'css',
                note: 'With the keyboard open the viewport can be shorter than heading, field and footer, so the whole sheet scrolls instead of its body.',
                source: String.raw`/* A resized keyboard viewport can be shorter than a heading, field and
   footer combined. Let the entire sheet scroll in that case. */
@media (max-height: 360px) {
  dialog.sheet {
    max-height: calc(100dvh - var(--safe-top) - var(--safe-bottom));
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .sheet__form { flex: none; max-height: none; }
  .sheet__body { overflow: visible; }
  .sheet__head { padding-block: var(--space-2); }
}`,
            },
            {
                side: 'back',
                title: 'Reserve the revision, then compare and write',
                file: 'www/assets/core.js',
                lang: 'js',
                note: 'Runs inside a Web Lock. The receipt is reserved first and rolled back if the stored plan changed, so a failed save never moves the revision.',
                source: String.raw`const candidate = preparedBytes();
// …
const digest = await contentDigest(candidate);
// …
if (next !== receipt) await receiptTransaction(db, true, next);
try {
  storageConflict = localStorage.getItem(KEY) !== base;
  if (storageConflict) throw Error('The saved plan changed');
  writePlan(candidate);
} catch (error) {
  if (next !== receipt) await receiptTransaction(db, true, receipt);
  throw error;
}
seenReceipt = next.id;`,
            },
        ],
    },
    {
        slug: 'kaldan-scouts',
        part: 'Designed and specified the product: the roles, the scenarios and the design system. AI coding agents wrote the code to that specification.',
        did: [
            {
                layer: 'frontend',
                tag: 'Offline queue',
                what: 'A local cache and upload queue with optimistic writes; pending fields are layered over live updates and fresh downloads.',
            },
            {
                layer: 'frontend',
                tag: 'Arabic-first layout',
                what: 'Right-to-left by default with logical properties, mirrored icons and page transitions that reverse direction in Arabic.',
            },
            {
                layer: 'frontend',
                tag: 'Second confirmer',
                what: 'Money entries recorded by a unit wait in a list until a second person with the finance permission confirms or rejects them.',
            },
            {
                layer: 'backend',
                tag: 'Notification rules',
                what: 'Notifications come from one pure function shared by the server and the demo, with quiet hours, per-type mutes and no repeats.',
            },
            {
                layer: 'backend',
                tag: 'Service worker',
                what: 'Network-first pages over a saved shell, cache-first assets, push notifications with an app badge, and a wake-up to sync.',
            },
            {
                layer: 'database',
                tag: 'Scoped permissions',
                what: 'Postgres functions decide each permission by scope; row-level security policies and storage file paths call the same check.',
            },
            {
                layer: 'database',
                tag: 'Field-level merge',
                what: 'A SQL function merges JSON by field on conflict, so two phones editing different fields of one record both keep their change.',
            },
        ],
        effect: [
            {
                before: 'Two phones saving the same record: the last whole save won.',
                after: 'Only the changed fields are sent and merged in SQL, so both edits survive.',
            },
            {
                before: 'Pages could list any unit the phone had cached.',
                after: 'Every list passes one visibility rule, the same rule the database applies.',
            },
            {
                before: 'English was the default language.',
                after: 'Arabic is the default, with English as the second language.',
            },
        ],
        code: [
            {
                side: 'front',
                title: 'Page transitions that reverse in a right-to-left layout',
                file: 'app/globals.css',
                lang: 'css',
                note: 'Forward should travel the reading direction, so Arabic swaps the forward and back animations instead of adding new keyframes.',
                source: String.raw`::view-transition-old(root){animation-name:vt-out}
::view-transition-new(root){animation-name:vt-in}
/* … */
@keyframes vt-out{to{opacity:0;transform:translateX(-24px)}}
@keyframes vt-in{from{opacity:0;transform:translateX(32px)}}
@keyframes vt-out-back{to{opacity:0;transform:translateX(24px)}}
@keyframes vt-in-back{from{opacity:0;transform:translateX(-32px)}}
:root[dir="rtl"]::view-transition-old(root){animation-name:vt-out-back}
:root[dir="rtl"]::view-transition-new(root){animation-name:vt-in-back}
/* … */
.topbar,.tabbar,.rail{view-transition-name:none}`,
            },
            {
                side: 'back',
                title: 'Merge a saved record by field instead of replacing it',
                file: 'supabase/schema.sql',
                lang: 'sql',
                note: 'Runs as the caller, so row-level security still applies. Objects are merged key by key; any other value is replaced.',
                source: String.raw`create or replace function public.kv_patch(rows jsonb) returns void
language sql security invoker set search_path = public as $$
  insert into public.kv as t (key, value, updated_at, updated_by)
  -- …
  from jsonb_array_elements(rows) r
  on conflict (key) do update set
    value = case when jsonb_typeof(t.value) = 'object'
                  and jsonb_typeof(excluded.value) = 'object'
                 then t.value || excluded.value else excluded.value end,
    updated_at = excluded.updated_at,
    updated_by = excluded.updated_by;
$$;`,
            },
        ],
    },
    {
        slug: 'ember',
        part: 'Designed and directed the app, and made the home-screen widget layer in my own commits. AI coding agents wrote most of the rest.',
        did: [
            {
                layer: 'frontend',
                tag: 'Day planner',
                what: 'Places flexible habits and tasks in free gaps around fixed commitments, and re-places unfinished items from now onward.',
            },
            {
                layer: 'frontend',
                tag: 'Coaching rules',
                what: 'More than twenty coaching rules read the last seven days and are ranked by a severity score, most important first.',
            },
            {
                layer: 'backend',
                tag: 'Widget tick queue',
                what: 'Home-screen widgets tick habits without opening the app: a native snapshot plus a synchronised queue the app replays.',
            },
            {
                layer: 'backend',
                tag: 'Calendar plugin',
                what: 'A custom Capacitor calendar plugin with a key-to-event map, recurrence rules and all-day events stored in UTC.',
            },
            {
                layer: 'delivery',
                tag: 'Android build',
                what: 'A CI workflow builds the Android package on every push; the web layer ships as plain files with no build step.',
            },
        ],
        effect: [
            {
                before: 'Ticking a habit meant opening the app.',
                after: 'Home-screen widgets queue ticks natively and the app replays them when it opens.',
            },
            {
                before: 'Pages could not be scrolled by touch: html and body both clipped overflow.',
                after: 'Overflow is clipped on html only, and touch scrolling works.',
            },
            {
                before: 'Progress was shown as experience points and monsters.',
                after: 'A never-miss-twice ember tracks the streak instead.',
            },
        ],
        code: [
            {
                side: 'front',
                title: 'Find the next free gap for a flexible item',
                file: 'www/js/planner.js',
                lang: 'js',
                note: 'Today, an unfinished item is only planned from now onward, so a missed slot moves itself to the next free gap before bedtime.',
                source: String.raw`const free = (s, dur) => {
  for (let guard = 0; guard < 60; guard++) {
    const hit = busy.find(([a, b]) => s < b + 5 && s + dur > a - 5);
    if (!hit) return s + dur <= sleep - 10 ? s : null;
    s = up5(hit[1] + 5);
  }
  return null;
};
// …
  else {
    const earliest = isToday ? Math.max(f.pref, up5(now + 2)) : f.pref;
    tm = free(earliest, f.dur);
    if (tm == null && earliest > f.pref) tm = null;
    if (tm == null) { unplaced.push(f); continue; }
    f.moved = tm - f.pref >= 20;
  }`,
            },
            {
                side: 'back',
                title: 'Queue widget ticks until the app next opens',
                file: 'android/…/WidgetStore.java',
                lang: 'java',
                note: 'Widgets run without the web view, so a tick is appended to native storage and taken in one synchronised step when the app replays it.',
                source: String.raw`static synchronized void addTick(Context c, JSONObject tick) {
    try {
        JSONArray a = new JSONArray(prefs(c).getString("ticks", "[]"));
        a.put(tick);
        prefs(c).edit().putString("ticks", a.toString()).apply();
    } catch (Exception ignored) {}
}
// …
static synchronized JSONArray takeTicks(Context c) {
    JSONArray a;
    // …
    prefs(c).edit().putString("ticks", "[]").apply();
    return a;
}`,
            },
        ],
    },
    {
        slug: 'arpa',
        part: 'Design, front end and tooling, solo: the sound, the generated artwork, the thumbnail loader and the page builder, with an AI coding agent in my workflow.',
        did: [
            {
                layer: 'frontend',
                tag: 'Plucked lyre',
                what: 'A lyre you can pluck: Web Audio oscillator partials through a low-pass sweep into a generated reverb impulse, on click only.',
            },
            {
                layer: 'frontend',
                tag: 'Generative artwork',
                what: 'Twelve composition functions draw SVG artwork from a seeded random generator, so every run produces the same images.',
            },
            {
                layer: 'frontend',
                tag: 'Thumbnail loader',
                what: 'Checks the real width of each video still, because a missing one returns a small placeholder, and steps down through sizes.',
            },
            {
                layer: 'frontend',
                tag: 'Scroll-driven light',
                what: 'One scroll value in a custom property drives the warm wash, the vignette and 21 flames. Written by the AI coding agent on my direction.',
            },
            {
                layer: 'delivery',
                tag: 'Page builder',
                what: 'A Python script composes the pages from one shared shell; the generated HTML is committed, so there is nothing to build on deploy.',
            },
            {
                layer: 'delivery',
                tag: 'Static hosting',
                what: 'Hosting is configured with no install or build command and security headers on every response.',
            },
        ],
        effect: [
            {
                before: 'Two of nine tiles showed a grey placeholder: a missing still answers as a success, so no error fired.',
                after: 'An image narrower than expected counts as a placeholder, and the loader steps down a size.',
            },
            {
                before: 'Tile artwork was picked from a shared pool of images.',
                after: 'Each recording has its own composition, reproducible from a seeded generator.',
            },
            {
                before: 'Tiles depended on the video host being reachable.',
                after: 'With the host unreachable, all nine tiles fall through to their local artwork.',
            },
        ],
        code: [
            {
                side: 'front',
                title: 'Pluck one string with the Web Audio API',
                file: 'js/main.js',
                lang: 'js',
                note: 'A fast attack, a long exponential decay and a closing filter make three plain oscillators read as a plucked string.',
                source: String.raw`const pluck = (ac, freq, at, gain) => {
  const out = ac.createGain();
  out.gain.setValueAtTime(0, at);
  out.gain.linearRampToValueAtTime(gain, at + 0.014);
  out.gain.exponentialRampToValueAtTime(0.0001, at + 2.6);
  // …
  lp.frequency.setValueAtTime(4000, at);
  lp.frequency.exponentialRampToValueAtTime(650, at + 1.8);
  // …
  [[1, 1], [2, 0.3], [3, 0.13]].forEach(([mult, amp]) => {
    const osc = ac.createOscillator();
    osc.type = mult === 1 ? 'triangle' : 'sine';
    osc.frequency.value = freq * mult;
    // …
    osc.start(at); osc.stop(at + 2.8);
  });`,
            },
            {
                side: 'back',
                title: 'Draw a sunburst from a seeded random generator',
                file: 'tools/make-art.js',
                lang: 'js',
                note: 'The generator is seeded with a fixed number, so the artwork is identical on every run and can be regenerated instead of stored by hand.',
                source: String.raw`function gloria() {
  const cx = W / 2, cy = H * .96;
  const r = rng(7);
  let rays = '';
  for (let i = 0; i < 64; i++) {
    const a = -Math.PI + (i / 63) * Math.PI;
    const len = lerp(560, 940, Math.pow(Math.abs(Math.sin(a)), .7))
      * (.75 + r() * .5);
    const wdt = r() * 5 + .6;
    const o = (.1 + r() * .5) * (.35 + .65 * Math.abs(Math.sin(a)));
    // …
  }`,
            },
        ],
    },
];

export const workDetail = (slug: string): WorkDetail | undefined =>
    workDetails.find((detail) => detail.slug === slug);
