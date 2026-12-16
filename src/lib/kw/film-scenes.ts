import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { swap } from './swap';

/**
 * Directs the home page film. Lenis smooths the scroll, ScrollTrigger ties each scene to it and
 * SplitText cuts headings into letters, words and lines. film.css is the resting state, so this
 * file only ever adds motion: with reduced motion it does nothing.
 *
 * The page is a Livewire component on Laravel. Everything animated here sits inside a wire:ignore
 * block, and the layer this script creates (the cursor) goes on <body>, so a
 * Livewire round trip would never undo them.
 *
 * Two effects were tried and removed for cost: a full-page film grain and a blend-mode counter.
 * Together they cut WebKit from 60 to about 23 frames a second on this page.
 */

const SEEN = 'kw-film-seen';
const OPENING = 'cine-opening';
// Set by the page's inline script: the title card waits unseen until this script builds it.
const ARMING = 'cine-arming';

export async function playFilm(doc: Document, root: HTMLElement): Promise<void> {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = <T extends HTMLElement = HTMLElement>(selector: string, el: ParentNode = root) =>
        el.querySelector<T>(selector);
    const $$ = <T extends HTMLElement = HTMLElement>(selector: string, el: ParentNode = root) => [
        ...el.querySelectorAll<T>(selector),
    ];
    let cover = $('.cine-pre');
    // A page prerendered while the opening title was still playing kept its cover. If the title has
    // been seen since, drop it as the inline script would have.
    try {
        if (cover && sessionStorage.getItem(SEEN)) {
            cover.remove();
            cover = null;
            doc.documentElement.classList.remove(OPENING);
        }
    } catch {
        /* Without session storage the title plays on every visit. */
    }

    gsap.registerPlugin(ScrollTrigger, SplitText);
    // A page prerendered on hover loads this script long before it is shown, and GSAP's clock does
    // not run out of sight. Bring it up to now, or the first frame would treat the wait as time the
    // film had already played and skip the opening title.
    gsap.ticker.tick();

    if (reduced) {
        cover?.remove();
        doc.documentElement.classList.remove(OPENING, ARMING);
        return;
    }

    await doc.fonts?.ready;

    const lenis = new Lenis({
        lerp: 0.09,
        // Dialogs (the command palette, the mobile drawer) keep their own native scrolling.
        prevent: (node) => Boolean(node.closest('dialog, [data-lenis-prevent]')),
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);

    // Native fragment navigation updates history and focus, including before the film loads.
    cursor();
    magnets();
    scenes();
    ScrollTrigger.refresh();
    intro();

    // When the page changes height (fonts, images, a resized window), every trigger must be measured again.
    let height = root.offsetHeight;
    let timer = 0;
    new ResizeObserver(() => {
        if (root.offsetHeight === height) return;
        height = root.offsetHeight;
        clearTimeout(timer);
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    }).observe(root);

    /**
     * The opening title: the brand writes itself in the middle of the screen and flies to its place
     * in the header while the veil clears. Then the title card is built (titleCard, below).
     */
    function intro(): void {
        // Opened on a scene (/#work): the title card stands as it is and the reader starts there.
        if (location.hash) {
            cover?.remove();
            doc.documentElement.classList.remove(OPENING, ARMING);
            const hero = $('.cine-hero');
            if (hero) leaving(hero);
            return;
        }
        const film = gsap.timeline({ defaults: { ease: 'expo.out' } });
        const brand = cover ? $('.cine-pre__brand', cover) : null;
        const slot = doc.querySelector<HTMLElement>('[data-kw-head] .kw-brand');
        const titled = Boolean(cover && brand && slot);
        if (cover && brand && slot) {
            const main = cover.closest<HTMLElement>('main');
            const name = $('.kw-brand__name', brand);
            const slotName = $('.kw-brand__name', slot);
            const caret = $('.cine-pre__caret', brand);
            // The script has arrived, so the 4s CSS fallbacks must not cut the title short.
            cover.style.animation = 'none';
            if (main) main.style.animation = 'none';
            lenis.stop();
            window.scrollTo(0, 0);

            // The lockup is the header brand at the header's size, scaled from its top left corner,
            // so at scale 1 and the header brand's position the two lie exactly over each other.
            const width = brand.offsetWidth;
            const height = brand.offsetHeight;
            const scale = Math.min(3, (innerWidth * 0.72) / width);
            const to = slot.getBoundingClientRect();
            const inset = name?.offsetLeft ?? 0;
            const run = name?.offsetWidth ?? 0;
            gsap.set(brand, {
                x: (innerWidth - width * scale) / 2,
                y: (innerHeight - height * scale) / 2,
                scale,
                opacity: 1,
            });
            gsap.set(name, { '--cine-ink': 0 });
            gsap.set(caret, { x: inset, opacity: 0 });

            // The ink waits at 82% for the portrait, the heaviest thing on the first screen, so
            // the title is a true loading state. It never waits more than 2.5s.
            const portrait = $<HTMLImageElement>('.cine-hero__bust img');
            let ready = !portrait || portrait.complete;
            const loaded = ready
                ? Promise.resolve()
                : Promise.race([
                      portrait!.decode().catch(() => undefined),
                      new Promise((resolve) => setTimeout(resolve, 2500)),
                  ]).then(() => {
                      ready = true;
                  });
            // A click, a key or a turn of the wheel runs the rest of the title at three times the speed.
            const hurry = () => film.timeScale(3);
            const impatient = ['pointerdown', 'keydown', 'wheel'] as const;
            impatient.forEach((type) => addEventListener(type, hurry, { passive: true }));
            // The real brand waits out of sight; it takes over from the copy on the last frame.
            gsap.set(slot, { visibility: 'hidden' });

            film.from('.cine-pre__brand .kw-brand__mark', {
                scale: 0.6,
                opacity: 0,
                transformOrigin: '50% 50%',
                duration: 0.7,
            })
                // The name stands faint from the start, so nothing shifts while the page loads.
                .from(name, { opacity: 0, duration: 0.5, ease: 'power2.out' }, 0.15)
                .set(caret, { opacity: 1 }, 0.3)
                // Ink fills it left to right behind the caret, as a loading bar fills.
                .to(name, { '--cine-ink': 0.82, duration: 0.85, ease: 'power2.inOut' }, 0.3)
                .to(caret, { x: inset + run * 0.82, duration: 0.85, ease: 'power2.inOut' }, 0.3)
                .addPause('>', () => {
                    if (ready) film.play();
                    else void loaded.then(() => film.play());
                })
                .to(name, { '--cine-ink': 1, duration: 0.35, ease: 'power2.out' })
                .to(caret, { x: inset + run + 3, duration: 0.35, ease: 'power2.out' }, '<')
                .to(caret, { opacity: 0, duration: 0.14, repeat: 1, yoyo: true, ease: 'none' })
                .to(caret, { opacity: 0, duration: 0.14, ease: 'none' })
                .addLabel('dock', '+=0.05')
                // The veil lifts like a curtain and the lockup rides up with it to the header.
                .to(
                    brand,
                    { x: to.left, y: to.top, scale: 1, duration: 1.1, ease: 'expo.inOut' },
                    'dock',
                )
                .to(
                    '.cine-pre__veil',
                    { yPercent: -100, duration: 1.1, ease: 'expo.inOut' },
                    'dock',
                );
            // On a narrow phone the header shows the mark alone, so the name leaves on the way.
            if (slotName && getComputedStyle(slotName).display === 'none')
                film.to(name, { opacity: 0, duration: 0.35, ease: 'power2.in' }, 'dock');
            film.add(() => {
                gsap.set(slot, { clearProps: 'visibility' });
                impatient.forEach((type) => removeEventListener(type, hurry));
                film.timeScale(1);
                cover.remove();
                doc.documentElement.classList.remove(OPENING);
                if (main) main.style.animation = '';
                lenis.start();
                try {
                    sessionStorage.setItem(SEEN, '1');
                } catch {
                    // Without session storage the title simply plays on every visit.
                }
            }, 'dock+=1.1');
        } else {
            cover?.remove();
            doc.documentElement.classList.remove(OPENING);
        }
        film.addLabel('card', titled ? 'dock+=0.45' : 0.05);
        titleCard(film);
        doc.documentElement.classList.remove(ARMING);
    }

    /**
     * Builds the title card on the timeline, from the label "card".
     *
     * One orange cursor does the work. It stands up at the start of the name, which waits as a
     * drafted outline, and inks the name in as it crosses it. Then it leaves the name, lands on the
     * stack that has been built meanwhile, and opens into the tile the portrait rises out of.
     * The cursor is the tile itself, moved and scaled from where it rests (the FLIP technique:
     * measure the resting place first, then animate transforms only, so nothing is laid out again).
     */
    function titleCard(film: gsap.core.Timeline): void {
        const hero = $('.cine-hero');
        const name = $('.cine-hero__name');
        const tile = $('.cine-hero__tile');
        const bust = $('.cine-hero__bust img');
        const claim = $('.cine-hero__claim');
        const lines = $$('.cine-hero__line');
        const slabs = $$('.cine-hero__stack li');
        if (!hero || !name || !tile) return;

        // Measured before anything is moved: the cursor's path runs between two resting places.
        const title = name.getBoundingClientRect();
        const seat = tile.getBoundingClientRect();
        const runs = lines.map((line) => line.getBoundingClientRect());
        const caret = Math.max(8, title.height * 0.03);
        const seatX = seat.left + seat.width / 2;
        const seatY = seat.top + seat.height / 2;
        // The cursor's centre line, in screen pixels. Each line of the name is inked up to it.
        const pass = { x: title.left - caret };
        const ink = () => {
            gsap.set(tile, { x: pass.x - seatX });
            lines.forEach((line, i) => {
                const done = gsap.utils.clamp(0, 1, (pass.x - runs[i].left) / runs[i].width);
                line.style.setProperty('--cine-ink', done.toFixed(4));
            });
        };

        name.classList.add('is-drafting');
        gsap.set(tile, {
            y: title.top + title.height / 2 - seatY,
            scaleX: caret / seat.width,
            scaleY: 0,
        });
        ink();
        gsap.set(bust, { yPercent: 101 });
        gsap.set(slabs, { y: -56, opacity: 0 });

        film.from('.cine-hero__ground', { scaleX: 0, duration: 1.2, ease: 'expo.inOut' }, 'card')
            // The name is drafted first: an outline, waiting for ink.
            .from(lines, { opacity: 0, duration: 0.5, stagger: 0.1, ease: 'power2.out' }, 'card')
            // The cursor stands up at the start of the name and inks it in.
            .to(tile, { scaleY: title.height / seat.height, duration: 0.45 }, 'card+=0.1')
            .to(
                pass,
                { x: title.right + caret, duration: 1.1, ease: 'power2.inOut', onUpdate: ink },
                'card+=0.4',
            )
            .add(() => name.classList.remove('is-drafting'), 'card+=1.5')
            // Meanwhile the stack is built from the ground up, and measured.
            .to(
                [...slabs].reverse(),
                { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: 'back.out(1.6)' },
                'card+=0.6',
            )
            .from(
                '.cine-hero__dim',
                { scaleY: 0, transformOrigin: '50% 100%', duration: 0.9, ease: 'expo.inOut' },
                'card+=0.9',
            )
            .from(
                '.cine-hero__dim i',
                { opacity: 0, duration: 0.4, ease: 'power2.out' },
                'card+=1.6',
            )
            // The cursor leaves the name, lands on the stack and opens into the tile.
            .to(tile, { x: 0, y: 0, scaleY: 1, duration: 0.75, ease: 'expo.inOut' }, 'card+=1.5')
            .to(tile, { scaleX: 1, duration: 0.7 }, 'card+=2.05')
            .to(bust, { yPercent: 0, duration: 0.95 }, 'card+=2.3');

        if (claim) {
            // The claim rises line by line out of a mask, then the highlighter runs over the key
            // phrase. The split is undone afterwards, so the claim wraps freely when the window changes.
            const split = SplitText.create(claim, { type: 'lines', mask: 'lines', aria: 'none' });
            const marks = $$('mark', claim);
            gsap.set(marks, { '--cine-mark': 0 });
            film.from(split.lines, { yPercent: 110, duration: 0.95, stagger: 0.09 }, 'card+=1.05')
                .to(
                    marks,
                    { '--cine-mark': 1, duration: 0.8, stagger: 0.3, ease: 'power2.inOut' },
                    'card+=1.8',
                )
                .add(() => split.revert(), 'card+=2.62');
        }

        film.from(
            '.cine-hero__actions a, .cine-hero__cue > *',
            { y: 16, opacity: 0, stagger: 0.08, duration: 0.8 },
            'card+=2',
        ).add(() => {
            hero.classList.add('is-live');
            leaving(hero);
        }, 'card+=2.7');
    }

    /**
     * The title card comes apart as the reader scrolls away: the words lift and dim, and each part
     * of the tower rises further than the one below it. Set up once the card stands, so it never
     * fights the tweens that build it. Only on wide screens: in one column the card is taller
     * than the screen and is read by scrolling.
     */
    function leaving(hero: HTMLElement): void {
        const star = $('.cine-hero__star', hero);
        const slabs = $$('.cine-hero__stack li', hero);
        const tile = () => star?.offsetWidth ?? 0;
        gsap.matchMedia().add('(min-width: 901px)', () => {
            const away = gsap.timeline({
                defaults: { ease: 'none', immediateRender: false },
                scrollTrigger: {
                    trigger: hero,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: true,
                    invalidateOnRefresh: true,
                    // The words follow through a custom property that film.css turns into the picture.
                    onUpdate: ({ progress }) =>
                        hero.style.setProperty('--cine-leave', progress.toFixed(4)),
                },
            });
            // Explicit start values: a scrubbed tween must not read them from a part in mid-flight.
            [star, ...slabs].forEach((part, i) => {
                if (part) away.fromTo(part, { y: 0 }, { y: () => -tile() * (0.72 - i * 0.15) }, 0);
            });
            return () => hero.style.setProperty('--cine-leave', '0');
        });
    }

    function scenes(): void {
        const media = gsap.matchMedia();

        // 01 · The title card is built by intro(), and comes apart as the reader leaves (leaving()).

        // 02 · The thesis inks itself in as it comes into view: by the time the whole sentence is on
        // screen, all of it is inked.
        $$('[data-cine-fill]').forEach((el) => {
            const { words } = SplitText.create(el, { type: 'words' });
            gsap.fromTo(
                words,
                { opacity: 0.14 },
                {
                    opacity: 1,
                    stagger: 0.08,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top bottom',
                        end: 'bottom 92%',
                        scrub: true,
                    },
                },
            );
        });

        // Headings rise line by line out of a mask.
        $$('[data-cine-rise]').forEach((el) => {
            SplitText.create(el, {
                type: 'lines',
                mask: 'lines',
                autoSplit: true,
                onSplit: (self) =>
                    gsap.from(self.lines, {
                        yPercent: 105,
                        duration: 1.1,
                        stagger: 0.09,
                        ease: 'expo.out',
                        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
                    }),
            });
        });
        // 04 · The Reach figures are set down by the number pop-in (M30, src/lib/kw/pop.ts) and
        // film.css lets each sentence follow its figure, so this script adds nothing to that scene.

        // 03 · On wide screens the reel runs sideways while the page is held. Small screens swipe it.
        media.add('(min-width: 901px)', () => {
            const work = $('.cine-work');
            const track = $('.cine-work__track');
            if (!work || !track) return;
            work.classList.add('is-driven');
            const viewport = $('.cine-work__viewport', work);
            if (viewport) viewport.scrollLeft = 0;
            const cards = $$('.cine-card:not(.cine-card--end)', track);
            const number = $('[data-cine-work-no]');
            const distance = () => track.scrollWidth - innerWidth;
            const reel = gsap.to(track, {
                x: () => -distance(),
                ease: 'none',
                scrollTrigger: {
                    trigger: work,
                    start: 'top top',
                    end: () => '+=' + distance(),
                    pin: true,
                    scrub: 0.6,
                    invalidateOnRefresh: true,
                    onUpdate: ({ progress }) => {
                        gsap.set('.cine-work__bar i', { scaleX: progress });
                        const at = Math.min(
                            cards.length,
                            Math.floor(progress * cards.length * 1.08) + 1,
                        );
                        const label = String(at).padStart(2, '0');
                        const shown = number?.textContent ?? '';
                        // Swapped (M31): up when the reel moves forward, down when it moves back.
                        if (number && shown !== label)
                            swap(number, label, { dir: label > shown ? 1 : -1 });
                    },
                },
            });
            cards.forEach((card) =>
                gsap.from($('.cine-card__no', card), {
                    xPercent: 45,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: card,
                        containerAnimation: reel,
                        start: 'left right',
                        end: 'right left',
                        scrub: true,
                    },
                }),
            );
            return () => work.classList.remove('is-driven');
        });

        // 05 · Each habit settles back as the next one lands on it.
        media.add('(min-width: 901px)', () => {
            const habits = $$('.cine-habit');
            habits.forEach((card, i) => {
                const next = habits[i + 1];
                if (!next) return;
                gsap.fromTo(
                    card,
                    { scale: 1, filter: 'brightness(1)' },
                    {
                        scale: 0.95,
                        filter: 'brightness(0.9)',
                        ease: 'none',
                        scrollTrigger: {
                            trigger: next,
                            start: 'top 60%',
                            end: 'top 18%',
                            scrub: true,
                        },
                    },
                );
            });
        });

        // 06 · The round button springs into place.
        gsap.from('.cine-bigbtn', {
            scale: 0,
            rotate: -90,
            duration: 1.2,
            ease: 'back.out(1.6)',
            scrollTrigger: { trigger: '.cine-contact__cta', start: 'top 90%', once: true },
        });
    }

    /** The logo's cursor, loose on the page: a dot that grows a verb over anything actionable in the film. */
    function cursor(): void {
        if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
        const el = doc.createElement('div');
        el.className = 'cine-cursor';
        el.setAttribute('aria-hidden', 'true');
        const label = doc.createElement('span');
        el.append(label);
        doc.body.append(el);
        const moveX = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' });
        const moveY = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' });
        addEventListener('pointermove', (event) => {
            moveX(event.clientX);
            moveY(event.clientY);
            // The dot belongs to the film: it leaves when the pointer is over the header or footer.
            el.style.opacity = (event.target as Element | null)?.closest?.('[data-film]')
                ? '1'
                : '0';
        });
        doc.addEventListener('pointerover', (event) => {
            const target = event.target as Element | null;
            const hit = target?.closest<HTMLElement>('[data-cine-cursor]');
            el.classList.toggle('is-label', Boolean(hit));
            el.classList.toggle('is-link', !hit && Boolean(target?.closest('a, button')));
            const word = hit?.dataset.cineCursor ?? '';
            if (word === (label.textContent ?? '')) return;
            // One label gives way to the next (M31). With no label the dot closes, and the word goes at once.
            if (word) swap(label, word, { keep: false });
            else label.textContent = '';
        });
    }

    function magnets(): void {
        $$('[data-cine-magnetic]').forEach((el) => {
            const moveX = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
            const moveY = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
            // An open ink well (M32) stands still: its liquid is drawn from where the button rests.
            const rest = () => {
                moveX(0);
                moveY(0);
            };
            el.addEventListener('click', rest);
            el.addEventListener('pointermove', (event) => {
                if (el.getAttribute('aria-expanded') === 'true') return rest();
                const box = el.getBoundingClientRect();
                moveX((event.clientX - box.left - box.width / 2) * 0.35);
                moveY((event.clientY - box.top - box.height / 2) * 0.35);
            });
            el.addEventListener('pointerleave', () => {
                moveX(0);
                moveY(0);
            });
        });
    }
}
