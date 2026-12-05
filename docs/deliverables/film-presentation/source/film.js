// REJCC — film de présentation de la plateforme (conférence de presse).
// Tout est fonction du temps : window.renderAt(t) (promesse, attend le décodage des images).
// Le calage suit la voix off : cues.js (généré par voix.py à partir de script.json).
const Q = new URLSearchParams(location.search);
const REC = Q.get('rec') || '/private/tmp/claude-501/-Users-lkmdigital-Documents-Projets-REJCC/7e6f4d0a-63c5-42eb-9b72-1805d4980ced/scratchpad';
const CU = window.CUES.cues, END = window.CUES.end, FPS = 30;
const cs = (i) => CU[i].start, ce = (i) => CU[i].end;
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, p) => a + (b - a) * p;
const E = {
  out: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  in: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out3: (t) => 1 - Math.pow(1 - t, 3),
  back: (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2),
};
const P = (t, a, d, e = E.out) => e(clamp((t - a) / d));
const H = (html, parent) => { const d = document.createElement('div'); d.innerHTML = html.trim(); const el = d.firstChild; parent.appendChild(el); return el; };
const stage = $('#stage');
const pending = [];
const setSrc = (img, src) => { if (img.getAttribute('src') !== src) { img.setAttribute('src', src); pending.push(img.decode().catch(() => {})); } };

/* ---------- Briques ---------- */
const scenes = [];
function scene(a, b, cls, build, render) { const el = H(`<div class="scene ${cls}"></div>`, stage); const s = { a, b, el, ...build(el) }; s.render = (t) => render.call(s, t); scenes.push(s); return s; }
const vis = (t, a, b, dIn = 0.6, dOut = 0.45) => clamp(P(t, a, dIn, E.out3) * (1 - P(t, b - dOut, dOut, E.io)));

function browser(parent, { x, y, w, src, url = 'rejcc.site', ratio = 1200 / 1920, z = 1 }) {
  const h = Math.round(w * ratio);
  const el = H(`<div class="browser" style="left:${x}px;top:${y}px;width:${w}px;z-index:${z}"><div class="bar"><i></i><i></i><i></i><div class="url">🔒 ${url}</div></div><div class="view" style="height:${h}px"><img alt=""></div></div>`, parent);
  const img = $('img', el); if (src) setSrc(img, src);
  return { el, img, w, h, url: $('.url', el) };
}
function phone(parent, { x, y, w = 300, src, z = 1 }) {
  const h = Math.round(w * 1688 / 780);
  const el = H(`<div class="phone" style="left:${x}px;top:${y}px;z-index:${z}"><div class="island"></div><div class="view" style="width:${w}px;height:${h}px"><img alt=""></div></div>`, parent);
  const img = $('img', el); if (src) setSrc(img, src);
  return { el, img, w, h };
}
// Apparition d'un appareil : glisse depuis le bas, léger zoom ; sortie vers le haut
function devIn(d, t, a, b = Infinity, { dy = 120, rot = 0, s0 = 0.94 } = {}) {
  const p = P(t, a, 0.9), q = P(t, b - 0.5, 0.5, E.in);
  d.el.style.opacity = clamp(p * 1.6) * (1 - q);
  d.el.style.transform = `translateY(${(1 - p) * dy - q * 60}px) scale(${lerp(s0, 1, p) - q * 0.03}) rotate(${(1 - p) * rot}deg)`;
}
// Défilement d'une capture dans un appareil (en pixels de la capture : largeur 1920 ou 780)
function scrollImg(d, y, base = 1920, zoom = 1, x = 0) { const k = d.w / base; d.img.style.transform = `translate(${-x * k}px, ${-y * k * zoom}px) scale(${zoom})`; }
function titleBlock(parent, { x, y, w = 700, kicker, lines, body, size = 96, color = '#fff' }) {
  const el = H(`<div class="abs" style="left:${x}px;top:${y}px;width:${w}px;color:${color}"></div>`, parent);
  const k = kicker ? H(`<div class="kicker"><i></i><span class="mask"><span>${kicker}</span></span></div>`, el) : null;
  const a = H(`<div class="anton" style="font-size:${size}px;margin-top:${kicker ? 26 : 0}px"></div>`, el);
  const ls = lines.map((l) => H(`<span class="mask"><span>${l}</span></span>`, a).firstChild);
  const b = body ? H(`<p class="body" style="margin-top:26px;opacity:.82">${body}</p>`, el) : null;
  return { el, rule: k && $('i', k), k: k && $('.mask > span', k), ls, b };
}
function titleAnim(tb, t, a, b = Infinity) {
  const out = P(t, b - 0.5, 0.5, E.io);
  if (tb.rule) tb.rule.style.transform = `scaleX(${P(t, a, 0.7, E.io) * (1 - out)})`;
  if (tb.k) tb.k.style.transform = `translateY(${(1 - P(t, a + 0.1, 0.8)) * 120 + out * 120}%)`;
  tb.ls.forEach((l, i) => (l.style.transform = `translateY(${(1 - P(t, a + 0.2 + i * 0.12, 0.9)) * 120 + P(t, b - 0.5 + i * 0.04, 0.5, E.io) * 120}%)`));
  if (tb.b) { tb.b.style.opacity = 0.82 * P(t, a + 0.6, 0.8) * (1 - out); tb.b.style.transform = `translateY(${(1 - P(t, a + 0.6, 0.8)) * 24}px)`; }
}
const pop = (el, t, a, b = Infinity) => { const p = P(t, a, 0.6, E.back), q = P(t, b - 0.35, 0.35, E.io); el.style.opacity = clamp(p * 1.5) * (1 - q); el.style.transform = `scale(${0.7 + 0.3 * p})`; };
const fade = (el, t, a, b = Infinity, dy = 24) => { const p = P(t, a, 0.7), q = P(t, b - 0.4, 0.4, E.io); el.style.opacity = p * (1 - q); el.style.transform = `translateY(${(1 - p) * dy}px)`; };
const recFrame = (dir, t, t0, n) => `${REC}/rec_${dir}/f${String(clamp(Math.floor((t - t0) * FPS), 0, n - 1)).padStart(4, '0')}.jpg`;
const shot = (n) => `shots/${n}.png`;

