const m = (model, x = {}) => ({ model, ...x });
const ADH = { nom_complet: 'Rodrigue Kouassi', sexe: 'Homme', tranche_age: '25 à 30 ans', whatsapp: '07 07 45 12 36', email: 'rodrigue.kouassi@exemple.ci', ville: 'Abidjan', password: 'Demo-REJCC-2026', password_confirmation: 'Demo-REJCC-2026',
  diocese: "Archidiocèse d'Abidjan", paroisse: 'Ste Elisabeth (Ananeraie)', statut_actuel: ['Salarié du privé'], niveau_etudes: 'BTS', domaines_formation: 'Gestion commerciale', competences: ['Communication', 'Informatique'], description_competences: "Gestion commerciale et animation d'équipes.",
  a_activite: 'Oui', nom_activite: 'RK Services', secteurs_activite: ['Agroalimentaire / Transformation alimentaire'], anciennete: '1 à 2 ans', attentes: ['Développer mon entreprise', 'Trouver des partenaires'], formations_interet: ['Élaboration de business plan', 'Marketing digital'], defi_principal: 'Manque de financement', revenu_mensuel: '100 000 à 250 000 FCFA' };
const remplir = `(async () => { const w = Livewire.all()[0].$wire; const d = ${JSON.stringify(ADH)}; for (const k in d) w.set(k, d[k], false); await w.$commit(); })()`;
const CI = { whatsapp: '07 08 45 11 20', entreprise: 'Atelier du Bois Sacré', fonction: 'Menuiserie et ébénisterie', secteur: 'Artisanat', ville: 'Grand-Bassam', email: 'm.adou@exemple.ci' };
const suivant = { clic: /^Suivant/, attend: 1600 };
module.exports = {
  slug: 'site', base: 'site', hote: 'rejcc.org', compte: null, kicker: 'Le site public', titre: ['Découvrir', 'et rejoindre.'],
  intro: "Bienvenue sur rejcc.org, le site du REJCC, ouvert à tous. Voici comment nous rejoindre, et tout ce que vous pouvez y faire.",
  fin: "Rendez-vous sur rejcc.org, et rejoignez un réseau, des talents, une même foi.",
  parcours: [
    { titre: 'Demander son adhésion', dit: 'Premier parcours : demander son adhésion.', etapes: [
      { label: 'Cliquer sur « Adhérer »', dit: "En haut de chaque page, cliquez sur Adhérer.", actes: [{ va: '/', attend: 3900 }, { clic: /^Adhérer/, attend: 3000 }] },
      { label: 'Remplir le formulaire', dit: "Le formulaire avance en huit étapes courtes : vos informations, votre diocèse et votre paroisse, votre profil, vos compétences, votre activité, et vos attentes.", actes: [{ tape: m('nom_complet'), texte: 'Rodrigue Kouassi' }, { js: remplir, attend: 1500 }, suivant, suivant, suivant, suivant, suivant, suivant, suivant] },
      { label: 'Relire et accepter la charte', dit: "À la dernière étape, relisez vos réponses, puis acceptez la charte du membre. Vous choisissez aussi d'apparaître ou non dans le répertoire, et de recevoir ou non nos communications.", actes: [{ clic: m('accepte_conditions'), gauche: 1, attend: 900 }, { clic: { re: /^Oui$/ }, attend: 900 }, { clic: { re: /^Oui$/, n: 1 }, attend: 900 }] },
      { label: 'Envoyer sa demande', dit: "Envoyez votre demande. Elle est aussitôt transmise au Bureau exécutif.", actes: [{ clic: /^(Envoyer|Soumettre|Valider|Confirmer)/, attend: 4000 }] } ] },
    { titre: 'Suivre sa candidature', dit: 'Deuxième parcours : suivre sa candidature.', etapes: [
      { label: 'Entrer son adresse e-mail', dit: "Ouvrez la page Suivre ma candidature, et entrez l'adresse e-mail utilisée lors de votre demande.", actes: [{ va: '/suivre-ma-candidature', attend: 3000 }, { tape: { css: 'main input[type=email]' }, texte: 'rodrigue.kouassi@exemple.ci' }] },
      { label: 'Consulter la réponse', dit: "Cliquez sur Vérifier : vous savez tout de suite où en est votre dossier. Dès qu'il est accepté, vous pouvez vous connecter.", actes: [{ clic: /^Vérifier/, attend: 2500 }, { montre: { re: /^Votre candidature est/, tout: 1, parent: 1 } }] } ] },
    { titre: "S'inscrire à un événement", dit: "Troisième parcours : s'inscrire à un événement.", etapes: [
      { label: "Parcourir l'agenda", dit: "La page Événements présente l'agenda du réseau. Changez de mois pour voir les prochaines rencontres.", actes: [{ va: '/evenements', attend: 3000 }, { clic: /^Mois suivant/, attend: 1800 }, { clic: { css: 'main a[href*="messe-et-diner"]' }, attend: 3500 }] },
      { label: 'Réserver sa place', dit: "Ouvrez l'événement, cliquez sur S'inscrire, remplissez le formulaire, et réservez votre place. Aucun compte n'est nécessaire.", actes: [{ clic: { css: 'main a[href*="/participer/"]' }, attend: 3000 }, { tape: m('prenom'), texte: 'Solange' }, { tape: m('nom'), texte: 'Kacou' }, { tape: m('telephone'), texte: '0708091011' }, { clic: /^Je réserve ma place/, attend: 3000 }] } ] },
    { titre: 'Vérifier un certificat', dit: 'Quatrième parcours : vérifier un certificat.', etapes: [
      { label: 'Saisir le code', dit: "Un employeur, un partenaire, peut vérifier un certificat délivré par le REJCC. Il suffit de saisir le code inscrit sur le document, ou de scanner son QR code.", actes: [{ va: '/verifier', attend: 2500 }, { tape: m('saisie'), texte: 'PX5-PQS-HHT' }] },
      { label: 'Lire le résultat', dit: "Le registre officiel confirme l'authenticité, avec le nom du titulaire et la formation suivie.", actes: [{ clic: /^Vérifier$/, attend: 3500 }] } ] },
    { titre: 'Partager son parcours', dit: 'Cinquième parcours : partager son parcours avec CathoImpact.', etapes: [
      { label: 'Découvrir CathoImpact', dit: "CathoImpact raconte le parcours de jeunes catholiques engagés, pour en inspirer d'autres.", actes: [{ va: '/cathoimpact', attend: 3500 }, { vers: { re: /^COMMENT ÇA MARCHE/, tout: 1 }, marge: 140 }] },
      { label: 'Proposer le sien', dit: "Pour proposer le vôtre, choisissez votre profil, puis présentez votre activité, votre parcours, et ce qui vous inspire.", actes: [{ va: '/cathoimpact/questionnaire', attend: 2500 }, { clic: /^Je suis entrepreneur/ }, { tape: '#ci-nom', texte: 'Michel Adou' }, { js: `(async () => { const w = Livewire.all()[0].$wire; const d = ${JSON.stringify(CI)}; for (const k in d) w.set(k, d[k], false); await w.$commit(); })()`, attend: 1200 }, { tape: '#ci-parcours', texte: "J'ai repris l'atelier de mon père à vingt-deux ans. Aujourd'hui, nous formons cinq apprentis de la paroisse." }] },
      { label: 'Laisser la Communication étudier', dit: "L'équipe Communication étudie chaque récit, et vous recontacte s'il est retenu.", actes: [{ montre: /^Envoyer mon parcours/ }] } ] },
    { titre: 'Devenir partenaire', dit: 'Sixième parcours : devenir partenaire.', etapes: [
      { label: 'Présenter son organisation', dit: "Entreprise, paroisse, institution : sur la page Partenaires, présentez votre organisation et votre projet, puis envoyez la demande.", actes: [{ va: '/partenaires', attend: 3000 }, { tape: '#p-org', texte: 'Maison Espérance' }, { tape: '#p-contact', texte: 'Irène Bosson' }, { montre: /^Envoyer la demande/ }] },
      { label: 'Nous écrire', dit: "Et pour toute autre question, la page Contact est là pour vous.", actes: [{ va: '/contact', attend: 3000 }, { vers: '#c-nom' }] } ] },
  ],
};
