/**
 * Start work only once the reader can see the page.
 *
 * Both layouts carry Speculation Rules that prerender the next page when its link is hovered. A
 * prerendered page loads and runs in the background, sometimes minutes before the reader opens it
 * and sometimes never. Anything that starts a clock (the headline rise, the opening title, a
 * count-up, an autoplaying stage, a timer) or leaves a trace (a "seen once" flag, focus) must
 * therefore wait until the page is shown.
 *
 * The inline script at the top of each layout's <head> sets `data-kw-wait` on <html> while
 * `document.prerendering` is true, and motion.css pauses every CSS animation under it. `whenShown`
 * is the script half: it holds a start until the browser fires `prerenderingchange`, then lifts
 * the attribute and runs every held start in the order it was given, in the same task and so
 * before the first frame the reader sees.
 *
 * A page that is loaded the ordinary way, and every browser without prerendering (where
 * `document.prerendering` is undefined), runs the start at once, exactly as before.
 */

export const WAIT_ATTRIBUTE = 'data-kw-wait';

type Start = () => void;
type PrerenderDocument = Document & { prerendering?: boolean };

const held = new WeakMap<Document, Start[]>();

/** True while the page is being prepared out of sight. */
export function isWaiting(doc: Document = document): boolean {
    return (doc as PrerenderDocument).prerendering === true;
}

function release(doc: Document): void {
    doc.documentElement.removeAttribute(WAIT_ATTRIBUTE);
}

/**
 * Call `run` at once, or once when a prerendered page is shown. Starts run in the order they were
 * given. One that throws is logged and the rest still run.
 */
export function whenShown(run: Start, doc: Document = document): void {
    if (!isWaiting(doc)) {
        // Also covers a start that is asked for after the page was shown (a late dynamic import).
        release(doc);
        run();
        return;
    }
    let queue = held.get(doc);
    if (!queue) {
        const starts: Start[] = [];
        queue = starts;
        held.set(doc, starts);
        doc.addEventListener(
            'prerenderingchange',
            () => {
                held.delete(doc);
                release(doc);
                for (const start of starts) {
                    try {
                        start();
                    } catch (error) {
                        console.error('[kw] a held start failed:', error);
                    }
                }
            },
            { once: true },
        );
    }
    queue.push(run);
}
