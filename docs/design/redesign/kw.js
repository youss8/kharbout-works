/* Kharbout Works concept shell — header, footer, command palette, theme,
   highlighter mark, hero approval card, tabs/chips/segmented helpers.
   Pages set <body data-section="home|work|toolbox|cv"> and include
   <div data-kw-header></div> … <div data-kw-footer></div>. */
(() => {
  const html = document.documentElement;
  const section = document.body.dataset.section || '';

  /* ---------- Language: the site is in English only (the EN/DE switch was retired on 9 December 2026) ---------- */
  const lang = 'en';
  const t = (en) => en;
  window.kwLang = lang;
  window.kwT = t;

  /* ---------- Theme ---------- */
  const stored = (() => { try { return localStorage.getItem('kw-theme'); } catch { return null; } })();
  if (stored) html.dataset.theme = stored;
  const currentTheme = () => html.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const toggleTheme = () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    html.dataset.theme = next;
    try { localStorage.setItem('kw-theme', next); } catch {}
    document.querySelectorAll('[data-theme-label]').forEach((el) => (el.textContent = next === 'dark' ? window.kwT('Light theme', 'Helles Design') : window.kwT('Dark theme', 'Dunkles Design')));
  };

  const icon = {
    search: '<svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    menu: '<svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    close: '<svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    moon: '<svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/></svg>',
  };

  const nav = [
    ['work', t('Work', 'Projekte'), 'work.html'],
    ['toolbox', 'Toolbox', 'toolbox.html'],
    ['cv', t('CV', 'Lebenslauf'), 'cv.html'],
  ];
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

  /* ---------- Header ---------- */
  const headerSlot = document.querySelector('[data-kw-header]');
  if (headerSlot) {
    headerSlot.outerHTML = `
<a class="kw-skip" href="#main">${t('Skip to content', 'Zum Inhalt springen')}</a>
<header class="kw-header" data-kw-head>
  <div class="kw-wrap">
    <div class="kw-header__bar">
      <a class="kw-brand" href="index.html" aria-label="${t('Kharbout Works, home', 'Kharbout Works, Startseite')}"><svg class="kw-brand__mark" width="42" height="42" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><rect class="kw-brand__tile" width="120" height="120" rx="22"></rect><polygon class="kw-brand__fold" points="45.45,60 62.55,60 87.75,96 70.65,96"></polygon><rect class="kw-brand__cursor" x="38" y="24" width="14" height="72"></rect><polygon class="kw-brand__shade" points="48.25,60 52,60 52,64 45.45,64"></polygon><polygon class="kw-brand__bracket" points="70.65,24 87.75,24 62.55,60 45.45,60"></polygon></svg><span class="kw-brand__name">Kharbout Works</span></a>
      <nav class="kw-nav" aria-label="${t('Main', 'Hauptnavigation')}"><ul>${nav.map(([k, l, h]) => `<li><a href="${h}"${k === section ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul></nav>
      <div class="kw-header__tools">
        <button class="kw-search" type="button" data-open-palette aria-haspopup="dialog">${icon.search}<span class="kw-search__label">${t('Search', 'Suche')}</span><kbd>${isMac ? '⌘' : 'Ctrl'} K</kbd><span class="kw-sr">${t('Search the site', 'Website durchsuchen')}</span></button>
        <a class="kw-btn kw-btn--secondary kw-btn--sm" href="cv.html#contact">${t('Contact', 'Kontakt')}</a>
        <button class="kw-btn kw-btn--ghost kw-btn--icon kw-menu-btn" type="button" aria-expanded="false" aria-controls="kw-mobile-nav" data-menu>${icon.menu}<span class="kw-sr">Menu</span></button>
      </div>
    </div>
    <nav class="kw-mobile-nav" id="kw-mobile-nav" aria-label="Main" hidden>
      <ul>${nav.map(([k, l, h]) => `<li><a href="${h}"${k === section ? ' aria-current="page"' : ''}>${l}<span class="kw-arrow" aria-hidden="true">→</span></a></li>`).join('')}</ul>
    </nav>
  </div>
</header>`;
    const head = document.querySelector('[data-kw-head]');
    const onScroll = () => head.toggleAttribute('data-scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const menuBtn = head.querySelector('[data-menu]');
    const mobile = head.querySelector('#kw-mobile-nav');
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      mobile.hidden = open;
      head.toggleAttribute('data-nav-open', !open);
      menuBtn.innerHTML = (open ? icon.menu : icon.close) + '<span class="kw-sr">Menu</span>';
    });
  }

  /* ---------- Footer ---------- */
  const footerSlot = document.querySelector('[data-kw-footer]');
  if (footerSlot) {
    footerSlot.outerHTML = `
<footer class="kw-footer">
  <div class="kw-wrap">
    <div class="kw-footer__grid">
      <div class="kw-stack" style="--space: var(--kw-s3)">
        <a class="kw-brand" href="index.html"><svg class="kw-brand__mark" width="42" height="42" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><rect class="kw-brand__tile" width="120" height="120" rx="22"></rect><polygon class="kw-brand__fold" points="45.45,60 62.55,60 87.75,96 70.65,96"></polygon><rect class="kw-brand__cursor" x="38" y="24" width="14" height="72"></rect><polygon class="kw-brand__shade" points="48.25,60 52,60 52,64 45.45,64"></polygon><polygon class="kw-brand__bracket" points="70.65,24 87.75,24 62.55,60 45.45,60"></polygon></svg><span>Kharbout Works</span></a>
        <p class="kw-small">${t('Laravel and Livewire developer building operations software. Aleppo, Syria. Remote from February 2027.', 'Laravel- und Livewire-Entwickler für operative Software. Aleppo, Syrien. Remote ab Februar 2027.')}</p>
      </div>
      <div><h2>${t('Site', 'Website')}</h2><ul><li><a href="work.html">${t('Work', 'Projekte')}</a></li><li><a href="toolbox.html">Toolbox</a></li><li><a href="cv.html">${t('CV', 'Lebenslauf')}</a></li><li><a href="sitemap.html">${t('Every page', 'Alle Seiten')}</a></li></ul></div>
      <div><h2>${t('Contact', 'Kontakt')}</h2><ul><li><a href="mailto:youssefkharbout3@gmail.com">${t('Email', 'E-Mail')}</a></li><li><a href="https://www.linkedin.com/in/youssef-kharbout">LinkedIn ↗</a></li><li><a href="https://github.com/youss8">GitHub ↗</a></li></ul></div>
      <div><h2>Download</h2><ul><li><a href="cv.html#downloads">${t('CV in English (PDF)', 'Lebenslauf Englisch (PDF)')} ↓</a></li><li><a href="cv.html#downloads">${t('CV in German (PDF)', 'Lebenslauf Deutsch (PDF)')} ↓</a></li></ul></div>
    </div>
    <div class="kw-footer__base">
      <p>${t('All demo data is synthetic. Hope Center systems are described, not exposed.', 'Alle Demodaten sind synthetisch. Die Systeme von Hope Center werden beschrieben, nicht offengelegt.')}</p>
      <div class="kw-cluster">
        <a href="system.html">${t('Design system', 'Designsystem')}</a>
        <button class="kw-btn kw-btn--ghost kw-btn--sm" type="button" data-theme-toggle>${icon.moon}<span data-theme-label>${currentTheme() === 'dark' ? t('Light theme', 'Helles Design') : t('Dark theme', 'Dunkles Design')}</span></button>
      </div>
    </div>
    <p class="kw-footer__name" aria-hidden="true">Youssef <em>Kharbout</em></p>
  </div>
</footer>`;
  }
  document.querySelectorAll('[data-theme-toggle]').forEach((b) => b.addEventListener('click', toggleTheme));

  /* ---------- Command palette ---------- */
  const index = [
    ['Pages', 'Home', 'index.html', ''],
    ['Pages', 'Work: three case studies', 'work.html', 'systems'],
    ['Pages', 'Toolbox', 'toolbox.html', 'workbench'],
    ['Pages', 'CV', 'cv.html', 'resume lebenslauf'],
    ['Case studies', 'HR lifecycle platform', 'case-study.html', 'leave attendance contracts sys-02'],
    ['Case studies', 'Project, donor and funding tracking', 'case-study.html', 'kpi funding sankey sys-03'],
    ['Case studies', 'IT operations and asset helpdesk', 'case-study.html', 'sla estate sys-01'],
    ['Developer tools', 'Replay an approval race', 'developer-tool.html', 'request trace debugger 409'],
    ['Developer tools', 'Compare workflow changes', 'developer-tool.html', 'regression'],
    ['Developer tools', 'Build a CSV test pack', 'developer-tool.html', 'csv'],
    ['Developer tools', 'Compare SQL results', 'developer-tool.html', 'sql sqlite'],
    ['Developer tools', 'Compare React and Livewire', 'developer-tool.html', 'stack parity'],
    ['Reusable code', 'Vault: 20 kits', 'vault.html', 'components alpine react livewire'],
    ['Reusable code', 'Lifecycle stepper and status gate', 'vault-kit.html', 'kit 13'],
    ['AI workflows', 'Prompt Builder', 'prompt-builder.html', 'prompt'],
    ['AI workflows', 'Prompt blueprints', 'ai-kit.html', 'gems skills workflows'],
    ['AI workflows', 'Claude Code skills directory', 'skills.html', '123 guides'],
    ['Planning templates', 'Templates', 'templates.html', 'architecture handover'],
    ['Decision scenarios', 'Decide what to report', 'scenario.html', 'sponsor report'],
    ['Decision scenarios', 'Close a timesheet', 'scenario.html', 'timesheet'],
    ['Side projects', 'Lab prototypes', 'lab.html', 'habit meal date landing'],
    ['Reference', 'Design system', 'system.html', 'tokens components'],
    ['Reference', 'Every page and its template', 'sitemap.html', 'routes'],
  ];
  const pal = document.createElement('div');
  pal.className = 'kw-palette';
  pal.hidden = true;
  pal.innerHTML = `
<div class="kw-palette__box" role="dialog" aria-modal="true" aria-label="Search the site">
  <div class="kw-palette__input">${icon.search}<input type="search" placeholder="Search work, tools, kits and prompts" aria-label="Search" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="kw-results"><kbd>Esc</kbd></div>
  <div class="kw-palette__results" id="kw-results" role="listbox"></div>
  <div class="kw-palette__foot"><span><kbd>↑</kbd> <kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span lang="ar" dir="rtl">ابحث بالعربية أيضاً</span></div>
</div>`;
  document.body.append(pal);
  const input = pal.querySelector('input');
  const results = pal.querySelector('#kw-results');
  let sel = 0;
  let lastFocus = null;
  const render = () => {
    const q = input.value.trim().toLowerCase();
    const hits = index.filter(([g, t, , k]) => !q || (g + ' ' + t + ' ' + k).toLowerCase().includes(q));
    if (!hits.length) {
      results.innerHTML = `<div class="kw-empty" style="border:0">No results for “${input.value.replace(/</g, '&lt;')}”.<span>Try a stack, a kit number like 13, or “leave”.</span></div>`;
      return;
    }
    sel = Math.min(sel, hits.length - 1);
    let group = '';
    results.innerHTML = hits.map(([g, t, h], i) => {
      const head = g !== group ? `<div class="kw-palette__group" role="presentation">${(group = g)}</div>` : '';
      return `${head}<a class="kw-palette__item" role="option" id="kw-opt-${i}" href="${h}" aria-selected="${i === sel}"><span>${t}</span><small>${g}</small></a>`;
    }).join('');
    input.setAttribute('aria-activedescendant', `kw-opt-${sel}`);
  };
  const openPal = () => { lastFocus = document.activeElement; pal.hidden = false; input.value = ''; sel = 0; render(); input.focus(); };
  const closePal = () => { pal.hidden = true; lastFocus?.focus(); };
  document.addEventListener('click', (e) => { if (e.target.closest('[data-open-palette]')) openPal(); });
  pal.addEventListener('click', (e) => { if (e.target === pal) closePal(); });
  input.addEventListener('input', () => { sel = 0; render(); });
  pal.addEventListener('keydown', (e) => {
    const opts = results.querySelectorAll('[role="option"]');
    if (e.key === 'Escape') closePal();
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + opts.length) % opts.length;
      render();
      results.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && opts[sel]) { e.preventDefault(); location.href = opts[sel].getAttribute('href'); }
    else if (e.key === 'Tab') { e.preventDefault(); input.focus(); }
  });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
  });

  /* ---------- Highlighter mark: draw once on view ---------- */
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const marks = document.querySelectorAll('.kw-mark[data-draw]');
  if (reduce || !('IntersectionObserver' in window)) marks.forEach((m) => (m.dataset.draw = 'on'));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { setTimeout(() => (en.target.dataset.draw = 'on'), +(en.target.dataset.delay || 250)); io.unobserve(en.target); }
    }), { threshold: 0.6 });
    marks.forEach((m) => io.observe(m));
  }

  /* ---------- Hero approval card (real sequence: submit → approve) ---------- */
  const card = document.querySelector('[data-approval]');
  if (card) {
    const steps = [...card.querySelectorAll('.kw-track li')];
    const pill = card.querySelector('[data-approval-pill]');
    const log = card.querySelector('.kw-log');
    const script = [
      { step: 0, pill: ['wait', 'Submitted'], line: ['09:14:02', 'POST /leave-requests', '201 Created', 'ok'] },
      { step: 1, pill: ['wait', 'Manager review'], line: ['09:14:31', 'Quote locked · 24 h from balance', 'held', 'ok'] },
      { step: 2, pill: ['wait', 'HR review'], line: ['09:15:08', 'Reviewer A approves', '200 OK', 'ok'] },
      { step: 2, pill: ['wait', 'HR review'], line: ['09:15:08', 'Reviewer B approves', '409 Conflict', 'no'] },
      { step: 3, pill: ['pass', 'Approved'], line: ['09:15:09', '1 approval · 1 audit event', 'saved', 'ok'] },
    ];
    const show = (i) => {
      const s = script[i];
      steps.forEach((li, n) => (li.dataset.state = n < s.step ? 'done' : n === s.step ? (s.step === 3 ? 'done' : 'current') : 'upcoming'));
      if (s.step === 3) steps[3].dataset.state = 'current';
      pill.className = `kw-pill kw-pill--${s.pill[0]}`;
      pill.textContent = s.pill[1];
      const li = document.createElement('li');
      li.innerHTML = `<time>${s.line[0]}</time><span>${s.line[1]}</span><span class="${s.line[3]}">${s.line[2]}</span>`;
      log.append(li);
      while (log.children.length > 4) log.firstElementChild.remove();
    };
    if (reduce) { script.forEach((_, i) => show(i)); }
    else {
      let i = 0;
      const tick = () => { if (i === 0) log.innerHTML = ''; show(i); i = (i + 1) % script.length; setTimeout(tick, i === 0 ? 4200 : 1500); };
      tick();
    }
  }

  /* ---------- Tabs ---------- */
  document.querySelectorAll('[role="tablist"]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const activate = (t) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        const p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => activate(t));
      t.addEventListener('keydown', (e) => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); activate(n); }
      });
    });
  });

  /* ---------- Segmented controls & chips ---------- */
  document.querySelectorAll('.kw-seg').forEach((seg) => seg.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    seg.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    seg.dispatchEvent(new CustomEvent('kw-change', { detail: b.dataset.value, bubbles: true }));
  }));
  document.querySelectorAll('[data-chip-group]').forEach((g) => g.addEventListener('click', (e) => {
    const b = e.target.closest('.kw-chip'); if (!b) return;
    g.querySelectorAll('.kw-chip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    g.dispatchEvent(new CustomEvent('kw-filter', { detail: b.dataset.value, bubbles: true }));
  }));

  /* ---------- Copy buttons + toast ---------- */
  window.kwToast = (msg) => {
    const t = document.createElement('div');
    t.className = 'kw-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.append(t); setTimeout(() => t.remove(), 4000);
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const src = document.querySelector(b.dataset.copy);
    navigator.clipboard?.writeText(src ? src.innerText : '').finally(() => window.kwToast('Copied'));
  });
})();

/* ==========================================================================
   Motion engine: "the review" (DESIGN.md section 8, M1–M13)
   ========================================================================== */
(() => {
  const html = document.documentElement;
  const main = document.querySelector('main');
  html.classList.add('kw-js');
  document.body.classList.add('kw-curtain');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wide = matchMedia('(min-width: 1024px) and (min-height: 640px)');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  /* M2 · Title morph: arriving page names its h1 when a card was clicked. */
  let morphing = false;
  try { morphing = sessionStorage.getItem('kw-morph') === '1'; sessionStorage.removeItem('kw-morph'); } catch {}
  const pageTitle = main?.querySelector('h1');
  if (morphing && pageTitle) {
    pageTitle.style.viewTransitionName = 'kw-title';
    setTimeout(() => (pageTitle.style.viewTransitionName = ''), 1200);
  }
  document.addEventListener('click', (e) => {
    const link = e.target.closest('.kw-card__link');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || link.target === '_blank') return;
    const href = link.getAttribute('href') || '';
    if (href.startsWith('#') || !href) return;
    document.querySelectorAll('[style*="view-transition-name"]').forEach((el) => (el.style.viewTransitionName = ''));
    (link.closest('.kw-card__title') || link).style.viewTransitionName = 'kw-title';
    try { sessionStorage.setItem('kw-morph', '1'); } catch {}
  });
  addEventListener('pageshow', (e) => { if (e.persisted) document.querySelectorAll('.kw-card__title, .kw-card__link').forEach((el) => (el.style.viewTransitionName = '')); });

  /* M3 · Headline rise: wrap words, keeping inline elements such as .kw-mark. */
  if (!reduce) {
    new Set([...document.querySelectorAll('[data-split]'), pageTitle].filter(Boolean)).forEach((el) => {
      if (morphing && el === pageTitle) return;
      let i = 0;
      const walk = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.append(part); return; }
              const w = document.createElement('span');
              w.className = 'kw-w';
              const inner = document.createElement('span');
              inner.textContent = part;
              inner.style.setProperty('--i', i++);
              w.append(inner);
              frag.append(w);
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n);
        });
      };
      walk(el);
      el.classList.add('kw-split-ready');
      el.querySelectorAll('.kw-mark[data-draw]').forEach((m) => (m.dataset.delay = String(i * 55 + 700)));
    });
  }

  /* M19 · Heading rise on reading: a [data-rise] heading waits under its masks and rises line by line
     when it is reached, then is plain text again. The site's helper (src/lib/kw/rise.ts) also leaves
     alone a heading that is already being read, and starts the footer line as the page lifts off it. */
  const riseMask = (el) => {
    if (el.querySelector('.kw-w')) return false;
    el.classList.remove('is-in');
    const walk = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const mask = document.createElement('i');
          mask.className = 'kw-w';
          const word = document.createElement('i');
          word.textContent = part;
          mask.append(word);
          frag.append(mask);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && !n.matches('[data-pop], [data-swap], [data-count]')) walk(n);
    });
    walk(el);
    return true;
  };
  const riseGo = (el) => {
    let line = -1, top = NaN, place = 0;
    el.querySelectorAll('.kw-w > i').forEach((word) => {
      const box = word.parentElement.getBoundingClientRect();
      if (!(Math.abs(box.top - top) <= box.height / 2)) { line++; top = box.top; place = 0; }
      word.style.setProperty('--l', line);
      word.style.setProperty('--i', place++);
    });
    el.classList.add('is-in');
    Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => {
      el.querySelectorAll('.kw-w').forEach((mask) => mask.replaceWith(...mask.firstChild.childNodes));
      el.normalize();
    });
  };
  const rising = [...document.querySelectorAll('[data-rise]')];
  if (reduce || !('IntersectionObserver' in window)) rising.forEach((el) => el.classList.add('is-in'));
  else {
    const rio = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      rio.unobserve(en.target);
      riseGo(en.target);
    }), { rootMargin: '0px 0px -12% 0px' });
    rising.forEach((el) => { if (riseMask(el)) rio.observe(el); });
    document.querySelectorAll('[data-rise-play]').forEach((btn) => btn.addEventListener('click', () => rising.forEach((el) => {
      if (!riseMask(el)) return;
      void el.offsetWidth;
      riseGo(el);
    })));
  }

  /* Page header details follow the headline in. */
  document.querySelectorAll('main .kw-pagehead > :not(h1)').forEach((el, i) => {
    if (el.hasAttribute('data-enter')) return;
    el.setAttribute('data-enter', '');
    el.style.setProperty('--d', String(i === 0 ? 0 : 300 + i * 90));
  });

  /* M4 · Reveal on reading (auto-tagged), M10 · count-up. */
  const revealSel = '.kw-footer__name, .kw-screen, .kw-sechead, .kw-cards > *, .kw-door, .kw-facts > div, .kw-principles > li, .kw-callout, .kw-contact, .kw-split, .kw-race, .kw-table, .kw-reader, .kw-doc > section';
  const targets = [...document.querySelectorAll(revealSel)].filter((el) => !el.closest('.kw-stack-cards, .kw-pin, .kw-palette, .kw-notes, .kw-header, .kw-hero2, [data-no-reveal]') && !el.parentElement.closest('.kw-reveal'));
  targets.forEach((el) => {
    el.classList.add('kw-reveal');
    const sibs = [...el.parentElement.children].filter((c) => c.matches(revealSel));
    if (sibs.length > 1) el.style.setProperty('--i', sibs.indexOf(el) % 6);
  });
  const countUp = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = (el.dataset.count.split('.')[1] || '').length;
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce || Number.isNaN(target)) return;
    const t0 = performance.now(), dur = 1400;
    const step = (t) => {
      const k = clamp((t - t0) / dur);
      const eased = 1 - Math.pow(2, -10 * k);
      el.textContent = pre + (target * (k === 1 ? 1 : eased)).toFixed(dec) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const counters = [...document.querySelectorAll('[data-count]')];

  /* M30 · Number pop-in: [data-pop] figures are set down digit by digit, then left as plain text.
     The site's helper (src/lib/kw/pop.ts) also has the held, shown and change modes. */
  const pop = (el) => {
    const text = el.textContent;
    el.classList.add('is-in');
    let d = 0;
    el.replaceChildren(...text.split(/(\d(?:[\d.,]*\d)?)/).map((part, n) => {
      if (n % 2 === 0) return part;
      const number = document.createElement('i');
      number.className = 'kw-pop__n';
      for (const ch of part) {
        const digit = document.createElement('i');
        digit.className = 'kw-pop__d';
        digit.style.setProperty('--d', d++);
        digit.textContent = ch;
        number.append(digit);
      }
      return number;
    }));
    Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => { el.textContent = text; });
  };
  const figures = reduce ? [] : [...document.querySelectorAll('[data-pop]')];
  if (figures.length) {
    document.documentElement.classList.add('kw-pop-ready');
    const pio = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      pio.unobserve(en.target);
      pop(en.target);
    }), { threshold: 0.6 });
    figures.forEach((el) => pio.observe(el));
    document.querySelectorAll('[data-pop-play]').forEach((btn) => btn.addEventListener('click', () => figures.forEach(pop)));
  }

  /* M31 · Text swap: a label that changes in place. The part that changed lifts off the line while
     its replacement rises into it; shared leading letters hold. The site's helper
     (src/lib/kw/swap.ts) also has the line mode, set word by word. */
  const swap = (el, to, { dir = 1, hold = false } = {}) => {
    const from = el.textContent;
    if (from === to) return;
    if (hold) el.style.minInlineSize = Math.max(parseFloat(el.style.minInlineSize) || 0, el.getBoundingClientRect().width) + 'px';
    if (reduce) { el.textContent = to; return; }
    let keep = 0;
    while (keep < from.length && keep < to.length && from[keep] === to[keep]) keep++;
    if (!(/^\d+$/.test(from) && /^\d+$/.test(to)) && keep < 2) keep = 0;
    const part = (name, text = '') => { const s = document.createElement('span'); s.className = name; s.textContent = text; return s; };
    const wrap = part('kw-swap');
    wrap.style.setProperty('--kw-swap-dir', dir);
    const oldTail = part('kw-swap__keep', from.slice(keep));
    wrap.append(part('kw-swap__keep', from.slice(0, keep)), oldTail);
    el.replaceChildren(wrap);
    const was = oldTail.getBoundingClientRect();
    const ghost = part('kw-swap__out');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.dataset.text = from.slice(keep);
    wrap.replaceChildren(part('kw-swap__keep', to.slice(0, keep)), part('kw-swap__in', to.slice(keep)), ghost);
    const box = wrap.getBoundingClientRect();
    ghost.style.left = (was.left - box.left) + 'px';
    ghost.style.top = (was.top - box.top) + 'px';
    Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => { if (wrap.isConnected) el.textContent = to; });
  };
  document.querySelectorAll('[data-swap-to]').forEach((btn) => {
    const label = btn.textContent;
    let timer = 0;
    btn.addEventListener('click', () => {
      swap(btn, btn.dataset.swapTo, { hold: true });
      clearTimeout(timer);
      timer = setTimeout(() => swap(btn, label, { dir: -1 }), 2000);
    });
  });
  /* M33 · Icon swap: the CSS moves the icons; a script only says which of the two is on. */
  document.querySelectorAll('[data-tick]').forEach((btn) => {
    const pair = btn.querySelector('.kw-iconswap');
    const label = btn.querySelector('[data-label]');
    const rest = label.textContent;
    let timer = 0;
    btn.addEventListener('click', () => {
      pair.dataset.icon = 'b';
      swap(label, btn.dataset.tick, { hold: true });
      clearTimeout(timer);
      timer = setTimeout(() => { delete pair.dataset.icon; swap(label, rest, { dir: -1, hold: true }); }, 2000);
    });
  });
  document.querySelectorAll('[data-icon-toggle]').forEach((btn) => btn.addEventListener('click', () => {
    const on = btn.getAttribute('aria-pressed') !== 'true';
    btn.setAttribute('aria-pressed', String(on));
    btn.querySelector('.kw-iconswap').toggleAttribute('data-icon', on);
    if (on) btn.querySelector('.kw-iconswap').dataset.icon = 'b';
  }));
  /* M34 · Clear dissolve: the field is emptied at once and a copy of its text leaves, last letter first. */
  document.querySelectorAll('[data-clearable]').forEach((wrap) => {
    const input = wrap.querySelector('input');
    const btn = wrap.querySelector('.kw-clearable__btn');
    const joined = /[\u0600-\u06FF]/;
    let ghost = null;
    const drop = () => { if (ghost) ghost.remove(); ghost = null; wrap.removeAttribute('data-clearing'); };
    const clear = () => {
      const text = input.value;
      if (!text) return;
      drop();
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const cs = getComputedStyle(input);
        const parts = joined.test(text) ? text.split(/(\s+)/).filter(Boolean) : Array.from(text);
        ghost = document.createElement('span');
        ghost.className = 'kw-clearable__ghost';
        ghost.setAttribute('aria-hidden', 'true');
        ghost.dir = cs.direction;
        ghost.style.font = cs.font;
        ghost.style.paddingInlineStart = parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth) + 'px';
        ghost.style.setProperty('--kw-dissolve-step', Math.min(22, 200 / parts.length) + 'ms');
        parts.forEach((part, i) => { const s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', parts.length - 1 - i); ghost.append(s); });
        wrap.setAttribute('data-clearing', '');
        wrap.append(ghost);
        const mine = ghost;
        Promise.all(mine.getAnimations({ subtree: true }).map((a) => a.finished)).then(() => { if (ghost === mine) drop(); }, () => {});
      }
      input.value = '';
    };
    wrap.setAttribute('data-ready', '');
    btn.hidden = false;
    input.addEventListener('input', drop);
    input.addEventListener('keydown', (e) => { if (e.key === 'Escape' && input.value) { e.preventDefault(); clear(); } });
    btn.addEventListener('pointerdown', (e) => e.preventDefault());
    btn.addEventListener('click', () => { clear(); input.focus(); });
  });
  /* M32 · Ink well: the drops pour out of the button as one liquid shape and land as buttons. The
     site's helper (src/lib/kw/inkwell.ts) also moves a neighbour aside and handles Livewire pages. */
  const gooFilters = () => {
    if (document.getElementById('kw-goo')) return;
    const goo = (id, blur, ring) => '<filter id="' + id + '" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="' + blur + '" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12" result="g"/>' + (ring ? '<feMorphology in="g" operator="dilate" radius="2" result="d"/><feFlood result="f"/><feComposite in="f" in2="d" operator="in" result="r"/><feMerge><feMergeNode in="r"/><feMergeNode in="g"/></feMerge>' : '') + '</filter>';
    document.body.insertAdjacentHTML('beforeend', '<svg class="kw-inkwell__defs" width="0" height="0" aria-hidden="true" focusable="false">' + goo('kw-goo', 11, false) + goo('kw-goo-ring', 8, true) + '</svg>');
  };
  const SPRING = 'linear(0, 0.087, 0.281, 0.504, 0.709, 0.871, 0.983, 1.049, 1.079, 1.083, 1.072, 1.055, 1.036, 1.02, 1.008, 0.999, 0.995, 0.993, 0.993, 0.994, 1)';
  const pour = (root, open) => {
    const btn = root.querySelector('.kw-inkwell__btn');
    const items = [...root.querySelectorAll('.kw-inkwell__drop')];
    if (open === root.classList.contains('is-on')) return;
    root.querySelector('.kw-inkwell__goo')?.remove();
    btn.setAttribute('aria-expanded', String(open));
    root.classList.remove('is-set');
    if (reduce) { root.classList.toggle('is-on', open); root.classList.toggle('is-set', open); return; }
    root.classList.add('is-on');
    root.classList.toggle('is-closing', !open);
    gooFilters();
    const src = root.getBoundingClientRect();
    const rects = items.map((el) => el.getBoundingClientRect());
    const all = [src, ...rects];
    const x0 = Math.min(...all.map((r) => r.left)) - 48, y0 = Math.min(...all.map((r) => r.top)) - 48;
    const layer = document.createElement('span');
    layer.className = 'kw-inkwell__goo';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'left:' + (x0 - src.left) + 'px;top:' + (y0 - src.top) + 'px;width:' + (Math.max(...all.map((r) => r.right)) + 48 - x0) + 'px;height:' + (Math.max(...all.map((r) => r.bottom)) + 48 - y0) + 'px';
    const shape = (r, radius) => { const el = document.createElement('i'); el.style.cssText = 'left:' + (r.left - x0) + 'px;top:' + (r.top - y0) + 'px;width:' + r.width + 'px;height:' + r.height + 'px;border-radius:' + radius; layer.append(el); return el; };
    shape(src, getComputedStyle(btn).borderRadius);
    const runs = [];
    rects.forEach((r, i) => {
      const el = shape(r, getComputedStyle(items[i]).borderRadius);
      const from = 'translate(' + (src.left + src.width / 2 - r.left - r.width / 2) + 'px, ' + (src.top + src.height / 2 - r.top - r.height / 2) + 'px) scale(' + Math.min(1, src.width / r.width) * 0.82 + ', ' + Math.min(1, src.height / r.height) * 0.82 + ')';
      runs.push(open
        ? el.animate({ transform: [from, 'none'] }, { duration: 640, delay: i * 70, easing: SPRING, fill: 'both' })
        : el.animate({ transform: ['none', from] }, { duration: 360, delay: (rects.length - 1 - i) * 45, easing: 'cubic-bezier(0.5, 0, 0.9, 0.4)', fill: 'both' }));
      runs.push(open
        ? items[i].animate({ opacity: [0, 1], transform: ['translateY(-6px)', 'none'] }, { duration: 240, delay: i * 70 + 300, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' })
        : items[i].animate({ opacity: [1, 0] }, { duration: 110, fill: 'forwards' }));
    });
    root.prepend(layer);
    Promise.allSettled(runs.map((a) => a.finished)).then(() => {
      if (!layer.isConnected) return;
      root.classList.toggle('is-set', open);
      root.classList.toggle('is-on', open);
      root.classList.remove('is-closing');
      runs.forEach((a) => a.cancel());
      layer.remove();
    });
  };
  document.querySelectorAll('.kw-inkwell').forEach((root) => {
    const btn = root.querySelector('.kw-inkwell__btn');
    btn.setAttribute('role', 'button');
    btn.setAttribute('aria-expanded', 'false');
    btn.addEventListener('click', (e) => { e.preventDefault(); pour(root, !root.classList.contains('is-on')); });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape') { pour(root, false); btn.focus(); } });
    document.addEventListener('click', (e) => { if (!root.contains(e.target)) pour(root, false); });
  });
  document.querySelectorAll('[data-swap-count]').forEach((group) => {
    const figure = group.querySelector('b');
    const last = Number(group.dataset.swapCount);
    group.querySelectorAll('[data-step]').forEach((btn) => btn.addEventListener('click', () => {
      const dir = Number(btn.dataset.step);
      const next = Math.min(last, Math.max(1, Number(figure.textContent) + dir));
      swap(figure, String(next).padStart(2, '0'), { dir });
    }));
  });
  if (reduce || !('IntersectionObserver' in window)) targets.forEach((el) => el.classList.add('is-in'));
  else {
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    }), { threshold: 0, rootMargin: '0px 0px -10% 0px' });
    // The footer name sits at the very bottom of the page, so it can never cross the -10% line.
    const tail = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('is-in'); tail.unobserve(en.target); }
    }), { threshold: 0.2 });
    targets.forEach((el) => (el.classList.contains('kw-footer__name') ? tail : io).observe(el));
    const cio = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (!en.isIntersecting) return;
      countUp(en.target);
      cio.unobserve(en.target);
    }), { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  }

  /* M11 · Reading progress and the quiet header. */
  const bar = document.createElement('div');
  bar.className = 'kw-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.prepend(bar);
  const head = document.querySelector('[data-kw-head]');
  head?.addEventListener('focusin', () => head.removeAttribute('data-hidden'));
  let lastY = scrollY;

  /* M5 · pins, M6 · stacks, M7 · journeys: measured on scroll. */
  const pins = [...document.querySelectorAll('.kw-pin')];
  const stacks = [...document.querySelectorAll('.kw-stack-cards')];
  stacks.forEach((s) => [...s.children].forEach((c, i) => c.style.setProperty('--i', i)));
  const journeys = [...document.querySelectorAll('.kw-journey')].map((j) => {
    const view = j.querySelector('.kw-journey__view');
    const track = j.querySelector('.kw-journey__track');
    j.style.setProperty('--stops', track.children.length);
    return { j, view, track };
  });
  const measure = () => journeys.forEach(({ j, view, track }) => {
    track.style.transform = 'none';
    j.style.setProperty('--dist', Math.max(0, track.scrollWidth - view.clientWidth) + 'px');
    track.style.transform = '';
  });

  let ticking = false;
  const frame = () => {
    ticking = false;
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
    if (head) {
      const menuOpen = head.querySelector('[data-menu]')?.getAttribute('aria-expanded') === 'true';
      if (y > lastY + 6 && y > 240 && !menuOpen && !reduce) head.setAttribute('data-hidden', '');
      else if (y < lastY - 6 || y < 120) head.removeAttribute('data-hidden');
      head.toggleAttribute('data-scrolled', y > 8);
    }
    lastY = y;
    if (reduce) return;
    const isWide = wide.matches;
    pins.forEach((pin) => {
      const sheet = pin.nextElementSibling;
      if (!sheet || !isWide) { pin.style.setProperty('--cover', 0); return; }
      const top = sheet.getBoundingClientRect().top;
      pin.style.setProperty('--cover', clamp(1 - top / innerHeight).toFixed(3));
    });
    stacks.forEach((s) => {
      const cards = [...s.children];
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!next || !isWide) { c.style.setProperty('--cover', 0); return; }
        const d = next.getBoundingClientRect().top - c.getBoundingClientRect().top;
        c.style.setProperty('--cover', clamp(1 - d / c.offsetHeight).toFixed(3));
      });
    });
    journeys.forEach(({ j }) => {
      const r = j.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
      j.style.setProperty('--p', p.toFixed(4));
      const stops = j.querySelectorAll('.kw-journey__stop');
      const reached = Math.round(p * (stops.length - 1));
      stops.forEach((s, i) => s.toggleAttribute('data-reached', i <= reached));
    });
  };
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { measure(); onScroll(); }, { passive: true });
  document.fonts?.ready.then(() => { measure(); onScroll(); });
  measure();
  frame();

  /* M8 · Scrollytelling code. */
  document.querySelectorAll('.kw-story').forEach((story) => {
    const steps = [...story.querySelectorAll('.kw-story__step')];
    const pre = story.querySelector('.kw-story__code pre');
    const lines = [...story.querySelectorAll('.kw-code__line')];
    const activate = (step) => {
      steps.forEach((s) => s.classList.toggle('is-active', s === step));
      story.dataset.active = String(steps.indexOf(step));
      const want = new Set();
      (step.dataset.lines || '').split(',').forEach((part) => {
        const [a, b] = part.split('-').map(Number);
        for (let n = a; n <= (b || a); n++) want.add(n);
      });
      let first = null;
      lines.forEach((l) => {
        const hit = want.has(+l.dataset.line);
        l.classList.toggle('kw-code__line--hit', hit);
        if (hit && !first) first = l;
      });
      if (first && pre) pre.scrollTo({ top: Math.max(0, first.offsetTop - pre.clientHeight * 0.25), behavior: reduce ? 'auto' : 'smooth' });
    };
    if (!('IntersectionObserver' in window)) { activate(steps[0]); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => en.isIntersecting && activate(en.target)), { rootMargin: '-42% 0px -42% 0px' });
    steps.forEach((s) => io.observe(s));
    activate(steps[0]);
  });

  /* M13 · Reviewer mode: mark what matters, keep notes, send them. */
  const KEY = 'kw-marks';
  const page = location.pathname.split('/').pop() || 'index.html';
  const pageName = document.title.split(' — ')[0];
  const nib = '<svg class="kw-pen__nib" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 11-6 6v3h9l3-3"/><path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/></svg>';
  const dock = document.createElement('div');
  dock.className = 'kw-dock kw-noprint';
  dock.setAttribute('role', 'region');
  dock.setAttribute('aria-label', 'Reviewer tools');
  const T = window.kwT || ((a) => a);
  dock.innerHTML = `<button class="kw-pen" type="button" aria-pressed="false">${nib}<span>${T('Highlight<span class="kw-pen__label-long">er</span>', 'Markieren')}</span></button><button type="button" data-notes aria-haspopup="dialog">${T('Notes', 'Notizen')} <span class="kw-pen__count" data-count-marks>0</span></button><a href="cv.html#downloads">${T('CV', 'Lebenslauf')} <span aria-hidden="true">↓</span></a>`;
  document.body.append(dock);
  const scrim = document.createElement('div');
  scrim.className = 'kw-scrim';
  const notes = document.createElement('aside');
  notes.className = 'kw-notes kw-noprint';
  notes.setAttribute('role', 'dialog');
  notes.setAttribute('aria-modal', 'true');
  notes.setAttribute('aria-labelledby', 'kw-notes-h');
  notes.innerHTML = `
<div class="kw-notes__head"><div class="kw-stack" style="--space: var(--kw-s2)"><p class="kw-eyebrow">Reviewer notes</p><h2 id="kw-notes-h">What you marked</h2><p class="kw-small">Saved in this browser only. Nothing is sent until you choose to.</p></div><button class="kw-btn kw-btn--ghost kw-btn--icon" type="button" data-close-notes><svg class="kw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg><span class="kw-sr">Close notes</span></button></div>
<div class="kw-notes__body" data-notes-body></div>
<div class="kw-notes__foot"><button class="kw-btn kw-btn--primary" type="button" data-email-notes>Email my notes to Youssef</button><div class="kw-cluster"><button class="kw-btn kw-btn--secondary kw-btn--sm" type="button" data-copy-notes>Copy my notes</button><button class="kw-btn kw-btn--ghost kw-btn--sm" type="button" data-clear-notes>Clear all marks</button></div></div>`;
  document.body.append(scrim, notes);
  const pen = dock.querySelector('.kw-pen');
  const countEl = dock.querySelector('[data-count-marks]');
  const all = () => store.get(KEY, []);
  const save = (list) => { store.set(KEY, list); countEl.textContent = list.length; renderNotes(); };

  const wrapRange = (range, id) => {
    const root = range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentNode;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (range.intersectsNode(n) && n.textContent.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      let start = n === range.startContainer ? range.startOffset : 0;
      let end = n === range.endContainer ? range.endOffset : n.textContent.length;
      if (end <= start) return;
      let target = n;
      if (start > 0) target = target.splitText(start);
      if (end - start < target.textContent.length) target.splitText(end - start);
      const span = document.createElement('span');
      span.className = 'kw-mark kw-mark--reader';
      span.dataset.markId = id;
      span.title = 'Your mark. Click it in highlighter mode to remove it.';
      target.replaceWith(span);
      span.append(target);
    });
  };
  const unwrap = (id) => document.querySelectorAll(`[data-mark-id="${id}"]`).forEach((s) => s.replaceWith(...s.childNodes));
  const restore = () => {
    all().filter((m) => m.page === page).forEach((m) => {
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode;
        const at = n.textContent.indexOf(m.text);
        if (at > -1 && !n.parentElement.closest('.kw-mark--reader')) {
          const r = document.createRange();
          r.setStart(n, at);
          r.setEnd(n, at + m.text.length);
          wrapRange(r, m.id);
          break;
        }
      }
    });
  };
  const setReviewing = (on) => {
    pen.setAttribute('aria-pressed', String(on));
    html.toggleAttribute('data-reviewing', on);
    if (on && !store.get('kw-coached', false)) {
      const c = document.createElement('div');
      c.className = 'kw-coach';
      c.setAttribute('role', 'status');
      c.textContent = 'Select any text to mark it. Click a mark to remove it.';
      document.body.append(c);
      setTimeout(() => c.remove(), 4200);
      store.set('kw-coached', true);
    }
  };
  pen.addEventListener('click', () => setReviewing(pen.getAttribute('aria-pressed') !== 'true'));
  main?.addEventListener('mouseup', () => setTimeout(captureSelection, 0));
  main?.addEventListener('keyup', (e) => { if (e.shiftKey) captureSelection(); });
  document.addEventListener('selectionchange', () => {
    if (!html.hasAttribute('data-reviewing') || !matchMedia('(pointer: coarse)').matches) return;
    clearTimeout(window.__kwSelT);
    window.__kwSelT = setTimeout(captureSelection, 700);
  });
  function captureSelection() {
    if (!html.hasAttribute('data-reviewing')) return;
    const sel = getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    const text = sel.toString().replace(/\s+/g, ' ').trim();
    if (text.length < 2 || text.length > 400 || !main.contains(range.commonAncestorContainer)) return;
    if (range.commonAncestorContainer.parentElement?.closest('input, textarea, [contenteditable="true"], .kw-dock')) return;
    const id = 'm' + Date.now().toString(36);
    wrapRange(range, id);
    sel.removeAllRanges();
    save([...all(), { id, page, pageName, text, at: new Date().toISOString() }]);
    window.kwToast?.('Marked. It’s in your notes.');
  }
  main?.addEventListener('click', (e) => {
    const m = e.target.closest('.kw-mark--reader');
    if (!m || !html.hasAttribute('data-reviewing')) return;
    e.preventDefault();
    const id = m.dataset.markId;
    unwrap(id);
    save(all().filter((x) => x.id !== id));
  });

  const body = notes.querySelector('[data-notes-body]');
  function renderNotes() {
    const list = all();
    if (!list.length) {
      body.innerHTML = '<div class="kw-empty"><strong>No marks yet</strong><span>Turn on the highlighter, then select any phrase that matters to you. Your marks collect here across every page.</span></div>';
      return;
    }
    const groups = {};
    list.forEach((m) => (groups[m.pageName || m.page] ||= { page: m.page, items: [] }).items.push(m));
    body.innerHTML = Object.entries(groups).map(([name, g]) => `<section class="kw-stack" style="--space: var(--kw-s2)"><h3><a href="${g.page}">${name}</a></h3><ul>${g.items.map((m) => `<li><span>“${m.text.replace(/</g, '&lt;')}”</span><button class="kw-btn kw-btn--ghost kw-btn--sm" type="button" data-remove="${m.id}">Remove<span class="kw-sr"> this mark</span></button></li>`).join('')}</ul></section>`).join('');
  }
  const notesText = () => {
    const list = all();
    let out = 'My notes on Youssef Kharbout’s portfolio\n';
    let last = '';
    list.forEach((m) => { if (m.pageName !== last) { out += `\n${(last = m.pageName)}\n`; } out += `• “${m.text}”\n`; });
    return out;
  };
  let notesReturn = null;
  const openNotes = () => { notesReturn = document.activeElement; renderNotes(); notes.setAttribute('data-open', ''); scrim.setAttribute('data-open', ''); notes.querySelector('[data-close-notes]').focus(); };
  const closeNotes = () => { notes.removeAttribute('data-open'); scrim.removeAttribute('data-open'); notesReturn?.focus(); };
  dock.querySelector('[data-notes]').addEventListener('click', openNotes);
  scrim.addEventListener('click', closeNotes);
  notes.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeNotes(); });
  notes.addEventListener('click', (e) => {
    if (e.target.closest('[data-close-notes]')) closeNotes();
    const rm = e.target.closest('[data-remove]');
    if (rm) { unwrap(rm.dataset.remove); save(all().filter((x) => x.id !== rm.dataset.remove)); }
    if (e.target.closest('[data-copy-notes]')) navigator.clipboard?.writeText(notesText()).finally(() => window.kwToast?.('Copied your notes'));
    if (e.target.closest('[data-clear-notes]') && all().length) { all().forEach((m) => unwrap(m.id)); save([]); window.kwToast?.('Cleared all marks'); }
    if (e.target.closest('[data-email-notes]')) location.href = `mailto:youssefkharbout3@gmail.com?subject=${encodeURIComponent('Notes on your portfolio')}&body=${encodeURIComponent(notesText())}`;
  });
  restore();
  countEl.textContent = all().length;
})();

/* ==========================================================================
   Recruiter upgrades: 60-second brief, thesis fill,
   reading time, footer name fit (INSPIRATION.md U1–U8)
   ========================================================================== */
(() => {
  const T = window.kwT || ((a) => a);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;


  /* U1 · The 60-second brief. */
  const brief = document.getElementById('brief');
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-open-brief]') && brief) { e.preventDefault(); brief.showModal(); }
    if (e.target.closest('[data-close-brief]') && brief) brief.close();
    const go = e.target.closest('[data-brief-story]');
    if (go && brief) { e.preventDefault(); brief.close(); document.querySelector(go.getAttribute('href'))?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
  });
  brief?.addEventListener('click', (e) => { if (e.target === brief) brief.close(); });

  /* U7 · Reading time from the article text. */
  document.querySelectorAll('[data-reading-time]').forEach((el) => {
    const src = document.querySelector(el.dataset.readingTime) || document.querySelector('main');
    const words = (src.innerText || '').trim().split(/\s+/).length;
    const mins = Math.max(1, Math.round(words / 220));
    el.textContent = T(`${mins} min read`, `${mins} Min. Lesezeit`);
  });

  /* U2 · Thesis: words fill in as the reader scrolls through it (M14). */
  const theses = [...document.querySelectorAll('.kw-thesis__text')].map((el) => {
    const words = [];
    const walk = (node, key) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              const prev = words[words.length - 1];
              if (key && prev && prev.classList.contains('is-key') && prev.parentNode === frag) prev.textContent += part;
              else frag.append(part);
              return;
            }
            const w = document.createElement('span');
            w.className = 'kw-thesis__w' + (key ? ' is-key' : '');
            w.textContent = part;
            words.push(w);
            frag.append(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) {
          walk(n, key || n.classList.contains('kw-thesis__key'));
        }
      });
    };
    walk(el, false);
    return { el, words };
  });
  const fill = () => theses.forEach(({ el, words }) => {
    const r = el.getBoundingClientRect();
    const p = reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const on = Math.round(p * words.length);
    words.forEach((w, i) => w.toggleAttribute('data-on', i < on));
  });
  let tick = false;
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; fill(); }); } }, { passive: true });
  fill();

  /* U8 · Fit the footer name to the container width. */
  const name = document.querySelector('.kw-footer__name');
  const fit = () => {
    if (!name) return;
    name.style.fontSize = '100px';
    const cs = getComputedStyle(name.parentElement);
    const avail = name.parentElement.clientWidth - parseFloat(cs.paddingInlineStart) - parseFloat(cs.paddingInlineEnd);
    name.style.fontSize = ((100 * avail) / name.getBoundingClientRect().width * 0.995).toFixed(2) + 'px';
  };
  fit();
  document.fonts?.ready.then(fit);
  addEventListener('resize', fit, { passive: true });
})();
