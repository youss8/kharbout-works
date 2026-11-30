<entity-diagram>
    <figure aria-label="HR Lifecycle Platform entity relationships">
        <figcaption>
            <strong>Entity relationship diagram</strong>
            <label hidden>
                Scale
                <select aria-label="Diagram scale">
                    <option value="100">Fit width</option>
                    <option value="175">175%</option>
                    <option value="300">300%</option>
                </select>
            </label>
        </figcaption>
        <div class="diagram-window" role="region" aria-label="HR Lifecycle Platform entity relationships" tabindex="0">
            <div class="drawing">
                @foreach (['light', 'dark'] as $theme)
                    <img src="{{ Vite::asset('src/data/diagrams/rendered/sys02-'.$theme.'.svg') }}" alt="HR Lifecycle Platform entity relationships"
                        loading="lazy" decoding="async" data-diagram-theme="{{ $theme }}">
                @endforeach
            </div>
        </div>
        <details>
            <summary>Mermaid source</summary>
            <pre><code>{{ $diagramSource }}</code></pre>
        </details>
    </figure>
</entity-diagram>
