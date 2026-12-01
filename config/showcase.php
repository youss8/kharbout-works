<?php

// Mirrors promptBuilderEnabled() in src/lib/prompt-builder/release.ts: PROMPT_BUILDER_ENABLED wins,
// and otherwise the builder is off on Vercel and Cloudflare Pages builds.
$promptBuilder = env('PROMPT_BUILDER_ENABLED');

return [
    'path' => base_path('dist'),
    'prompt_builder' => $promptBuilder === true
        || ($promptBuilder !== false && ! env('VERCEL') && ! env('CF_PAGES')),
];
