<?php
/*
 * Données de démonstration du film de présentation.
 * À lancer UNIQUEMENT sur la copie locale « rejcc_film » (jamais sur la base locale ni en production) :
 *   cd REJCC-Backend && DB_DATABASE=rejcc_film php ../docs/deliverables/film-presentation/source/demo-data.php
 */
require __DIR__.'/../../../../REJCC-Backend/vendor/autoload.php';
$app = require __DIR__.'/../../../../REJCC-Backend/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

if (DB::connection()->getDatabaseName() !== 'rejcc_film') {
    fwrite(STDERR, "Refus : ce script ne s'exécute que sur la base rejcc_film.\n");
    exit(1);
}
$now = now();
$j = fn ($v) => json_encode($v, JSON_UNESCAPED_UNICODE);

/* 1. Retirer tous les préfixes « [TEST] » des textes. */
$cols = DB::select("SELECT table_name t, column_name c FROM information_schema.columns WHERE table_schema='rejcc_film' AND data_type IN ('varchar','text','mediumtext','longtext','json')");
foreach ($cols as $col) {
    DB::statement("UPDATE `{$col->t}` SET `{$col->c}` = REPLACE(REPLACE(`{$col->c}`, '[TEST] ', ''), '[TEST]', '') WHERE `{$col->c}` LIKE '%[TEST]%'");
}

