import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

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

export async function playFilm(doc: Document, root: HTMLElement): Promise<void> {
    const $ = <T extends HTMLElement = HTMLElement>(selector: string, el: ParentNode = root) =>
        el.querySelector<T>(selector);
    const $$ = <T extends HTMLElement = HTMLElement>(selector: string, el: ParentNode = root) => [
        ...el.querySelectorAll<T>(selector),
    ];
    gsap.registerPlugin(ScrollTrigger, SplitText);
    // A prerender may have loaded GSAP long before activation. Start scenes on its current frame.
    gsap.ticker.tick();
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
     * The title card comes apart as the reader scrolls away: the words lift and dim, and each part
     * of the tower rises further than the one below it. Only on wide screens: in one column the card is taller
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

        // 01 · The title card is already usable. The scroll animation starts as the reader leaves.
        const hero = $('.cine-hero');
        if (hero) leaving(hero);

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
        $$('.cine-reach__grid li').forEach((el, i) =>
            gsap.from(el, {
                y: 60,
                opacity: 0,
                duration: 1,
                ease: 'expo.out',
                delay: (i % 4) * 0.08,
                scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            }),
        );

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
                        if (number && number.textContent !== label) number.textContent = label;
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

        // 04 · Numbers count up once.
        $$('[data-cine-count]').forEach((el) => {
            const end = Number(el.textContent);
            const counter = { value: 0 };
            gsap.to(counter, {
                value: end,
                duration: 1.8,
                ease: 'power3.out',
                onUpdate: () => {
                    el.textContent = String(Math.round(counter.value));
                },
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
            });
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
            label.textContent = hit?.dataset.cineCursor ?? '';
        });
    }

    function magnets(): void {
        $$('[data-cine-magnetic]').forEach((el) => {
            const moveX = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' });
            const moveY = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
            el.addEventListener('pointermove', (event) => {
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
