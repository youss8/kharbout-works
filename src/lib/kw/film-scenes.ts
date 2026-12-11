import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

/**
 * Directs the home page film. Lenis smooths the scroll, ScrollTrigger ties each scene to it and
 * SplitText cuts headings into letters, words and lines. film.css is the resting state, so this
 * file only ever adds motion: with reduced motion it keeps the scene counter and nothing else.
 *
 * The page is a Livewire component on Laravel. Everything animated here sits inside a wire:ignore
 * block, and the layers this script creates (cursor, scene counter) go on <body>, so a
 * round trip from the approval race never undoes them.
 *
 * Two effects were tried and removed for cost: a full-page film grain and a blend-mode counter.
 * Together they cut WebKit from 60 to about 23 frames a second on this page.
 */

const SEEN = 'kw-film-seen';
const OPENING = 'cine-opening';

export async function playFilm(doc: Document, root: HTMLElement): Promise<void> {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const $ = <T extends HTMLElement = HTMLElement>(selector: string, el: ParentNode = root) =>
        el.querySelector<T>(selector);
    const $$ = <T extends HTMLElement = HTMLElement>(selector: string, el: ParentNode = root) => [
        ...el.querySelectorAll<T>(selector),
    ];
    const cover = $('.cine-pre');

    gsap.registerPlugin(ScrollTrigger, SplitText);

    if (reduced) {
        cover?.remove();
        doc.documentElement.classList.remove(OPENING);
        sceneCounter();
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

    $$<HTMLAnchorElement>('a[href^="#"]').forEach((link) =>
        link.addEventListener('click', (event) => {
            const target = doc.querySelector<HTMLElement>(link.getAttribute('href') ?? '');
            if (!target) return;
            event.preventDefault();
            lenis.scrollTo(target, { duration: 1.4 });
        }),
    );

    cursor();
    magnets();
    scenes();
    sceneCounter(); // after the pinned scenes, so it measures the page with their spacers in place
    ScrollTrigger.refresh();
    intro();

    // The approval race changes the height of its scene; every trigger below it must be measured again.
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
     * in the header while the veil clears. Then the name rises letter by letter.
     */
    function intro(): void {
        const chars = $$('[data-cine-chars]').map(
            (el) => SplitText.create(el, { type: 'chars', aria: 'none' }).chars,
        );
        // Both copies of the name move together: first names, then surnames.
        const first = [...(chars[0] ?? []), ...(chars[2] ?? [])];
        const last = [...(chars[1] ?? []), ...(chars[3] ?? [])];
        gsap.set('.cine-hero__arch', { clipPath: 'inset(100% 0 0 0)' });
        gsap.set('.cine-hero__arch img', { scale: 1.35 });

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
            const portrait = $<HTMLImageElement>('.cine-hero__arch img');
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
        film.to(
            '.cine-hero__arch',
            { clipPath: 'inset(0% 0 0 0)', duration: 1.4 },
            titled ? 'dock+=0.45' : 0,
        )
            .to('.cine-hero__arch img', { scale: 1, duration: 1.8 }, '<')
            .from(first, { yPercent: 110, stagger: 0.045, duration: 1.1 }, '<0.1')
            .from(last, { yPercent: 110, stagger: 0.045, duration: 1.1 }, '<0.12')
            .from(
                '.cine-hero__tall span',
                { opacity: 0, scale: 1.25, stagger: { each: 0.09, from: 'center' }, duration: 1.4 },
                '<',
            )
            .from(
                '.cine-hero__side > *, .cine-hero__cue',
                { y: 24, opacity: 0, stagger: 0.06, duration: 0.9 },
                '<0.35',
            );
    }

    function scenes(): void {
        const media = gsap.matchMedia();

        // 01 · The name parts like curtains and the portrait leans in as the reader leaves.
        gsap.timeline({
            scrollTrigger: {
                trigger: '.cine-hero',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
            },
        })
            .to('.cine-hero__line--a', { xPercent: -22 }, 0)
            .to('.cine-hero__line--b', { xPercent: 22 }, 0)
            .to('.cine-hero__tall span:nth-child(-n+2)', { xPercent: -40, stagger: -0.05 }, 0)
            .to('.cine-hero__tall span:nth-child(n+4)', { xPercent: 40, stagger: 0.05 }, 0)
            .to('.cine-hero__arch', { scale: 1.1 }, 0)
            .to('.cine-hero__side, .cine-hero__cue', { opacity: 0, y: -40 }, 0);

        // The portrait follows the pointer a little: it reads as a person, not a picture.
        const portrait = $('.cine-hero__arch img');
        if (portrait) {
            const moveX = gsap.quickTo(portrait, 'x', { duration: 0.9, ease: 'power3' });
            const moveY = gsap.quickTo(portrait, 'y', { duration: 0.9, ease: 'power3' });
            $('.cine-hero')?.addEventListener('pointermove', (event) => {
                moveX((event.clientX / innerWidth - 0.5) * -22);
                moveY((event.clientY / innerHeight - 0.5) * -14);
            });
        }

        // 02 · The thesis inks itself in as it is read.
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
                        start: 'top 78%',
                        end: 'bottom 48%',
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
        $$('.cine-values li, .cine-reach__grid li').forEach((el, i) =>
            gsap.from(el, {
                y: 60,
                opacity: 0,
                duration: 1,
                ease: 'expo.out',
                delay: (i % 4) * 0.08,
                scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            }),
        );

        // 03 · Scroll performs the migration: the wipe follows progress and the unknowns count down.
        const stage = $('[data-cine-stage]');
        if (stage) {
            const unknowns = Number(stage.dataset.unknowns ?? 0);
            const percent = $('[data-cine-pct]');
            const left = $('[data-cine-left]');
            ScrollTrigger.create({
                trigger: '.cine-cut',
                start: 'top top',
                end: '+=170%',
                pin: true,
                scrub: 0.4,
                onUpdate: ({ progress }) => {
                    const done = gsap.utils.clamp(
                        0,
                        1,
                        gsap.utils.mapRange(0.05, 0.9, 0, 1, progress),
                    );
                    stage.style.setProperty('--p', String(0.04 + done * 0.96));
                    if (percent) percent.textContent = String(Math.round(done * 100));
                    if (left) left.textContent = String(Math.round(unknowns * (1 - done)));
                },
            });
        }

        // 04 · On wide screens the reel runs sideways while the page is held. Small screens swipe it.
        media.add('(min-width: 901px)', () => {
            const work = $('.cine-work');
            const track = $('.cine-work__track');
            if (!work || !track) return;
            work.classList.add('is-driven');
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
                        if (number) number.textContent = String(at).padStart(2, '0');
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

        // 06 · Numbers count up once.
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

        // 07 · Each habit settles back as the next one lands on it.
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

        // 08 · The round button springs into place.
        gsap.from('.cine-bigbtn', {
            scale: 0,
            rotate: -90,
            duration: 1.2,
            ease: 'back.out(1.6)',
            scrollTrigger: { trigger: '.cine-contact__cta', start: 'top 90%', once: true },
        });
    }

    /**
     * "03 / 08 The cutover", bottom left. The current scene is the last one whose top edge has
     * passed mid-screen; reading live rectangles keeps that right while a scene is pinned.
     */
    function sceneCounter(): void {
        const sections = $$('[data-scene]');
        if (!sections.length) return;
        const hud = doc.createElement('div');
        hud.className = 'cine-scene';
        hud.setAttribute('aria-hidden', 'true');
        const number = doc.createElement('b');
        const total = doc.createElement('span');
        const name = doc.createElement('em');
        total.textContent = '/ ' + String(sections.length).padStart(2, '0');
        hud.append(number, total, name);
        doc.body.append(hud);

        let current = -1;
        const update = () => {
            let at = 0;
            sections.forEach((section, i) => {
                if (section.getBoundingClientRect().top <= innerHeight * 0.55) at = i;
            });
            // The film ends where the footer begins.
            hud.hidden = root.getBoundingClientRect().bottom < innerHeight * 0.5;
            if (at === current) return;
            current = at;
            number.textContent = String(at + 1).padStart(2, '0');
            name.textContent = sections[at].dataset.scene ?? '';
        };
        update();
        addEventListener('scroll', update, { passive: true });
        addEventListener('resize', update, { passive: true });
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
