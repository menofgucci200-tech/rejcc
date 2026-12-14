# Film « La plateforme REJCC » (2 min 36) : conférence de presse

Ce film présente la nouvelle version de la plateforme à un futur membre :
- les trois interfaces (site public, espace membre et application, back-office) ;
- le site public ;
- le parcours d'adhésion complet (formulaire en 8 étapes, suivi, validation par le Bureau exécutif, e-mail de bienvenue, connexion) ;
- l'espace membre (tableau de bord, carte de membre, annuaire, groupes, messagerie, formations, parcours, certificats, mentorat, événements, projets, emplois, marketplace, application mobile) ;
- un rapide survol du back-office.

Le film ne parle pas de l'abonnement annuel (demande du 14 décembre 2026) : `source/cdp.js` masque aussi toute mention de l'abonnement ou de son prix au moment des captures.

Les vidéos qui montrent les parcours de chaque espace sont dans [`../films-espaces`](../films-espaces/README.md).

## Fichiers

| Fichier | Usage |
|---|---|
| `REJCC-presentation-plateforme-16x9-voix.mp4` | Version avec voix off et musique (1920×1080, 30 i/s) |
| `REJCC-presentation-plateforme-16x9-musique.mp4` | Musique seule, pour une présentation commentée en direct |
| `REJCC-presentation-plateforme-9x16-voix.mp4` | Version verticale pour téléphone, filmée sur téléphone (1080×1920, 2 min 37), avec voix off et musique |
| `REJCC-presentation-plateforme-9x16.fr.vtt` | Sous-titres de la version verticale |
| `REJCC-presentation-plateforme.fr.vtt` | Sous-titres français (texte de la voix off) |
| `apercu.jpg` | Image d'aperçu |

## Voix off

La voix est une **voix de synthèse provisoire** (macOS « Thomas »). Pour la version définitive, il faut faire enregistrer le texte de `source/script.json` (champ `text`) par une vraie voix. Le film se recale ensuite automatiquement sur les durées réelles : déposer les prises dans `source/vo/cNN.wav`, puis adapter `voix.py` pour mesurer ces fichiers au lieu de les synthétiser.

## Images

Toutes les images sont des captures réelles de la nouvelle version, prises en local sur une base de démonstration (`rejcc_film`) remplie par `source/demo-data.php` : membres aux noms réalistes, événements, offres, annonces, projets et messages. Ni la production ni la base locale habituelle n'ont été modifiées.

## Refaire le film

Prérequis : les serveurs locaux (`backend-film`, `vite`, `frontend`, `dashboard` dans `.claude/launch.json`), Google Chrome et ffmpeg. Lancer les commandes depuis `source/`, avec `SP` pointant vers un dossier de travail :

1. `node --experimental-websocket cap-adhesion.js`, puis `cap-pages.js` : captures fixes.
2. `node --experimental-websocket rec.js home`, puis `rec.js dash` : défilements enregistrés image par image.
3. `python3 voix.py`, `python3 music.py`, `python3 mix.py`, puis `python3 vtt.py ../REJCC-presentation-plateforme.fr.vtt` : voix, musique, mixage et sous-titres.
4. `node --experimental-websocket render.js frames <dossier>` : rendu des images, puis assemblage avec ffmpeg.

Pour voir un aperçu en direct, ouvrir `film.html?t=90&rec=file://$SP`, qui démarre à 90 s (`rec` indique le dossier des défilements enregistrés à l'étape 2).

### Version verticale

1. `node --experimental-websocket cap-mobile.js`, puis `rec.js vhome` : captures et défilements sur téléphone (390 × 700).
2. `./produire-vertical.sh` : voix, musique, sous-titres, rendu (`film-v.js`) et assemblage. Il prépare aussi, dans `$SP/film-v`, la version légère du site (720×1280).

Sur le site, le bouton vidéo choisit tout seul : version verticale si l'écran est plus haut que large, version 16:9 sinon (`REJCC-Frontend/resources/js/tour-player.js`).
