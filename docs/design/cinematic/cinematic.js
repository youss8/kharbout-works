/* Cinematic home concept: Lenis drives the scroll, GSAP ScrollTrigger directs the scenes,
   Alpine owns the state (work reel, approval race, playbook). Copy mirrors src/data/home.json. */

const WORK = [
  { id: 'race', kind: 'Backend · concurrency', title: 'The double-click that can’t double-approve',
    problem: 'Two reviewers press Approve in the same second, or one browser retries a lost response.',
    move: 'An idempotency key is reserved inside the transaction, and the update only matches the version the reviewer saw. One approval is saved, one audit event is written, and the loser gets a clear 409.',
    tags: ['Laravel', 'Transactions', 'Pest'], href: '/developer/request-trace/', cta: 'Replay the race', caption: 'Two writers, one winner',
    fig: [[['node', 'Reviewer A'], ['arrow'], ['hit', 'version 1 → 2'], ['arrow'], ['pass', '200 OK']], [['node', 'Reviewer B'], ['arrow'], ['muted', 'version 1 is gone'], ['arrow'], ['fail', '409 Conflict']]] },
  { id: 'ratio', kind: 'Backend · reporting', title: 'One number, two engines',
    problem: 'A dashboard in PHP and an export in SQL showed different percentages for the same sites, because one averaged averages.',
    move: 'I defined the pooled ratio once, Σn ÷ Σd, and implemented it identically in PHP and in a MySQL derived table, with sites missing a denominator excluded and counted. The same tests run against both.',
    tags: ['Laravel', 'MySQL', 'Query design'], href: '/systems/03-portfolio-kpi-engine/#kpi-cockpit', cta: 'Open the KPI demo', caption: 'Same formula, same answer',
    fig: [[['node', 'PHP service'], ['arrow'], ['hit', 'Σn ÷ Σd × 100']], [['node', 'MySQL query'], ['arrow'], ['hit', 'Σn ÷ Σd × 100']], [['pass', 'Results match'], ['fail', 'avg of averages']]] },
  { id: 'snapshot', kind: 'Data modelling · history', title: 'Terms frozen at signature',
    problem: 'A live record keeps changing, but the business must always be able to show exactly what was signed.',
    move: 'Each amendment stores an allow-listed before and after snapshot. asSigned() rebuilds the original terms from the first one, applying refuses if the live row has drifted, and a weekly job checks the chain is unbroken.',
    tags: ['Laravel', 'Eloquent', 'Encryption'], href: '/systems/02-hr-lifecycle-crm/#attendance-amend', cta: 'Compare signed and current', caption: 'History you can rebuild',
    fig: [[['lock', 'Signed'], ['arrow'], ['node', 'Amendment 1'], ['arrow'], ['node', 'Amendment 2'], ['arrow'], ['hit', 'Live']], [['muted', 'asSigned()'], ['arrow'], ['pass', 'original terms, intact']]] },
  { id: 'quote', kind: 'Livewire · live feedback', title: 'The answer before you submit',
    problem: 'People filed requests without knowing what they would cost, then argued with the result.',
    move: 'One stateless quote() service prices a request day by day and powers the live preview, validation, reservation and final deduction, so the screen and the server can never disagree.',
    tags: ['Livewire', 'Alpine.js', 'Service design'], href: '/systems/02-hr-lifecycle-crm/#leave-engine', cta: 'Try the live quote', caption: 'One engine behind every step',
    fig: [[['node', 'Preview'], ['node', 'Validate'], ['node', 'Reserve'], ['node', 'Deduct']], [['down']], [['hit', 'quote()'], ['arrow'], ['pass', 'same result everywhere']]] },
  { id: 'gate', kind: 'Interface · workflow', title: 'A workflow that refuses illegal moves',
    problem: 'Status dropdowns let anyone jump a record to any state, and the audit trail paid for it.',
    move: 'A lifecycle stepper shows only the transitions the current role may take, explains why the others are locked, and is enforced again on the server. It ships as a kit for Alpine, React and Livewire.',
    tags: ['Livewire', 'Alpine.js', 'Tailwind CSS'], href: '/vault/#status-gate-lifecycle', cta: 'Open the kit', caption: 'Only the allowed next step',
    fig: [[['pass', 'Draft'], ['arrow'], ['hit', 'In review'], ['arrow'], ['node', 'Approved']], [['fail', 'Draft → Approved'], ['muted', 'blocked, with the reason']]] },
  { id: 'views', kind: 'Interface · data tables', title: 'Filters that remember you',
    problem: 'Every visit to a long table started with rebuilding the same five filters.',
    move: 'Saved views keep filters, sort and columns per person, survive a reload and travel in the URL, so a link opens the exact table a colleague was looking at.',
    tags: ['Alpine.js', 'Tailwind CSS', 'URL state'], href: '/vault/#saved-views-sticky-filters', cta: 'Open the kit', caption: 'State that travels with the link',
    fig: [[['node', 'Status: open'], ['node', 'Owner: me'], ['node', 'Sort: newest']], [['down']], [['hit', 'Saved view'], ['arrow'], ['pass', '?view=my-open']]] },
];

