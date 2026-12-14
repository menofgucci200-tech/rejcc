# Vidéos « parcours » de chaque espace

Une vidéo par espace, qui montre pas à pas comment faire chaque parcours. Voix off et musique douce.

Chaque vidéo existe en deux versions : `REJCC-<espace>.mp4`, filmée sur ordinateur (1920×1080), et `REJCC-<espace>-mobile.mp4`, filmée sur téléphone et verticale (1080×1920). Les parcours sont les mêmes ; la voix dit « touchez » au lieu de « cliquez ».

| Vidéo | Pour qui | Parcours montrés |
|---|---|---|
| `REJCC-site.mp4` | Visiteurs | Demander son adhésion, suivre sa candidature, s'inscrire à un événement, vérifier un certificat, partager son parcours (CathoImpact), devenir partenaire |
| `REJCC-membre.mp4` | Membres | Se connecter, compléter son profil, présenter sa carte, suivre une formation, participer à un événement, trouver un membre, demander un mentor, saisir les opportunités, échanger en communauté, sur son téléphone |
| `REJCC-administration.mp4` | Bureau exécutif et départements | Se connecter, valider une adhésion, publier un événement, animer le mentorat, valider les publications, mettre le site à jour, informer les membres, organiser les départements |
| `REJCC-communication.mp4` | Département Communication | Commencer sa journée, planifier une publication, traiter une demande, étudier un récit CathoImpact, créer un visuel, utiliser les ressources, mesurer les résultats |
| `REJCC-formation.mp4` | Département Formation | Découvrir son espace, créer une formation, programmer une session live, ajouter un formateur, composer un parcours guidé, suivre les apprenants, gérer les certificats |

Chaque vidéo a ses sous-titres (`.fr.vtt`) et son image d'aperçu (`.jpg`). Les autres départements utilisent les rubriques de l'administration : leurs gestes sont dans la vidéo `REJCC-administration.mp4`.

Les vidéos ne parlent ni de l'abonnement annuel ni de son prix. Les personnes, adresses et numéros visibles sont fictifs (base de démonstration locale `rejcc_film`) ; la production n'a pas été utilisée. La voix est une voix de synthèse provisoire (macOS « Thomas »).

## Modifier ou refaire une vidéo

Le texte et les gestes d'un espace sont dans `source/espaces/<espace>.js` : `dit` est la phrase de la voix off, `label` le titre de l'étape, `actes` les gestes joués dans la vraie plateforme.

Prérequis : les serveurs locaux (`backend-film`, `vite`, `frontend`, `dashboard` dans `.claude/launch.json`), Google Chrome, ffmpeg, et `SP` pointant vers un dossier de travail. `demo-espaces.php` complète la base de démonstration (`DB_DATABASE=rejcc_film php demo-espaces.php`) ; il ne doit être lancé qu'une fois sur une base neuve. `enregistrer.js` appelle `$SP/restaurer.sh`, un script à créer qui recharge une sauvegarde de `rejcc_film`, pour que chaque prise parte du même état.

1. `node --experimental-websocket enregistrer.js <espace> [n° de parcours…]` : joue les parcours et enregistre chaque geste.
2. `./produire.sh <espace>` : voix, musique, sous-titres, rendu et assemblage.

Changer une phrase ne demande que l'étape 2 ; changer un geste demande les deux.

Pour la version téléphone, ajouter `MOBILE=1` devant les deux commandes. Dans `source/espaces/<espace>.js`, les champs `ditV`, `labelV`, `titreV` et `v` (geste) remplacent ceux de l'ordinateur quand l'écran du téléphone est différent.
