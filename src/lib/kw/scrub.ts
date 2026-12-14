import { isLivewireOwned } from './motion';

/**
 * The scroll helper behind each destination's set piece (src/styles/kw/scenes.css).
 *
 * An element marked [data-scrub] receives its scroll progress as the custom property --p, from 0 to 1:
 *   data-scrub="view"  from the moment its top enters the viewport until its foot leaves it;
 *   data-scrub="pin"   across its own height minus one screen, for a tall section with a sticky stage.
 * With data-steps="4" it also carries data-step="0" to "3", the step that progress has reached.
 * Focus inside a [data-scrub-step] shows that step in full until focus moves away.
 * A nav marked [data-spy] has the link to the section being read marked aria-current="true".
 *
 * The CSS does the rest, and only under html.kw-scrub, which this file adds. With reduced motion
 * nothing here runs, so every set piece stays in its resting layout: the same content, top to bottom.
 */
export function initScrub(doc: Document): void {
    const root = doc.documentElement;
    const scenes = [...doc.querySelectorAll<HTMLElement>('[data-scrub]')].filter(
        (el) => !isLivewireOwned(el),
    );
    const spies = [...doc.querySelectorAll<HTMLElement>('[data-spy]')].map((nav) => {
        const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
        return { links, targets: links.map((link) => doc.getElementById(link.hash.slice(1))) };
    });
    if (!scenes.length && !spies.length) return;

    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce && scenes.length) root.classList.add('kw-scrub');

    let queued = false;
    function update(): void {
        queued = false;
        const vh = innerHeight;
        if (!reduce) {
            for (const el of scenes) {
                const { top, height } = el.getBoundingClientRect();
                // Far from the screen: leave the last value alone.
                if (top > vh * 1.5 || top + height < -vh * 0.5) continue;
                const raw =
                    el.dataset.scrub === 'pin'
                        ? -top / Math.max(1, height - vh)
                        : (vh - top) / (vh + height);
                let p = Math.min(1, Math.max(0, raw));
                const steps = Number(el.dataset.steps);
                if (steps > 0) {
                    const focused = focusedSteps.get(el);
                    const step = String(focused ?? Math.min(steps - 1, Math.floor(p * steps)));
                    if (focused !== undefined) p = (focused + 1) / steps;
                    if (el.dataset.step !== step) el.dataset.step = step;
                }
                el.style.setProperty('--p', p.toFixed(4));
            }
        }
        for (const { links, targets } of spies) {
            let current = -1;
            targets.forEach((target, index) => {
                if (target && target.getBoundingClientRect().top < vh * 0.4) current = index;
            });
            links.forEach((link, index) => {
                if (index === current) link.setAttribute('aria-current', 'true');
                else link.removeAttribute('aria-current');
            });
        }
    }
    const queue = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(update);
    };
    const focusedSteps = new Map<HTMLElement, number>();
    if (!reduce) {
        for (const item of doc.querySelectorAll<HTMLElement>('[data-scrub-step]')) {
            const scene = item.closest<HTMLElement>('[data-scrub]');
            if (!scene) continue;
            const onFocus = () => {
                focusedSteps.set(scene, Number(item.dataset.scrubStep));
                queue();
            };
            item.addEventListener('focusin', onFocus);
            item.addEventListener('focusout', () => {
                focusedSteps.delete(scene);
                queue();
            });
            if (item.contains(doc.activeElement)) onFocus();
        }
    }
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue, { passive: true });
    update();
}
