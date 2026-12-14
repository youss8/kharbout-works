<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

class ShowcaseTest extends TestCase
{
    private string $fixture;

    protected function setUp(): void
    {
        parent::setUp();

        $this->fixture = sys_get_temp_dir().DIRECTORY_SEPARATOR.'kharbout-showcase-'.bin2hex(random_bytes(8));
        $dist = $this->fixture.'/dist';
        $files = [
            'developer/sql/index.html' => '<h1>SQL worksheet</h1>',
            'approach/index.html' => '<h1>Approach</h1>',
            'developer/approval-api.zip' => 'archive fixture',
            '_astro/demo.js' => 'export {}',
            'vault/preview/sample/index.html' => '<h1>Vault preview</h1>',
            'private.json' => '"fixture outside the public routes"',
            'developer/private.txt' => 'fixture outside the published types',
            'developer/.local.json' => '"dotfile fixture"',
        ];

        foreach ($files as $path => $content) {
            File::ensureDirectoryExists(dirname($dist.'/'.$path));
            File::put($dist.'/'.$path, $content);
        }

        config(['showcase.path' => $dist]);
    }

    protected function tearDown(): void
    {
        if (isset($this->fixture)) {
            File::deleteDirectory($this->fixture);
        }

        parent::tearDown();
    }

    public function test_showcase_keeps_secondary_page_and_download_urls(): void
    {
        $page = $this->get('/developer/sql/');
        $page->assertOk()->assertHeader('Content-Type', 'text/html; charset=UTF-8');
        $this->assertSame('<h1>SQL worksheet</h1>', $page->baseResponse->getFile()->getContent());

        $this->head('/developer/approval-api.zip')
            ->assertOk()
            ->assertHeader('Content-Type', 'application/zip')
            ->assertDownload('approval-api.zip');
    }

    public function test_pages_are_checked_again_on_every_visit_and_fingerprinted_assets_are_kept(): void
    {
        // A page keeps its address across deploys, so a saved copy must never be reused unasked:
        // it would point at stylesheets whose fingerprinted names no longer exist.
        $page = $this->get('/approach/')->assertOk();
        $this->assertSame('no-cache, public', $this->cacheControl($page));
        $this->assertSame('no-cache, public', $this->cacheControl($this->head('/developer/approval-api.zip')));

        $asset = $this->get('/_astro/demo.js')->assertOk();
        $this->assertSame('immutable, max-age=31536000, public', $this->cacheControl($asset));

        // An unchanged page is answered without its body.
        $this->get('/approach/', ['If-Modified-Since' => $page->headers->get('Last-Modified')])->assertStatus(304);
    }

    private function cacheControl(\Illuminate\Testing\TestResponse $response): string
    {
        $parts = array_map('trim', explode(',', (string) $response->headers->get('Cache-Control')));
        sort($parts);

        return implode(', ', $parts);
    }

    public function test_showcase_serves_every_destination_in_the_header(): void
    {
        // Work and CV are served from their folders above; Approach is a single page.
        foreach (['/approach/' => 'Approach'] as $url => $heading) {
            $page = $this->get($url);
            $page->assertOk()->assertHeader('Content-Type', 'text/html; charset=UTF-8');
            $this->assertSame('<h1>'.$heading.'</h1>', $page->baseResponse->getFile()->getContent());
        }
    }

    public function test_the_old_work_addresses_redirect_to_work(): void
    {
        $this->get('/systems/')->assertRedirect('/work/')->assertStatus(301);
        $this->get('/systems/02-hr-lifecycle-crm/')->assertRedirect('/work/02-hr-lifecycle-crm/')->assertStatus(301);
    }

    public function test_showcase_preserves_sandbox_and_browser_module_headers(): void
    {
        $this->get('/vault/preview/sample/')
            ->assertOk()
            ->assertHeader('Content-Security-Policy', "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; sandbox allow-scripts allow-forms allow-downloads allow-popups allow-modals");

        $this->get('/_astro/demo.js')
            ->assertOk()
            ->assertHeader('Content-Type', 'text/javascript; charset=UTF-8')
            ->assertHeader('Access-Control-Allow-Origin', '*')
            ->assertHeader('X-Content-Type-Options', 'nosniff');
    }

    public function test_showcase_only_serves_public_build_artifacts(): void
    {
        $this->get('/private.json')->assertNotFound();
        $this->get('/developer/private.txt')->assertNotFound();
        $this->get('/developer/.local.json')->assertNotFound();
        $this->get('/developer/%2e%2e/private.json')->assertNotFound();
        $this->get('/developer/unknown/')->assertNotFound();

        config(['showcase.path' => $this->fixture.'/missing']);
        $this->get('/developer/sql/')->assertNotFound();
    }
}