/* ---------- Curseur ---------- */
const cursor = H(`<svg id="cursor" viewBox="0 0 24 24"><path d="M4 2 L4 19 L8.6 14.8 L11.6 21.4 L14.4 20.1 L11.5 13.7 L17.6 13.4 Z" fill="#fff" stroke="#031d59" stroke-width="1.4" stroke-linejoin="round"/></svg>`, stage);
const ripple = H('<div id="ripple"></div>', stage);
const tracks = [];
function renderCursor(t) {
  const tr = tracks.find((k) => t >= k.a && t < k.b);
  if (!tr) { cursor.style.visibility = ripple.style.visibility = 'hidden'; return; }
  const k = tr.keys; let x = k[0][1], y = k[0][2];
  for (let i = 0; i < k.length - 1; i++) if (t >= k[i][0]) { const p = E.io(clamp((t - k[i][0]) / (k[i + 1][0] - k[i][0]))); x = lerp(k[i][1], k[i + 1][1], p); y = lerp(k[i][2], k[i + 1][2], p); }
  const op = vis(t, tr.a, tr.b, 0.3, 0.3);
  const c = tr.clicks.find((c) => t >= c && t < c + 0.6); const press = tr.clicks.some((c) => t >= c && t < c + 0.18);
  cursor.style.visibility = 'visible'; cursor.style.opacity = op;
  cursor.style.transform = `translate(${x - 6}px, ${y - 4}px) scale(${press ? 0.86 : 1})`;
  if (c) { const p = (t - c) / 0.6; ripple.style.visibility = 'visible'; ripple.style.left = x + 'px'; ripple.style.top = y + 'px'; ripple.style.opacity = 1 - p; ripple.style.transform = `scale(${1 + p * 3})`; }
  else ripple.style.visibility = 'hidden';
}

/* ---------- HUD ---------- */
const hud = H(`<div id="hud"><div class="brand"><img src="brand/rejcc-monogram-white.svg" alt=""><span>REJCC · La plateforme</span></div>
  <div class="chap"><span>Interfaces</span><span>Site</span><span>Adhésion</span><span>Espace membre</span><span>Back-office</span></div><div class="bar"></div></div>`, stage);
const chapSpans = [...hud.querySelectorAll('.chap span')];

/* =====================================================================
   Repères de temps, tirés de la voix off
   ===================================================================== */
const T = {
  s1: cs(2) - 0.5, s2: cs(4) - 0.6, s2b: cs(6) - 0.2, s3: cs(7) - 0.5, s4: cs(13) - 0.6, s5: cs(19) - 0.6, s6: cs(20) - 0.7,
};
T.end = END;