/* 2. Membres : noms réalistes et profils complets. */
$abj = 'Archidiocèse d\'Abidjan';
$membres = [
    4 => ['Koffi', 'Kouassi', 'Abidjan', 'Agriculture & Pêche', 'entrepreneur', 'Fondateur', 'AgriVert CI', ['Agroécologie', 'Gestion de projet', 'Vente'], 'Saint-Jean de Cocody'],
    6 => ['Awa', 'Touré', 'Abidjan', 'Informatique & Technologie', 'etudiant', 'Étudiante en génie logiciel', 'INP-HB', ['Développement web', 'UX design'], 'Sainte-Anne de Yopougon'],
    7 => ['Yves', 'N\'Guessan', 'Bouaké', 'Commerce & Distribution', 'porteur', 'Porteur de projet', 'Épicerie solidaire', ['Commerce', 'Logistique'], 'Cathédrale Sainte-Thérèse'],
    8 => ['Mariam', 'Koné', 'Abidjan', 'Santé & Bien-être', 'entrepreneur', 'Gérante', 'Pharma Plus Riviera', ['Pharmacie', 'Management'], 'Saint-Paul du Plateau'],
    9 => ['Jean-Baptiste', 'Yao', 'Yamoussoukro', 'BTP & Construction', 'entrepreneur', 'Directeur', 'Yao Bâtiment', ['Gros œuvre', 'Devis', 'Chantier'], 'Basilique Notre-Dame de la Paix'],
    10 => ['Fatou', 'Bamba', 'Abidjan', 'Communication & Médias', 'entrepreneur', 'Fondatrice', 'Studio Lagune', ['Graphisme', 'Vidéo', 'Réseaux sociaux'], 'Saint-Michel d\'Adjamé'],
    11 => ['Serge', 'Kouamé', 'San-Pédro', 'Transport & Logistique', 'entrepreneur', 'Gérant', 'Kouamé Transit', ['Transit', 'Douane'], 'Saint-Pierre de San-Pédro'],
    12 => ['Aya', 'Diabaté', 'Abidjan', 'Finance & Investissement', 'etudiant', 'Étudiante en finance', 'Université FHB', ['Analyse financière', 'Excel'], 'Notre-Dame d\'Afrique'],
    13 => ['Jean-Marc', 'Ehui', 'Abidjan', 'Hôtellerie & Tourisme', 'porteur', 'Porteur de projet', 'Écolodge d\'Assinie', ['Tourisme', 'Accueil'], 'Saint-Jacques des Deux-Plateaux'],
    14 => ['Christelle', 'Aka', 'Abidjan', 'Éducation & Formation', 'entrepreneur', 'Directrice', 'Cours Lumière', ['Pédagogie', 'Soutien scolaire'], 'Sainte-Famille de la Riviera'],
    15 => ['Ibrahim', 'Ouattara', 'Korhogo', 'Agriculture & Pêche', 'porteur', 'Porteur de projet', 'Anacarde du Nord', ['Transformation', 'Export'], 'Cathédrale Saint-Jean-Baptiste'],
    16 => ['Grâce', 'Atta', 'Abidjan', 'Artisanat & Création', 'entrepreneur', 'Créatrice', 'Pagne & Style', ['Couture', 'Stylisme'], 'Saint-Ambroise d\'Angré'],
    17 => ['Didier', 'Gbagbo', 'Daloa', 'Industrie & Production', 'entrepreneur', 'Gérant', 'Savonnerie du Haut-Sassandra', ['Production', 'Qualité'], 'Cathédrale Notre-Dame du Perpétuel Secours'],
    18 => ['Larissa', 'Coulibaly', 'Abidjan', 'Événementiel & Loisirs', 'etudiant', 'Étudiante en communication', 'ISTC Polytechnique', ['Organisation', 'Rédaction'], 'Saint-Joseph Époux de Bingerville'],
    19 => ['Hervé', 'Kacou', 'Abidjan', 'Informatique & Technologie', 'entrepreneur', 'Fondateur', 'Kacou Digital', ['Applications mobiles', 'Cloud'], 'Saint-André de Yopougon'],
    20 => ['Esther', 'Tanoh', 'Abidjan', 'Administration & Gestion', 'entrepreneur', 'Expert-comptable', 'Cabinet Tanoh', ['Comptabilité', 'Fiscalité'], 'Saint-Paul du Plateau'],
    21 => ['Paul', 'Assi', 'Gagnoa', 'Agriculture & Pêche', 'etudiant', 'Étudiant en agronomie', 'ESA Yamoussoukro', ['Cacao', 'Agronomie'], 'Cathédrale Saint-Augustin'],
    22 => ['Nadège', 'Boni', 'Abidjan', 'Développement Durable & Environnement', 'porteur', 'Porteuse de projet', 'Recycl\'Abidjan', ['Recyclage', 'Sensibilisation'], 'Sainte-Rita de Koumassi'],
    23 => ['Franck', 'Amon', 'Abidjan', 'Commerce & Distribution', 'entrepreneur', 'Gérant', 'Amon Distribution', ['Négociation', 'Distribution'], 'Saint-Étienne de Port-Bouët'],
    24 => ['Prisca', 'Djè', 'Abidjan', 'Santé & Bien-être', 'etudiant', 'Étudiante en médecine', 'UFR Sciences médicales', ['Santé publique'], 'Notre-Dame de l\'Incarnation'],
    25 => ['Arnaud', 'Konan', 'Bouaké', 'BTP & Construction', 'porteur', 'Porteur de projet', 'Briques Vertes', ['Matériaux', 'Génie civil'], 'Sainte-Thérèse de Bouaké'],
    26 => ['Josiane', 'Brou', 'Abidjan', 'Action Sociale & Solidarité', 'entrepreneur', 'Fondatrice', 'Main Tendue', ['Gestion associative', 'Levée de fonds'], 'Saint-Charles Borromée'],
    27 => ['Ismaël', 'Traoré', 'Abidjan', 'Finance & Investissement', 'entrepreneur', 'Conseiller financier', 'Traoré Conseil', ['Levée de fonds', 'Business plan'], 'Saint-Paul du Plateau'],
    28 => ['Sandrine', 'Kouadio', 'Abidjan', 'Hôtellerie & Tourisme', 'entrepreneur', 'Gérante', 'Maquis Chez Sandra', ['Restauration', 'Gestion'], 'Saint-Bernard de Cocody'],
    29 => ['Olivier', 'Gnamien', 'Abidjan', 'Informatique & Technologie', 'entrepreneur', 'Consultant', 'Gnamien Data', ['Data', 'Formation'], 'Saint-Jean de Cocody'],
];
foreach ($membres as $id => [$p, $n, $v, $sec, $prof, $titre, $org, $comp, $par]) {
    DB::table('users')->where('id', $id)->update([
        'prenom' => $p, 'nom' => $n, 'name' => "$p $n", 'ville' => $v, 'secteur' => $sec, 'profil' => $prof,
        'titre' => $titre, 'organisation' => $org, 'competences' => $j($comp), 'paroisse' => $par, 'diocese' => $abj,
        'telephone' => '07 '.rand(10, 99).' '.rand(10, 99).' '.rand(10, 99).' '.rand(10, 99),
        'bio' => "$titre ($org). Membre du REJCC, engagé pour un entrepreneuriat fidèle à la foi et au service de la Côte d'Ivoire.",
        'subscription_expires_at' => $now->copy()->addMonths(rand(3, 11)), 'is_active' => 1,
    ]);
}
DB::table('users')->where('id', 4)->update(['subscription_expires_at' => '2027-10-22 21:15:06', 'genre' => 'homme',
    'bio' => 'Fondateur d\'AgriVert CI : maraîchage agroécologique et livraison de paniers frais à Abidjan. Je cherche des partenaires dans la distribution.']);

