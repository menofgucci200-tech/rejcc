// Captures du formulaire d'adhésion, étape par étape, rempli avec un candidat fictif.
const { launch } = require('./cdp');
const OUT = __dirname + '/shots';
const DATA = { nom_complet: 'Rodrigue Kouassi', sexe: 'Homme', tranche_age: '25 à 30 ans', whatsapp: '07 07 45 12 36',
  email: 'r.kouassi.demo@exemple.test', ville: 'Abidjan', password: 'Demo-REJCC-2026', password_confirmation: 'Demo-REJCC-2026',
  diocese: "Archidiocèse d'Abidjan", paroisse: 'Ste Elisabeth (Ananeraie)', statut_actuel: ['Salarié du privé'], niveau_etudes: 'BTS',
  domaines_formation: 'Gestion commerciale', competences: ['Communication', 'Informatique'], description_competences: "Gestion commerciale et animation d'équipes.",
  a_activite: 'Oui', nom_activite: 'RK Services', secteurs_activite: ['Agroalimentaire / Transformation alimentaire'], anciennete: '1 à 2 ans',
  attentes: ['Développer mon entreprise', 'Trouver des partenaires'], formations_interet: ['Élaboration de business plan', 'Marketing digital'],
  defi_principal: 'Manque de financement', revenu_mensuel: '100 000 à 250 000 FCFA' };
const FILL = `(async () => { const w = Livewire.all()[0].$wire; const d = ${JSON.stringify(DATA)}; for (const k in d) w.set(k, d[k], false); await w.$commit(); return true; })()`;
(async () => {
  const c = await launch({ profile: process.env.SP + '/chrome-film-adh', port: 9334 });
  await c.size(1440, 900, false, 4 / 3);
  await c.go('http://127.0.0.1:8022/adhesion', 3000);
  for (let s = 0; s < 8; s++) {
    await c.ev('scrollTo(0,0)'); await c.sleep(600);
    if (s === 0) { await c.shot(`${OUT}/d_adh_0_vide.png`); await c.ev(FILL); await c.sleep(1200); }
    if (s === 7) { await c.ev(`(async()=>{const w=Livewire.all()[0].$wire; w.set('accepte_conditions', true, false); w.set('consentement_repertoire', 'oui', false); w.set('consentement_communications', 'oui', false); await w.$commit();})()`); await c.sleep(800); }
    await c.ev('scrollTo(0,0)'); await c.sleep(500);
    await c.shot(`${OUT}/d_adh_${s}.png`);
    await c.shot(`${OUT}/d_adh_${s}_full.png`, { full: true });
    const before = await c.ev('document.body.innerText.length');
    const err = await c.ev(`(async () => { const w = Livewire.all()[0].$wire; await w.call('next'); await new Promise(r => setTimeout(r, 1500));
      return [...document.querySelectorAll('.text-red-600,.text-rose-600,[class*=error]')].map(e => e.innerText).filter(Boolean).join(' | ').slice(0, 300); })()`);
    console.log('étape', s, 'erreurs:', err || '—', '|', (await c.ev('document.body.innerText')).slice(0, 120).replace(/\s+/g, ' '));
    if (s === 7) { await c.sleep(1500); await c.shot(`${OUT}/d_adh_fin.png`); console.log('envoyée'); break; }
  }
  c.close();
})().catch((e) => { console.error(e); process.exit(1); });
