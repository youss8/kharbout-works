const pageType = document.documentElement.dataset.assembly;
const header = document.querySelector('.site-header');

if (header && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const progress = document.createElement('span');
  progress.className = 'sa-progress';
  progress.setAttribute('aria-hidden', 'true');
  header.append(progress);
  let scheduled = false;
  const refresh = () => {
    scheduled = false;
    const length = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = length > 0 ? Math.min(1, Math.max(0, window.scrollY / length)) : 0;
    progress.style.transform = `scaleX(${fraction})`;
  };
  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(refresh);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(document.body);
  refresh();
}

const indexes = {
  guide: ['.guide .page-heading', '.guide-layout article > section > h2', 'Jump to a guide section'],
  cv: ['.cv-toolbar', '.cv-section > h2', 'Jump to a CV section'],
  source: ['[data-source-reader] .page-heading', '.source-file > .file-label', 'Jump to a source file'],
};

if (Object.hasOwn(indexes, pageType)) {
  const [location, headings, label] = indexes[pageType];
  const mount = document.querySelector(location);
  const destinations = [...document.querySelectorAll(headings)];
  if (mount && destinations.length > 1) {
    const jump = document.createElement('details');
    jump.className = 'sa-jump no-print';
    const summary = document.createElement('summary');
    summary.textContent = label;
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', label);
    destinations.forEach((heading, index) => {
      if (!heading.id) heading.id = `sa-stop-${index + 1}`;
      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent.trim();
      link.addEventListener('click', () => {
        jump.open = false;
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      });
      nav.append(link);
    });
    jump.append(summary, nav);
    mount.after(jump);
    if (window.location.hash.startsWith('#sa-stop-')) {
      document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
    }
  }
}
