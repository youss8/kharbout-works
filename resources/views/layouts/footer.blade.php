@php
    $next = request()->is('cv') ? ['See the engineering case studies', '/systems/']
        : ['Explore the component vault', '/vault/'];
@endphp
<footer class="site-footer no-print">
    <div class="footer-shell">
        <nav class="next" aria-label="Continue exploring">
            <a href="{{ $next[1] }}">{{ $next[0] }} <x-icon name="arrow-right" :size="27" class="directional-icon" /></a>
        </nav>
        <nav class="contacts" aria-label="Contact and source">
            <a href="mailto:{{ $profile['contact']['email'] }}">Email <x-icon name="arrow-up-right" :size="14" /></a>
            <a href="{{ $profile['contact']['github'] }}">GitHub <x-icon name="arrow-up-right" :size="14" /></a>
            <a href="{{ $profile['contact']['linkedin'] }}">LinkedIn <x-icon name="arrow-up-right" :size="14" /></a>
        </nav>
        <div class="credits">
            <a class="signature" href="/">{{ $siteName }}</a>
            <a href="{{ $profile['contact']['repoUrl'] }}/blob/main/LICENSE">MIT License</a>
            <a class="back" href="#page-top">Back to top <x-icon name="arrow-up" :size="14" /></a>
        </div>
    </div>
</footer>
