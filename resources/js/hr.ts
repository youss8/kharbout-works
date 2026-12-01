for (const button of document.querySelectorAll<HTMLButtonElement>('[data-demo-expand]')) {
    const demo = button.closest<HTMLElement>('.sandbox');
    if (!demo || !document.fullscreenEnabled || typeof demo.requestFullscreen !== 'function')
        continue;
    const label = button.querySelector('span')!;
    const status = button.parentElement!.querySelector<HTMLElement>('.expand-status')!;
    let expanded = false;
    let scrollBefore = { top: 0, left: 0 };
    let destination: HTMLElement | null = null;
    const background: HTMLElement[] = [];
    button.hidden = false;

    button.addEventListener('click', async () => {
        status.textContent = '';
        try {
            if (document.fullscreenElement === demo) {
                await document.exitFullscreen();
            } else {
                scrollBefore = { top: window.scrollY, left: window.scrollX };
                await demo.requestFullscreen();
            }
        } catch {
            status.textContent = 'Your browser could not change the demo view.';
        }
    });

    document.addEventListener('fullscreenchange', () => {
        const active = document.fullscreenElement === demo;
        if (active === expanded) return;
        expanded = active;
        label.textContent = active ? 'Exit expanded view' : 'Expand demo';
        button.setAttribute('aria-pressed', String(active));
        if (active) {
            // Keep the rest of this long case study out of keyboard and screen-reader navigation.
            for (
                let layer: HTMLElement | null = demo;
                layer && layer !== document.body;
                layer = layer.parentElement
            ) {
                for (const sibling of layer.parentElement!.children) {
                    if (
                        sibling !== layer &&
                        sibling instanceof HTMLElement &&
                        !sibling.inert &&
                        !sibling.matches('script, style, link')
                    ) {
                        sibling.inert = true;
                        background.push(sibling);
                    }
                }
            }
            demo.scrollTop = 0;
            button.focus({ preventScroll: true });
            return;
        }
        for (const sibling of background.splice(0)) sibling.inert = false;
        if (destination) {
            if (!destination.hasAttribute('tabindex')) destination.tabIndex = -1;
            destination.focus({ preventScroll: true });
            destination.scrollIntoView({ behavior: 'instant' });
            destination = null;
        } else {
            button.focus({ preventScroll: true });
            window.scrollTo({ ...scrollBefore, behavior: 'instant' });
        }
    });

    demo.addEventListener('keydown', (event) => {
        if (
            expanded &&
            event.key === 'Escape' &&
            !event.defaultPrevented &&
            !demo.querySelector('dialog:modal')
        ) {
            event.preventDefault();
            void document.exitFullscreen().catch(() => {
                status.textContent =
                    'Use your browser’s fullscreen control to return to the case study.';
            });
        }
    });
    window.addEventListener('hashchange', () => {
        if (!expanded) return;
        const target = document.getElementById(location.hash.slice(1));
        if (target && !demo.contains(target)) {
            destination = target;
            void document.exitFullscreen().catch(() => {
                destination = null;
            });
        }
    });
}

class EntityDiagram extends HTMLElement {
    connectedCallback() {
        const drawing = this.querySelector<HTMLElement>('.drawing')!;
        const scale = this.querySelector('select')!;
        scale.addEventListener('change', () => (drawing.style.width = scale.value + '%'));
        this.querySelector('label')!.hidden = false;
    }
}
customElements.define('entity-diagram', EntityDiagram);

const railLinks = [...document.querySelectorAll<HTMLAnchorElement>('.flagship .section-rail a')];
const targets = railLinks.map((link) => document.getElementById(link.hash.slice(1)));
let pending = false;
function updateRail() {
    const current = targets.findLastIndex(
        (target) => target && target.getBoundingClientRect().top < innerHeight * 0.34,
    );
    railLinks.forEach((link, i) => {
        if (i === Math.max(0, current)) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
    });
    pending = false;
}
window.addEventListener(
    'scroll',
    () => {
        if (!pending) {
            pending = true;
            requestAnimationFrame(updateRail);
        }
    },
    { passive: true },
);
updateRail();
