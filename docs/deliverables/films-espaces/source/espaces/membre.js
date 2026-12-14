const m = (model, x = {}) => ({ model, ...x });
module.exports = {
  slug: 'membre', base: 'site', hote: 'rejcc.org', compte: 'dash.membre@rejcc.test', kicker: "L'espace membre", titre: ['Votre', 'espace membre.'],
  intro: "Bienvenue dans votre espace membre. Voici, pas à pas, les principaux parcours pour en profiter pleinement.",
  fin: "Vous connaissez maintenant votre espace membre. Connectez-vous sur rejcc.org, et faites le premier pas.",
  parcours: [
    { titre: 'Se connecter', dit: 'Premier parcours : se connecter.', connexion: true, etapes: [
      { label: 'Cliquer sur « Mon espace membre »', dit: "Depuis le site, cliquez sur Mon espace membre, en haut à droite.", actes: [{ va: '/', attend: 3900 }, { clic: /Mon espace membre/ }] },
      { label: 'Saisir ses identifiants', dit: "Entrez l'adresse e-mail et le mot de passe choisis lors de votre adhésion, puis cliquez sur Se connecter.", actes: [{ connecte: 'koffi.kouassi@exemple.ci' }] },
      { label: 'Lire son tableau de bord', dit: "Votre tableau de bord s'ouvre. Le cadre « À faire maintenant » vous indique les prochaines actions utiles.", actes: [{ montre: { re: /^À faire maintenant/, tout: 1, parent: 1 } }, { vers: { re: /^Mes formations$/, tout: 1 }, marge: 120 }] } ] },
    { titre: 'Compléter son profil', dit: 'Deuxième parcours : compléter son profil.', etapes: [
      { label: 'Ouvrir son profil', dit: "Cliquez sur Compléter mon profil. Plus il est rempli, plus les autres membres vous trouvent facilement.", actes: [{ va: '/espace-membre' }, { clic: /^Compléter mon profil/ }] },
      { label: 'Mettre à jour ses informations', dit: "Vérifiez votre ville, votre paroisse, votre secteur et votre entreprise, puis enregistrez.", actes: [{ tape: m('paroisse'), texte: 'Saint-Jean de Cocody, Abidjan' }, { tape: m('organisation'), texte: "AgriVert Côte d'Ivoire" }, { clic: /^Enregistrer/ }] },
      { label: 'Choisir ce qui est visible', dit: "Dans l'onglet Confidentialité, décidez de ce que les autres membres peuvent voir.", actes: [{ js: 'scrollTo(0,0)' }, { clic: /^Confidentialité$/ }] } ] },
    { titre: 'Présenter sa carte', dit: 'Troisième parcours : votre carte de membre.', etapes: [
      { label: 'Ouvrir sa carte', dit: "Depuis l'accueil, cliquez sur Ma carte membre.", actes: [{ va: '/espace-membre' }, { clic: /^Ma carte membre/ }] },
      { label: "L'imprimer ou l'enregistrer", dit: "Vous pouvez l'imprimer, ou la télécharger en image sur votre téléphone.", actes: [{ montre: /^Imprimer/ }, { montre: /^Télécharger en image/ }] },
      { label: 'La présenter', dit: "Le jour d'un événement, cliquez sur Présenter ma carte. Il suffit de faire scanner le QR code.", actes: [{ clic: /^Présenter ma carte/, attend: 2500 }] } ] },
    { titre: 'Suivre une formation', dit: 'Quatrième parcours : suivre une formation.', etapes: [
      { label: 'Choisir dans le catalogue', dit: "Dans Formations, ouvrez le catalogue, et choisissez la formation qui vous intéresse.", actes: [{ va: '/espace-membre/catalogue' }, { montre: { re: /Leadership du jeune entrepreneur/, tout: 1, parent: 1 } }, { clic: { re: /^Continuer/ } }] },
      { label: 'Avancer module par module', dit: "Cliquez sur Continuer pour ouvrir le module suivant. Lisez le cours à votre rythme : votre progression est enregistrée.", actes: [{ clic: /^Continuer/ }, { vers: { re: /Quelle est la durée idéale/, tout: 1 } }] },
      { label: 'Répondre au quiz', dit: "À la fin du module, répondez au quiz, puis validez vos réponses.", actes: [{ clic: { model: 'reponses.5.0' }, gauche: 1, attend: 700 }, { clic: /^Valider mes réponses/, attend: 3500 }] },
      { label: 'Retrouver son certificat', dit: "Formation terminée ! Votre certificat vous attend dans l'onglet Certificats. Il se télécharge en PDF, et chacun peut en vérifier l'authenticité en ligne.", actes: [{ va: '/espace-membre/certificats' }, { clic: /Leadership du jeune/, attend: 4500 }, { montre: /^Télécharger le PDF/ }] } ] },
    { titre: 'Participer à un événement', dit: 'Cinquième parcours : participer à un événement.', etapes: [
      { label: "Parcourir l'agenda", dit: "Dans Événements, retrouvez les rencontres et les formations en direct, avec le calendrier du mois.", actes: [{ va: '/espace-membre/evenements' }, { montre: { re: /^Décembre 2026/, tout: 1, parent: 1 } }] },
      { label: "S'inscrire en un clic", dit: "Cliquez sur S'inscrire. Votre inscription est confirmée aussitôt.", actes: [{ clic: /^S'inscrire/ }] },
      { label: 'Retrouver ses inscriptions', dit: "L'onglet Mes inscriptions réunit vos rendez-vous. Ouvrez la fiche de l'événement pour retrouver toutes les informations utiles.", actes: [{ clic: /^Mes inscriptions/ }, { clic: { re: /^Atelier : rédiger son business plan$/, tout: 1 }, attend: 2500 }] } ] },
    { titre: 'Trouver un membre', dit: 'Sixième parcours : trouver un membre, et lui écrire.', etapes: [
      { label: "Chercher dans l'annuaire", dit: "Dans Réseau, l'annuaire réunit les membres. Cherchez un métier, une compétence ou une ville.", actes: [{ va: '/espace-membre/annuaire' }, { tape: m('query'), texte: 'comptable', attend: 2200 }] },
      { label: 'Envoyer un message', dit: "Cliquez sur Envoyer un message. La conversation s'ouvre, sans échanger vos numéros de téléphone.", actes: [{ clic: /^Envoyer un message/, attend: 3000 }, { tape: m('body'), texte: "Bonjour Esther, je cherche de l'aide pour ma comptabilité. Êtes-vous disponible cette semaine ?" }, { clic: { css: 'form button[type=submit]', dans: 'main' }, attend: 2500 }] } ] },
    { titre: 'Demander un mentor', dit: 'Septième parcours : demander un mentor.', etapes: [
      { label: 'Choisir un mentor', dit: "Toujours dans Réseau, ouvrez Mentorat. Filtrez par expertise pour trouver la bonne personne.", actes: [{ va: '/espace-membre/mentorat' }, { clic: /^Marketing digital$/, attend: 1800 }] },
      { label: 'Expliquer son besoin', dit: "Cliquez sur Demander un mentorat, indiquez votre objectif, et décrivez votre besoin.", actes: [{ clic: /^Demander un mentorat/ }, { tape: '#demande-objectif', texte: 'Vendre mes paniers bio en ligne' }, { tape: '#demande-besoin', texte: "J'ai déjà quarante clients réguliers. Je voudrais apprendre à communiquer sur les réseaux sociaux." }] },
      { label: 'Envoyer sa demande', dit: "Envoyez votre demande. Le mentor vous répond, et vous planifiez ensuite vos séances ensemble.", actes: [{ clic: /^Envoyer ma demande/, attend: 2500 }] } ] },
    { titre: 'Saisir les opportunités', dit: 'Huitième parcours : saisir les opportunités du réseau.', etapes: [
      { label: 'Postuler à une offre', dit: "Dans Opportunités, consultez les emplois et les stages. Ouvrez une offre, et postulez directement.", actes: [{ va: '/espace-membre/emplois' }, { clic: /Stage en développement web/ }, { clic: /^Postuler/ }, { tape: { css: '[role=dialog] textarea, .fixed textarea' }, texte: 'Bonjour Hervé, je suis très intéressé par ce stage.' }] },
      { label: 'Proposer un projet', dit: "Dans Projets, cliquez sur Proposer un projet. Présentez votre idée : l'équipe du REJCC l'étudie avant sa publication.", actes: [{ va: '/espace-membre/projets' }, { clic: /^Proposer un projet|^\+ Proposer un projet/ }, { tape: m('title'), texte: "La ferme-école d'Anyama" }, { tape: m('accroche'), texte: 'Former les jeunes au maraîchage durable' }] },
      { label: 'Vendre sur la marketplace', dit: "Et sur la marketplace, faites connaître vos produits et vos services aux autres membres.", actes: [{ va: '/espace-membre/marketplace' }, { montre: /Proposer un service/ }] } ] },
    { titre: 'Échanger en communauté', dit: 'Neuvième parcours : échanger avec la communauté.', etapes: [
      { label: 'Choisir un salon', dit: "Dans Communauté, choisissez un salon de discussion, et acceptez ses règles.", actes: [{ va: '/espace-membre/communaute' }, { clic: /Échanges & Networking/, attend: 2500 }, { clic: /^J'accepte les règles/, attend: 2500 }] },
      { label: 'Participer', dit: "Écrivez votre message, répondez, partagez vos bonnes adresses. Le réseau vit grâce à vous.", actes: [{ tape: { css: 'main textarea' }, texte: "Bonjour Mariam ! Je travaille avec un très bon fournisseur à Koumassi, je t'envoie son contact." }, { clic: { css: 'main button[aria-label*="nvoyer"], main [data-test="envoyer"]' }, attend: 2500 }] } ] },
    { titre: 'Sur son téléphone', dit: 'Et tout cela, aussi sur votre téléphone.', mobile: true, etapes: [
      { label: "Retrouver l'essentiel", dit: "Sur mobile, l'espace membre s'adapte à votre écran. Les rubriques principales sont en bas.", actes: [{ va: '/espace-membre' }, { clic: { css: 'nav a[href$="/formations"]' } }, { clic: { css: 'nav a[href$="/messagerie"]' } }] },
      { label: 'Suivre ses notifications', dit: "Et vos notifications vous rappellent les événements, les messages et les nouveautés.", actes: [{ va: '/espace-membre/notifications' }] } ] },
  ],
};
