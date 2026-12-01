<?php

namespace App\Http\Controllers;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use Illuminate\View\View;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PortfolioController
{
    public function home(): View
    {
        $data = $this->data();

        return view('pages.home', $data + [
            'approvalSource' => $data['profile']['contact']['repoUrl'].'/blob/main/kit/modules/approval-api',
        ]);
    }

    public function cv(): View
    {
        return view('pages.cv', $this->data());
    }

    public function hr(): View
    {
        $source = File::get(base_path('src/content/systems/02-hr-lifecycle-crm.mdx'));
        if (!preg_match('/\A---\R(.*?)\R---\R(.*)\z/s', $source, $parts)) {
            throw new \UnexpectedValueException('The HR case study needs JSON frontmatter.');
        }
        $system = json_decode($parts[1], true, flags: JSON_THROW_ON_ERROR);

        // The checked-in case study uses one Astro-only diagram component. Blade renders
        // the same diagram between the two Markdown sections.
        $reference = preg_replace('/^import .+;\R/m', '', $parts[2]);
        $sections = preg_split('/<MermaidDiagram\b[^>]+\/>/', $reference, 2);
        if (count($sections) !== 2) {
            throw new \UnexpectedValueException('The HR case study needs one entity diagram.');
        }

        return view('pages.hr', $this->data() + [
            'system' => $system,
            'referenceIntro' => Str::markdown($sections[0], ['allow_unsafe_links' => false]),
            'referenceEnd' => Str::markdown($sections[1], ['allow_unsafe_links' => false]),
            'diagramSource' => File::get(base_path('src/data/diagrams/sys02.mmd')),
        ]);
    }

    public function searchIndex(): BinaryFileResponse
    {
        return $this->artifact('search-index.json', 'application/json');
    }

    public function approvalArchive(string $archive): BinaryFileResponse
    {
        return $this->artifact('developer/'.$archive, 'application/zip')
            ->setContentDisposition('attachment', 'kharbout-approval-api.zip');
    }

    private function data(): array
    {
        $path = storage_path('framework/portfolio/metadata.json');
        abort_unless(is_file($path), 503, 'Run npm run build:tall to prepare the preview.');

        return File::json($path, JSON_THROW_ON_ERROR);
    }

    private function artifact(string $path, string $type): BinaryFileResponse
    {
        $file = base_path('dist/'.$path);
        abort_unless(is_file($file), 503, 'Run npm run build:tall to prepare the preview.');

        return response()->file($file, ['Content-Type' => $type, 'X-Content-Type-Options' => 'nosniff']);
    }
}