/* ---------- 0. Ouverture ---------- */
scene(0, T.s1, 'bg-navy', (el) => {
  const mono = H(`<img class="abs" src="brand/rejcc-monogram-white.svg" style="left:50%;top:50%;height:300px;margin:-150px 0 0 -100px;opacity:0" alt="">`, el);
  const words = ['La foi.', "L'innovation.", "L'entrepreneuriat."].map((w, i) =>
    H(`<div class="abs anton" style="left:0;right:0;top:${330 + i * 150}px;text-align:center;font-size:140px"><span class="mask"><span>${w.replace(/\.$/, '<span class="red">.</span>')}</span></span></div>`, el).querySelector('.mask > span'));
  const logo = H(`<img class="abs" src="brand/rejcc-logo-white.svg" style="left:50%;top:170px;height:330px;transform:translateX(-50%);opacity:0" alt="">`, el);
  const k = H(`<div class="abs kicker" style="left:0;right:0;top:560px;justify-content:center;opacity:0"><i></i><span>La nouvelle plateforme</span><i style="transform-origin:right"></i></div>`, el);
  const nm = H(`<div class="abs anton" style="left:0;right:0;top:620px;text-align:center;font-size:66px;line-height:1.08;opacity:0">Réseau Entrepreneurial<br>des Jeunes <span class="caslon azure" style="font-size:74px">Chrétiens Catholiques</span></div>`, el);
  return { mono, words, logo, k, nm };
}, function (t) {
  const w0 = cs(0);
  this.mono.style.opacity = 0.08 * P(t, 0, 1.2) * (1 - P(t, cs(1) - 0.6, 0.6));
  this.mono.style.transform = `scale(${3.2 - P(t, 0, 6, E.out3) * 0.6})`;
  const marks = [w0 - 0.1, w0 + 1.05, w0 + 2.0];
  this.words.forEach((w, i) => (w.style.transform = `translateY(${(1 - P(t, marks[i], 0.8)) * 120 + P(t, cs(1) - 0.7 + i * 0.05, 0.55, E.io) * -120}%)`));
  const a = cs(1) - 0.2;
  this.logo.style.opacity = P(t, a, 1, E.out3) * (1 - P(t, T.s1 - 0.5, 0.5));
  this.logo.style.transform = `translateX(-50%) scale(${lerp(0.86, 1, P(t, a, 1.6, E.out3))})`;
  fade(this.k, t, a + 0.7, T.s1); fade(this.nm, t, a + 1.0, T.s1, 30);
});

/* ---------- 1. Trois interfaces ---------- */
scene(T.s1, T.s2, 'bg-navy', (el) => {
  const tb = titleBlock(el, { x: 120, y: 150, w: 1400, kicker: 'Une seule plateforme', lines: ['Trois <span class="caslon azure">interfaces.</span>'], size: 120 });
  const c3 = cs(3), d3 = ce(3) - c3;
  const marks = [c3 - 0.2, c3 + d3 * 0.3, c3 + d3 * 0.72];
  const b1 = browser(el, { x: 110, y: 470, w: 700, src: shot('d_site_home'), url: 'rejcc.site' });
  const p1 = phone(el, { x: 1000, y: 380, w: 250, src: shot('p_m_accueil'), z: 3 });
  const b2 = browser(el, { x: 860, y: 520, w: 560, src: shot('d_m_accueil'), url: 'rejcc.site/espace-membre', z: 2 });
  const b3 = browser(el, { x: 1300, y: 470, w: 520, src: shot('d_adm_accueil'), url: 'admin.rejcc.site', z: 1 });
  const lab = (x, y, n, a, b) => H(`<div class="abs" style="left:${x}px;top:${y}px;width:420px"><div class="num">${n}</div><div style="font-weight:800;font-size:30px;margin-top:4px">${a}</div><div style="font-size:21px;opacity:.7;margin-top:4px">${b}</div></div>`, el);
  const l1 = lab(130, 930, '01', 'Le site public', 'Découvrir le réseau');
  const l2 = lab(880, 930, '02', "L'espace membre", 'Ordinateur et application mobile');
  const l3 = lab(1440, 930, '03', 'Le back-office', "Administrer la plateforme");
  return { tb, marks, b1, p1, b2, b3, l1, l2, l3 };
}, function (t) {
  titleAnim(this.tb, t, this.a + 0.1, this.b);
  const [m1, m2, m3] = this.marks;
  devIn(this.b1, t, m1, this.b); devIn(this.b2, t, m2, this.b); devIn(this.p1, t, m2 + 0.35, this.b, { dy: 200 }); devIn(this.b3, t, m3, this.b);
  fade(this.l1, t, m1 + 0.3, this.b); fade(this.l2, t, m2 + 0.3, this.b); fade(this.l3, t, m3 + 0.3, this.b);
  // mise en avant de l'interface citée
  const cur = t < m2 ? 0 : t < m3 ? 1 : 2; const end = t > ce(3) - 0.2;
  [[this.b1, this.l1], [this.b2, this.l2], [this.b3, this.l3]].forEach(([d, l], i) => { if (t > m1 + 1 && !end) { l.style.opacity *= i === cur ? 1 : 0.45; } });
  [this.b1, this.b2, this.p1, this.b3].forEach((d) => (d.img.style.transform = 'none'));
});

