// Captures fixes : site public, espace membre (ordinateur et mobile), back-office.
const { launch } = require('./cdp'); const { login } = require('./login');
const OUT = __dirname + '/shots', SP = process.env.SP, S = 'http://127.0.0.1:8022', D = 'http://127.0.0.1:8031';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const clickText = (c, re) => c.ev(`(() => { const el = [...document.querySelectorAll('button,a,[role=button]')].find(e => ${re}.test(e.innerText||e.getAttribute('aria-label')||'') && e.offsetParent !== null); if (el) { el.click(); return true; } return false; })()`);
const top = (c) => c.ev('(window.__lenis ? window.__lenis.scrollTo(0,{immediate:true}) : scrollTo(0,0))');
(async () => {
  const want = (k) => !ONLY || ONLY.includes(k);
  if (want('site')) {
    const c = await launch({ profile: SP + '/chrome-film-site', port: 9335 });
    await c.size(1440, 900, false, 4 / 3);
    for (const [n, u] of [['evenements', '/evenements'], ['actualites', '/actualites'], ['projets', '/projets'], ['emplois', '/emplois'], ['verifier', '/verifier'],
      ['cathoimpact', '/cathoimpact'], ['domaines', '/domaines'], ['apropos', '/a-propos'], ['connexion', '/connexion'], ['suivi', '/suivre-ma-candidature']]) {
      await c.go(S + u, 3500); await c.shot(`${OUT}/d_site_${n}.png`);
    }
    // Suivi de la candidature envoyée par le film
    await c.ev(`(async()=>{const w=Livewire.all()[0].$wire; const k=Object.keys(w.__instance?.canonical||{}).find(x=>/mail/i.test(x))||'email'; w.set(k,'r.kouassi.demo@exemple.test',false); await w.$commit(); const b=[...document.querySelectorAll('button')].find(b=>/suivre|vérifier|rechercher|voir/i.test(b.innerText)); if(b) b.click(); })()`);
    await c.sleep(3000); await c.ev('(window.__lenis ? window.__lenis.scrollTo(330,{immediate:true,force:true}) : scrollTo(0,330))'); await c.sleep(800); await c.shot(`${OUT}/d_site_suivi_resultat.png`);
    c.close();
  }
  if (want('membre')) {
    const c = await launch({ profile: SP + '/chrome-film-m', port: 9336 });
    await c.size(1440, 900, false, 4 / 3);
    await login(c, 'dash.membre@rejcc.test');
    const pages = [['accueil', ''], ['carte', '/carte'], ['annuaire', '/annuaire'], ['groupes', '/groupes'], ['messagerie', '/messagerie'],
      ['formations', '/formations'], ['catalogue', '/catalogue'], ['parcours', '/parcours'], ['certificats', '/certificats'], ['mentorat', '/mentorat'], ['evenements', '/evenements'],
      ['marketplace', '/marketplace'], ['emplois', '/emplois'], ['projets', '/projets'], ['communaute', '/communaute'], ['notifications', '/notifications'], ['formation1', '/formations/3']];
    for (const [n, u] of pages) {
      await c.go(S + '/espace-membre' + u, 3000); await c.shot(`${OUT}/d_m_${n}.png`);
      if (['accueil', 'annuaire'].includes(n)) await c.shot(`${OUT}/d_m_${n}_full.png`, { full: true });
      if (n === 'messagerie') { await clickText(c, /Fatou Bamba/); await c.sleep(2500); await c.shot(`${OUT}/d_m_messagerie_fil.png`); }
      if (n === 'carte') { await clickText(c, /Présenter ma carte/); await c.sleep(2500); await c.shot(`${OUT}/d_m_carte_presenter.png`); }
    }
    c.close();
  }
  if (want('mobile')) {
    const c = await launch({ profile: SP + '/chrome-film-mob', port: 9337 });
    await c.size(390, 844, true, 2);
    await c.go(S + '/', 6000); await c.shot(`${OUT}/p_site_accueil.png`);
    await login(c, 'dash.membre@rejcc.test');
    for (const [n, u] of [['accueil', '?source=application'], ['carte', '/carte'], ['messagerie', '/messagerie'], ['evenements', '/evenements'], ['notifications', '/notifications'], ['formations', '/formations']]) {
      await c.go(S + '/espace-membre' + u, 3000); await c.shot(`${OUT}/p_m_${n}.png`);
    }
    await c.go(S + '/espace-membre/carte', 3000); await clickText(c, /Présenter ma carte/); await c.sleep(2500); await c.shot(`${OUT}/p_m_carte_presenter.png`);
    c.close();
  }
  if (want('admin')) {
    const c = await launch({ profile: SP + '/chrome-film-adm', port: 9338 });
    await c.size(1440, 900, false, 4 / 3);
    console.log('admin :', await login(c, 'dash.admin@rejcc.test', D, '/'));
    await c.shot(`${OUT}/d_adm_accueil.png`);
    for (const n of ['adhesions', 'membres', 'evenements', 'formations', 'contenu', 'marketplace', 'communication/statistiques']) {
      await c.go(D + '/admin/' + n, 3000); await c.shot(`${OUT}/d_adm_${n.replace('/', '_')}.png`);
    }
    c.close();
  }
})().catch((e) => { console.error(e); process.exit(1); });
