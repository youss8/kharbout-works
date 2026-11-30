// This transform runs against the built Astro pages on the concept's preview origin.
// The working islands and their original document, props and asset URLs stay together.
const library = [
    ['/vault/', 'Component vault', 'Reusable code and previews'],
    ['/ai-kit/', 'AI toolkit', 'Prompt blueprints and builder'],
    ['/claude-code-skills/', 'Skill guides', 'Examples and agent support'],
    ['/templates/', 'Templates', 'Architecture and operations'],
];

const sectionNotes = {
    '/systems/': ['Open a case study', [
        ['/systems/03-portfolio-kpi-engine/', 'Portfolio & funding'],
        ['/systems/02-hr-lifecycle-crm/', 'HR lifecycle'],
        ['/systems/01-it-ops-helpdesk/', 'IT operations'],
    ]],
    '/vault/': ['Try a component', [
        ['#status-tone-vocabulary', 'Status vocabulary'],
        ['#spreadsheet-importer-register', 'Spreadsheet importer'],
        ['#html-svg-sankey-flow', 'Funding flow'],
    ]],
    '/ai-kit/': ['Open a blueprint', [
        ['#gem-schema-architect', 'Schema architect'],
        ['#gem-bug-to-spec', 'Bug report to specification'],
        ['#workflow-intake-triage-pipeline', 'Intake triage'],
    ]],
    '/lab/': ['Open a prototype', [
        ['#date-planner', 'Date planner'],
        ['#habit-tracker', 'Habit tracker'],
        ['#meal-configurator', 'Meal configurator'],
    ]],
    '/templates/': ['Open a template', [
        ['#01-system-architecture-spec', 'Architecture record'],
        ['#03-state-machine-permission-matrix', 'Permission matrix'],
        ['#05-technical-handover-guide', 'Technical handover'],
    ]],
    '/systems/01-it-ops-helpdesk/': ['Try the workflow', [
        ['#service-desk', 'Service desk'],
        ['#estate-overview', 'Endpoint estate'],
    ]],
};

function note([title, links]) {
    return `<nav class="press-note" aria-label="${title}"><strong>${title}</strong>${links.map(([url, label]) => `<a href="${url}">${label}<span aria-hidden="true">↗</span></a>`).join('')}</nav>`;
}

function navigation(path) {
    const current = (url) => path.startsWith(url) ? ' aria-current="page"' : '';
    return `<nav class="desktop-links press-nav" aria-label="Primary navigation">
        <a href="/systems/"${current('/systems/')}>Case studies</a>
        <details class="press-library"><summary>Library <span aria-hidden="true">⌄</span></summary>
            <div class="press-menu">${library.map(([url, label, detail]) => `<a href="${url}"${current(url)}><strong>${label}</strong><small>${detail}</small></a>`).join('')}</div>
        </details>
        <a href="/lab/"${current('/lab/')}>Lab</a><a href="/cv/"${current('/cv/')}>CV</a>
    </nav>`;
}

const homeIntro = `<div class="press-intro">
    <p class="press-author"><span class="press-dot" aria-hidden="true"></span>Youssef Kharbout</p>
    <h1 id="home-title" data-moment="liquid-type">Workflow<br>engineering.</h1>
    <p class="press-deck">I build software for the teams that track funding, approve leave and keep IT operations running.</p>
    <nav class="press-actions" aria-label="Start exploring">
        <a class="press-button btn btn--primary" href="#featured-workflows">Try a workflow <span aria-hidden="true">↘</span></a>
        <a class="press-text-link" href="/cv/">Read my CV <span aria-hidden="true">↗</span></a>
    </nav>
</div>`;

const instrument = `<div class="press-instrument" data-visual>
    <div class="press-chart-head"><span>Portfolio sample</span><span>EMP-02</span></div>
    <img class="press-dial" src="/__concept/retention.webp" width="1080" height="576"
        alt="90 radial fins represent the participants at two reporting sites. The 61 yellow fins mark retained placements." fetchpriority="high">
    <div class="press-sites" hidden aria-label="Retention rates at the two reporting sites">
        <div><span>North Hub <small>52 of 70</small></span><strong>74.3%</strong><i style="--rate:74.3%" aria-hidden="true"></i></div>
        <div><span>Harbor Point <small>9 of 20</small></span><strong>45.0%</strong><i style="--rate:45%" aria-hidden="true"></i></div>
    </div>
    <div class="press-days" hidden aria-label="Sample leave period"><span>Wed<b>23</b></span><span>Thu<b>24</b></span><span>Fri<b>25</b></span><span>Sat<b>26</b></span></div>
    <div class="press-legend"><span>Retained <b>61</b></span><span>Other participants <b>29</b></span></div>
</div>`;

