<?php
/* Compléments de démonstration pour les films par espace (base locale rejcc_film uniquement, après demo-data.php). */
$B = '/Users/lkmdigital/Documents/Projets/REJCC/REJCC-Backend';
require $B.'/vendor/autoload.php';
$app = require $B.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
use Illuminate\Support\Facades\DB;
if (DB::connection()->getDatabaseName() !== 'rejcc_film') { fwrite(STDERR, "Refus : base rejcc_film uniquement.\n"); exit(1); }
$now = now(); $j = fn ($v) => json_encode($v, JSON_UNESCAPED_UNICODE); $ts = fn ($d) => ['created_at' => $now->copy()->subDays($d), 'updated_at' => $now->copy()->subDays($d)];

// Événements ouverts à tous, formateurs et certificats aux noms réalistes
DB::table('events')->whereIn('id', [2, 6])->update(['cible_groupes' => null, 'cible_profils' => null]);
DB::table('events')->whereIn('id', [2, 4, 6, 7, 8])->update(['cible_formation' => 0, 'description' => null]);
DB::table('formateurs')->where('id', 1)->update(['prenom' => 'Ismaël', 'nom' => 'Traoré', 'email' => 'i.traore@exemple.test', 'specialite' => 'Finance et levée de fonds']);
DB::table('formateurs')->where('id', 2)->update(['prenom' => 'Christelle', 'nom' => 'Aka', 'email' => 'c.aka@exemple.test', 'specialite' => 'Pédagogie et leadership']);
DB::table('formateurs')->where('id', 3)->update(['specialite' => 'Marketing digital', 'email' => 'h.nguessan@exemple.test']);
foreach (DB::table('certificates')->get() as $c) if ($n = DB::table('users')->where('id', $c->user_id)->value('name')) DB::table('certificates')->where('id', $c->id)->update(['nom' => $n]);
DB::table('formations')->where('id', 1)->update(['duration' => '4 semaines', 'level' => 'Débutant', 'description' => 'De l\'idée au premier client : choisir son statut, bâtir son budget et lancer son activité.']);

// CathoImpact : candidatures à étudier
DB::table('cathoimpact_candidatures')->delete();
foreach ([
    ['entrepreneur', 'Estelle Kouamé', 'Atelier Grâce', 'Couture et stylisme', 'Artisanat & Création', 'Abidjan', 'recu', 1,
     "J'ai commencé avec une seule machine à coudre, dans la cour de ma tante. Aujourd'hui, l'atelier forme six jeunes femmes et habille des chorales de tout le diocèse.",
     "Ma foi m'apprend la patience et le travail bien fait. Je prie avec mon équipe chaque lundi matin."],
    ['professionnel', 'Marc-Antoine Yapo', 'Clinique Sainte-Marie', 'Infirmier chef', 'Santé & Bien-être', 'Bouaké', 'recu', 2,
     "Infirmier depuis douze ans, j'ai créé une permanence de soins gratuite, un samedi par mois, dans ma paroisse.",
     'Servir les malades, c\'est servir le Christ.'],
    ['entrepreneur', 'Clarisse Assamoi', 'Cacao des Lagunes', 'Transformation du cacao', 'Agriculture & Pêche', 'San-Pédro', 'retenu', 6,
     'Je transforme sur place le cacao de vingt planteurs et je vends des tablettes en Côte d\'Ivoire et au Ghana.', 'Le travail honnête porte toujours du fruit.'],
    ['entrepreneur', 'Patrick N\'Dri', 'N\'Dri Solaire', 'Installation de panneaux solaires', 'Développement Durable & Environnement', 'Yamoussoukro', 'en_creation', 12,
     'J\'équipe des écoles et des centres de santé en énergie solaire.', 'La lumière est faite pour être partagée.'],
] as [$p, $n, $e, $f, $s, $v, $st, $d, $par, $ins]) {
    DB::table('cathoimpact_candidatures')->insert(['profil' => $p, 'nom_complet' => $n, 'email' => Illuminate\Support\Str::slug($n, '.').'@exemple.test', 'whatsapp' => '07 07 11 22 '.rand(10, 99),
        'entreprise' => $e, 'fonction' => $f, 'secteur' => $s, 'ville' => $v, 'parcours' => $par, 'inspiration' => $ins, 'consentement_texte' => App\Support\CathoImpact::CONSENTEMENT,
        'consentement_at' => $now->copy()->subDays($d), 'statut' => $st, 'statut_at' => $now->copy()->subDays($d), 'historique' => $j([])] + $ts($d));
}