const PLAYBOOK = [
  { title: 'Resources and references', summary: 'I answer a question once, then turn the answer into something the whole team can reuse.', label: 'Browse the Vault', href: '/vault/',
    points: ['Reusable kits with source, tests and install steps instead of copy-paste snippets', 'Reference implementations for the hard cases: concurrency, imports, permissions', 'Options compared with their trade-offs, including the ones nobody asked for'] },
  { title: 'Confidential data', summary: 'Production data stays in production. Everything I show or test with is built to be safe to share.', label: 'See the permission tests', href: '/developer/workflow-regression/',
    points: ['Sensitive fields encrypted in dedicated columns and kept out of logs and JSON', 'Least-privilege roles enforced on the server, never only in the interface', 'Demos and fixtures generated, and the repository scanned for private names before release'] },
  { title: 'Git and repository discipline', summary: 'History is documentation. A reviewer should understand a change from the branch name down.', label: 'Read the contributing guide', href: 'https://github.com/youss8/kharbout-works/blob/main/CONTRIBUTING.md',
    points: ['One issue per branch, named for the change a maintainer will look for', 'Small Conventional Commits in plain English, each one buildable', 'Pull requests that say what changed for the user and how it was verified'] },
  { title: 'Plans for multi-developer teams', summary: 'I break a project into streams that can move in parallel without colliding.', label: 'Open the planning templates', href: '/templates/',
    points: ['Shared conventions and a written design system before the first feature', 'Work split by boundary, so two developers never edit the same files', 'Planning templates, review checklists and clean handoffs between people'] },
  { title: 'AI in the workflow', summary: 'I use AI where it removes repetition, with tests and a human on every merge.', label: 'See the Claude Code skills', href: '/claude-code-skills/',
    points: ['Claude Code skills that encode the team’s own standards and review rules', 'Prompt blueprints with recorded runs, so results can be checked and repeated', 'Automation for the boring parts: fixtures, checks, summaries and first drafts'] },
  { title: 'Retiring the old way', summary: 'Moving a team off spreadsheets and paper is a people project as much as a code one.', label: 'Build a CSV test pack', href: '/developer/csv-test-packs/',
    points: ['Importers that accept the messy files a team really has, with honest error reports', 'Old and new run side by side until the numbers match', 'Screens shaped around the existing habit, so adoption needs no training day'] },
];

/* ---------- Alpine: state ---------- */
document.addEventListener('alpine:init', () => {
  Alpine.data('work', () => ({ items: WORK }));
  Alpine.data('playbook', () => ({ items: PLAYBOOK }));

  // Mirrors App\Livewire\Home::approve(): the first writer moves version 1 to 2, the second finds no row.
  Alpine.data('race', () => ({
    version: 1,
    results: {},
    log: [['cmd', 'two reviewers loaded request #41 at version 1']],
    approve(lane) {
      const who = 'Reviewer ' + lane.toUpperCase();
      if (this.results[lane]) {
        this.log.push(['step', `${who} retries with the same idempotency key: stored answer replayed`]);
        return;
      }
      this.log.push(['cmd', `POST /requests/41/approve  (${who}, expects version 1)`]);
      if (this.version === 1) {
        this.version = 2;
        this.results[lane] = { status: 200, text: '200 OK · approved, version 2 · 1 audit event' };
        this.log.push(['ok', 'UPDATE … WHERE version = 1 matched 1 row, version is now 2'], ['ok', '1 audit event written']);
      } else {
        this.results[lane] = { status: 409, text: '409 Conflict · stale_version · state approved' };
        this.log.push(['warn', 'UPDATE … WHERE version = 1 matched 0 rows: 409 stale_version']);
      }
      if (this.log.length > 7) this.log = this.log.slice(-7);
    },
    reset() {
      this.version = 1;
      this.results = {};
      this.log = [['cmd', 'two reviewers loaded request #41 at version 1']];
    },
  }));
});

/* ---------- Direction ---------- */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

window.addEventListener('load', async () => {
  gsap.registerPlugin(ScrollTrigger, SplitText);
  await document.fonts.ready;

  let lenis = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    window.scrollTo(0, 0);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const target = $(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(target, { duration: 1.4 }) : target.scrollIntoView();
  }));

  // Alpine adds the six cards ahead of the closing one, and scroll snapping would stay on that last card.
  $('.work__viewport').scrollLeft = 0;

  theme();
  if (reduced) return hud();

  cursor();
  magnets();
  scenes();
  hud(); // after the pinned scenes, so its triggers are measured with their spacers in place
  ScrollTrigger.refresh();
  intro(lenis);
});

