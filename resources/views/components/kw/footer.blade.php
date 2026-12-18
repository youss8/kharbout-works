{{--
    The Blueprint footer: a question and the email, two short link groups beside them, the brand
    line and the fitted name.
    The question is a [data-rise] heading that src/lib/kw/rise.ts raises line by line; the footer sits
    in the layout, outside every Livewire component, so nothing morphs it.
    src/components/kw/Footer.astro renders the same markup for the static pages, and
    tests/Tall/application.spec.mjs compares the two. src/lib/kw/fit.ts sizes .kw-footer__name.
--}}
@php
    $home = \Illuminate\Support\Facades\File::json(base_path('src/data/portfolio-home.json'));
    $content = \Illuminate\Support\Facades\File::json(base_path('src/data/home.json'));
@endphp
<footer class="kw-footer no-print">
    <div class="kw-wrap">
        <div class="kw-footer__main">
            <div class="kw-footer__lead">
                <h2 class="kw-footer__line" data-rise>{{ $content['footer']['line'] }}</h2>
                <div class="kw-footer__mail">
                    <a class="kw-footer__email" href="mailto:{{ $home['email'] }}"><span>{{ $home['email'] }}</span><span class="kw-arrow" aria-hidden="true">↗</span></a>
                    <button class="kw-btn kw-btn--secondary" type="button" data-copy-text="{{ $home['email'] }}" data-copied="Copied">Copy email</button>
                </div>
            </div>
            <div class="kw-footer__rows">
                <div class="kw-footer__row">
                    <h3>Elsewhere</h3>
                    <ul>
                        <li><a href="{{ $home['linkedin'] }}">LinkedIn <span aria-hidden="true">↗</span></a></li>
                        <li><a href="{{ $home['github'] }}">GitHub <span aria-hidden="true">↗</span></a></li>
                    </ul>
                </div>
                <div class="kw-footer__row">
                    <h3>CV as PDF</h3>
                    <ul>
                        <li><a href="/cv-international.pdf" download>English <span aria-hidden="true">↓</span></a></li>
                        <li><a href="/cv-dach.pdf" download>German <span aria-hidden="true">↓</span></a></li>
                    </ul>
                </div>
            </div>
        </div>
        <div class="kw-footer__base">
            <a class="kw-brand" href="/">
                <svg class="kw-brand__mark" width="42" height="42" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
                    <rect class="kw-brand__tile" width="120" height="120" rx="22"></rect>
                    <polygon class="kw-brand__fold" points="45.45,60 62.55,60 87.75,96 70.65,96"></polygon>
                    <rect class="kw-brand__cursor" x="38" y="24" width="14" height="72"></rect>
                    <polygon class="kw-brand__shade" points="48.25,60 52,60 52,64 45.45,64"></polygon>
                    <polygon class="kw-brand__bracket" points="70.65,24 87.75,24 62.55,60 45.45,60"></polygon>
                </svg>
                <span>Kharbout Works</span>
            </a>
            <p>© 2026 Youssef Kharbout · <a class="kw-footer__legal" href="{{ $home['repoUrl'] }}/blob/main/LICENSE">MIT licence</a></p>
            <a class="kw-footer__top" href="#page-top">Back to top <span aria-hidden="true">↑</span></a>
        </div>
        <p class="kw-footer__name" aria-hidden="true">Youssef <em>Kharbout</em></p>
    </div>
</footer>
