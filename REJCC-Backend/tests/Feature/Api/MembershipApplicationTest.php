<?php

namespace Tests\Feature\Api;

use App\Mail\CandidatureAcceptee;
use App\Mail\CandidatureRecue;
use App\Mail\CandidatureRefusee;
use App\Models\ApiToken;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Tests\TestCase;

class MembershipApplicationTest extends TestCase
{
    use RefreshDatabase;

    private function adminToken(): string
    {
        $plain = Str::random(60);
        ApiToken::create([
            'user_id' => User::factory()->create(['role' => 'admin'])->id,
            'token' => hash('sha256', $plain),
            'name' => 'test',
        ]);

        return $plain;
    }

    private function soumettre(array $overrides = [])
    {
        return $this->postJson('/api/membership-applications', $overrides + [
            'prenom' => 'Marie',
            'nom' => 'Aka',
            'sexe' => 'Femme',
            'tranche_age' => '18-25 ans',
            'whatsapp' => '0102030405',
            'email' => 'marie@example.com',
            'diocese' => 'Abidjan',
            'ville' => 'Abidjan',
            'password' => 'motdepasse123',
            'password_confirmation' => 'motdepasse123',
            'paroisse' => 'Sainte-Anne',
            'statut_actuel' => ['Étudiant'],
            'niveau_etudes' => 'Licence',
            'domaines_formation' => 'Gestion',
            'competences' => ['Vente'],
            'a_activite' => 'Non',
            'domaines_futurs' => ['Commerce'],
            'attentes' => ['Formation'],
            'formations_interet' => ['Finance'],
            'defi_principal' => 'Financement',
            'revenu_mensuel' => 'Aucun revenu',
            'accepte_conditions' => true,
            'consentement_repertoire' => true,
            'consentement_communications' => true,
        ]);
    }

    public function test_les_consentements_de_la_charte_sont_distincts_et_repris_sur_le_compte(): void
    {
        Mail::fake();
        $this->soumettre(['consentement_repertoire' => null])->assertStatus(422)
            ->assertJsonPath('message', 'Indiquez si vous acceptez ou non de figurer au répertoire des membres.');

        // Adhérer sans figurer au répertoire ni recevoir les communications.
        $id = $this->soumettre(['consentement_repertoire' => false, 'consentement_communications' => false])->assertOk()->json('id');
        $this->withToken($this->adminToken())->postJson("/api/admin/membership-applications/{$id}/accept")->assertOk();

        $prefs = User::where('email', 'marie@example.com')->first()->preferencesEffectives();
        $this->assertFalse($prefs['apparaitre_annuaire']);
        $this->assertFalse($prefs['newsletter']);
    }

    public function test_un_candidat_mineur_doit_indiquer_son_representant_legal(): void
    {
        Mail::fake();
        $mineur = ['tranche_age' => 'Moins de 18 ans', 'email' => 'jeune@example.com'];
        $this->soumettre($mineur)->assertStatus(422)
            ->assertJsonPath('message', 'Indiquez le nom et les prénoms de votre représentant légal.');
        $representant = ['nom' => 'Paul Aka', 'qualite' => 'Père', 'telephone' => '0708091011', 'seize_ans_revolus' => true, 'autorise' => true];
        $this->soumettre($mineur + ['representant_legal' => ['seize_ans_revolus' => false] + $representant])->assertStatus(422)
            ->assertJsonPath('message', "L'adhésion est ouverte à partir de seize ans révolus.");

        $id = $this->soumettre($mineur + ['representant_legal' => $representant, 'consentement_repertoire' => false])->assertOk()->json('id');
        $this->assertSame(['nom' => 'Paul Aka', 'qualite' => 'Père', 'telephone' => '0708091011', 'autorise_repertoire' => false],
            \App\Models\MembershipApplication::find($id)->representant_legal);

        // Un majeur n'a pas à renseigner de représentant : rien n'est conservé.
        $id = $this->soumettre(['representant_legal' => $representant])->assertOk()->json('id');
        $this->assertNull(\App\Models\MembershipApplication::find($id)->representant_legal);
    }

    public function test_les_conditions_doivent_etre_acceptees_et_le_consentement_est_conserve(): void
    {
        Mail::fake();
        $this->soumettre(['accepte_conditions' => false])->assertStatus(422)
            ->assertJsonPath('message', 'Acceptez les conditions générales d\'utilisation, la politique de confidentialité et la charte du membre pour envoyer votre demande.');

        \App\Models\LegalPage::where('slug', 'cgu')->update(['contenu' => 'Texte', 'publie' => true, 'version' => '1.2', 'publie_at' => now()]);
        $id = $this->soumettre()->assertOk()->json('id');

        $candidature = \App\Models\MembershipApplication::find($id);
        $this->assertNotNull($candidature->conditions_acceptees_at);
        $this->assertSame(['cgu' => '1.2', 'politique-de-confidentialite' => null, 'charte-du-membre' => null], $candidature->versions_acceptees);

        // Reporté sur le compte à l'acceptation de la candidature.
        $this->withToken($this->adminToken())->postJson("/api/admin/membership-applications/{$id}/accept")->assertOk();
        $user = User::where('email', 'marie@example.com')->first();
        $this->assertNotNull($user->conditions_acceptees_at);
        $this->assertSame('1.2', $user->versions_acceptees['cgu']);
    }

    public function test_une_candidature_est_enregistree_et_confirmee_par_email(): void
    {
        Mail::fake();

        $this->soumettre()->assertOk()->assertJsonPath('ok', true);

        $this->assertDatabaseHas('membership_applications', ['email' => 'marie@example.com', 'statut' => 'en_attente']);
        Mail::assertSent(CandidatureRecue::class, fn ($mail) => $mail->hasTo('marie@example.com'));
    }

    public function test_l_acceptation_cree_le_compte_et_le_candidat_peut_se_connecter(): void
    {
        Mail::fake();
        $id = $this->soumettre()->json('id');

        $this->withToken($this->adminToken())
            ->postJson("/api/admin/membership-applications/{$id}/accept")
            ->assertOk();

        Mail::assertSent(CandidatureAcceptee::class, fn ($mail) => $mail->hasTo('marie@example.com'));

        // Le candidat se connecte avec le mot de passe choisi à l'inscription.
        $this->postJson('/api/auth/login', [
            'email' => 'marie@example.com',
            'password' => 'motdepasse123',
        ])->assertOk()->assertJsonPath('user.role', 'member');
    }

    public function test_le_refus_notifie_le_candidat(): void
    {
        Mail::fake();
        $id = $this->soumettre()->json('id');

        $this->withToken($this->adminToken())
            ->postJson("/api/admin/membership-applications/{$id}/reject")
            ->assertOk();

        Mail::assertSent(CandidatureRefusee::class, fn ($mail) => $mail->hasTo('marie@example.com'));
        $this->assertDatabaseHas('membership_applications', ['email' => 'marie@example.com', 'statut' => 'refuse']);
    }

    public function test_le_suivi_de_candidature_renvoie_le_statut(): void
    {
        Mail::fake();
        $this->soumettre();

        $this->postJson('/api/membership-applications/status', ['email' => 'marie@example.com'])
            ->assertOk()
            ->assertJsonPath('statut', 'en_attente');
    }
}