// Trois mentors expérimentés
foreach ([20 => ['Fiscalité', 'Comptabilité', 'Création d\'entreprise'], 27 => ['Levée de fonds', 'Business plan', 'Finance'], 19 => ['Transformation digitale', 'Applications mobiles', 'Marketing digital']] as $id => $exp) {
    DB::table('users')->where('id', $id)->update(['role' => 'mentor', 'mentor_accepte' => 1, 'mentor_expertises' => $j($exp),
        'mentor_bio' => 'Plus de dix ans d\'expérience. J\'accompagne les jeunes entrepreneurs du réseau, séance après séance.',
        'mentor_disponibilites' => 'Deux séances par mois, le samedi matin', 'mentor_format' => 'hybride', 'mentor_capacite' => 4]);
}

/* 3. Abonnements activés, avec un paiement et son reçu pour Koffi. */
DB::table('site_settings')->updateOrInsert(['key' => 'subscription.enforced'], ['value' => '1', 'updated_at' => $now]);
DB::table('payments')->insert([
    'user_id' => 4, 'beneficiaire_id' => 4, 'reference' => 'ABO-2026-10-K4F7', 'provider' => 'cinetpay', 'moyen' => 'orange_money',
    'type' => 'abonnement', 'amount' => 10000, 'currency' => 'XOF', 'status' => 'success', 'transaction_id' => 'CP'.rand(100000, 999999),
    'paye_at' => '2026-10-22 21:15:06', 'periode_debut' => '2026-10-22', 'periode_fin' => '2027-10-22', 'recu_numero' => 'REJCC-2026-000184',
    'created_at' => '2026-10-22 21:14:00', 'updated_at' => '2026-10-22 21:15:06',
]);

