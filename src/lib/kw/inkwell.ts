/**
 * M32 ink well. A button marked with a plus holds a few ways on. Pressed, they pour out of it as one
 * liquid shape, pinch off and land as buttons of their own, and the plus turns into a close mark.
 *
 *   <span class="kw-inkwell kw-inkwell--head">
 *     <a class="kw-inkwell__btn" href="/cv/#contact">Contact <i class="kw-inkwell__plus"></i></a>
 *     <ul class="kw-inkwell__drops"> <li><a class="kw-inkwell__drop" href="…">LinkedIn</a></li> … </ul>
 *   </span>
 *
 * The drops are laid out by the stylesheet at their resting places. This script only measures them,
 * draws one flat shape per drop on a layer that carries the liquid filter (a blur cut to a hard
 * edge, so shapes that are close join with a neck), moves the shapes from the button to those
 * places, and then removes the layer. No text ever sits under the filter, and at rest the drops are
 * ordinary sharp buttons.
 *
 * Without scripts the button is the link it always was. With reduced motion, or without the Web
 * Animations API, the drops are simply there and simply gone.
 *
 * Listeners sit on the document, so a header that Livewire renders again keeps working.
 */

const SPRING =
    'linear(0, 0.087, 0.281, 0.504, 0.709, 0.871, 0.983, 1.049, 1.079, 1.083, 1.072, 1.055, 1.036, 1.02, 1.008, 0.999, 0.995, 0.993, 0.993, 0.994, 1)';
const OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const BACK = 'cubic-bezier(0.5, 0, 0.9, 0.4)';
/** One drop's journey, the gap between two drops leaving, and the same for the way back. */
const POUR = 640;
const STEP = 70;
const RETURN = 360;
const RETURN_STEP = 45;
/** Room round the shapes, so the filter's blur is never cut off at the layer's edge. */
const PAD = 48;
const SVG = 'http://www.w3.org/2000/svg';

type Run = { animations: Animation[]; layer: HTMLElement | null };
const runs = new WeakMap<HTMLElement, Run>();
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const button = (root: HTMLElement) => root.querySelector<HTMLElement>('.kw-inkwell__btn');
const drops = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('.kw-inkwell__drop')];
export const isOpen = (root: HTMLElement) => root.classList.contains('is-on');

/**
 * The liquid: a blur, then the alpha cut back to a hard edge. `kw-goo-ring` also lays a 2px ring
 * in the page colour under the shape (its colour comes from the stylesheet), so a drop stands off
 * a floor of its own colour.
 */
function filters(doc: Document): void {
    if (doc.getElementById('kw-goo')) return;
    const svg = doc.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'kw-inkwell__defs');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const node = (parent: Element, name: string, attrs: Record<string, string>) => {
        const el = doc.createElementNS(SVG, name);
        Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
        parent.append(el);
        return el;
    };
    const goo = (id: string, blur: string, ring: boolean) => {
        const filter = node(svg, 'filter', {
            id,
            x: '-10%',
            y: '-10%',
            width: '120%',
            height: '120%',
            'color-interpolation-filters': 'sRGB',
        });
        node(filter, 'feGaussianBlur', { in: 'SourceGraphic', stdDeviation: blur, result: 'b' });
        node(filter, 'feColorMatrix', {
            in: 'b',
            values: '1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 26 -12',
            result: 'g',
        });
        if (!ring) return;
        node(filter, 'feMorphology', { in: 'g', operator: 'dilate', radius: '2', result: 'd' });
        node(filter, 'feFlood', { result: 'f' });
        node(filter, 'feComposite', { in: 'f', in2: 'd', operator: 'in', result: 'r' });
        const merge = node(filter, 'feMerge', {});
        node(merge, 'feMergeNode', { in: 'r' });
        node(merge, 'feMergeNode', { in: 'g' });
    };
    goo('kw-goo', '11', false);
    goo('kw-goo-ring', '8', true);
    doc.body.append(svg);
}

