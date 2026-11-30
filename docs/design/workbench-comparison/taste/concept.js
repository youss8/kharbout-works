import liquidType from './liquid-type.js';
import irisOpens from './iris-opens.js';
import * as motion from './motion-library.js';

const menu = document.querySelector('.press-library');
if (menu) {
    document.addEventListener('click', (event) => {
        if (menu.open && !menu.contains(event.target)) menu.open = false;
    });
    menu.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menu.open) {
            menu.open = false;
            menu.querySelector('summary').focus();
        }
    });
    menu.addEventListener('focusout', (event) => {
        if (!menu.contains(event.relatedTarget)) menu.open = false;
    });
}

const workflow = document.getElementById('featured-workflows');
const instrument = document.querySelector('.press-instrument');
if (workflow && instrument) {
    const titles = instrument.querySelectorAll('.press-chart-head span');
    const legend = instrument.querySelector('.press-legend');
    const dial = instrument.querySelector('.press-dial');
    const days = instrument.querySelector('.press-days');
    const sites = instrument.querySelector('.press-sites');
    let previous;
    function updateInstrument() {
        const rollup = workflow.querySelector('[aria-label="Rollup method"]');
        let mode = 'leave';
        if (rollup) mode = rollup.firstElementChild.getAttribute('aria-pressed') === 'true' ? 'pooled' : 'average';
        if (mode === previous) return;
        previous = mode;
        dial.hidden = mode !== 'pooled';
        sites.hidden = mode !== 'average';
        days.hidden = mode !== 'leave';
        titles[0].textContent = mode === 'leave' ? 'Leave request' : 'Portfolio sample';
        titles[1].textContent = mode === 'leave' ? 'December 2026' : 'EMP-02';
        legend.dataset.method = mode;
        const legends = {
            pooled: '<span>Retained <b>61</b></span><span>Other participants <b>29</b></span>',
            average: '<span>Each reporting site contributes half of the average.</span>',
            leave: '<span>Working days <b>2</b></span><span>Excluded days <b>2</b></span>',
        };
        legend.innerHTML = legends[mode];
    }
    updateInstrument();
    new MutationObserver(updateInstrument).observe(workflow, {
        childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed'],
    });
}

// Each effect is an enhancement. Touch, reduced motion and keyboard interaction
// retain the static layout, text and destinations.
const moments = [];
function syncMotion() {
    for (const moment of moments.splice(0)) moment.destroy?.();
    if (motion.still()) return;
    for (const heading of document.querySelectorAll('[data-moment="liquid-type"]')) {
        moments.push(liquidType(heading, { strength: .48 }, motion));
    }
    const chapter = document.querySelector('[data-moment="iris-opens"]');
    if (chapter) moments.push(irisOpens(chapter, { from: 'base' }, motion));
}
syncMotion();
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', syncMotion);
matchMedia('(max-width: 639px)').addEventListener('change', syncMotion);
