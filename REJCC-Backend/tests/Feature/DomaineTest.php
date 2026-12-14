<?php

namespace Tests\Feature;

use App\Support\Domaine;
use App\Support\OutilsCommunication;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class DomaineTest extends TestCase
{
    use RefreshDatabase;

    public function test_le_domaine_et_le_contact_viennent_de_la_configuration(): void
    {
        config(['app.frontend_url' => 'https://rejcc.org', 'mail.from.address' => 'contact@rejcc.org']);

        $this->assertSame('rejcc.org', Domaine::hote());
        $this->assertSame('contact@rejcc.org', Domaine::contact());
        $textes = implode(' ', array_column(OutilsCommunication::textesParDefaut(), 2));
        $this->assertStringNotContainsString('rejcc.site', $textes);
        $this->assertStringContainsString('rejcc.org/adhesion', $textes);
        $this->assertStringContainsString('contact@rejcc.org', $textes);
    }

    public function test_domaine_migrer_simule_puis_applique_le_remplacement(): void
    {
        DB::table('site_settings')->insert(['key' => 'contact.email', 'value' => json_encode('contact@rejcc.site'), 'created_at' => now(), 'updated_at' => now()]);
        DB::table('legal_pages')->where('slug', 'cgu')->update(['contenu' => 'Écrivez à contact@rejcc.site ou visitez https://rejcc.site/contact.']);

        $this->artisan('domaine:migrer')->assertSuccessful();
        $this->assertStringContainsString('rejcc.site', DB::table('legal_pages')->where('slug', 'cgu')->value('contenu'));

        $this->artisan('domaine:migrer', ['--appliquer' => true])->assertSuccessful();
        $this->assertSame('Écrivez à contact@rejcc.org ou visitez https://rejcc.org/contact.', DB::table('legal_pages')->where('slug', 'cgu')->value('contenu'));
        $this->assertSame('contact@rejcc.org', json_decode(DB::table('site_settings')->where('key', 'contact.email')->value('value')));
    }

    public function test_domaine_migrer_peut_garder_les_adresses_email(): void
    {
        DB::table('site_settings')->insert(['key' => 'contact.email', 'value' => json_encode('contact@rejcc.site'), 'created_at' => now(), 'updated_at' => now()]);
        DB::table('legal_pages')->where('slug', 'cgu')->update(['contenu' => 'Écrivez à contact@rejcc.site ou visitez https://rejcc.site/contact (rejcc.site).']);

        $this->artisan('domaine:migrer', ['--sans-emails' => true, '--appliquer' => true])->assertSuccessful();
        $this->assertSame('Écrivez à contact@rejcc.site ou visitez https://rejcc.org/contact (rejcc.org).', DB::table('legal_pages')->where('slug', 'cgu')->value('contenu'));
        $this->assertSame('contact@rejcc.site', json_decode(DB::table('site_settings')->where('key', 'contact.email')->value('value')));
    }
}