/** One flat shape for the button and one per drop, each drop starting inside the button. */
function layerFor(root: HTMLElement, items: HTMLElement[]): { layer: HTMLElement; from: string[] } {
    const doc = root.ownerDocument;
    // The root is the button's own box at rest, wherever a pointer-following script has moved it.
    const source = root.getBoundingClientRect();
    const rects = items.map((item) => item.getBoundingClientRect());
    const all = [source, ...rects];
    const left = Math.min(...all.map((r) => r.left)) - PAD;
    const top = Math.min(...all.map((r) => r.top)) - PAD;
    const right = Math.max(...all.map((r) => r.right)) + PAD;
    const bottom = Math.max(...all.map((r) => r.bottom)) + PAD;
    const layer = doc.createElement('span');
    layer.className = 'kw-inkwell__goo';
    layer.setAttribute('aria-hidden', 'true');
    // Physical offsets: they are measured in screen pixels, whichever way the page reads.
    layer.style.left = `${left - source.left}px`;
    layer.style.top = `${top - source.top}px`;
    layer.style.width = `${right - left}px`;
    layer.style.height = `${bottom - top}px`;
    const shape = (rect: DOMRect, radius: string) => {
        const el = doc.createElement('i');
        el.style.left = `${rect.left - left}px`;
        el.style.top = `${rect.top - top}px`;
        el.style.width = `${rect.width}px`;
        el.style.height = `${rect.height}px`;
        el.style.borderRadius = radius;
        layer.append(el);
        return el;
    };
    const well = button(root);
    shape(source, well ? getComputedStyle(well).borderRadius : '0');
    const from = rects.map((rect, index) => {
        shape(rect, getComputedStyle(items[index]).borderRadius);
        const dx = source.left + source.width / 2 - (rect.left + rect.width / 2);
        const dy = source.top + source.height / 2 - (rect.top + rect.height / 2);
        const sx = Math.min(1, source.width / rect.width) * 0.82;
        const sy = Math.min(1, source.height / rect.height) * 0.82;
        return `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`;
    });
    root.prepend(layer);
    return { layer, from };
}

/**
 * A neighbour marked `data-inkwell-yield` stands where the drops land: it steps aside by as much
 * as they cover it, and steps back when they return.
 */
function yields(root: HTMLElement, items: HTMLElement[]): { el: HTMLElement; by: number }[] {
    const rects = items.map((item) => item.getBoundingClientRect());
    if (!rects.length) return [];
    const left = Math.min(...rects.map((r) => r.left));
    const top = Math.min(...rects.map((r) => r.top));
    const bottom = Math.max(...rects.map((r) => r.bottom));
    const right = Math.max(...rects.map((r) => r.right));
    const list = items[0].closest('.kw-inkwell__drops');
    const gap = (list && parseFloat(getComputedStyle(list).columnGap)) || 14;
    const found: { el: HTMLElement; by: number }[] = [];
    root.parentElement?.querySelectorAll<HTMLElement>('[data-inkwell-yield]').forEach((el) => {
        const box = el.getBoundingClientRect();
        const beside = box.bottom > top && box.top < bottom;
        if (!beside || box.right <= left - gap || box.left >= right) return;
        found.push({ el, by: left - gap - box.right });
    });
    return found;
}

function stop(root: HTMLElement): void {
    const run = runs.get(root);
    if (!run) return;
    run.animations.forEach((animation) => animation.cancel());
    run.layer?.remove();
    runs.delete(root);
}