/* ---------- 2. Le site public ---------- */
const NH = 480; // images de l'enregistrement « home »
scene(T.s2, T.s3, 'bg-navy', (el) => {
  const tb = titleBlock(el, { x: 110, y: 200, w: 470, kicker: '01 · Site public', lines: ['Découvrir', '<span class="caslon azure">le réseau.</span>'], size: 88 });
  const kw = ['Mission', 'Cinq valeurs', 'CathoImpact'].map((w, i) => H(`<div class="tag" style="left:110px;top:${560 + i * 76}px">${w}</div>`, el));
  const main = browser(el, { x: 590, y: 150, w: 1230, url: 'rejcc.site' });
  // montage des autres pages
  const pages = [['d_site_evenements', 'rejcc.site/evenements', 'Agenda'], ['d_site_actualites', 'rejcc.site/actualites', 'Actualités'], ['d_site_projets', 'rejcc.site/projets', 'Projets'], ['d_site_emplois', 'rejcc.site/emplois', 'Emplois & stages']];
  const mont = pages.map(([s, u], i) => browser(el, { x: 160 + i * 150, y: 210 + i * 70, w: 940, src: shot(s), url: u, z: 2 + i }));
  const mtags = pages.map(([, , l], i) => H(`<div class="tag navy" style="left:${1150}px;top:${300 + i * 80}px">${l}</div>`, el));
  const ver = browser(el, { x: 560, y: 190, w: 1100, src: shot('d_site_verifier'), url: 'rejcc.site/verifier', z: 10 });
  const ok = H(`<div class="tag" style="left:1380px;top:700px;z-index:11;font-size:24px"><span style="display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#1f9d55;color:#fff">✓</span>Certificat authentique</div>`, el);
  return { tb, kw, main, mont, mtags, ver, ok };
}, function (t) {
  const a = this.a, mEnd = cs(6) - 0.1;
  titleAnim(this.tb, t, a + 0.1, mEnd);
  devIn(this.main, t, a, mEnd + 0.3, { dy: 80 });
  setSrc(this.main.img, recFrame('home', t, a + 0.3, NH));
  const c5 = cs(5);
  this.kw.forEach((k, i) => pop(k, t, c5 + [0.2, 1.1, 2.3][i], mEnd));
  // montage
  const c6 = cs(6), d6 = ce(6) - c6;
  this.mont.forEach((d, i) => devIn(d, t, c6 + i * 0.55, c6 + d6 * 0.6 + 0.6, { dy: 160 }));
  this.mtags.forEach((g, i) => pop(g, t, c6 + 0.3 + i * 0.55, c6 + d6 * 0.6 + 0.6));
  const vA = c6 + d6 * 0.6;
  devIn(this.ver, t, vA, this.b, { dy: 140 });
  pop(this.ok, t, vA + 1.6, this.b);
});

