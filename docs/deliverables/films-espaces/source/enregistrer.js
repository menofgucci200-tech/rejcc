// Joue les parcours d'un espace dans la plateforme locale (base de démonstration rejcc_film) et enregistre
// chaque geste : image avant/après, zone visée, adresse.  node --experimental-websocket enregistrer.js <espace> [n° de parcours…]
const FP = __dirname + '/../../film-presentation/source';
const { launch } = require(FP + '/cdp'); const { login } = require(FP + '/login');
const fs = require('fs'); const { execSync } = require('child_process');
const SP = process.env.SP; const slug = process.argv[2]; const seuls = process.argv.slice(3).map(Number);
const X = require('./espaces/' + slug + '.js');
// MOBILE=1 : version verticale (écran 390 × 700). Dans un parcours, `v` remplace un acte sur téléphone ([] pour le sauter).
const V = !!process.env.MOBILE;
const BASES = { site: 'http://127.0.0.1:8022', dashboard: 'http://127.0.0.1:8031' };
const OUT = `${SP}/espaces/${slug}${V ? '-v' : ''}`; fs.mkdirSync(OUT, { recursive: true });
const spec = (s) => JSON.stringify(s instanceof RegExp ? { re: s.source } : typeof s === 'string' ? { css: s } : { ...s, re: s.re && s.re.source, dans: s.dans && (s.dans instanceof RegExp ? s.dans.source : s.dans), dansRe: s.dans instanceof RegExp });
// Recherche d'un élément visible : sélecteur CSS, champ Livewire ({ model }), ou texte (expression régulière).
const OUTIL = `window.__t = (q) => { const vis = (e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && c.display !== 'none' && (!e.checkVisibility || e.checkVisibility({ checkOpacity: true })); };
  const tx = (e) => (e.innerText || e.getAttribute('aria-label') || e.placeholder || e.title || '').replace(/\\s+/g, ' ').trim();
  let racine = document; if (q.dans) { racine = q.dansRe ? [...document.querySelectorAll('article,li,tr,section,form,div')].filter((e) => vis(e) && new RegExp(q.dans, 'i').test(tx(e)) && e.querySelector('button,a,input')).sort((a, b) => a.innerText.length - b.innerText.length).find((e) => !q.re || [...e.querySelectorAll('a,button,label,summary,[role=button]')].some((x) => new RegExp(q.re, 'i').test(tx(x)))) : document.querySelector(q.dans); if (!racine) return null; }
  let l; if (q.css) l = [...racine.querySelectorAll(q.css)];
  else if (q.model) l = [...racine.querySelectorAll('input,select,textarea')].filter((e) => [...e.attributes].some((a) => a.name.startsWith('wire:model') && a.value === q.model) && (q.value === undefined || e.value === q.value));
  else { const R = new RegExp(q.re, 'i'); l = [...racine.querySelectorAll(q.tout ? 'h1,h2,h3,h4,p,span,div,section,li,td,a,button,label,article' : 'a,button,label,summary,[role=button],[role=tab]')].filter((e) => R.test(tx(e)) || R.test(e.getAttribute('aria-label') || '')); if (q.tout) l.sort((a, b) => tx(a).length - tx(b).length); }
  l = l.filter((e) => vis(e) || (e.type === 'checkbox' || e.type === 'radio')); let e = l[q.n || 0] || null; if (e && (e.type === 'checkbox' || e.type === 'radio') && !vis(e)) e = e.closest('label') || e; if (e && q.parent) for (let i = 0; i < q.parent; i++) e = e.parentElement; return e; };
setInterval(() => document.querySelectorAll('input[type=email][disabled]').forEach((e) => { e.value = 'koffi.kouassi@exemple.ci'; }), 60);
setInterval(() => document.querySelectorAll('[placeholder*="127.0.0.1"]').forEach((e) => { e.placeholder = e.placeholder.replace(/http:..127.0.0.1:\\d+/, 'https://rejcc.org'); }), 60);
setInterval(() => { const w = document.createTreeWalker(document.body || document, 4); while (w.nextNode()) { const n = w.currentNode; if (/@rejcc\\.test/.test(n.textContent)) n.textContent = n.textContent.replace('dash.membre@rejcc.test', 'koffi.kouassi@exemple.ci').replace(/dash\\.(\\w+)@rejcc\\.test/, '$1@exemple.ci'); } }, 80);
{ const f = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { return f.call(this, String(t).replace(/127\\.0\\.0\\.1(:\\d+)?/g, 'rejcc.org'), ...a); }; }
setInterval(() => document.querySelectorAll('input:not([type=email]),textarea').forEach((e) => { const v = (e.value || '').replace(/127\\.0\\.0\\.1(:\\d+)?/g, 'rejcc.org').replace(/dash\\.(\\w+)@rejcc\\.test/, '$1@exemple.ci'); if (e.type !== 'file' && e.type !== 'password' && v !== e.value) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } }), 150);
window.__r = (q) => { const e = window.__t(q); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
window.__s = (q, marge) => { const e = window.__t(q); if (!e) return null; { const b = e.getBoundingClientRect(); let h = e.parentElement; if (b.width < innerWidth && (b.left < 4 || b.right > innerWidth - 4)) { while (h && !(h.scrollWidth > h.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(h).overflowX))) h = h.parentElement; if (h) h.scrollLeft += b.left - (innerWidth - b.width) / 2; } } const r = e.getBoundingClientRect(); const H = innerHeight; if (marge === undefined && r.top > 96 && r.bottom < H - (innerWidth < 500 ? 100 : 70)) return null;
  let p = e.parentElement; while (p && p !== document.body && p !== document.documentElement && !(p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
  const fen = !p || p === document.body || p === document.documentElement; window.__p = fen ? null : p; const de = fen ? scrollY : p.scrollTop; const box = fen ? { top: 0, h: H } : { top: p.getBoundingClientRect().top, h: p.clientHeight };
  const max = fen ? document.documentElement.scrollHeight - H : p.scrollHeight - p.clientHeight; const vise = r.height > box.h * 0.7 ? 110 : (box.h - r.height) / 2; const a = Math.max(0, Math.min(max, de + r.top - box.top - (marge === undefined ? vise : marge))); return { de, a }; };
window.__d = (y) => { if (window.__p) window.__p.scrollTop = y; else if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo({ top: y, behavior: 'instant' }); };`;
const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
(async () => {
  if (X.base_neuve !== false) execSync(`${SP}/restaurer.sh`, { stdio: 'inherit' });
  const prec = fs.existsSync(OUT + '/actes.json') ? JSON.parse(fs.readFileSync(OUT + '/actes.json')) : [];
  const base = BASES[X.base]; const navs = {}; const tout = []; let pb = 0;
  for (let p = 0; p < X.parcours.length; p++) {
    const pa = V ? { ...X.parcours[p], mobile: true } : X.parcours[p];
    if (seuls.length && !seuls.includes(p + 1)) { tout.push(prec[p]); continue; }
    for (const f of fs.readdirSync(OUT)) if (f.startsWith(`p${p}_`)) fs.unlinkSync(`${OUT}/${f}`);
    const compte = pa.compte === undefined ? X.compte : pa.compte; const cle = (pa.mobile ? 'm' : 'o') + compte;
    if (!navs[cle]) { const c = navs[cle] = await launch({ profile: `${SP}/chrome-esp-${slug}-${cle.replace(/\W/g, '')}-${Date.now()}`, port: 9500 + (process.pid * 7 + Object.keys(navs).length) % 400 });
      await c.send('Page.addScriptToEvaluateOnNewDocument', { source: OUTIL + ';addEventListener("click",(e)=>{const a=e.target.closest&&e.target.closest("a[target]");if(a)a.removeAttribute("target")},true);window.confirm=()=>true;' });
      if (pa.mobile) await c.size(390, V ? 700 : 844, true, V ? 3 : 2); else await c.size(1440, 900, false, 2);
      if (compte && !pa.connexion) { const u = await login(c, compte, base, X.base === 'dashboard' ? '/' : '/connexion'); if (/connexion/.test(u)) throw new Error('connexion refusée'); } }
    const c = navs[cle]; let k = 0; const etapes = [];
    const photo = async () => { const f = `p${p}_${String(k++).padStart(4, '0')}.jpg`; await c.shot(`${OUT}/${f}`, { type: 'jpeg', quality: 84 }); return f; };
    const url = () => c.ev('location.pathname + location.search');
    const defile = async (q, marge) => { const d = await c.ev(`__s(${q}${marge === undefined ? '' : ',' + marge})`); if (!d || Math.abs(d.a - d.de) < 12) return null; const fr = []; const N = 18;
      for (let i = 1; i <= N; i++) { await c.ev(`__d(${d.de + (d.a - d.de) * io(i / N)})`); await c.sleep(i === N ? 350 : 20); fr.push(await photo()); } return { t: 'defile', imgs: fr, url: await url() }; };
    for (const [ie, et] of pa.etapes.entries()) {
      const actes = [];
      for (const o of (et.actes || []).flatMap((x) => (V && x.v !== undefined ? x.v : x))) {
        try {
          if (o.js) { await c.ev(o.js); await c.sleep(o.attend || 500); if (o.photo) actes.push({ t: 'page', img: await photo(), url: await url() }); continue; }
          if (o.va !== undefined) { await c.go((o.va.startsWith('http') ? '' : base) + o.va, o.attend || 2200); actes.push({ t: 'page', img: await photo(), url: await url() }); continue; }
          if (o.attend && Object.keys(o).length === 1) { await c.sleep(o.attend); actes.push({ t: 'page', img: await photo(), url: await url() }); continue; }
          if (o.connecte) { // adresse fictive à l'image, vrai compte de démonstration au moment du clic
            const ch = (sel, v) => c.ev(`(()=>{const e=document.querySelector('${sel}');const d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');d.set.call(e,${JSON.stringify(v)});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
            const E = 'input[type=email]', M = 'input[type=password]'; const d = await defile(spec({ css: 'form button[type=submit]' })); if (d) actes.push(d);
            let avant = await photo(), imgs = []; for (const n of [.35, .7, 1]) { await ch(E, o.connecte.slice(0, Math.ceil(o.connecte.length * n))); imgs.push(await photo()); } actes.push({ t: 'saisie', r: await c.ev(`__r(${spec(E)})`), avant, imgs, url: await url() });
            avant = imgs[2]; imgs = []; for (const n of [4, 8, 12]) { await ch(M, 'x'.repeat(n)); imgs.push(await photo()); } actes.push({ t: 'saisie', r: await c.ev(`__r(${spec(M)})`), avant, imgs, url: await url() });
            const PW = (fs.readFileSync(FP + '/../../../../.work/passation/comptes-locaux.txt', 'utf8').match(/mot de passe\s*:?\s*(\S+)/i) || [])[1];
            const B = spec({ css: 'form button[type=submit]' }); const r = await c.ev(`__r(${B})`), u0 = await url(); await ch(E, compte); await ch(M, PW); await c.ev(`__t(${B}).click()`); await c.sleep(5000);
            actes.push({ t: 'clic', r, avant: imgs[2], img: await photo(), url0: u0, url: await url() }); continue; }
          if (o.secret) { await c.ev(`(()=>{const e=__t(${spec(o.secret)});e.value='••••••••••••';})()`); const r = await c.ev(`__r(${spec(o.secret)})`); actes.push({ t: 'saisie', r, imgs: [await photo()], url: await url() }); continue; }
          const cible = o.clic || o.tape || o.choisit || o.montre || o.vers; const q = spec(cible);
          const rr = await c.ev(`__r(${q})`); if (!rr) throw new Error('introuvable : ' + q);
          const d = await defile(q, o.marge); if (d) actes.push(d);
          if (o.vers) continue;
          const r = await c.ev(`__r(${q})`); const u0 = await url();
          if (o.montre) { actes.push({ t: 'montre', r, img: await photo(), url: u0, z: o.z }); continue; }
          if (o.clic) {
            const avant = await photo(); const x = r.x + Math.min(r.w / 2, o.gauche ? 20 : 1e9), y = r.y + r.h / 2;
            await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }); await c.sleep(120);
            if (o.direct) await c.ev(`__t(${q}).click()`); else { await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); }
            await c.sleep(o.attend || 2000); await c.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 2, y: V ? 690 : 899 }); await c.sleep(150);
            const img = await photo(); actes.push({ t: 'clic', r: { ...r, w: x - r.x < r.w / 2 - 1 ? 40 : r.w }, avant, img, url0: u0, url: await url(), z: o.z }); continue;
          }
          if (o.choisit) { const avant = await photo(); await c.ev(`(()=>{const e=__t(${q});const op=[...e.options].find(x=>x.value===${JSON.stringify(String(o.val))}||new RegExp(${JSON.stringify(String(o.val))},'i').test(x.text));if(!op)throw new Error('option absente : '+[...e.options].map(x=>x.text).join(','));e.value=op.value;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));})()`); await c.sleep(o.attend || 900); actes.push({ t: 'clic', r, avant, img: await photo(), url0: u0, url: u0 }); continue; }
          if (o.tape) { const T = o.texte; const direct = await c.ev(`/date|time|number|color/.test(__t(${q}).type)`); const N = direct ? 1 : Math.min(6, Math.max(2, Math.ceil(T.length / 8))); const avant = await photo(); const imgs = [];
            await c.ev(`__t(${q}).focus({preventScroll:true})`);
            for (let i = 1; i <= N; i++) { const v = T.slice(0, Math.ceil(T.length * i / N)); await c.ev(`(()=>{const e=__t(${q});const d=Object.getOwnPropertyDescriptor(e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype,'value');d.set.call(e,${JSON.stringify(v)});e.dispatchEvent(new Event('input',{bubbles:true}));${i === N ? "e.dispatchEvent(new Event('change',{bubbles:true}));" : ''}})()`); await c.sleep(i === N ? (o.attend || 700) : 60); imgs.push(await photo()); }
            actes.push({ t: 'saisie', r, avant, imgs, url: u0, z: o.z }); continue; }
        } catch (e) { pb++; console.log(`!! parcours ${p + 1} étape ${ie + 1} :`, e.message.slice(0, 400)); actes.push({ t: 'page', img: await photo(), url: await url(), err: 1 }); }
      }
      etapes.push(actes);
    }
    tout.push({ mobile: !!pa.mobile, etapes }); fs.writeFileSync(OUT + '/actes.json', JSON.stringify(tout)); console.log('parcours', p + 1, pa.titre, ':', k, 'images');
  }
  fs.writeFileSync(OUT + '/actes.json', JSON.stringify(tout));
  Object.values(navs).forEach((c) => c.close()); console.log(pb ? pb + ' problème(s)' : 'tout est bon'); process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
