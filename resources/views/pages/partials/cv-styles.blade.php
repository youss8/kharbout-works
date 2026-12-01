<style>
    .cv-reader .section-rail {
        position: sticky;
        top: 6rem;
        display: grid;
        align-self: start;
        gap: 0.15rem;
    }
    .cv-reader .section-rail p {
        font: 600 0.73rem var(--font-mono);
        text-transform: uppercase;
        color: var(--ink-secondary);
        margin-block-end: 0.6rem;
    }
    .cv-reader .section-rail a {
        display: inline-flex;
        align-items: center;
        min-block-size: 44px;
        font-size: 0.87rem;
        padding: 0.4rem 0.7rem;
        color: var(--ink-secondary);
        border-inline-start: 2px solid var(--border-hairline);
    }
    .cv-reader .section-rail a:hover,
    .cv-reader .section-rail a[aria-current] {
        color: var(--accent-primary);
        border-color: var(--accent-primary);
        background: var(--accent-tint);
    }

    @media screen {
        .cv-brief {
            margin-block: 1.45rem;
            border-block: 1px solid var(--border-hairline);
        }
        .cv-brief-header {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: space-between;
            gap: 0.5rem 1.25rem;
            padding-block: 0.9rem;
        }
        .cv-brief li p {
            color: var(--ink-secondary);
        }
        .cv-brief nav {
            display: flex;
            flex-wrap: wrap;
            gap: 0 1rem;
        }
        .cv-brief a {
            display: inline-flex;
            align-items: center;
            gap: 0.25rem;
            min-block-size: 44px;
            color: var(--accent-primary);
            text-underline-offset: 0.2em;
        }
        .cv-brief ul {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
            padding: 0;
            gap: 1px;
            background: var(--border-hairline);
            border-block-start: 1px solid var(--border-hairline);
            list-style: none;
        }
        .cv-brief li {
            padding: 0.75rem;
            background: var(--bg-surface);
        }
        .cv-brief li h3 {
            margin-block-end: 0.35rem;
        }
        .cv-page {
            width: min(1440px, 100%);
            padding-inline: var(--page-gutter, clamp(1rem, 4vw, 4rem));
        }
        .cv-reader {
            display: grid;
            grid-template-columns: minmax(10rem, 0.6fr) minmax(0, 2.7fr);
            align-items: start;
            gap: clamp(1rem, 3.8vw, 3.8rem);
        }
        .cv-sheet {
            border: 1px solid var(--border-hairline);
            border-block-start: 0.36rem solid var(--assembly-blue);
            padding: clamp(1.2rem, 3.9vw, 3.8rem);
        }
        .cv-sheet h1 {
            font-family: var(--font-display);
            font-weight: 750;
            line-height: 1.02;
        }
        .cv-kicker {
            color: var(--accent-primary);
        }
        .cv-toolbar {
            background: var(--bg-subtle);
            border: 0;
            border-block: 1px solid var(--border-hairline);
            border-radius: 0;
            margin: 1.4rem 0 0;
            padding: 0.95rem;
            gap: 0.75rem 1rem;
        }
        .cv-toolbar :is(button, input) {
            min-height: 44px;
            border-radius: 0;
        }
        .cv-toolbar .cv-print {
            color: #fff;
            background: var(--assembly-blue);
            border-color: var(--assembly-blue);
        }
        .cv-sheet .cv-section {
            grid-template-columns: minmax(8rem, 0.9fr) minmax(0, 2.7fr);
        }
    }
    @media screen and (max-width: 850px) {
        .cv-reader {
            grid-template-columns: 1fr;
        }
        .cv-reader .section-rail {
            position: static;
            display: flex;
            flex-wrap: nowrap;
            align-items: center;
            overflow-x: auto;
            padding: 0.2rem;
            gap: 0.25rem 0.4rem;
        }
        .cv-reader .section-rail > * {
            flex: none;
            white-space: nowrap;
            width: auto;
        }
        .cv-reader .section-rail p {
            margin: 0;
        }
    }
    @media screen and (max-width: 700px) {
        .cv-sheet .cv-section {
            grid-template-columns: 1fr;
        }
    }
</style>
