{{-- The clear button of a `.kw-clearable` field (M34). Same markup as src/components/kw/ClearButton.astro. --}}
@props(['label' => 'Clear search'])
<button class="kw-clearable__btn" type="button" aria-label="{{ $label }}" hidden>
    <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
    >
        <path d="M18 6 6 18"></path>
        <path d="m6 6 12 12"></path>
    </svg>
</button>
