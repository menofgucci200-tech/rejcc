<?php

namespace Tests\Feature;

use Tests\TestCase;

class DomaineTest extends TestCase
{
    public function test_l_ancien_domaine_redirige_vers_la_meme_page_du_domaine_principal(): void
    {
        config(['app.url' => 'https://rejcc.org', 'app.domaines_rediriges' => ['rejcc.site', 'www.rejcc.site']]);

        $this->get('https://rejcc.site/verifier/ABC-123?source=qr')
            ->assertStatus(301)->assertRedirect('https://rejcc.org/verifier/ABC-123?source=qr');
        $this->get('https://www.rejcc.site/')->assertStatus(301)->assertRedirect('https://rejcc.org/');
    }

    public function test_le_www_du_domaine_principal_est_redirige(): void
    {
        config(['app.url' => 'https://rejcc.org', 'app.domaines_rediriges' => []]);

        $this->get('https://www.rejcc.org/adhesion')->assertStatus(301)->assertRedirect('https://rejcc.org/adhesion');
    }

    public function test_un_domaine_inconnu_n_est_pas_redirige(): void
    {
        config(['app.url' => 'https://rejcc.org', 'app.domaines_rediriges' => ['rejcc.site']]);

        $this->get('https://autre.example/robots.txt')->assertOk();
    }

    public function test_robots_txt_annonce_le_plan_du_site_sur_le_domaine_principal(): void
    {
        config(['app.url' => 'https://rejcc.org']);

        $this->get('/robots.txt')->assertOk()
            ->assertSee('Sitemap: https://rejcc.org/sitemap.xml', false)
            ->assertSee('Disallow: /espace-membre', false);
    }
}
