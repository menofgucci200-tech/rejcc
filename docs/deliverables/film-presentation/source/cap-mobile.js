// Captures de la version verticale (téléphone 390 × 700, ×3) : shots/v_*.jpg ; défilements : $SP/rec_vdash (celui de l'accueil : rec.js vhome)
const { launch } = require('./cdp'); const { login } = require('./login'); const fs = require('fs');
const OUT = __dirname + '/shots', SP = process.env.SP, S = 'http://127.0.0.1:8022', D = 'http://127.0.0.1:8031';
const MAIL = 'rodrigue.kouassi@exemple.ci';
const DATA = { nom_complet: 'Rodrigue Kouassi', sexe: 'Homme', tranche_age: '25 à 30 ans', whatsapp: '07 07 45 12 36', email: MAIL, ville: 'Abidjan', password: 'Demo-REJCC-2026', password_confirmation: 'Demo-REJCC-2026',
  diocese: "Archidiocèse d'Abidjan", paroisse: 'Ste Elisabeth (Ananeraie)', statut_actuel: ['Salarié du privé'], niveau_etudes: 'BTS', domaines_formation: 'Gestion commerciale', competences: ['Communication', 'Informatique'], description_competences: "Gestion commerciale et animation d'équipes.",
  a_activite: 'Oui', nom_activite: 'RK Services', secteurs_activite: ['Agroalimentaire / Transformation alimentaire'], anciennete: '1 à 2 ans', attentes: ['Développer mon entreprise', 'Trouver des partenaires'], formations_interet: ['Élaboration de business plan', 'Marketing digital'], defi_principal: 'Manque de financement', revenu_mensuel: '100 000 à 250 000 FCFA' };
const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clic = (c, re) => c.ev(`(() => { const e = [...document.querySelectorAll('button,a')].find((e) => ${re}.test(e.innerText || '') && e.offsetParent !== null); if (e) e.click(); return !!e; })()`);
const y = (c, v) => c.ev(`(window.__lenis ? window.__lenis.scrollTo(${v},{immediate:true,force:true}) : scrollTo({top:${v},behavior:'instant'}))`);
(async () => {
  let n = 0; const ouvre = async (id) => { const c = await launch({ profile: `${SP}/chrome-cv-${id}`, port: 9300 + n++ }); await c.size(390, 700, true, 3); return c; };
  const photo = (c, f, o = {}) => c.shot(`${OUT}/v_${f}.jpg`, { type: 'jpeg', quality: 86, ...o });
  const defile = async (c, nom, dur, cles) => { const o = `${SP}/rec_v${nom}`; fs.rmSync(o, { recursive: true, force: true }); fs.mkdirSync(o, { recursive: true });
    for (let i = 0; i < dur * 30; i++) { const t = i / 30; let v = cles[cles.length - 1][1]; for (let k = 0; k < cles.length - 1; k++) if (t <= cles[k + 1][0]) { v = cles[k][1] + (cles[k + 1][1] - cles[k][1]) * io((t - cles[k][0]) / (cles[k + 1][0] - cles[k][0])); break; }
      await y(c, Math.round(v)); await c.sleep(25); await c.shot(`${o}/f${String(i).padStart(4, '0')}.jpg`, { type: 'jpeg', quality: 86 }); } };
  const c = await ouvre('site');
  await c.go(S + '/', 3900); await photo(c, 'home'); await y(c, 250); await c.sleep(600); await photo(c, 'home_bas');
  for (const [f, u, d] of [['evenements', '/evenements', 420], ['actualites', '/actualites', 360], ['projets', '/projets', 360], ['emplois', '/emplois', 360], ['connexion', '/connexion', 330]]) { await c.go(S + u, 3000); await y(c, d); await c.sleep(1200); await photo(c, f); }
  await c.go(S + '/verifier/PX5-PQS-HHT', 3500); await y(c, 250); await c.sleep(900); await photo(c, 'verifier');
  await c.go(S + '/adhesion', 3000);
  for (let s = 0; s < 8; s++) {
    if (s === 0) { await c.ev(`(async () => { const w = Livewire.all()[0].$wire; const d = ${JSON.stringify(DATA)}; for (const k in d) w.set(k, d[k], false); await w.$commit(); })()`); await c.sleep(1000); }
    if (s === 7) { await c.ev(`(async () => { const w = Livewire.all()[0].$wire; w.set('accepte_conditions', true, false); w.set('consentement_repertoire', 'oui', false); w.set('consentement_communications', 'oui', false); await w.$commit(); })()`); await c.sleep(800); }
    await c.ev('scrollTo(0,0)'); await c.sleep(500); await photo(c, 'adh_' + s, { full: s === 7 });
    await c.ev(`(async () => { const w = Livewire.all()[0].$wire; await w.call('next'); await new Promise((r) => setTimeout(r, 1500)); })()`);
  }
  await c.sleep(1500); await photo(c, 'adh_fin');
  await c.go(S + '/suivre-ma-candidature', 3000); await c.ev(`(async () => { const w = Livewire.all()[0].$wire; const k = Object.keys(w.__instance?.canonical || {}).find((x) => /mail/i.test(x)) || 'email'; w.set(k, '${MAIL}', false); await w.$commit(); })()`); await clic(c, '/^\\s*vérifier/i'); await c.sleep(2500); await y(c, 380); await c.sleep(800); await photo(c, 'suivi'); c.close();
  const m = await ouvre('membre'); await login(m, 'dash.membre@rejcc.test'); const E = S + '/espace-membre';
  await m.go(E, 3000); await photo(m, 'm_accueil'); await defile(m, 'dash', 8, [[0, 0], [2.2, 0], [6.5, 620], [8, 620]]);
  for (const [f, u, d] of [['carte', '/carte', 0], ['annuaire', '/annuaire', 330], ['groupes', '/groupes', 120], ['formation', '/formations/3', 0], ['parcours', '/parcours', 0], ['certificats', '/certificats', 0], ['mentorat', '/mentorat', 330], ['evenements', '/evenements', 60], ['projets', '/projets', 330], ['emplois', '/emplois', 330], ['marketplace', '/marketplace', 330], ['notifications', '/notifications', 0]]) {
    await m.go(E + u, 2600); if (d) { await y(m, d); await m.sleep(600); } await photo(m, 'm_' + f); if (f === 'carte') { await clic(m, '/Présenter ma carte/'); await m.sleep(2200); await photo(m, 'm_qr'); } }
  await m.go(E + '/messagerie', 2600); await clic(m, '/Fatou Bamba/'); await m.sleep(2200); await photo(m, 'm_messagerie'); m.close();
  const a = await ouvre('admin'); await login(a, 'dash.admin@rejcc.test', D, '/'); await a.sleep(1500); await photo(a, 'a_accueil');
  for (const [f, u] of [['adhesions', '/admin/adhesions'], ['evenements', '/admin/evenements'], ['statistiques', '/admin/communication/statistiques']]) { await a.go(D + u, 2800); await photo(a, 'a_' + f); }
  a.close(); console.log('captures verticales : ok'); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
