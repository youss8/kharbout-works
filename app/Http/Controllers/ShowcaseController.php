<?php

namespace App\Http\Controllers;

use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ShowcaseController
{
    private const ROOTS = [
        '_astro', 'ai-kit', 'approach', 'claude-code-skills', 'cv', 'developer', 'lab',
        'proof', 'raw', 'scenarios', 'search-index.json', 'systems', 'templates', 'vault',
    ];

    private const TYPES = [
        'css' => 'text/css; charset=UTF-8',
        'docx' => 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'html' => 'text/html; charset=UTF-8',
        'js' => 'text/javascript; charset=UTF-8',
        'json' => 'application/json',
        'md' => 'text/markdown; charset=UTF-8',
        'pdf' => 'application/pdf',
        'png' => 'image/png',
        'svg' => 'image/svg+xml',
        'wasm' => 'application/wasm',
        'webp' => 'image/webp',
        'woff' => 'font/woff',
        'woff2' => 'font/woff2',
        'xlsx' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'zip' => 'application/zip',
    ];

    public function __invoke(string $fallbackPlaceholder): BinaryFileResponse
    {
        $path = rtrim($fallbackPlaceholder, '/');
        $root = explode('/', $path, 2)[0];
        abort_unless(in_array($root, self::ROOTS, true), 404);
        abort_unless(preg_match('#\A[A-Za-z0-9_-][A-Za-z0-9_.-]*(?:/[A-Za-z0-9_-][A-Za-z0-9_.-]*)*\z#', $path), 404);

        $directory = realpath(config('showcase.path'));
        abort_if($directory === false, 404);

        $candidate = $directory.DIRECTORY_SEPARATOR.$path;
        $file = realpath(is_dir($candidate) ? $candidate.'/index.html' : $candidate);
        abort_unless($file !== false && str_starts_with($file, $directory.DIRECTORY_SEPARATOR) && is_file($file), 404);

        $extension = strtolower(pathinfo($file, PATHINFO_EXTENSION));
        $type = self::TYPES[$extension] ?? null;
        abort_if($type === null, 404);

        $policy = "frame-ancestors 'self'; base-uri 'self'; object-src 'none'";
        if (str_starts_with($path, 'vault/preview/')) {
            $policy .= '; sandbox allow-scripts allow-forms allow-downloads allow-popups allow-modals';
        }

        $headers = [
            'Content-Type' => $type,
            'Content-Security-Policy' => $policy,
            'Referrer-Policy' => 'strict-origin-when-cross-origin',
            'X-Content-Type-Options' => 'nosniff',
            'X-Frame-Options' => 'SAMEORIGIN',
        ];

        if ($root === '_astro') {
            $headers['Access-Control-Allow-Origin'] = '*';
        }

        $response = response()->file($file, $headers);
        // Files under _astro carry a fingerprint of their content in their name, so a browser may
        // keep them for good. Everything else (the pages above all) keeps its address from one
        // deploy to the next, so a browser must ask before it reuses a copy. Without this rule a
        // browser guessed how long a page stays fresh and showed an old page whose stylesheet,
        // named by an old fingerprint, was gone.
        $response->headers->set(
            'Cache-Control',
            $root === '_astro' ? 'public, max-age=31536000, immutable' : 'public, no-cache',
        );
        // An unchanged file is answered with 304 and no body.
        $response->isNotModified(request());
        if ($extension === 'zip' || str_starts_with($path, 'claude-code-skills/download/')) {
            $response->setContentDisposition('attachment', basename($path));
        }

        return $response;
    }
}