// Demandes de communication des départements
DB::table('demandes_communication')->delete();
foreach ([[5, 'formation', 'formation', 'Session live « Bâtir son business plan »', "Annoncer la session live du samedi 19 décembre à 10 h, en ligne, ouverte à tous les membres.\nLes inscriptions se font depuis l'espace membre, page Événements.", '2026-12-29', '2027-01-08', ['site', 'email', 'whatsapp', 'annonces'], 'Bokoua Yao · 07 07 00 11 22', 'nouvelle', 1],
    [2, null, 'nouvel_evenement', 'Messe et dîner de gala du réseau', 'Annoncer le gala du 17 janvier à la paroisse Saint-Jean de Cocody, avec le lien d\'inscription.', '2027-01-04', '2027-01-17', ['site', 'reseaux', 'whatsapp', 'email', 'annonces'], 'Bureau exécutif', 'nouvelle', 2]] as [$u, $dep, $ty, $ti, $m, $ds, $de, $ca, $co, $st, $d]) {
    DB::table('demandes_communication')->insert(['demandeur_id' => $u, 'departement' => $dep, 'type' => $ty, 'titre' => $ti, 'message' => str_replace('19 décembre', '8 janvier', $m), 'date_souhaitee' => $ds, 'date_evenement' => $de,
        'canaux' => $j($ca), 'contact' => $co, 'statut' => $st, 'statut_at' => $now->copy()->subDays($d), 'historique' => $j([])] + $ts($d));
}

// Calendrier éditorial de décembre
DB::table('communication_publications')->delete();
foreach ([['2026-12-02', '09:00', 'Verset de la semaine', 'spirituel', 'Visuel', ['facebook', 'instagram', 'whatsapp'], 'publie'], ['2026-12-04', '18:00', 'Portrait : Grâce Atta, créatrice', 'portrait', 'Vidéo courte', ['instagram', 'tiktok', 'site'], 'publie'],
    ['2026-12-08', '08:00', 'Immaculée Conception', 'fete_liturgique', 'Visuel', ['facebook', 'instagram', 'whatsapp', 'site'], 'publie'], ['2026-12-11', '12:00', 'Stages ouverts chez nos membres', 'emploi', 'Carrousel', ['whatsapp', 'email'], 'publie'],
    ['2026-12-14', '18:00', 'Portrait : Hervé Kacou, fondateur', 'portrait', 'Vidéo courte', ['instagram', 'linkedin', 'site'], 'pret'], ['2026-12-16', '18:00', 'Rappel : live trésorerie demain', 'rappel_veille', 'Story', ['whatsapp', 'instagram'], 'prevu'],
    ['2026-12-18', '12:00', 'Atelier business plan : derniers inscrits', 'formation', 'Carrousel', ['site', 'whatsapp', 'email'], 'prevu'], ['2026-12-21', '09:00', 'Verset de la semaine', 'spirituel', 'Visuel', ['facebook', 'instagram'], 'prevu'],
    ['2026-12-25', '08:00', 'Joyeux Noël au réseau', 'fete_liturgique', 'Visuel', ['facebook', 'instagram', 'whatsapp', 'site', 'email'], 'prevu']] as [$d, $h, $ti, $ty, $f, $ca, $st]) {
    DB::table('communication_publications')->insert(['date' => $d, 'heure' => $h, 'titre' => $ti, 'type' => $ty, 'format' => $f, 'canaux' => $j($ca), 'responsable_id' => 3, 'statut' => $st, 'cree_par' => 3, 'publie_at' => $st === 'publie' ? "$d $h:00" : null] + $ts(14));
}
DB::table('contacts_medias')->delete();
foreach ([['Cécile Adou', 'Radio Espoir', 'radio', 'Journaliste', 'Abidjan'], ['Jean Koffi', 'La Nouvelle', 'presse', 'Rédacteur en chef', 'Abidjan'], ['Aminata Sylla', 'Web TV Jeunes', 'web', 'Productrice', 'Bouaké'], ['Père Luc Aké', 'Commission diocésaine des médias', 'institution', 'Responsable', 'Abidjan']] as [$n, $m, $t, $f, $v])
    DB::table('contacts_medias')->insert(['nom' => $n, 'media' => $m, 'type' => $t, 'fonction' => $f, 'ville' => $v, 'email' => Illuminate\Support\Str::slug($n, '.').'@exemple.test', 'telephone' => '07 08 00 11 '.rand(10, 99), 'auteur_id' => 3] + $ts(9));

