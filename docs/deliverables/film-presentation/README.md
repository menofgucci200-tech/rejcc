# Film « La plateforme REJCC » (2 min 44) : conférence de presse

Ce film présente la nouvelle version de la plateforme à un futur membre :
- les trois interfaces (site public, espace membre et application, back-office) ;
- le site public ;
- le parcours d'adhésion complet (formulaire en 8 étapes, suivi, validation par le Bureau exécutif, e-mail de bienvenue, connexion, abonnement à 10 000 F CFA) ;
- l'espace membre (tableau de bord, carte de membre, annuaire, groupes, messagerie, formations, parcours, certificats, mentorat, événements, projets, emplois, marketplace, application mobile) ;
- un rapide survol du back-office.

## Fichiers

| Fichier | Usage |
|---|---|
| `REJCC-presentation-plateforme-16x9-voix.mp4` | Version avec voix off et musique (1920×1080, 30 i/s) |
| `REJCC-presentation-plateforme-16x9-musique.mp4` | Musique seule, pour une présentation commentée en direct |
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
3. `python3 voix.py`, `python3 music.py`, `python3 mix.py` : voix, musique et mixage.
4. `node --experimental-websocket render.js frames <dossier>` : rendu des images, puis assemblage avec ffmpeg.

Pour voir un aperçu en direct, ouvrir `film.html?t=90`, qui démarre à 90 s.