export function setOpen(root: HTMLElement, open: boolean): void {
    const well = button(root);
    const items = drops(root);
    if (!well || !items.length || open === isOpen(root)) return;
    const stepped = root.parentElement?.querySelectorAll<HTMLElement>('[data-inkwell-yield]');
    stop(root);
    well.setAttribute('aria-expanded', String(open));
    root.classList.remove('is-set');

    const still = reduced() || typeof well.animate !== 'function' || !root.getClientRects().length;
    if (still) {
        root.classList.toggle('is-on', open);
        root.classList.toggle('is-set', open);
        root.classList.remove('is-closing');
        stepped?.forEach((el) => (el.style.transform = ''));
        return;
    }

    // The drops are measured where they rest: shown, and before anything has moved.
    root.classList.add('is-on');
    root.classList.toggle('is-closing', !open);
    filters(root.ownerDocument);
    const aside = open
        ? yields(root, items)
        : [...(stepped ?? [])]
              .filter((el) => el.style.transform)
              .map((el) => ({ el, by: new DOMMatrixReadOnly(getComputedStyle(el).transform).m41 }));
    aside.forEach(({ el }) => (el.style.transform = ''));
    const { layer, from } = layerFor(root, items);
    const shapes = [...layer.children].slice(1) as HTMLElement[];
    const animations: Animation[] = [];
    const count = items.length;

    if (open) {
        shapes.forEach((el, i) =>
            animations.push(
                el.animate(
                    { transform: [from[i], 'none'] },
                    { duration: POUR, delay: i * STEP, easing: SPRING, fill: 'both' },
                ),
            ),
        );
        items.forEach((el, i) =>
            animations.push(
                el.animate(
                    { opacity: [0, 1], transform: ['translateY(-6px)', 'none'] },
                    { duration: 240, delay: i * STEP + 300, easing: OUT, fill: 'backwards' },
                ),
            ),
        );
        aside.forEach(({ el, by }) => {
            el.style.transform = `translateX(${by}px)`;
            animations.push(
                el.animate(
                    { transform: ['none', `translateX(${by}px)`] },
                    { duration: 620, easing: OUT },
                ),
            );
        });
    } else {
        shapes.forEach((el, i) =>
            animations.push(
                el.animate(
                    { transform: ['none', from[i]] },
                    {
                        duration: RETURN,
                        delay: (count - 1 - i) * RETURN_STEP,
                        easing: BACK,
                        fill: 'both',
                    },
                ),
            ),
        );
        items.forEach((el) =>
            animations.push(el.animate({ opacity: [1, 0] }, { duration: 110, fill: 'forwards' })),
        );
        aside.forEach(({ el, by }) =>
            animations.push(
                el.animate(
                    { transform: [`translateX(${by}px)`, 'none'] },
                    { duration: 460, easing: OUT },
                ),
            ),
        );
    }

    const run: Run = { animations, layer };
    runs.set(root, run);
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
        if (runs.get(root) !== run) return;
        root.classList.toggle('is-set', open);
        root.classList.toggle('is-on', open);
        root.classList.remove('is-closing');
        stop(root);
    });
}

/** Mark every well's button as a control that opens something. Safe to call again. */
function ready(doc: Document): void {
    doc.querySelectorAll<HTMLElement>('.kw-inkwell').forEach((root) => {
        const well = button(root);
        if (!well || well.hasAttribute('aria-expanded')) return;
        if (well.tagName === 'A') well.setAttribute('role', 'button');
        well.setAttribute('aria-expanded', 'false');
    });
}

export function initInkwell(doc: Document): void {
    ready(doc);
    doc.addEventListener('livewire:navigated', () => ready(doc));
    const opened = () => [...doc.querySelectorAll<HTMLElement>('.kw-inkwell.is-on')];
    const closeOthers = (keep: HTMLElement | null) =>
        opened().forEach((root) => root !== keep && setOpen(root, false));

    doc.addEventListener('click', (event) => {
        const target = event.target instanceof Element ? event.target : null;
        const well = target?.closest<HTMLElement>('.kw-inkwell__btn') ?? null;
        const root = well?.closest<HTMLElement>('.kw-inkwell') ?? null;
        if (!well || !root) {
            // A press anywhere else puts the ink back. A press on a drop leaves it out.
            closeOthers(target?.closest<HTMLElement>('.kw-inkwell') ?? null);
            return;
        }
        // A new tab or window is still the link's to open.
        const mouse = event as MouseEvent;
        if (mouse.metaKey || mouse.ctrlKey || mouse.shiftKey || mouse.altKey || mouse.button)
            return;
        event.preventDefault();
        closeOthers(root);
        setOpen(root, !isOpen(root));
    });

    doc.addEventListener('keydown', (event) => {
        const target = event.target instanceof Element ? event.target : null;
        const root = target?.closest<HTMLElement>('.kw-inkwell') ?? null;
        if (event.key === 'Escape') {
            const open = root && isOpen(root) ? root : opened()[0];
            if (!open) return;
            setOpen(open, false);
            if (open === root) button(open)?.focus({ preventScroll: true });
            return;
        }
        // A link answers Enter by itself; as a button it must answer Space too.
        const well = target?.closest<HTMLElement>('.kw-inkwell__btn');
        if (event.key === ' ' && well && root && well.tagName === 'A') {
            event.preventDefault();
            closeOthers(root);
            setOpen(root, !isOpen(root));
        }
    });

    // Tabbing out of an open well closes it behind the reader.
    doc.addEventListener('focusout', (event) => {
        const from = event.target instanceof Element ? event.target.closest('.kw-inkwell') : null;
        const to = event.relatedTarget instanceof Element ? event.relatedTarget : null;
        if (from instanceof HTMLElement && to && !from.contains(to) && isOpen(from))
            setOpen(from, false);
    });
}
