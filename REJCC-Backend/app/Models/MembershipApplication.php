<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MembershipApplication extends Model
{
    protected $fillable = [
        'prenom',
        'nom',
        'sexe',
        'tranche_age',
        'whatsapp',
        'email',
        'diocese',
        'ville',
        'password',
        'connotation_religieuse',
        'paroisse',
        'statut_actuel',
        'niveau_etudes',
        'domaines_formation',
        'competences',
        'description_competences',
        'a_activite',
        'nom_activite',
        'secteurs_activite',
        'anciennete',
        'domaines_futurs',
        'attentes',
        'formations_interet',
        'defi_principal',
        'revenu_mensuel',
        'conditions_acceptees_at',
        'versions_acceptees',
        'consentement_repertoire',
        'consentement_communications',
        'representant_legal',
        'traite',
        'statut',
        'user_id',
    ];

    protected $hidden = [
        'password',
    ];

    protected $casts = [
        'statut_actuel' => 'array',
        'competences' => 'array',
        'secteurs_activite' => 'array',
        'domaines_futurs' => 'array',
        'attentes' => 'array',
        'formations_interet' => 'array',
        'traite' => 'boolean',
        'password' => 'hashed',
        'conditions_acceptees_at' => 'datetime',
        'versions_acceptees' => 'array',
        'consentement_repertoire' => 'boolean',
        'consentement_communications' => 'boolean',
        'representant_legal' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
