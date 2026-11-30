const art = '/__concept/system-assembly.webp';
const systemPath = '/systems/01-it-ops-helpdesk/';
const arrow = '<span class="sa-arrow" aria-hidden="true">↗</span>';

const chapters = {
  systems: ['Systems', [
    ['Compare engineering scope', '#sa-matrix'],
    ['Portfolio & funding', '/systems/03-portfolio-kpi-engine/'],
    ['HR lifecycle', '/systems/02-hr-lifecycle-crm/'],
    ['IT operations', systemPath],
  ]],
  vault: ['Component vault', [
    ['Status vocabulary', '#status-tone-vocabulary'],
    ['Assignee control', '#shared-options-popover'],
    ['Bilingual search', '#bilingual-ask-palette'],
    ['Desk layout engine', '#flush-row-desk-grid'],
  ]],
  'ai-kit': ['AI toolkit', [
    ['Browse blueprints', '#sa-blueprints'],
    ['Build your own prompt', '/ai-kit/prompt-builder/'],
    ['Explore skill guides', '/claude-code-skills/'],
  ]],
  templates: ['Templates', [
    ['Choose a template', '#sa-templates'],
    ['Architecture spec', '#01-system-architecture-spec'],
    ['Readiness checklist', '#02-pre-code-readiness-checklist'],
  ]],
  lab: ['Prototype lab', [
    ['Date planner', '#date-planner'], ['Habit tracker', '#habit-tracker'],
    ['Landing study', '#landing-redesign'], ['Meal configurator', '#meal-configurator'],
  ]],
};

function assembleHome(html) {
  // Keep the actual island, its serialization, and its hydration script together.
  const hero = /<section class="hero"[^>]*>[\s\S]*?(<div class="featured"[^>]*>[\s\S]*?<\/div>)\s*(<div class="availability"[^>]*>[\s\S]*?<\/div>)\s*<\/section>/;
  const home = html.replace(hero, (_, island, availability) => `
    <section class="sa-cover" aria-labelledby="home-title">
      <div class="sa-introduction">
        <p class="sa-byline"><span aria-hidden="true"></span> Youssef Kharbout</p>
        <h1 id="home-title">Systems<br>at work<span>.</span></h1>
        <p class="sa-deck">I’m a full-stack engineer and systems architect building workflow software for portfolio tracking, HR and IT operations.</p>
        <nav class="sa-actions" aria-label="Explore the workbench">
          <a class="sa-primary" href="/systems/">Explore systems ${arrow}</a>
          <a class="sa-secondary" href="/cv/">Read my CV ${arrow}</a>
        </nav>
        ${availability}
      </div>
      <figure class="sa-plate">
        <div class="sa-art"><img src="${art}" width="1160" height="850" alt="Exploded illustration of an endpoint enclosure, circuit board and port chassis." fetchpriority="high"></div>
        <figcaption>
          <div><span class="sa-caption-label">Featured case study / SYS-01</span>
            <a href="${systemPath}">IT operations &amp; asset helpdesk ${arrow}</a>
          </div>
        </figcaption>
      </figure>
    </section>
    <section class="sa-station" aria-labelledby="sa-run">
      <div class="sa-station-copy">
        <span class="sa-label">Interactive demonstration</span>
        <h2 id="sa-run">Try a workflow<span>.</span></h2>
        <p>Compare a portfolio rollup or price a leave request. Change the inputs to see how each system reaches its result.</p>
        <a href="/systems/">All six demonstrations ${arrow}</a>
      </div>
      ${island}
    </section>`);
  return home.replace('</head>', `<link rel="preload" as="image" href="${art}"></head>`);
}

function chapterIndex(html, family) {
  const [label, links] = chapters[family];
  const card = `<nav class="sa-chapter-index" aria-label="${label} shortcuts">${links.map(([name, href]) => `<a href="${href}"><span>${name}</span>${arrow}</a>`).join('')}</nav>`;
  return html.replace(/(<header class="page-heading"[^>]*>)([\s\S]*?)(<\/header>)/,
    (_, start, content, end) => `${start}<div class="sa-chapter-copy">${content}</div>${card}${end}`);
}

export function transform(html, pathname) {
  const parts = pathname.replace(/\/index\.html$/, '/').split('/').filter(Boolean);
  const [family, detail] = parts;
  const type = parts.length === 0 ? 'home' : family === 'vault' && detail === 'preview' ? 'specimen'
    : family === 'vault' && detail === 'source' ? 'source' : family === 'systems' && detail ? 'study'
    : family === 'ai-kit' && detail ? 'builder' : family === 'claude-code-skills' && detail ? 'guide' : family;
  html = html.replace(/<html(?=[\s>])/, `<html data-assembly="${type}"`);
  if (!family) return assembleHome(html);
  if (type === 'specimen' && /^[a-z0-9-]+$/.test(parts[2])) {
    const returnLink = `<nav class="sa-specimen-bar no-print" aria-label="Standalone preview"><a href="/vault/#${parts[2]}"><i class="sa-arrow" aria-hidden="true">←</i> Return to component vault</a><span>Live example</span></nav>`;
    return html.replace(/(<body\b[^>]*>)/, `$1${returnLink}`);
  }
  if (parts.length === 1 && Object.hasOwn(chapters, family)) {
    html = chapterIndex(html, family);
    const starts = {
      systems: ['<div class="systems-matrix"', '<div id="sa-matrix" class="systems-matrix"'],
      'ai-kit': ['<div class="kit-grid"', '<div id="sa-blueprints" class="kit-grid"'],
      templates: ['<div class="template-workspace"', '<div id="sa-templates" class="template-workspace"'],
    };
    if (starts[family]) html = html.replace(...starts[family]);
  }
  return html;
}
