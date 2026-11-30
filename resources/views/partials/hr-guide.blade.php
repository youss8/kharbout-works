<aside class="guide" aria-label="Guided challenge · {{ $challenge['title'] }}">
    <div class="guide-intro">
        <span class="guide-icon"><x-icon name="compass" :size="19" :stroke-width="1.75" /></span>
        <div>
            <h4>{{ $challenge['title'] }}</h4>
            <p>{{ $challenge['instructions'] }}</p>
            <p class="expected"><strong>Expected result</strong> {{ $challenge['expected'] }}</p>
        </div>
    </div>
    <div class="guide-reference">
        <a href="{{ $challenge['reference']['href'] }}">
            {{ $challenge['reference']['label'] }} <x-icon name="arrow-up-right" :size="15" class="directional-icon" />
        </a>
        <details>
            <summary aria-label="Preview {{ $challenge['reference']['label'] }}">
                Preview <x-icon name="chevron-down" class="preview-chevron" :size="15" />
            </summary>
            <div class="reference-preview">
                <strong>{{ $challenge['reference']['label'] }}</strong>
                <p>{{ $challenge['reference']['summary'] }}</p>
            </div>
        </details>
    </div>
</aside>