/* ---------- 3. Le parcours d'adhésion ---------- */
const FORM = { x: 520, w: 880 }; // zone utile du formulaire dans la capture (1920 px)
scene(T.s3, T.s4, 'bg-navy', (el) => {
  const tb = titleBlock(el, { x: 110, y: 200, w: 560, kicker: "02 · L'adhésion", lines: ['Rejoindre', '<span class="caslon azure">le réseau.</span>'], size: 88 });
  // 1) clic sur Adhérer
  const home = browser(el, { x: 590, y: 150, w: 1230, src: `${REC}/rec_home/f0000.jpg`, url: 'rejcc.site' });
  // 2) formulaire : fenêtre étroite centrée sur le formulaire
  const fw = 760, fz = fw / FORM.w;
  const form = H(`<div class="browser" style="left:1000px;top:110px;width:${fw}px"><div class="bar"><i></i><i></i><i></i><div class="url">🔒 rejcc.site/adhesion</div></div><div class="view" style="height:900px"></div></div>`, el);
  const fv = $('.view', form);
  const steps = [0, 1, 2, 3, 4, 5, 6].map((i) => { const im = H(`<img alt="" src="${shot('d_adh_' + i)}">`, fv); im.style.width = (1920 * fz) + 'px'; im.style.left = (-FORM.x * fz) + 'px'; return im; });
  const recap = H(`<img alt="" src="${shot('d_adh_7_full')}">`, fv); recap.style.width = (1920 * fz) + 'px'; recap.style.left = (-FORM.x * fz) + 'px';
  const fin = H(`<img alt="" src="${shot('d_adh_fin')}">`, fv); fin.style.width = (1920 * fz) + 'px'; fin.style.left = (-FORM.x * fz) + 'px';
  const labels = ['Informations générales', 'Diocèse & paroisse', 'Profil', 'Compétences', 'Entrepreneuriat', 'Projet futur', 'Attentes', 'Récapitulatif'];
  const list = H(`<div class="abs list" style="left:110px;top:520px">${labels.map((l, i) => `<div class="it"><b>${i + 1}</b>${l}</div>`).join('')}</div>`, el);
  // 3) suivi
  const suivi = browser(el, { x: 590, y: 150, w: 1230, src: shot('d_site_suivi_resultat'), url: 'rejcc.site/suivre-ma-candidature' });
  // 4) validation par le Bureau + e-mail + connexion
  const adm = browser(el, { x: 590, y: 150, w: 1230, src: shot('d_adm_adhesions'), url: 'admin.rejcc.site/adhesions' });
  const okb = H(`<div class="tag" style="left:1440px;top:330px;z-index:5"><span style="display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:#1f9d55;color:#fff;font-size:18px">✓</span>Candidature approuvée</div>`, el);
  const mail = H(`<div class="mail" style="left:1060px;top:300px;z-index:6"><div class="hd"><img src="brand/rejcc-logo-white.svg" alt=""><div><div style="font-weight:800;font-size:22px">REJCC</div><div style="opacity:.75;font-size:16px">Bienvenue dans le réseau</div></div></div>
    <div class="bd"><h3>Bienvenue, Rodrigue !</h3>Votre candidature a été acceptée par le Bureau exécutif. Votre espace membre est prêt : connectez-vous avec l'adresse e-mail et le mot de passe choisis lors de votre adhésion.<br><span class="btn">Accéder à mon espace →</span></div></div>`, el);
  const login = browser(el, { x: 590, y: 150, w: 1230, src: shot('d_site_connexion'), url: 'rejcc.site/connexion', z: 7 });
  // 5) abonnement
  const abo = browser(el, { x: 590, y: 150, w: 1230, src: shot('d_m_abonnement_full'), url: 'rejcc.site/espace-membre/abonnement' });
  const price = H(`<div class="abs" style="left:110px;top:430px;width:440px;z-index:5"><div class="kicker"><i></i><span>Abonnement annuel</span></div><div class="anton" style="font-size:104px;margin-top:22px">10 000<br><span style="font-size:60px">F CFA <span class="caslon azure" style="font-size:64px">par an</span></span></div><div style="font-weight:700;font-size:22px;opacity:.75;margin-top:14px">Sans renouvellement automatique</div></div>`, el);
  const pays = H(`<div class="abs" style="left:110px;top:760px;display:flex;flex-wrap:wrap;gap:12px;width:470px;z-index:5">
    <span class="tag" style="position:relative"><img src="brand/orange_money.png" style="height:28px;border-radius:6px" alt="">Orange Money</span>
    <span class="tag" style="position:relative"><span style="width:28px;height:28px;border-radius:6px;background:#ffcb05;display:inline-block"></span>MTN MoMo</span>
    <span class="tag" style="position:relative"><span style="width:28px;height:28px;border-radius:6px;background:#0067b1;display:inline-block"></span>Moov Money</span>
    <span class="tag" style="position:relative"><img src="brand/wave.jpg" style="height:28px;border-radius:6px" alt="">Wave</span>
    <span class="tag" style="position:relative">💳 Carte bancaire</span></div>`, el);
  return { tb, home, form, steps, recap, fin, list, items: [...list.children], suivi, adm, okb, mail, login, abo, price, pays };
}, function (t) {
  const a = this.a;
  const c8 = cs(8), c9 = cs(9), c10 = cs(10), c11 = cs(11), c12 = cs(12);
  // 1) Adhérer
  titleAnim(this.tb, t, a + 0.1, c12 - 0.3);
  devIn(this.home, t, a, c8 - 0.1, { dy: 60 });
  // 2) formulaire : 7 écrans pendant la phrase 8, récapitulatif puis confirmation pendant la phrase 9
  const fA = c8 - 0.35, fB = c10 - 0.2;
  this.form.style.visibility = t >= fA - 0.1 && t < fB ? 'visible' : 'hidden';
  devIn({ el: this.form }, t, fA, fB, { dy: 140 });
  const d8 = (c9 - 0.1) - (fA + 0.4);
  const k = clamp(Math.floor((t - (fA + 0.4)) / (d8 / 7)), 0, 6);
  const rA = c9 - 0.1, finA = ce(9) - 1.1;
  this.steps.forEach((im, i) => { im.style.display = (t < rA && i === k) ? 'block' : 'none'; });
  const sp = P(t, fA + 0.4 + k * (d8 / 7), 0.35, E.io); if (t < rA) this.steps[k].style.transform = `translateX(${(1 - sp) * (k > 0 ? 60 : 0)}px)`; this.steps[k].style.opacity = k > 0 ? sp : 1;
  this.recap.style.display = t >= rA && t < finA ? 'block' : 'none';
  this.recap.style.transform = `translateY(${-P(t, rA + 0.6, 2.6, E.io) * 640}px)`;
  this.fin.style.display = t >= finA ? 'block' : 'none';
  this.fin.style.opacity = P(t, finA, 0.4);
  const step = t < rA ? k : 7;
  this.list.style.opacity = vis(t, fA + 0.2, fB + 0.1);
  this.items.forEach((it, i) => { it.className = 'it' + (i === step && t < finA ? ' on' : i < step || t >= finA ? ' done' : ''); });
  // 3) suivi
  devIn(this.suivi, t, c10 - 0.3, c11 - 0.1, { dy: 100 });
  scrollImg(this.suivi, P(t, c10 + 0.6, 1.6, E.io) * 260);
  // 4) Bureau + e-mail + connexion
  const d11 = ce(11) - c11;
  devIn(this.adm, t, c11 - 0.2, c12 - 0.1, { dy: 100 });
  pop(this.okb, t, c11 + 2.15, c11 + d11 * 0.48 + 0.6);
  const mA = c11 + d11 * 0.5;
  this.mail.style.opacity = P(t, mA, 0.6) * (1 - P(t, ce(11) - 1.1, 0.4));
  this.mail.style.transform = `translateY(${(1 - P(t, mA, 0.9)) * 120}px) rotate(${(1 - P(t, mA, 0.9)) * -3}deg)`;
  devIn(this.login, t, ce(11) - 1.0, c12 - 0.1, { dy: 80 });
  // 5) abonnement
  devIn(this.abo, t, c12 - 0.3, this.b, { dy: 100 });
  scrollImg(this.abo, P(t, c12 + 2, 3.2, E.io) * 420);
  fade(this.price, t, c12 + 1.6, this.b); fade(this.pays, t, c12 + 4.2, this.b);
  this.tb.el.style.opacity = t > c12 + 1.2 ? 1 - P(t, c12 + 1.2, 0.4) : 1;
});
tracks.push({ a: T.s3 + 0.6, b: cs(8) - 0.1, keys: [[T.s3 + 0.6, 1300, 700], [T.s3 + 2.0, 590 + 1655 * (1230 / 1920), 150 + 40 + 46 * (1230 / 1920)], [cs(8) - 0.1, 590 + 1655 * (1230 / 1920), 150 + 40 + 46 * (1230 / 1920)]], clicks: [T.s3 + 2.15] });
// clic « Approuver » : coordonnées dans la capture du back-office (1920 px), converties dans la fenêtre
const APX = [1640, 348];
tracks.push({ a: cs(11) + 0.3, b: cs(11) + 3.0, keys: [[cs(11) + 0.3, 1200, 800], [cs(11) + 1.9, 590 + APX[0] * (1230 / 1920), 190 + APX[1] * (1230 / 1920)], [cs(11) + 3, 590 + APX[0] * (1230 / 1920), 190 + APX[1] * (1230 / 1920)]], clicks: [cs(11) + 2.0] });

