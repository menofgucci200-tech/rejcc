# Passage de rejcc.site à rejcc.org

> **État au 14 décembre 2026 : bascule faite.** Le site, l'espace membre, l'API et le dashboard sont sur rejcc.org ; rejcc.site, www.rejcc.site et dashboard.rejcc.site redirigent (301) vers la même page ; api.rejcc.site répond toujours. Les textes enregistrés ont été convertis avec `domaine:migrer --sans-emails --appliquer`.
>
> **Reste à faire : les e-mails.** L'envoi et l'adresse affichée restent contact@rejcc.site. Pour passer à contact@rejcc.org :
> 1. le REJCC saisit `MAIL_USERNAME` et `MAIL_PASSWORD` de la nouvelle boîte dans `REJCC-Backend/.env`, avec `MAIL_FROM_ADDRESS=contact@rejcc.org` ;
> 2. ajouter `CONTACT_EMAIL=contact@rejcc.org` dans les `.env` du site et du dashboard ;
> 3. `php artisan config:cache` dans les trois applications, puis `php artisan domaine:migrer --appliquer` côté API (convertit aussi les adresses e-mail) ;
> 4. envoyer un e-mail de test.
>
> Retour en arrière : anciens `.env` dans `~/sauvegardes-rejcc/env-avant-rejcc-org-20261214-201106/` sur le serveur, à remettre en place puis `./deploy.sh --forcer`. Les navigateurs ayant mémorisé la redirection 301 peuvent continuer d'aller sur rejcc.org.

Décisions prises :
- le site, l'espace membre, l'API et le dashboard passent sur **rejcc.org** ;
- les e-mails passent en **@rejcc.org** ;
- **rejcc.site reste actif** et redirige chaque adresse vers la même page sur rejcc.org (redirection permanente 301).

La redirection protège tout ce qui a été imprimé ou partagé avec l'ancienne adresse : QR codes des cartes de membre et des certificats, invitations de la conférence de presse, liens courts `/l/…`, liens déjà publiés sur les réseaux. **Il faut donc renouveler rejcc.site encore plusieurs années.**

Le code est prêt. Aucune adresse n'est plus écrite en dur : tout se règle dans les fichiers `.env` de production. La bascule se fait en une fois, sans coupure du site.

