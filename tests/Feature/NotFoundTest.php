<?php

declare(strict_types=1);

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

final class NotFoundTest extends TestCase
{
    public function test_an_unknown_address_keeps_the_site_shell_and_offers_a_way_on(): void
    {
        $this->withoutVite();

        $response = $this->get('/this-page-does-not-exist')->assertNotFound();

        $response
            ->assertSee('<title>Page not found — Kharbout Works</title>', false)
            ->assertSee('data-kw-head', false)
            ->assertSee('<h1>This page isn’t here</h1>', false)
            ->assertSee('data-ask-open', false)
            ->assertSee('href="/"', false);

        foreach (File::json(base_path('src/data/navigation.json'))['primary'] as $destination) {
            $response->assertSee('href="'.$destination['href'].'"', false);
        }

        $this->assertSame(1, substr_count((string) $response->getContent(), '<h1'));
    }

    public function test_a_path_outside_the_published_files_gets_the_same_page(): void
    {
        $this->withoutVite();

        $this->get('/vault/not-a-kit/')
            ->assertNotFound()
            ->assertSee('<h1>This page isn’t here</h1>', false);
    }
}