/* 4. Formations, parcours, événements à venir. */
DB::table('formations')->where('id', 1)->update(['title' => 'Créer son entreprise']);
DB::table('paths')->where('id', 1)->update(['title' => 'Parcours Jeune dirigeant']);
$evts = [
    1 => ['Atelier : rédiger son business plan', 'Formation live', '2026-12-12 10:00:00', 1, null],
    2 => ['Petit-déjeuner des entrepreneurs catholiques', 'Networking', '2026-12-19 08:30:00', 0, 'Hôtel Pullman, Plateau, Abidjan'],
    3 => ['Live trésorerie : vos questions au formateur', 'Formation live', '2026-12-15 19:00:00', 1, null],
    4 => ['Messe et dîner de gala du réseau', 'Vie du réseau', '2027-01-17 18:00:00', 0, 'Paroisse Saint-Jean de Cocody'],
    5 => ['Animer une réunion efficace', 'Formation live', '2027-01-08 18:00:00', 1, null],
    6 => ['Fiscalité des PME : ce qui change en 2027', 'Conférence', '2027-01-24 15:00:00', 0, 'CCI Côte d\'Ivoire, Plateau'],
    7 => ['Salon des projets du REJCC', 'Salon', '2027-02-06 09:00:00', 0, 'Palais de la Culture, Treichville'],
    8 => ['Pitch de projets devant les mentors', 'Atelier', '2027-02-13 10:00:00', 0, 'Maison diocésaine, Cocody'],
];
foreach ($evts as $id => [$t, $cat, $d, $online, $loc]) {
    DB::table('events')->where('id', $id)->update(['title' => $t, 'slug' => Str::slug($t), 'category' => $cat, 'starts_at' => $d,
        'ends_at' => date('Y-m-d H:i:s', strtotime($d) + 7200), 'en_ligne' => $online, 'location' => $loc, 'statut' => 'publie',
        'inscriptions_ouvertes' => 1, 'formation_id' => in_array($id, [2, 4, 6, 7, 8]) ? null : DB::raw('formation_id'), 'inscription_publique' => $online ? 0 : 1, 'capacity' => $online ? 100 : 150, 'motif_annulation' => null,
        'excerpt' => $online ? 'Une session en direct, en ligne, réservée aux membres.' : 'Un moment de rencontre, de partage et de prière entre membres du réseau.']);
}

