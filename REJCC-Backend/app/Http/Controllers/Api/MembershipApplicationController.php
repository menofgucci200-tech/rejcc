<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\CandidatureAcceptee;
use App\Mail\CandidatureRecue;
use App\Mail\CandidatureRefusee;
use App\Models\MemberNotification;
use App\Models\MembershipApplication;
use App\Models\User;
use App\Support\Mailer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class MembershipApplicationController extends Controller
{
    /** Tranche d'âge des candidats mineurs (16 à 17 ans, avec autorisation du représentant légal). */
    public const TRANCHE_MINEURS = 'Moins de 18 ans';

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'prenom' => 'required|string|min:2|max:80',
            'nom' => 'required|string|min:2|max:80',
            'sexe' => 'required|in:Homme,Femme',
            'tranche_age' => 'required|string',
            'whatsapp' => 'required|string|min:8|max:20',
            'email' => 'required|email|max:150',
            'diocese' => 'required|string|max:150',
            'ville' => 'required|string|max:80',
            'password' => 'required|string|min:8|confirmed',
            'paroisse' => 'required|string|max:150',
            'statut_actuel' => 'required|array|min:1',
            'niveau_etudes' => 'required|string',
            'domaines_formation' => 'required|string|max:200',
            'competences' => 'required|array|min:1',
            'description_competences' => 'nullable|string|max:1000',
            'a_activite' => 'required|in:Oui,Non',
            'nom_activite' => 'nullable|string|max:150',
            'secteurs_activite' => 'nullable|array|min:1|required_if:a_activite,Oui',
            'anciennete' => 'nullable|string|required_if:a_activite,Oui',
            'domaines_futurs' => 'nullable|array|min:1|required_if:a_activite,Non',
            'attentes' => 'required|array|min:1',
            'formations_interet' => 'required|array|min:1',
            'defi_principal' => 'required|string',
            'revenu_mensuel' => 'required|string',
            'accepte_conditions' => 'accepted',
            // Charte du membre : consentements distincts, chacun accepté ou refusé.
            'consentement_repertoire' => 'required|boolean',
            'consentement_communications' => 'required|boolean',
            // Candidats de 16 à 17 ans : représentant légal (autorisation écrite remise ensuite).
            'representant_legal' => 'exclude_unless:tranche_age,'.self::TRANCHE_MINEURS.'|required|array',
            'representant_legal.nom' => 'exclude_unless:tranche_age,'.self::TRANCHE_MINEURS.'|required|string|min:3|max:150',
            'representant_legal.qualite' => 'exclude_unless:tranche_age,'.self::TRANCHE_MINEURS.'|required|in:Père,Mère,Tuteur,Autre',
            'representant_legal.telephone' => 'exclude_unless:tranche_age,'.self::TRANCHE_MINEURS.'|required|string|min:8|max:20',
            'representant_legal.seize_ans_revolus' => 'exclude_unless:tranche_age,'.self::TRANCHE_MINEURS.'|accepted',
            'representant_legal.autorise' => 'exclude_unless:tranche_age,'.self::TRANCHE_MINEURS.'|accepted',
        ], [
            'accepte_conditions.accepted' => 'Acceptez les conditions générales d\'utilisation, la politique de confidentialité et la charte du membre pour envoyer votre demande.',
            'consentement_repertoire.required' => 'Indiquez si vous acceptez ou non de figurer au répertoire des membres.',
            'consentement_communications.required' => 'Indiquez si vous acceptez ou non de recevoir les communications du réseau.',
            'representant_legal.required' => 'Indiquez le nom et les prénoms de votre représentant légal.',
            'representant_legal.nom.required' => 'Indiquez le nom et les prénoms de votre représentant légal.',
            'representant_legal.qualite.required' => 'Indiquez la qualité de votre représentant légal (père, mère, tuteur…).',
            'representant_legal.telephone.required' => 'Indiquez le téléphone de votre représentant légal.',
            'representant_legal.seize_ans_revolus.accepted' => "L'adhésion est ouverte à partir de seize ans révolus.",
            'representant_legal.autorise.accepted' => "L'adhésion d'un candidat mineur demande l'autorisation de son représentant légal.",
        ]);

        if ($validator->fails()) {
            return response()->json(['ok' => false, 'message' => $validator->errors()->first()], 422);
        }

        $validated = $validator->validated();

        if (User::where('email', $validated['email'])->exists()) {
            return response()->json(['ok' => false, 'message' => 'Un compte existe déjà avec cette adresse e-mail.'], 422);
        }

        if (MembershipApplication::where('email', $validated['email'])->whereIn('statut', ['en_attente', 'accepte'])->exists()) {
            return response()->json(['ok' => false, 'message' => 'Une candidature est déjà en cours ou a déjà été acceptée pour cette adresse e-mail.'], 422);
        }

        $application = MembershipApplication::create([
            'prenom' => $validated['prenom'],
            'nom' => $validated['nom'],
            'sexe' => $validated['sexe'],
            'tranche_age' => $validated['tranche_age'],
            'whatsapp' => $validated['whatsapp'],
            'email' => $validated['email'],
            'diocese' => $validated['diocese'],
            'ville' => $validated['ville'],
            'password' => $validated['password'],
            'connotation_religieuse' => 'Catholique',
            'paroisse' => $validated['paroisse'],
            'statut_actuel' => $validated['statut_actuel'],
            'niveau_etudes' => $validated['niveau_etudes'],
            'domaines_formation' => $validated['domaines_formation'],
            'competences' => $validated['competences'],
            'description_competences' => $validated['description_competences'] ?? null,
            'a_activite' => $validated['a_activite'],
            'nom_activite' => $validated['a_activite'] === 'Oui' ? ($validated['nom_activite'] ?? null) : null,
            'secteurs_activite' => $validated['a_activite'] === 'Oui' ? $validated['secteurs_activite'] : null,
            'anciennete' => $validated['a_activite'] === 'Oui' ? $validated['anciennete'] : null,
            'domaines_futurs' => $validated['a_activite'] === 'Non' ? $validated['domaines_futurs'] : null,
            'attentes' => $validated['attentes'],
            'formations_interet' => $validated['formations_interet'],
            'defi_principal' => $validated['defi_principal'],
            'revenu_mensuel' => $validated['revenu_mensuel'],
            'statut' => 'en_attente',
            // Preuve du consentement : date et versions des documents acceptés.
            'conditions_acceptees_at' => now(),
            'versions_acceptees' => \App\Models\LegalPage::versionsEnVigueur(),
            'consentement_repertoire' => (bool) $validated['consentement_repertoire'],
            'consentement_communications' => (bool) $validated['consentement_communications'],
            'representant_legal' => isset($validated['representant_legal']) ? [
                'nom' => $validated['representant_legal']['nom'],
                'qualite' => $validated['representant_legal']['qualite'],
                'telephone' => $validated['representant_legal']['telephone'],
                'autorise_repertoire' => (bool) $validated['consentement_repertoire'],
            ] : null,
        ]);

        Mailer::send($application->email, new CandidatureRecue($application));

        return response()->json(['ok' => true, 'id' => $application->id]);
    }

    public function index(Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        $statut = $request->query('statut'); // en_attente | accepte | refuse

        $query = MembershipApplication::orderBy('created_at', 'desc');

        if ($q !== '') {
            $query->where(function ($qb) use ($q) {
                $qb->where('prenom', 'like', "%{$q}%")
                   ->orWhere('nom', 'like', "%{$q}%")
                   ->orWhere('email', 'like', "%{$q}%");
            });
        }

        if (in_array($statut, ['en_attente', 'accepte', 'refuse'], true)) {
            $query->where('statut', $statut);
        }

        $page = $query->paginate(30);

        return response()->json([
            'ok' => true,
            'applications' => $page->items(),
            'meta' => [
                'current_page' => $page->currentPage(),
                'last_page' => $page->lastPage(),
                'total' => $page->total(),
                'per_page' => $page->perPage(),
            ],
        ]);
    }

    public function show($id)
    {
        return response()->json(['ok' => true, 'application' => MembershipApplication::findOrFail($id)]);
    }

    public function accept($id)
    {
        $application = MembershipApplication::findOrFail($id);

        if ($application->statut !== 'en_attente') {
            return response()->json(['ok' => false, 'message' => 'Cette candidature a déjà été traitée.'], 422);
        }

        if (User::where('email', $application->email)->exists()) {
            return response()->json(['ok' => false, 'message' => 'Un compte existe déjà avec cette adresse e-mail.'], 422);
        }

        $user = User::create([
            'name' => trim($application->prenom.' '.$application->nom),
            'prenom' => $application->prenom,
            'nom' => $application->nom,
            'email' => $application->email,
            'telephone' => $application->whatsapp,
            'password' => \Illuminate\Support\Str::random(32),
            'genre' => $application->sexe,
            'ville' => $application->ville,
            'secteur' => $application->secteurs_activite[0] ?? ($application->domaines_futurs[0] ?? null),
            'profil' => $this->deriveProfil($application),
            // Reprise des réponses utiles à la page biographique (modifiables ensuite).
            'paroisse' => $application->paroisse,
            'diocese' => $application->diocese,
            'organisation' => $application->nom_activite,
            'competences' => $application->competences ?: null,
            'role' => 'member',
            'conditions_acceptees_at' => $application->conditions_acceptees_at,
            'versions_acceptees' => $application->versions_acceptees,
            // Choix faits à l'adhésion (charte du membre) ; anciennes candidatures : réglages par défaut.
            'preferences' => array_filter([
                'apparaitre_annuaire' => $application->consentement_repertoire,
                'newsletter' => $application->consentement_communications,
            ], fn ($v) => $v !== null),
        ]);

        // La candidature stocke déjà le mot de passe hashé choisi par le candidat :
        // on le recopie tel quel via une requête brute pour éviter un double hachage
        // par le cast 'hashed' du modèle User.
        DB::table('users')->where('id', $user->id)->update(['password' => $application->password]);

        $application->update(['statut' => 'accepte', 'user_id' => $user->id]);

        MemberNotification::create([
            'user_id' => $user->id,
            'type' => 'info',
            'title' => 'Bienvenue au REJCC !',
            'body' => "Votre candidature a été acceptée. Connectez-vous avec l'e-mail et le mot de passe renseignés lors de votre adhésion.",
            'link' => '/espace-membre/profil',
        ]);

        Mailer::send($application->email, new CandidatureAcceptee($application));

        return response()->json(['ok' => true, 'user_id' => $user->id]);
    }

    public function reject(Request $request, $id)
    {
        $application = MembershipApplication::findOrFail($id);

        if ($application->statut !== 'en_attente') {
            return response()->json(['ok' => false, 'message' => 'Cette candidature a déjà été traitée.'], 422);
        }

        $validator = Validator::make($request->all(), [
            'motif' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return response()->json(['ok' => false, 'message' => $validator->errors()->first()], 422);
        }

        $application->forceFill([
            'statut' => 'refuse',
            'reject_reason' => $validator->validated()['motif'] ?? null,
        ])->save();

        Mailer::send($application->email, new CandidatureRefusee($application));

        return response()->json(['ok' => true]);
    }

    public function status(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
        ]);

        if ($validator->fails()) {
            return response()->json(['ok' => false, 'message' => $validator->errors()->first()], 422);
        }

        $application = MembershipApplication::where('email', $request->email)
            ->orderByDesc('created_at')
            ->first();

        if (! $application) {
            return response()->json(['ok' => false, 'message' => 'Aucune candidature trouvée pour cette adresse e-mail.'], 404);
        }

        return response()->json([
            'ok' => true,
            'statut' => $application->statut,
            'prenom' => $application->prenom,
            'nom' => $application->nom,
            'created_at' => $application->created_at,
        ]);
    }

    private function deriveProfil(MembershipApplication $application): string
    {
        if ($application->a_activite === 'Oui' || in_array('Entrepreneur', $application->statut_actuel, true)) {
            return 'entrepreneur';
        }

        if (in_array('Étudiant', $application->statut_actuel, true) || in_array('Élève', $application->statut_actuel, true)) {
            return 'etudiant';
        }

        return 'porteur';
    }
}