/* The preloader counts a test run, lifts like a curtain, then the name rises letter by letter. */
function intro(lenis) {
  const chars = $$('[data-chars]').map((el) => SplitText.create(el, { type: 'chars', aria: 'none' }).chars);
  const count = { v: 0 };
  gsap.set('.hero__arch', { clipPath: 'inset(100% 0 0 0)' });
  gsap.set('.hero__arch img', { scale: 1.35 });

  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .to('.pre__log li', { opacity: 1, stagger: 0.16, duration: 0.3 })
    .to(count, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { $('[data-pre-count]').textContent = Math.round(count.v); } }, 0)
    .to('.pre__bar', { scaleX: 1, duration: 1.3, ease: 'power2.inOut' }, 0)
    .to('.pre', { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '+=0.15')
    .add(() => lenis?.start())
    .to('.hero__arch', { clipPath: 'inset(0% 0 0 0)', duration: 1.4 }, '-=0.5')
    .to('.hero__arch img', { scale: 1, duration: 1.8 }, '<')
    // chars holds both copies of the name (page copy, then portrait copy): first names together, then surnames.
    .from([chars[0], chars[2]], { yPercent: 110, stagger: 0.045, duration: 1.1 }, '<0.1')
    .from([chars[1], chars[3]], { yPercent: 110, stagger: 0.045, duration: 1.1 }, '<0.12')
    .from('.hero__tall span', { opacity: 0, scale: 1.25, stagger: { each: 0.09, from: 'center' }, duration: 1.4 }, '<')
    .from('.hero__side > *, .hero__cue, .hud > *, .hud__scene', { y: 24, opacity: 0, stagger: 0.06, duration: 0.9 }, '<0.35')
    .set('.pre', { display: 'none' });
}