// Administration : un projet, une annonce et une offre à valider ; une candidature de mentor
$copie = function (string $table, array $val, array $sauf = []) use ($now) { $r = (array) DB::table($table)->first(); unset($r['id']); foreach ($sauf as $s) unset($r[$s]); return DB::table($table)->insertGetId(array_merge($r, $val, ['created_at' => $now->copy()->subDay(), 'updated_at' => $now->copy()->subDay()])); };
$copie('projects', ['user_id' => 14, 'title' => 'Cours Lumière en ligne', 'accroche' => 'Du soutien scolaire accessible à tous les collégiens.', 'description' => 'Des cours de soutien filmés par des enseignants du réseau, avec un suivi hebdomadaire par WhatsApp. Trente élèves suivis depuis la rentrée.', 'besoins' => $j(['financement', 'partenaires']), 'statut' => 'evaluation', 'stade' => 'developpement', 'a_la_une' => 0, 'vues' => 0, 'soumis_at' => $now, 'decide_at' => null]); $copie('marketplace_listings', ['user_id' => 28, 'type' => 'service', 'title' => 'Traiteur pour vos événements', 'description' => 'Buffets et plateaux-repas ivoiriens pour vos réunions, baptêmes et mariages, livrés à Abidjan.', 'category' => 'Restauration', 'price' => 'À partir de 3 500 F par personne', 'statut' => 'en_attente', 'publie_le' => null, 'expire_le' => null, 'vues' => 0, 'contacts' => 0]); $copie('opportunities', ['author_id' => 9, 'title' => 'Chef(fe) de chantier', 'description' => 'Yao Bâtiment recherche un chef de chantier pour un programme de logements à Yamoussoukro.', 'entreprise' => 'Yao Bâtiment', 'lieu' => 'Yamoussoukro', 'type' => 'emploi', 'contrat' => 'cdd', 'statut' => 'en_attente', 'deadline' => '2027-01-20', 'publie_at' => null, 'vues' => 0]);
DB::table('mentor_applications')->insert(['user_id' => 8, 'expertises' => $j(['Management', 'Gestion d\'équipe', 'Santé']), 'experience' => 'Dix ans à la tête d\'une pharmacie et d\'une équipe de douze personnes.', 'motivation' => 'Transmettre ce que j\'ai reçu et aider les jeunes à éviter mes erreurs.', 'disponibilites' => 'Un samedi sur deux', 'statut' => 'en_attente'] + $ts(1));
echo "ok\n";

// Communauté : quelques échanges dans les salons
DB::table('salon_messages')->whereIn('salon_id', [1, 3])->delete();
foreach ([[1, 2, 'Bienvenue sur la nouvelle plateforme ! Les inscriptions à l\'atelier business plan du 19 décembre sont ouvertes.', 60], [3, 10, 'Bonjour à tous ! Je cherche un photographe à Abidjan pour un mariage le 9 janvier.', 50],
    [3, 18, 'Bonjour Fatou, je connais quelqu\'un de très sérieux à Yopougon. Je t\'écris en message privé.', 47], [3, 10, 'Merci beaucoup Larissa 🙏', 46], [3, 8, 'Et moi, je cherche un fournisseur de cartons d\'emballage. Une idée ?', 5]] as [$s, $u, $b, $h])
    DB::table('salon_messages')->insert(['salon_id' => $s, 'user_id' => $u, 'type' => 'texte', 'body' => $b, 'mention_tous' => 0, 'created_at' => $now->copy()->subHours($h), 'updated_at' => $now->copy()->subHours($h)]);

// Même format que l'application (listes JSON aux accents échappés, genre avec majuscule), leçons rédigées
foreach (DB::table('users')->get(['id', 'competences', 'mentor_expertises']) as $u)
    DB::table('users')->where('id', $u->id)->update(['competences' => $u->competences ? json_encode(json_decode($u->competences)) : null, 'mentor_expertises' => $u->mentor_expertises ? json_encode(json_decode($u->mentor_expertises)) : null]);
DB::table('users')->where('id', 4)->update(['genre' => 'Homme']);
DB::table('formation_modules')->where('id', 4)->update(['video_url' => null, 'contenu' => "## Objectif\nMieux se connaître pour mieux guider les autres.\n- Vos forces et vos limites\n- Votre façon de décider\n- L'exemple que vous donnez"]);
DB::table('formation_modules')->where('id', 5)->update(['video_url' => null, 'contenu' => "## Objectif\nConduire une réunion courte, utile et dans un bon esprit.\n- Fixer un seul objectif et l'annoncer dès le début\n- Donner la parole à chacun, en commençant par les plus discrets\n- Terminer par une décision claire : qui fait quoi, et pour quand\n## À retenir\nUne bonne réunion se prépare en dix minutes. Envoyez l'ordre du jour la veille, et commencez à l'heure."]);

// Adresses fictives à l'image (les comptes de connexion gardent la leur), galerie « Ils ont inspiré »
foreach (DB::table('users')->where('id', '>=', 6)->get(['id', 'prenom', 'nom']) as $u) DB::table('users')->where('id', $u->id)->update(['email' => Illuminate\Support\Str::slug($u->prenom).'.'.Illuminate\Support\Str::slug($u->nom).'@exemple.ci']);
DB::table('cathoimpact_portraits')->delete();
foreach ([['Grâce Atta', 'Créatrice, Pagne & Style', 'instagram', 'G.A', '031d59'], ['Hervé Kacou', 'Fondateur, Kacou Digital', 'linkedin', 'H.K', 'ac0100'], ['Esther Tanoh', 'Expert-comptable', 'facebook', 'E.T', '4f6fbf']] as $k => [$n, $a, $r, $i, $c])
    DB::table('cathoimpact_portraits')->insert(['nom' => $n, 'accroche' => $a, 'image_url' => "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'%3E%3Crect width='400' height='500' fill='%23$c'/%3E%3Ctext x='200' y='290' font-family='Georgia' font-size='120' fill='white' text-anchor='middle'%3E$i%3C/text%3E%3C/svg%3E",
        'lien' => 'https://www.instagram.com/', 'reseau' => $r, 'ordre' => $k, 'visible' => 1] + $ts(20 - $k));
