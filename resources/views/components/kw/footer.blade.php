{{--
    The Marked Up footer. src/components/kw/Footer.astro renders the same markup for the static
    pages, and tests/Tall/application.spec.mjs compares the two. src/lib/kw/fit.ts sizes the name.
--}}
@php
    $home = \Illuminate\Support\Facades\File::json(base_path('src/data/portfolio-home.json'));
    $navigation = \Illuminate\Support\Facades\File::json(base_path('src/data/navigation.json'));
@endphp
<footer class="kw-footer no-print">
    <div class="kw-wrap">
        <div class="kw-footer__grid">
            <div class="kw-footer__about">
                <a class="kw-brand" href="/">
                    <svg class="kw-brand__mark" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
                        <rect class="kw-brand__tile" width="120" height="120" rx="22"></rect>
                        <polygon class="kw-brand__fold" points="45.45,60 62.55,60 87.75,96 70.65,96"></polygon>
                        <rect class="kw-brand__cursor" x="38" y="24" width="14" height="72"></rect>
                        <polygon class="kw-brand__shade" points="48.25,60 52,60 52,64 45.45,64"></polygon>
                        <polygon class="kw-brand__bracket" points="70.65,24 87.75,24 62.55,60 45.45,60"></polygon>
                    </svg>
                    <span>Kharbout Works</span>
                </a>
                <p class="kw-small" data-de="TALL-Stack-Entwickler für operative Software. Aleppo, Syrien. Remote ab Februar 2027.">TALL stack developer building operations software. Aleppo, Syria. Remote from February 2027.</p>
            </div>
            <div>
                <h2 data-de="Website">Site</h2>
                <ul>
                    @foreach ($navigation['primary'] as $item)
                        <li><a href="{{ $item['href'] }}" data-de="{{ $item['de'] }}">{{ $item['label'] }}</a></li>
                    @endforeach
                </ul>
            </div>
            <div>
                <h2 data-de="Kontakt">Contact</h2>
                <ul>
                    <li><a href="mailto:{{ $home['email'] }}" data-de="E-Mail">Email</a></li>
                    <li><a href="{{ $home['linkedin'] }}">LinkedIn <span aria-hidden="true">↗</span></a></li>
                    <li><a href="{{ $home['github'] }}">GitHub <span aria-hidden="true">↗</span></a></li>
                </ul>
            </div>
            <div>
                <h2>Download</h2>
                <ul>
                    <li><a href="/cv-international.pdf" download><span data-de="Lebenslauf Englisch (PDF)">CV in English (PDF)</span> <span aria-hidden="true">↓</span></a></li>
                    <li><a href="/cv-dach.pdf" download><span data-de="Lebenslauf Deutsch (PDF)">CV in German (PDF)</span> <span aria-hidden="true">↓</span></a></li>
                </ul>
            </div>
        </div>
        <div class="kw-footer__base">
            <p data-de="Alle Demodaten sind synthetisch. Die Systeme von Hope Center werden beschrieben, nicht offengelegt.">All demo data is synthetic. Hope Center systems are described, not exposed.</p>
            <ul>
                <li><a href="{{ $home['repoUrl'] }}/blob/main/LICENSE" data-de="MIT-Lizenz">MIT licence</a></li>
                <li><a href="#page-top"><span data-de="Nach oben">Back to top</span> <span aria-hidden="true">↑</span></a></li>
            </ul>
        </div>
        <p class="kw-footer__name" aria-hidden="true">Youssef <em>Kharbout</em></p>
    </div>
</footer>
