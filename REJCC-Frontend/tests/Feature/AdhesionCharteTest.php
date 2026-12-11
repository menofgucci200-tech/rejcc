<?php

namespace Tests\Feature;

use App\Livewire\AdhesionApplicationForm;
use Illuminate\Support\Facades\Http;
use Livewire\Livewire;
use Tests\TestCase;

class AdhesionCharteTest extends TestCase
{
    private function etapeZero(array $valeurs = [])
    {
        $c = Livewire::test(AdhesionApplicationForm::class);
        foreach ($valeurs + ['nom_complet' => 'Awa Koné', 'sexe' => 'Femme', 'tranche_age' => '18 à 24 ans', 'whatsapp' => '0102030405',
            'email' => 'awa@example.com', 'ville' => 'Abidjan', 'password' => 'motdepasse1', 'password_confirmation' => 'motdepasse1'] as $k => $v) {
            $c->set($k, $v);
        }

        return $c;
    }

    public function test_un_mineur_doit_renseigner_son_representant_legal(): void
    {
        $this->etapeZero(['tranche_age' => 'Moins de 18 ans'])
            ->assertSee('Votre représentant légal')
            ->call('next')->assertHasErrors(['rep_nom', 'rep_qualite', 'rep_telephone', 'rep_seize_ans', 'rep_autorise'])->assertSet('step', 0)
            ->set('rep_nom', 'Paul Koné')->set('rep_qualite', 'Père')->set('rep_telephone', '0708091011')
            ->set('rep_seize_ans', true)->set('rep_autorise', true)
            ->call('next')->assertHasNoErrors()->assertSet('step', 1);

        $this->etapeZero()->assertDontSee('Votre représentant légal')->call('next')->assertSet('step', 1);
    }

    public function test_les_consentements_sont_demandes_separement_et_transmis_a_l_api(): void
    {
        Http::fake(['*' => Http::response(['ok' => true, 'id' => 1])]);

        $c = $this->etapeZero(['tranche_age' => 'Moins de 18 ans', 'rep_nom' => 'Paul Koné', 'rep_qualite' => 'Père',
            'rep_telephone' => '0708091011', 'rep_seize_ans' => true, 'rep_autorise' => true])
            ->call('next')->set('step', 7)->set('accepte_conditions', true)
            ->call('next')->assertHasErrors(['consentement_repertoire', 'consentement_communications']);

        $c->call('select', 'consentement_repertoire', 'non')->call('select', 'consentement_communications', 'oui')
            ->call('next')->assertSet('status', 'success');

        Http::assertSent(fn ($r) => str_ends_with($r->url(), '/membership-applications')
            && $r['consentement_repertoire'] === false && $r['consentement_communications'] === true
            && $r['representant_legal']['nom'] === 'Paul Koné' && $r['representant_legal']['autorise'] === true);
    }
}
