const m = (model, x = {}) => ({ model, ...x });
module.exports = {
  slug: 'administration', base: 'dashboard', hote: 'dashboard.rejcc.org', compte: 'dash.admin@rejcc.test', kicker: "L'administration", titre: ['Piloter', 'le réseau.'],
  intro: "Voici l'espace d'administration du REJCC. Il permet au Bureau exécutif d'accueillir les membres, d'animer le réseau et de tenir le site à jour.",
  fin: "L'administration est entre vos mains. Connectez-vous sur dashboard point rejcc.org. Ensemble, pour l'excellence.", finTexte: "L'administration est entre vos mains. Connectez-vous sur dashboard.rejcc.org. Ensemble, pour l'excellence.",
  parcours: [
    { titre: 'Se connecter', dit: 'Premier parcours : se connecter au dashboard.', connexion: true, etapes: [
      { label: 'Ouvrir le dashboard', dit: "Rendez-vous sur dashboard point rejcc.org, et entrez vos identifiants d'administration.", texte: "Rendez-vous sur dashboard.rejcc.org, et entrez vos identifiants d'administration.", actes: [{ va: '/connexion' }, { connecte: 'bureau@exemple.ci' }] },
      { label: "Lire la vue d'ensemble", dit: "La vue d'ensemble présente les chiffres du réseau, et la liste de ce qui attend votre décision.", actes: [{ montre: { re: /^En attente d'action/, tout: 1, parent: 1 } }] } ] },
    { titre: 'Valider une adhésion', dit: 'Deuxième parcours : valider une adhésion.', etapes: [
      { label: 'Lire la candidature', dit: "Dans Adhésions, cliquez sur Voir pour lire la candidature complète.", actes: [{ va: '/admin/adhesions' }, { clic: /^Voir/, attend: 2500 }] },
      { label: 'Approuver ou rejeter', dit: "Cliquez sur Approuver : le compte du membre est créé, et un e-mail de bienvenue lui est envoyé. En cas de refus, vous indiquez le motif.", actes: [{ clic: /^Approuver/, attend: 1200 }, { clic: '[data-test=rj-ok], [data-rj-ok], .rj-ok', attend: 3500 }] } ] },
    { titre: 'Publier un événement', dit: 'Troisième parcours : publier un événement.', etapes: [
      { label: "Décrire l'événement", dit: "Dans Événements, cliquez sur Nouvel événement. Remplissez le titre, la date et le lieu.", actes: [{ va: '/admin/evenements' }, { clic: /Nouvel événement/ }, { tape: m('title'), texte: 'Rencontre des porteurs de projet' }, { tape: m('category'), texte: 'Networking' }, { tape: m('startsAt'), texte: '2027-01-30T09:00' }, { tape: m('location'), texte: 'Maison diocésaine, Cocody' }] },
      { label: "Ouvrir les inscriptions", dit: "Choisissez le nombre de places, et autorisez si besoin l'inscription des non-membres. Puis publiez.", actes: [{ tape: m('capacity'), texte: '80' }, { clic: m('inscriptionPublique'), attend: 900 }, { clic: /^Publier/, attend: 4000 }] },
      { label: 'Partager le QR code', dit: "Chaque événement public a son QR code et son lien d'inscription, à partager ou à imprimer.", actes: [{ va: '/admin/evenements' }, { clic: /^QR & lien public/, attend: 2500 }] },
      { label: 'Pointer les présences', dit: "Le jour venu, ouvrez le pointage : scannez les billets avec la caméra, ou cochez les participants un par un.", actes: [{ va: '/admin/evenements/4/pointage' }, { montre: /^Ouvrir la caméra/ }, { clic: { css: 'main button[wire\\:click^="pointer("]' }, attend: 2500 }] } ] },
    { titre: 'Animer le mentorat', dit: 'Quatrième parcours : animer le mentorat.', etapes: [
      { label: 'Accepter un nouveau mentor', dit: "Dans Mentorat, l'onglet Candidatures réunit les membres prêts à accompagner. Lisez leur expérience, puis acceptez.", actes: [{ va: '/admin/mentors' }, { clic: /^Candidatures/, attend: 1800 }, { clic: /^Accepter/, attend: 1200 }, { clic: '[data-test=rj-ok], [data-rj-ok], .rj-ok', attend: 3500 }] },
      { label: 'Mettre en relation', dit: "Vous pouvez aussi attribuer vous-même un mentor à un membre, avec un objectif précis.", actes: [{ clic: /^Attribuer un mentor/, attend: 1800 }, { choisit: '#attr-mentor', val: 'Tanoh' }, { choisit: '#attr-membre', val: 'Bamba' }, { tape: '#attr-objectif', texte: 'Structurer ses finances' }, { clic: /^Créer le mentorat/, attend: 3000 }] } ] },
    { titre: 'Valider les publications', dit: 'Cinquième parcours : valider ce que proposent les membres.', etapes: [
      { label: 'Un projet', dit: "Les projets des membres sont étudiés avant d'être publiés. Ouvrez la fiche, validez, ou demandez des précisions.", actes: [{ va: '/admin/projets' }, { clic: /Cours Lumière en ligne/, attend: 2200 }, { clic: /^Valider/, attend: 1500 }, { clic: /^Confirmer/, attend: 3000 }] },
      { label: 'Une annonce', dit: "Même principe pour les annonces de la marketplace.", actes: [{ va: '/admin/marketplace' }, { clic: /^Publier/, attend: 3000 }] },
      { label: "Une offre d'emploi", dit: "Et pour les offres d'emploi et de stage.", actes: [{ va: '/admin/emplois' }, { clic: /Chef\(fe\) de chantier/, attend: 2200 }, { clic: /^Publier$/, attend: 1500 }, { clic: /^Confirmer/, attend: 3000 }] } ] },
    { titre: 'Mettre le site à jour', dit: 'Sixième parcours : mettre le site à jour.', etapes: [
      { label: "Modifier les textes d'une page", dit: "Dans Pages du site, choisissez une page, puis une section. Modifiez les textes, et publiez : aucune connaissance technique n'est nécessaire.", actes: [{ va: '/admin/pages' }, { clic: /^À propos/, attend: 2000 }, { clic: /^Modifier les textes/, attend: 2000 }] },
      { label: 'Publier une actualité', dit: "Dans Actualités, créez un article, ajoutez une image, et mettez-le en ligne.", actes: [{ va: '/admin/actualites' }, { clic: /Nouvel article/, attend: 1800 }, { tape: m('title'), texte: 'Retour sur la rencontre des entrepreneurs' }] } ] },
    { titre: 'Informer les membres', dit: 'Septième parcours : informer les membres.', etapes: [
      { label: 'Rédiger la notification', dit: "Dans Notifications, choisissez les destinataires, puis écrivez un titre et un message courts.", actes: [{ va: '/admin/notifications' }, { tape: m('title'), texte: 'Rencontre du 30 janvier' }, { tape: m('body'), texte: 'Les inscriptions sont ouvertes. Réservez votre place depuis la page Événements.' }] },
      { label: "L'envoyer", dit: "Un clic, et chaque membre la reçoit dans son espace.", actes: [{ clic: /^Envoyer à/, attend: 3500 }] } ] },
    { titre: 'Organiser les départements', dit: 'Huitième parcours : organiser les départements.', etapes: [
      { label: 'Ouvrir un espace', dit: "Chaque département du Bureau a son propre espace, avec les rubriques utiles à sa mission.", actes: [{ va: '/departements' }, { clic: 'main a[href$="/departements/mentorat"]', attend: 2500 }] },
      { label: "Donner l'accès", dit: "Ouvrez-en l'accès à un membre, ou créez un compte. Vous choisissez les rubriques visibles, et pouvez retirer l'accès à tout moment.", actes: [{ montre: /^Donner l'accès/ }, { montre: /^Créer un compte/ }] },
      { label: 'Demander une communication', dit: "Enfin, depuis n'importe quel espace, un bouton permet de demander une publication au département Communication.", actes: [{ clic: /Demander une communication/, attend: 2500 }] } ] },
  ],
};