/* 5. Emplois et stages, Marketplace, projets. */
$opps = [
    ['Chargé(e) de clientèle', 'emploi', 'cdi', 'Pharma Plus Riviera', 'Abidjan, Riviera', 'sur_site', 8],
    ['Stage en développement web', 'stage', null, 'Kacou Digital', 'Abidjan, Cocody', 'hybride', 19],
    ['Assistant(e) comptable', 'emploi', 'cdd', 'Cabinet Tanoh', 'Abidjan, Plateau', 'sur_site', 20],
    ['Graphiste freelance pour une campagne', 'freelance', null, 'Studio Lagune', 'Abidjan', 'distance', 10],
    ['Stage en agronomie', 'stage', null, 'AgriVert CI', 'Abidjan, Anyama', 'sur_site', 4],
];
foreach ($opps as $k => [$t, $type, $ctr, $ent, $lieu, $tt, $author]) {
    DB::table('opportunities')->insert(['title' => $t, 'type' => $type, 'contrat' => $ctr, 'entreprise' => $ent, 'lieu' => $lieu, 'teletravail' => $tt,
        'description' => "$ent, entreprise d'un membre du réseau, recherche un profil motivé et rigoureux pour rejoindre son équipe.",
        'statut' => 'publiee', 'author_id' => $author, 'deadline' => $now->copy()->addWeeks(4 + $k)->toDateString(),
        'expire_le' => $now->copy()->addWeeks(6 + $k)->toDateString(), 'publie_at' => $now->copy()->subDays($k + 1), 'vues' => rand(40, 180),
        'created_at' => $now->copy()->subDays($k + 1), 'updated_at' => $now]);
}
$annonces = [
    [10, 'service', 'Création d\'identité visuelle', 'Communication', 'À partir de 150 000 F'],
    [4, 'produit', 'Paniers de légumes bio livrés', 'Alimentation', '7 500 F le panier'],
    [16, 'produit', 'Tenues en pagne sur mesure', 'Mode', 'Sur devis'],
    [20, 'service', 'Tenue de comptabilité pour PME', 'Conseil', 'À partir de 50 000 F / mois'],
    [19, 'service', 'Développement d\'applications mobiles', 'Numérique', 'Sur devis'],
    [17, 'produit', 'Savons artisanaux au karité', 'Cosmétique', '1 500 F'],
];
foreach ($annonces as $k => [$u, $type, $t, $cat, $prix]) {
    DB::table('marketplace_listings')->insert(['user_id' => $u, 'type' => $type, 'title' => $t, 'category' => $cat, 'price' => $prix,
        'description' => "$t proposé par un membre du réseau. Qualité, sérieux et prix juste : contactez-moi par la messagerie.",
        'statut' => 'approuve', 'publie_le' => $now->copy()->subDays($k + 2), 'expire_le' => $now->copy()->addMonths(2),
        'vues' => rand(30, 140), 'contacts' => rand(2, 12), 'created_at' => $now->copy()->subDays($k + 2), 'updated_at' => $now]);
}
$projets = [
    [4, 'Agro-hub d\'Anyama', 'Former et équiper vingt jeunes maraîchers en agroécologie.', 'developpement', ['partenaires', 'financement'], 'Abidjan'],
    [22, 'Recycl\'Abidjan', 'Collecter et valoriser les déchets plastiques des quartiers.', 'lance', ['clients', 'competences'], 'Abidjan'],
    [15, 'Anacarde du Nord', 'Transformer la noix de cajou sur place, à Korhogo.', 'idee', ['mentor', 'financement'], 'Korhogo'],
];
foreach ($projets as $k => [$u, $t, $acc, $stade, $bes, $ville]) {
    $pid = DB::table('projects')->insertGetId(['user_id' => $u, 'title' => $t, 'accroche' => $acc, 'ville' => $ville,
        'description' => "$acc Un projet porté par un membre du réseau, qui cherche des compétences et des partenaires.",
        'stade' => $stade, 'besoins' => $j($bes), 'statut' => 'valide', 'public_ok' => 1, 'a_la_une' => $k === 0 ? 1 : 0,
        'vues' => rand(60, 220), 'members_count' => 3 + $k, 'soumis_at' => $now->copy()->subWeeks(3), 'decide_at' => $now->copy()->subWeeks(2),
        'created_at' => $now->copy()->subWeeks(3), 'updated_at' => $now]);
    DB::table('project_members')->insert(['project_id' => $pid, 'user_id' => $u, 'role' => 'Porteur', 'statut' => 'membre', 'created_at' => $now, 'updated_at' => $now]);
}

/* 6. Messagerie et mentorat de Koffi. */
$fils = [
    [10, ['Bonjour Koffi, j\'ai vu ton annonce de paniers bio. Tu livres à Cocody ?', 'Bonjour Fatou ! Oui, le mardi et le vendredi.', 'Parfait, je t\'en commande deux pour vendredi 🙏']],
    [27, ['Koffi, as-tu avancé sur ton business plan pour l\'agro-hub ?', 'Oui, je vous envoie la version 2 ce soir.', 'Très bien, on en parle samedi à la séance.']],
    [8, ['Merci pour la mise en relation avec le fournisseur !', 'Avec plaisir, c\'est ça le réseau 😉']],
];
foreach ($fils as $f => [$autre, $msgs]) {
    foreach ($msgs as $i => $body) {
        $de = $i % 2 === 0 ? $autre : 4;
        $at = $now->copy()->subHours(30 * ($f + 1))->addMinutes(9 * $i);
        DB::table('messages')->insert(['sender_id' => $de, 'recipient_id' => $de === 4 ? $autre : 4, 'body' => $body,
            'read_at' => $at, 'created_at' => $at, 'updated_at' => $at]);
    }
}
DB::table('mentorships')->insert(['mentor_id' => 27, 'mentore_id' => 4, 'statut' => 'accepte', 'objectif' => 'Préparer la levée de fonds de l\'agro-hub',
    'besoin' => 'Structurer mon business plan et préparer mon pitch.', 'reponse' => 'Avec plaisir, commençons samedi.',
    'repondu_at' => $now->copy()->subWeeks(2), 'created_at' => $now->copy()->subWeeks(2), 'updated_at' => $now]);

