<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Empreinte (md5) de la première rédaction de la charte, remplacée seulement si personne ne l'a modifiée. */
    private const ANCIENNE_CHARTE_MD5 = 'f344330556f61240661b6c77cd9cdfb6';

    /**
     * Charte du membre adoptée par le département juridique :
     * - consentements recueillis séparément à l'adhésion (répertoire, communications) ;
     * - représentant légal des candidats de 16 à 17 ans ;
     * - le brouillon de la charte est remplacé par le texte officiel, s'il n'a été
     *   ni publié ni modifié dans l'administration.
     */
    public function up(): void
    {
        Schema::table('membership_applications', function (Blueprint $table) {
            $table->boolean('consentement_repertoire')->nullable()->after('versions_acceptees');
            $table->boolean('consentement_communications')->nullable()->after('consentement_repertoire');
            $table->json('representant_legal')->nullable()->after('consentement_communications');
        });

        $page = DB::table('legal_pages')->where('slug', 'charte-du-membre')->first();
        $fichier = database_path('data/pages-legales/charte-du-membre.md');
        if ($page && ! $page->publie && is_file($fichier)) {
            $actuel = trim((string) $page->contenu);
            if ($actuel === '' || md5($actuel."\n") === self::ANCIENNE_CHARTE_MD5) {
                DB::table('legal_pages')->where('id', $page->id)->update([
                    'contenu' => trim(file_get_contents($fichier))."\n",
                    'resume' => 'Engagements réciproques du réseau et du membre, discipline et données personnelles.',
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('membership_applications', function (Blueprint $table) {
            $table->dropColumn(['consentement_repertoire', 'consentement_communications', 'representant_legal']);
        });
    }
};