const principles = `<section class="principles" aria-labelledby="pillars-heading">
    <div class="press-iris" data-moment="iris-opens" aria-hidden="true"></div>
    <div class="section-heading"><h2 id="pillars-heading">Engineering in practice</h2></div>
    <div class="pillar-grid">
        <article><div class="press-proof" aria-hidden="true"><b>52 of 70</b><b>9 of 20</b><i>→</i><b>61 of 90</b></div>
            <h3>Portfolio rollups</h3><p>The reporting query pools participants across sites before it calculates a retention rate.</p>
            <a href="/systems/03-portfolio-kpi-engine/#kpi-cockpit">Compare rollup methods ↗</a></article>
        <article><div class="press-proof press-week" aria-hidden="true"><b>W<small>8h</small></b><b>T<small>8h</small></b><b>F<small>0h</small></b><b>S<small>0h</small></b></div>
            <h3>Leave calculations</h3><p>A single quote accounts for working hours, weekends and holidays before the request goes to a manager.</p>
            <a href="/systems/02-hr-lifecycle-crm/#leave-engine">Price a leave request ↗</a></article>
        <article><div class="press-proof press-prompt" aria-hidden="true"><code>DOMAIN</code><i>→</i><span>Prompt</span></div>
            <h3>Reusable AI prompts</h3><p>The schema blueprint takes a domain, database engine and scale constraints. You can inspect its prompt before exporting.</p>
            <a href="/ai-kit/#gem-schema-architect">Open the schema blueprint ↗</a></article>
    </div>
</section>`;

export function transform(html, pathname) {
    const path = pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
    const family = path.split('/')[1] || 'home';
    html = html.replace(/<html\b/, `<html data-press="${family}" data-type="software" data-radius="sharp" data-buttons="solid"`)
        .replace('</head>', '<meta name="page-type" content="software"><meta name="site-kind" content="software"></head>');
    // Preview fragments have their own controls and use the concept's palette only.
    if (!html.includes('class="site-header')) return html;
    html = html.replace(/<nav class="desktop-links"[^>]*>[\s\S]*?<\/nav>/, navigation(path));
    if (path === '/') {
        html = html.replace(/(<main[^>]*)(>)([\s\S]*?)<div class="workbench"([^>]*)>/, '$1 class="workbench"$4>$3')
            .replace(/<\/div>(\s*)<\/main>/, '$1</main>')
            .replace(/<section class="hero"/, '<section class="hero press-cover" data-enter')
            .replace(/<div class="intro"[^>]*>[\s\S]*?(?=<div class="featured")/, homeIntro)
            .replace(/(<div class="featured"[^>]*>)/, '$1' + instrument)
            .replace(/<section class="principles"[^>]*>[\s\S]*?<\/section>/, principles)
            .replace(/(<h3[^>]*>)([^<]+)\s*<span aria-label="\d+ entries"[^>]*>(\d+)<\/span><\/h3>(<p[^>]*>)/g,
                (_, title, label, count, description) => `${title}${label.trim()}</h3>${description}<small class="press-count">${Number(count)} entries</small> `)
            .replace(/(<div class="availability"[^>]*>)/, '$1<a class="press-scroll" href="#systems-heading">Selected work <span aria-hidden="true">↓</span></a>');
    } else {
        html = html.replace(/<h1(?=[\s>])/, '<h1 data-enter data-moment="liquid-type"');
        const selection = sectionNotes[path];
        if (selection) html = html.replace(/(<header class="page-heading"[^>]*>)([\s\S]*?)<\/header>/, (_, head, content) =>
            `${head}<div class="press-heading-copy">${content}</div>${note(selection)}</header>`);
    }
    return html;
}
