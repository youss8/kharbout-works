<nav class="section-rail" aria-label="CV sections">
    <p>In this CV</p>
    @foreach ($chapters as [$id, $label])
        <a href="#{{ $id }}" @if ($loop->first) aria-current="location" @endif>{{ $label }}</a>
    @endforeach
</nav>

<script type="module">
    const links = Array.from(document.querySelectorAll('.cv-reader .section-rail a'));
    const targets = links.map((link) => document.getElementById(link.hash.slice(1)));
    let pending = false;

    function updateRail() {
        const current = targets.findLastIndex(
            (target) => target && target.getBoundingClientRect().top < window.innerHeight * 0.34,
        );
        links.forEach((link, index) => {
            if (index === Math.max(0, current)) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
        pending = false;
    }

    window.addEventListener('scroll', () => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(updateRail);
    }, { passive: true });
    updateRail();
</script>