/* ---------- 4. L'espace membre ---------- */
const ND = 240;
scene(T.s4, T.s5, 'bg-navy', (el) => {
  const tb = titleBlock(el, { x: 110, y: 200, w: 470, kicker: '03 · Espace membre', lines: ['Votre', '<span class="caslon azure">espace.</span>'], size: 96 });
  const dash = browser(el, { x: 590, y: 150, w: 1230, url: 'rejcc.site/espace-membre' });
  // carte de membre
  const cardWrap = H(`<div class="abs" style="left:0;top:0;width:1920px;height:1080px;perspective:1800px"></div>`, el);
  const card = H(`<div class="abs" style="left:250px;top:250px;width:1420px;height:440px;overflow:hidden;border-radius:26px;transform-style:preserve-3d"><img src="${shot('d_m_carte')}" style="position:absolute;left:-420px;top:-268px;width:1920px" alt=""></div>`, cardWrap);
  const cardTag = H(`<div class="tag red" style="left:250px;top:740px">Carte de membre numérique · QR code</div>`, el);
  const cardPh = phone(el, { x: 1380, y: 150, w: 330, src: shot('p_m_carte_presenter'), z: 4 });
  const acts = ['Présenter', 'Imprimer', 'Enregistrer en image'].map((w, i) => H(`<div class="tag" style="left:${250 + i * 250}px;top:830px">${w}</div>`, el));
  // réseau : annuaire, groupes, messagerie
  const net = [['d_m_annuaire', 'annuaire', 'Annuaire'], ['d_m_groupes', 'groupes', 'Groupes sectoriels'], ['d_m_messagerie_fil', 'messagerie', 'Messagerie']].map(([s, u, l], i) => ({
    b: browser(el, { x: 230 + i * 170, y: 170 + i * 80, w: 1150, src: shot(s), url: 'rejcc.site/espace-membre/' + u, z: 2 + i }),
    l: H(`<div class="tag navy" style="left:${1420}px;top:${330 + i * 84}px;z-index:9">${l}</div>`, el) }));
  // progresser
  const grow = [['d_m_formation1', 'formations/3', 'Formations en ligne'], ['d_m_parcours', 'parcours', 'Parcours guidés'], ['d_m_certificats', 'certificats', 'Certificats vérifiables'], ['d_m_mentorat', 'mentorat', 'Mentorat']].map(([s, u, l], i) => ({
    b: browser(el, { x: 590, y: 150, w: 1230, src: shot(s), url: 'rejcc.site/espace-membre/' + u, z: 2 + i }),
    l: H(`<div class="tag" style="left:110px;top:${560 + i * 76}px">${l}</div>`, el) }));
  // opportunités : grille 2 × 2
  const opp = [['d_m_evenements', 'Événements'], ['d_m_projets', 'Projets'], ['d_m_emplois', 'Emplois & stages'], ['d_m_marketplace', 'Marketplace']].map(([s, l], i) => ({
    b: browser(el, { x: 150 + (i % 2) * 830, y: 150 + Math.floor(i / 2) * 455, w: 790, src: shot(s), url: 'rejcc.site/espace-membre', ratio: 0.48 }),
    l: H(`<div class="tag red" style="left:${180 + (i % 2) * 830}px;top:${490 + Math.floor(i / 2) * 455}px;z-index:5">${l}</div>`, el) }));
  // application mobile
  const ph = [['p_m_accueil', 0], ['p_m_messagerie', 1], ['p_m_notifications', 2]].map(([s, i]) => phone(el, { x: 520 + i * 380, y: 170, w: 330, src: shot(s), z: 2 + (i === 1 ? 2 : 0) }));
  const app = titleBlock(el, { x: 110, y: 200, w: 400, kicker: 'Application', lines: ['Sur votre', '<span class="caslon azure">téléphone.</span>'], size: 70 });
  const toast = H(`<div class="toast" style="left:1290px;top:120px;z-index:8"><img src="brand/rejcc-monogram-white.svg" alt=""><div><b>REJCC</b> · maintenant<br>Nouvelle session live : « Rédiger son business plan », samedi à 10 h.</div></div>`, el);
  return { tb, dash, card, cardTag, cardPh, acts, net, grow, opp, ph, app, toast };
}, function (t) {
  const a = this.a, c14 = cs(14), c15 = cs(15), c16 = cs(16), c17 = cs(17), c18 = cs(18);
  titleAnim(this.tb, t, a + 0.1, c14 - 0.1);
  // tableau de bord (défilement réel enregistré)
  devIn(this.dash, t, a, c14 - 0.1, { dy: 80 });
  setSrc(this.dash.img, recFrame('dash', t, a + 0.5, ND));
  // carte
  const k = P(t, c14 - 0.2, 1.2, E.out3), kq = P(t, c15 - 0.6, 0.5, E.in);
  this.card.style.opacity = clamp(k * 1.5) * (1 - kq);
  const ry = lerp(-24, 0, k) + Math.sin((t - c14) * 0.8) * 2.5;
  this.card.style.transform = `translateY(${(1 - k) * 80}px) rotateY(${ry}deg) rotateX(${lerp(14, 4, k)}deg) scale(${lerp(0.85, 0.82, P(t, c14 + 3.6, 1.2, E.io)) + 0.1})`;
  this.card.style.left = lerp(250, 60, P(t, c14 + 3.6, 1.2, E.io)) + 'px';
  fade(this.cardTag, t, c14 + 0.8, c15 - 0.1);
  devIn(this.cardPh, t, c14 + 3.8, c15 - 0.1, { dy: 220, rot: 4 });
  this.acts.forEach((x, i) => pop(x, t, ce(14) - 3.2 + i * 0.5, c15 - 0.1));
  // réseau
  const d15 = ce(15) - c15;
  this.net.forEach(({ b, l }, i) => { const s = c15 - 0.3 + i * d15 * 0.3; devIn(b, t, s, c16 - 0.1, { dy: 150 }); pop(l, t, s + 0.4, c16 - 0.1); });
  // progresser
  const d16 = ce(16) - c16;
  this.grow.forEach(({ b, l }, i) => { const s = c16 - 0.3 + i * d16 * 0.22; const e = i < 3 ? c16 - 0.3 + (i + 1) * d16 * 0.22 + 0.5 : c17 - 0.1; devIn(b, t, s, e, { dy: 110 }); pop(l, t, s + 0.3, c17 - 0.1); });
  // opportunités
  const d17 = ce(17) - c17;
  this.opp.forEach(({ b, l }, i) => { const s = c17 - 0.3 + i * d17 * 0.18; devIn(b, t, s, c18 - 0.1, { dy: 90 }); pop(l, t, s + 0.4, c18 - 0.1); });
  // application
  titleAnim(this.app, t, c18 - 0.2, this.b);
  this.ph.forEach((p, i) => devIn(p, t, c18 - 0.3 + [0.35, 0, 0.7][i], this.b, { dy: 260 }));
  const tq = P(t, c18 + 2.4, 0.7, E.back);
  this.toast.style.opacity = clamp(tq * 1.5) * (1 - P(t, this.b - 0.4, 0.4));
  this.toast.style.transform = `translateY(${(1 - tq) * -90}px)`;
});

