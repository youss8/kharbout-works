{{--
    The Marked Up footer. src/components/kw/Footer.astro renders the same markup for the static
    pages, and tests/tall/application.spec.mjs compares the two. src/lib/kw/fit.ts sizes the name.
--}}
@php
    $home = \Illuminate\Support\Facades\File::json(base_path('src/data/portfolio-home.json'));
    $navigation = \Illuminate\Support\Facades\File::json(base_path('src/data/navigation.json'));
@endphp
<footer class="kw-footer no-print">
    <div class="kw-wrap">
        <div class="kw-footer__grid">
            <div class="kw-footer__about">
                <a class="kw-brand" href="/"><span class="kw-brand__mark" aria-hidden="true">YK</span><span>Kharbout Works</span></a>
                <p class="kw-small" data-de="Laravel- und Livewire-Entwickler für operative Software. Aleppo, Syrien. Remote ab Februar 2027.">Laravel and Livewire developer building operations software. Aleppo, Syria. Remote from February 2027.</p>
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