/* 7. Demandes d'adhésion en attente (vues dans le back-office). */
foreach ([['Wilfried', 'Kouamé', 'M', 'Abidjan'], ['Marie-Laure', 'Yapi', 'F', 'Yamoussoukro'], ['Emmanuel', 'Dosso', 'M', 'Bouaké'], ['Bénédicte', 'Aké', 'F', 'Abidjan']] as $k => [$p, $n, $s, $v]) {
    DB::table('membership_applications')->insert(['prenom' => $p, 'nom' => $n, 'sexe' => $s, 'tranche_age' => '25-30 ans',
        'whatsapp' => '07 0'.rand(1000000, 9999999), 'email' => Str::slug("$p.$n", '.').'@exemple.test', 'diocese' => $abj, 'ville' => $v,
        'connotation_religieuse' => 'Catholique', 'paroisse' => 'Saint-Jean de Cocody', 'statut_actuel' => $j(['Entrepreneur']),
        'niveau_etudes' => 'Master', 'domaines_formation' => 'Gestion', 'competences' => $j(['Gestion', 'Vente']), 'a_activite' => 'oui',
        'nom_activite' => "$n Services", 'attentes' => $j(['Réseau', 'Formation']), 'formations_interet' => $j(['Finance']),
        'defi_principal' => 'Financement', 'revenu_mensuel' => 'Non communiqué', 'traite' => 0, 'statut' => 'en_attente',
        'conditions_acceptees_at' => $now, 'created_at' => $now->copy()->subHours(5 + 20 * $k), 'updated_at' => $now]);
}

/* 8. Actualités du réseau. */
$news = [
    ['Vie du réseau', 'Le REJCC lance sa nouvelle plateforme', 'Site, espace membre et application mobile : le réseau se dote d\'outils à la hauteur de ses ambitions.'],
    ['Formation', 'Trois nouvelles formations en ligne pour les entrepreneurs', 'Business plan, trésorerie et leadership : des parcours concrets, avec quiz et certificat.'],
    ['Témoignage', 'CathoImpact : des parcours qui inspirent', 'Chaque mois, un membre raconte son chemin d\'entrepreneur, entre foi et excellence.'],
];
foreach ($news as $k => [$cat, $t, $ex]) {
    DB::table('news_articles')->insert(['slug' => Str::slug($t), 'category' => $cat, 'title' => $t, 'excerpt' => $ex,
        'body' => $j([$ex, 'Retrouvez toutes les informations dans votre espace membre et sur les réseaux du REJCC.']),
        'author' => 'Équipe communication', 'reading_time' => '3 min', 'published_at' => $now->copy()->subDays(2 + 6 * $k),
        'created_at' => $now, 'updated_at' => $now]);
}

echo "Données de démonstration chargées dans rejcc_film.\n";

/* Mise à jour du 14 décembre 2026 : dates à venir et noms d'intervenants réalistes. */
foreach ([1 => '2026-12-19 10:00:00', 3 => '2026-12-17 19:00:00', 2 => '2027-01-09 08:30:00'] as $id => $d) {
    DB::table('events')->where('id', $id)->update(['starts_at' => $d, 'ends_at' => date('Y-m-d H:i:s', strtotime($d) + 7200)]);
}
DB::table('events')->where('animateur', 'Christelle Membre9')->update(['animateur' => 'Christelle Aka']);
DB::table('events')->where('animateur', 'Paul Expert')->update(['animateur' => 'Ismaël Traoré']);
DB::table('users')->where('id', 3)->update(['name' => 'Awa Koné', 'prenom' => 'Awa', 'nom' => 'Koné']);
DB::table('users')->where('id', 5)->update(['name' => 'Bokoua Yao', 'prenom' => 'Bokoua', 'nom' => 'Yao']);