/* ---------- 5. Back-office (survol) ---------- */
scene(T.s5, T.s6, 'bg-navy', (el) => {
  const tb = titleBlock(el, { x: 110, y: 200, w: 470, kicker: '04 · Back-office', lines: ['En', '<span class="caslon azure">coulisses.</span>'], size: 96 });
  const ws = [['d_adm_accueil', 'Vue d’ensemble'], ['d_adm_adhesions', 'Adhésions'], ['d_adm_evenements', 'Contenus & événements'], ['d_adm_communication_statistiques', 'Statistiques']].map(([s, l], i) => ({
    b: browser(el, { x: 600 + i * 50, y: 150 + i * 46, w: 1150, src: shot(s), url: 'admin.rejcc.site', z: 2 + i }),
    l: H(`<div class="tag" style="left:110px;top:${560 + i * 76}px">${l}</div>`, el) }));
  return { tb, ws };
}, function (t) {
  const a = this.a, c = cs(19), d = ce(19) - c;
  titleAnim(this.tb, t, a + 0.1, this.b);
  this.ws.forEach(({ b, l }, i) => { const s = a + 0.1 + i * d * 0.24; devIn(b, t, s, this.b, { dy: 130 }); pop(l, t, s + 0.3, this.b); });
});

/* ---------- 6. Signature ---------- */
scene(T.s6, END + 1, 'bg-navy', (el) => {
  const logo = H(`<img class="abs" src="brand/rejcc-logo-white.svg" style="left:50%;top:140px;height:260px;transform:translateX(-50%)" alt="">`, el);
  const l1 = H(`<div class="abs anton" style="left:0;right:0;top:470px;text-align:center;font-size:86px"><span class="mask"><span>Un réseau, des talents, <span class="caslon azure">une même foi.</span></span></span></div>`, el).querySelector('.mask > span');
  const l2 = H(`<div class="abs anton" style="left:0;right:0;top:600px;text-align:center;font-size:120px"><span class="mask"><span>Ensemble, <span class="caslon red" style="font-size:132px">pour l'excellence.</span></span></span></div>`, el).querySelector('.mask > span');
  const url = H(`<div class="tag red" style="left:50%;top:820px;transform:translateX(-50%);font-size:34px;padding:18px 36px">rejcc.site</div>`, el);
  const sub = H(`<div class="abs" style="left:0;right:0;top:920px;text-align:center;font-weight:800;font-size:20px;letter-spacing:.3em;text-transform:uppercase;opacity:.7">Réseau Entrepreneurial des Jeunes Chrétiens Catholiques · Côte d'Ivoire</div>`, el);
  const black = H(`<div class="abs" style="inset:0;background:#000;opacity:0;z-index:9"></div>`, el);
  return { logo, l1, l2, url, sub, black };
}, function (t) {
  const a = this.a;
  this.logo.style.opacity = P(t, a, 1, E.out3); this.logo.style.transform = `translateX(-50%) scale(${lerp(0.9, 1, P(t, a, 1.6, E.out3))})`;
  this.l1.style.transform = `translateY(${(1 - P(t, cs(20) - 0.1, 0.9)) * 120}%)`;
  this.l2.style.transform = `translateY(${(1 - P(t, cs(21) - 0.1, 0.9)) * 120}%)`;
  const u = P(t, cs(22) - 0.2, 0.7, E.back); this.url.style.opacity = clamp(u * 1.5); this.url.style.transform = `translateX(-50%) scale(${0.7 + 0.3 * u})`;
  fade(this.sub, t, cs(22) + 0.4);
  this.black.style.opacity = P(t, END - 1.0, 1.0, E.io);
});

/* ---------- Rendu ---------- */
window.FILM_END = END;
window.renderAt = async (t) => {
  for (const s of scenes) {
    const on = t >= s.a && t < s.b;
    s.el.style.visibility = on ? 'visible' : 'hidden';
    if (on) s.render(t);
  }
  renderCursor(t);
  // HUD : masqué à l'ouverture et à la signature
  const hv = vis(t, T.s1 + 0.3, T.s6, 0.6, 0.5);
  hud.style.opacity = hv;
  const ch = t < T.s2 ? 0 : t < T.s3 ? 1 : t < T.s4 ? 2 : t < T.s5 ? 3 : 4;
  chapSpans.forEach((s, i) => s.classList.toggle('on', i === ch));
  $('.bar', hud).style.transform = `scaleX(${t / END})`;
  while (pending.length) await pending.shift();
  return true;
};
if (!Q.has('capture')) { // aperçu dans un navigateur
  const t0 = performance.now(); const sc = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${k})`; stage.style.transformOrigin = '0 0'; };
  sc(); addEventListener('resize', sc);
  const st = +(Q.get('t') || 0);
  const loop = async () => { await window.renderAt(st + (performance.now() - t0) / 1000); requestAnimationFrame(loop); }; loop();
}