| Adresse actuelle | Nouvelle adresse |
|---|---|
| rejcc.site (et www.) | **rejcc.org** (www.rejcc.org y redirige) |
| api.rejcc.site | **api.rejcc.org** (l'ancienne reste active, sans redirection) |
| dashboard.rejcc.site | **dashboard.rejcc.org** |
| contact@rejcc.site | **contact@rejcc.org** |

---

## Étape 0 : rétablir l'accès SSH (préalable)

Le dernier déploiement a échoué : le serveur refuse la connexion SSH (`/sbin/nologin`). Sans SSH, aucune mise en ligne n'est possible, ni la vidéo en attente, ni cette migration.

Dans **hPanel → Hébergement → Avancé → Accès SSH**, vérifier que l'accès SSH est **activé**.

## Étape 1 : domaine et sous-domaines, dans hPanel (à faire par le REJCC)

1. **Ajouter rejcc.org à l'hébergement** : *Sites web → Ajouter un site web*, puis choisir « domaine existant » rejcc.org. Ne rien installer : pas de WordPress, pas de modèle.
2. **Créer les sous-domaines** `api.rejcc.org` et `dashboard.rejcc.org`, sur le modèle de api.rejcc.site et dashboard.rejcc.site.
3. **SSL** : *Sécurité → SSL*. Vérifier que le certificat gratuit couvre rejcc.org, www.rejcc.org, api.rejcc.org et dashboard.rejcc.org. Son émission peut prendre jusqu'à une heure après l'ajout du domaine.
4. **Ne rien supprimer** de rejcc.site ni de ses sous-domaines.

Ensuite, par SSH (je m'en charge) : les dossiers publics de rejcc.org et de ses sous-domaines deviennent des liens vers les mêmes applications que rejcc.site (`~/apps/rejcc/…`). Les deux domaines servent alors le même site, avant même la bascule.

## Étape 2 : e-mails (à faire par le REJCC)

1. **Créer la boîte** `contact@rejcc.org` dans *E-mails* de hPanel. Le domaine étant géré chez Hostinger, les enregistrements DNS (MX, SPF, DKIM) sont ajoutés automatiquement. Vérifier qu'ils apparaissent comme « actifs ».
2. **Faire suivre** `contact@rejcc.site` vers `contact@rejcc.org`, pour ne perdre aucun message.
3. **Saisir les identifiants SMTP** de la nouvelle boîte dans `REJCC-Backend/.env` (`MAIL_USERNAME`, `MAIL_PASSWORD`). C'est à une personne du REJCC de le faire : le mot de passe ne doit pas m'être transmis.

## Étape 3 : services extérieurs (à faire par le REJCC)

- **Google Cloud** (création des réunions Meet) : dans *API et services → Identifiants*, sur le client OAuth, ajouter l'URI de redirection `https://api.rejcc.org/api/google/callback`, sans retirer l'ancienne. Ajouter aussi rejcc.org dans les domaines autorisés de l'écran de consentement.
- **CinetPay** : dans l'espace marchand, si des URL de site, de notification ou de retour y sont enregistrées, ajouter celles en rejcc.org. Les paiements commencés avant la bascule restent confirmés, car api.rejcc.site continue de répondre.
- **Google Search Console** : ajouter la propriété rejcc.org, puis déclarer le *changement d'adresse* depuis rejcc.site.

## Étape 4 : la bascule (je m'en charge, sur « déploie »)

Valeurs à changer dans les `.env` de production :

**REJCC-Frontend/.env**
```
APP_URL=https://rejcc.org
DOMAINES_REDIRIGES=rejcc.site,www.rejcc.site
CONTACT_EMAIL=contact@rejcc.org
BACKEND_API_URL=…            # même forme qu'aujourd'hui, avec rejcc.org
DASHBOARD_URL=https://dashboard.rejcc.org
SESSION_DOMAIN=…             # si renseigné : remplacer rejcc.site par rejcc.org
```

**REJCC-Backend/.env**
```
APP_URL=https://api.rejcc.org
FRONTEND_URL=https://rejcc.org
DASHBOARD_URL=https://dashboard.rejcc.org
MAIL_FROM_ADDRESS=contact@rejcc.org
GOOGLE_REDIRECT_URI=https://api.rejcc.org/api/google/callback   # si renseigné
```

**REJCC-Dashboard/.env**
```
APP_URL=https://dashboard.rejcc.org
SITE_URL=https://rejcc.org
CONTACT_EMAIL=contact@rejcc.org
SHARED_UPLOADS_URL=https://rejcc.org/uploads
BACKEND_API_URL=…            # comme pour le frontend
```

Puis, dans l'ordre :
1. `./deploy.sh` (met aussi les configurations en cache), avec `URL_SITE`, `URL_API` et `URL_DASHBOARD` en rejcc.org dans `deploy.config`.
2. `php artisan domaine:migrer` côté API : simulation, qui liste les contenus déjà enregistrés qui citent rejcc.site (textes de la Communication, réglages, brouillons des pages légales, liens courts…). Ensuite `php artisan domaine:migrer --appliquer`. Les comptes, paiements, messages privés et candidatures ne sont jamais touchés.
3. Vérifications :
   - https://rejcc.org s'ouvre ;
   - https://rejcc.site/verifier/… et https://www.rejcc.site/adhesion redirigent vers la même page sur rejcc.org ;
   - la connexion à l'espace membre et au dashboard fonctionne ;
   - un e-mail de test part bien de contact@rejcc.org ;
   - les reçus et certificats PDF affichent rejcc.org ;
   - `/robots.txt` et `/sitemap.xml` annoncent rejcc.org.

## Ce que les membres verront

- **Une nouvelle connexion** : la session est liée au domaine, chacun se reconnecte une fois sur rejcc.org.
- **L'application installée sur le téléphone** continue de s'ouvrir, puis renvoie vers rejcc.org. Il est conseillé de la réinstaller depuis rejcc.org (*Ajouter à l'écran d'accueil*) et d'y réactiver les notifications.
- **Les QR codes déjà imprimés** (cartes, certificats, invitations) continuent de fonctionner grâce à la redirection.

À prévoir côté Communication : un message aux membres, la mise à jour des bios des réseaux sociaux, des signatures d'e-mail et des supports imprimés futurs. Les textes types du dashboard se mettent à jour d'eux-mêmes.

## En cas de problème

Revenir en arrière consiste à remettre les anciennes valeurs dans les trois `.env` et à relancer `./deploy.sh`. Les deux domaines servent le même site, donc rien n'est perdu. `domaine:migrer rejcc.org rejcc.site --appliquer` rétablit les textes.