function scenes() {
  const mm = gsap.matchMedia();

  // 01 · The name parts like curtains and the portrait leans in as the reader leaves.
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    .to('.hero__line--a', { xPercent: -22 }, 0)
    .to('.hero__line--b', { xPercent: 22 }, 0)
    .to('.hero__tall span:nth-child(-n+2)', { xPercent: -40, stagger: -0.05 }, 0)
    .to('.hero__tall span:nth-child(n+4)', { xPercent: 40, stagger: 0.05 }, 0)
    .to('.hero__arch', { scale: 1.1 }, 0)
    .to('.hero__side, .hero__cue', { opacity: 0, y: -40 }, 0);

  // The portrait follows the pointer a little: it reads as a person, not a picture.
  const img = $('.hero__arch img');
  const mx = gsap.quickTo(img, 'x', { duration: 0.9, ease: 'power3' });
  const my = gsap.quickTo(img, 'y', { duration: 0.9, ease: 'power3' });
  $('.hero').addEventListener('pointermove', (e) => {
    mx((e.clientX / innerWidth - 0.5) * -22);
    my((e.clientY / innerHeight - 0.5) * -14);
  });

  // 02 · The thesis inks itself in as it is read.
  $$('[data-fill]').forEach((el) => {
    const { words } = SplitText.create(el, { type: 'words' });
    gsap.fromTo(words, { opacity: 0.12 }, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'bottom 48%', scrub: true } });
  });

  // Headings rise line by line out of a mask.
  $$('[data-rise]').forEach((el) => {
    SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: (self) =>
      gsap.from(self.lines, { yPercent: 105, duration: 1.1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } }) });
  });
  $$('[data-reveal]').forEach((el, i) => gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', delay: (i % 3) * 0.08, scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));

  // 03 · Scroll performs the migration: the wipe is tied to progress, and the unknowns count down.
  const stage = $('.cut__stage');
  ScrollTrigger.create({
    trigger: '.cut', start: 'top top', end: '+=170%', pin: true, scrub: 0.4,
    onUpdate: ({ progress }) => {
      const p = gsap.utils.clamp(0.04, 1, gsap.utils.mapRange(0.05, 0.9, 0.04, 1, progress));
      stage.style.setProperty('--p', p);
      $('[data-cut-pct]').textContent = Math.round(gsap.utils.mapRange(0.04, 1, 0, 100, p));
      $('[data-cut-left]').textContent = Math.round(8 * (1 - gsap.utils.mapRange(0.04, 1, 0, 1, p)));
    },
  });

  // 04 · On wide screens the reel runs sideways while the page is held. Small screens swipe it.
  mm.add('(min-width: 901px)', () => {
    const track = $('.work__track');
    const distance = () => track.scrollWidth - innerWidth;
    const cards = $$('.card:not(.card--end)', track);
    const tween = gsap.to(track, {
      x: () => -distance(), ease: 'none',
      scrollTrigger: {
        trigger: '.work', start: 'top top', end: () => '+=' + distance(), pin: true, scrub: 0.6, invalidateOnRefresh: true,
        onUpdate: ({ progress }) => {
          gsap.set('.work__bar i', { scaleX: progress });
          $('[data-work-no]').textContent = String(Math.min(cards.length, Math.floor(progress * cards.length * 1.08) + 1)).padStart(2, '0');
        },
      },
    });
    cards.forEach((card) => {
      gsap.from($('.card__no', card), { xPercent: 45, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      gsap.from($$('.fig__row', card), { opacity: 0, x: 30, stagger: 0.12, duration: 0.6, ease: 'power3.out', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 65%', toggleActions: 'play none none reverse' } });
    });
  });

  // 06 · Numbers count up once.
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    const o = { v: 0 };
    gsap.to(o, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); }, scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });

  // 07 · Each habit settles back as the next one lands on it.
  mm.add('(min-width: 901px)', () => {
    const habits = $$('.habit');
    habits.forEach((card, i) => {
      if (!habits[i + 1]) return;
      gsap.fromTo(card, { scale: 1, filter: 'brightness(1)' }, { scale: 0.95, filter: 'brightness(0.9)', ease: 'none', scrollTrigger: { trigger: habits[i + 1], start: 'top 60%', end: 'top 18%', scrub: true } });
    });
  });

  // 08 · The closing title scales up into place.
  gsap.from('.bigbtn', { scale: 0, rotate: -90, duration: 1.2, ease: 'back.out(1.6)', scrollTrigger: { trigger: '.contact__cta', start: 'top 88%', once: true } });
}

/* Scene counter and the progress rail. */
function hud() {
  // The current scene is the last one whose top edge has passed mid-screen. Reading the live
  // rectangle keeps this right while a scene is pinned, where trigger positions would not be.
  const sections = $$('[data-scene]');
  let current = -1;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: () => {
      let i = 0;
      sections.forEach((section, n) => { if (section.getBoundingClientRect().top <= innerHeight * 0.55) i = n; });
      if (i === current) return;
      current = i;
      $('[data-scene-no]').textContent = String(i + 1).padStart(2, '0');
      $('[data-scene-name]').textContent = sections[i].dataset.scene;
    },
  });
  // Blend mode turns the HUD blue over the orange closing scene, so it switches to plain ink there.
  ScrollTrigger.create({ trigger: '.contact', start: 'top 60px', toggleClass: { targets: '.hud', className: 'is-plain' } });
  ScrollTrigger.create({ trigger: '.contact', start: 'top bottom-=50', toggleClass: { targets: '.hud__scene, .hud__progress', className: 'is-plain' } });
  gsap.to('.hud__progress i', { scaleY: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });
}

/* The logo's cursor, loose on the page: a dot that grows a verb over anything actionable. */
function cursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.documentElement.classList.add('has-cursor');
  const el = $('.cursor');
  const label = $('span', el);
  const x = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
  const y = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => { x(e.clientX); y(e.clientY); el.style.opacity = 1; });
  document.addEventListener('pointerover', (e) => {
    const hit = e.target.closest('[data-cursor]');
    const link = !hit && e.target.closest('a, button');
    el.classList.toggle('is-label', !!hit);
    el.classList.toggle('is-link', !!link);
    label.textContent = hit ? hit.dataset.cursor : '';
  });
}

function magnets() {
  $$('[data-magnetic]').forEach((el) => {
    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      x((e.clientX - r.left - r.width / 2) * 0.35);
      y((e.clientY - r.top - r.height / 2) * 0.35);
    });
    el.addEventListener('pointerleave', () => { x(0); y(0); });
  });
}

/* Light and dark, stored under the same key the rest of the site uses. The swap opens as a circle from the button. */
function theme() {
  const root = document.documentElement;
  const button = $('[data-theme-toggle]');
  const sync = () => {
    const dark = root.dataset.theme === 'dark';
    button.setAttribute('aria-pressed', dark);
    button.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  };
  sync();
  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      root.dataset.theme = next;
      try { localStorage.setItem('yok-theme', next); } catch {}
      sync();
    };
    const r = button.getBoundingClientRect();
    root.style.setProperty('--tx', r.left + r.width / 2 + 'px');
    root.style.setProperty('--ty', r.top + r.height / 2 + 'px');
    document.startViewTransition && !reduced ? document.startViewTransition(apply) : apply();
  });
}
