// REJCC — film de présentation, version verticale (1080 × 1920) pour téléphone.
// Même voix et même découpage que film.js, avec de vraies captures de la plateforme sur téléphone (cap-mobile.js, rec.js vhome).
const Q = new URLSearchParams(location.search), REC = Q.get('rec') || 'rec';
const CU = window.CUES.cues, END = window.CUES.end, FPS = 30, W = 1080, HT = 1920;
const cs = (i) => CU[i].start, ce = (i) => CU[i].end, at = (i, p) => cs(i) + (ce(i) - cs(i)) * p;
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, p) => a + (b - a) * p;
const E = { out: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)), in: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)), io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out3: (t) => 1 - Math.pow(1 - t, 3), back: (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) };
const P = (t, a, d, e = E.out) => e(clamp((t - a) / d));
const H = (html, parent) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return parent.appendChild(d.firstChild); };
const stage = $('#stage'); Object.assign(stage.style, { width: W + 'px', height: HT + 'px' });
const pending = [];
const setSrc = (img, src) => { if (img.getAttribute('src') !== src) { img.setAttribute('src', src); pending.push(img.decode().catch(() => {})); } };
const cap = (n) => `shots/v_${n}.jpg`;
const rec = (dir, t, t0, n) => `${REC}/rec_${dir}/f${String(clamp(Math.floor((t - t0) * FPS), 0, n - 1)).padStart(4, '0')}.jpg`;

/* ---------- Briques ---------- */
const scenes = [];
function scene(a, b, build, render) { const el = H('<div class="scene bg-navy"></div>', stage); const s = { a, b, el, ...build(el) }; s.render = (t) => render.call(s, t); scenes.push(s); }
const PH = { w: 780, x: 138, y: 404 }; PH.h = Math.round(PH.w * 700 / 390); // téléphone principal
// Téléphone contenant plusieurs écrans, qui glissent de l'un à l'autre
function phone(parent, srcs, { x = PH.x, y = PH.y, w = PH.w, z = 1 } = {}) {
  const el = H(`<div class="phone" style="left:${x}px;top:${y}px;z-index:${z};border-radius:${w * 0.085}px"><div class="view" style="width:${w}px;height:${Math.round(w * 700 / 390)}px;border-radius:${w * 0.072}px"></div></div>`, parent);
  const v = $('.view', el); const im = srcs.map((s) => H(`<img alt=""${s ? ` src="${s}"` : ''}>`, v));
  return { el, v, im, w, k: w / 390 };
}
function ecrans(d, t, marks) { // marks[i] : moment où l'écran i arrive
  d.im.forEach((im, i) => { const p = i ? P(t, marks[i], 0.55, E.io) : 1; const q = i < marks.length - 1 ? P(t, marks[i + 1], 0.55, E.io) : 0;
    im.style.visibility = p > 0 && q < 1 ? 'visible' : 'hidden'; im.style.transform = `translateX(${(1 - p) * 100 - q * 28}%)`; im.style.filter = q ? `brightness(${1 - q * 0.35})` : 'none'; });
}
function entre(d, t, a, b = Infinity, { dy = 260, rot = 0, r1 = 0 } = {}) {
  const p = P(t, a, 1), q = P(t, b - 0.45, 0.45, E.in);
  d.el.style.opacity = clamp(p * 1.6) * (1 - q);
  d.el.style.transform = `translateY(${(1 - p) * dy - q * 60}px) rotate(${lerp(rot, r1, p)}deg) scale(${lerp(0.94, 1, p) - q * 0.03})`;
}
function titre(parent, kicker, ligne, y = 96, size = 104) {
  const el = H(`<div class="abs" style="left:90px;top:${y}px;width:940px"><div class="kicker" style="font-size:23px;letter-spacing:.2em"><i></i><span class="mask"><span>${kicker}</span></span></div><div class="anton" style="font-size:${size}px;margin-top:22px;white-space:nowrap"><span class="mask"><span>${ligne}</span></span></div></div>`, parent);
  return { i: $('i', el), k: $('.kicker .mask > span', el), l: $('.anton .mask > span', el) };
}
function titreA(x, t, a, b = Infinity) {
  const o = P(t, b - 0.45, 0.45, E.io);
  x.i.style.transform = `scaleX(${P(t, a, 0.7, E.io) * (1 - o)})`; x.k.style.transform = `translateY(${(1 - P(t, a + 0.1, 0.8)) * 120 + o * 120}%)`; x.l.style.transform = `translateY(${(1 - P(t, a + 0.2, 0.9)) * 125 + o * 125}%)`;
}
// Ligne sous le titre : ce que l'on voit à l'écran, à chaque instant
const legendes = (parent, list, y = 300) => list.map((l) => H(`<div class="abs" style="left:90px;top:${y}px;width:940px;font-weight:800;font-size:38px;display:flex;align-items:center;gap:18px;white-space:nowrap"><span style="width:14px;height:14px;border-radius:50%;background:var(--red);flex:none"></span><span>${l}</span></div>`, parent));
const legendesA = (ls, t, marks, b) => ls.forEach((l, i) => { const e = marks[i + 1] ?? b; const p = P(t, marks[i], 0.5), q = P(t, e - 0.18, 0.18, E.io); l.style.opacity = p * (1 - q); l.style.transform = `translateY(${(1 - p) * 26 - q * 14}px)`; });
const pop = (el, t, a, b = Infinity) => { const p = P(t, a, 0.6, E.back), q = P(t, b - 0.3, 0.3, E.io); el.style.opacity = clamp(p * 1.5) * (1 - q); el.style.transform = `scale(${0.7 + 0.3 * p})`; };
const fade = (el, t, a, b = Infinity, dy = 24) => { const p = P(t, a, 0.7), q = P(t, b - 0.4, 0.4, E.io); el.style.opacity = p * (1 - q); el.style.transform = `translateY(${(1 - p) * dy}px)`; };
const tag = (parent, txt, x, y, cls = '', droite = false) => H(`<div class="tag ${cls}" style="${droite ? 'right' : 'left'}:${x}px;top:${y}px;z-index:8;font-size:34px;padding:18px 32px">${txt}</div>`, parent);
const ok = '<span style="display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#1f9d55;color:#fff;font-size:26px">✓</span>';
// Le doigt : x, y en pixels de l'écran du téléphone (390 × 700)
function doigt(parent) { const d = H('<div class="abs" style="left:0;top:0;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;z-index:20;background:rgba(3,29,89,.32);border:4px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.35)"></div>', parent);
  return (t, a, tap, b, x, y) => { const p = P(t, a, tap - a - 0.1, E.io), X = PH.x + 12 + x * PH.w / 390, Y = PH.y + 12 + y * PH.w / 390; const c = t >= tap && t < tap + 0.2 ? 0.78 : 1;
    d.style.opacity = clamp((t - a) / 0.25) * (1 - clamp((t - b) / 0.25)); d.style.transform = `translate(${lerp(X + 180, X, p)}px, ${lerp(Y + 320, Y, p)}px) scale(${c})`; d.style.boxShadow = t >= tap ? `0 0 0 ${P(t, tap, 0.5) * 46}px rgba(172,1,0,${0.45 * (1 - P(t, tap, 0.5))})` : '0 6px 18px rgba(0,0,0,.35)'; }; }

const T = { s1: cs(2) - 0.5, s2: cs(4) - 0.6, s3: cs(7) - 0.5, s4: cs(12) - 0.6, s5: cs(18) - 0.6, s6: cs(19) - 0.7 };

/* ---------- 0. Ouverture ---------- */
scene(0, T.s1, (el) => {
  const mono = H('<img class="abs" src="brand/rejcc-monogram-white.svg" style="left:50%;top:50%;height:420px;margin:-210px 0 0 -140px;opacity:0" alt="">', el);
  const words = ['La foi', "L'innovation", "L'entrepreneuriat"].map((w, i) => H(`<div class="abs anton" style="left:0;right:0;top:${660 + i * 190}px;text-align:center;font-size:${i === 2 ? 142 : 158}px"><span class="mask"><span>${w}<span class="red">.</span></span></span></div>`, el).querySelector('.mask > span'));
  const logo = H('<img class="abs" src="brand/rejcc-logo-white.svg" style="left:50%;top:420px;height:460px;opacity:0" alt="">', el);
  const k = H('<div class="abs kicker" style="left:0;right:0;top:990px;justify-content:center;opacity:0;font-size:27px"><i></i><span>La nouvelle plateforme</span><i style="transform-origin:right"></i></div>', el);
  const nm = H('<div class="abs anton" style="left:0;right:0;top:1080px;text-align:center;font-size:92px;line-height:1.1;opacity:0">Réseau<br>Entrepreneurial<br>des Jeunes<br><span class="caslon azure" style="font-size:104px">Chrétiens Catholiques</span></div>', el);
  return { mono, words, logo, k, nm };
}, function (t) {
  const w0 = cs(0), a = cs(1) - 0.2;
  this.mono.style.opacity = 0.08 * P(t, 0, 1.2) * (1 - P(t, cs(1) - 0.6, 0.6)); this.mono.style.transform = `scale(${3.4 - P(t, 0, 6, E.out3) * 0.6})`;
  this.words.forEach((w, i) => (w.style.transform = `translateY(${(1 - P(t, w0 + [-0.1, 1.05, 2][i], 0.8)) * 120 + P(t, cs(1) - 0.7 + i * 0.05, 0.55, E.io) * -120}%)`));
  this.logo.style.opacity = P(t, a, 1, E.out3) * (1 - P(t, T.s1 - 0.5, 0.5)); this.logo.style.transform = `translateX(-50%) scale(${lerp(0.86, 1, P(t, a, 1.6, E.out3))})`;
  fade(this.k, t, a + 0.7, T.s1); fade(this.nm, t, a + 1, T.s1, 30);
});

/* ---------- 1. Trois interfaces ---------- */
scene(T.s1, T.s2, (el) => ({
  tb: titre(el, 'Une seule plateforme', 'Trois <span class="caslon azure">interfaces.</span>', 130, 132),
  ph: [['home', 50, 560, 430, 1], ['m_accueil', 284, 500, 490, 3], ['a_accueil', 576, 560, 430, 2]].map(([s, x, y, w, z]) => phone(el, [cap(s)], { x, y, w, z })),
  lb: [['01', 'Le site public', 'Découvrir le réseau'], ['02', "L'espace membre", 'Ordinateur et application mobile'], ['03', 'Le back-office', 'Administrer la plateforme']].map(([n, a, b]) =>
    H(`<div class="abs" style="left:0;right:0;top:1500px;text-align:center"><div class="num" style="font-size:44px">${n}</div><div class="anton" style="font-size:88px;margin-top:10px">${a}</div><div style="font-size:36px;opacity:.75;margin-top:18px">${b}</div></div>`, el)),
}), function (t) {
  titreA(this.tb, t, this.a + 0.1, this.b);
  const m = [cs(3) - 0.2, at(3, 0.3), at(3, 0.72)], cur = t < m[1] ? 0 : t < m[2] ? 1 : 2, fin = P(t, ce(3), 0.5, E.io);
  this.ph.forEach((d, i) => { entre(d, t, m[0] + i * 0.18, this.b, { r1: [-4, 0, 4][i] }); const f = P(t, m[i], 0.5, E.io) * (i < 2 ? 1 - P(t, m[i + 1], 0.5, E.io) : 1); d.v.style.filter = `brightness(${lerp(0.5, 1, Math.max(f, fin))})`; d.el.style.zIndex = i === cur ? 5 : [1, 3, 2][i]; });
  this.lb.forEach((l, i) => fade(l, t, m[i], i < 2 ? m[i + 1] + 0.1 : this.b));
});

/* ---------- 2. Le site public ---------- */
scene(T.s2, T.s3, (el) => ({
  tb: titre(el, '01 · Site public', 'Découvrir <span class="caslon azure">le réseau.</span>'),
  ph: phone(el, [null, cap('evenements'), cap('actualites'), cap('projets'), cap('emplois'), cap('verifier')]),
  lg: legendes(el, ["L'accueil", 'Notre mission', 'Cinq valeurs', 'CathoImpact', "L'agenda des événements", 'Les actualités', 'Les projets', "Les offres d'emploi et de stage", 'Vérifier un certificat']),
  ok: tag(el, ok + 'Certificat authentique', 250, 1640),
}), function (t) {
  const a = this.a, p = [0, 0.16, 0.26, 0.36].map((k) => at(6, k) - (k ? 0.1 : 0.3)), v = at(6, 0.62);
  titreA(this.tb, t, a + 0.1, this.b); entre(this.ph, t, a, this.b);
  setSrc(this.ph.im[0], rec('vhome', t, a + 0.3, 480)); ecrans(this.ph, t, [0, ...p, v]);
  legendesA(this.lg, t, [a + 0.5, cs(5), at(5, 0.16), at(5, 0.36), ...p, v], this.b); pop(this.ok, t, v + 1.5, this.b);
});

/* ---------- 3. L'adhésion ---------- */
const ETAPES = ['Informations générales', 'Diocèse et paroisse', 'Profil', 'Compétences', 'Entrepreneuriat', 'Projet futur', 'Attentes', 'Récapitulatif'];
scene(T.s3, T.s4, (el) => ({
  tb: titre(el, "02 · L'adhésion", 'Rejoindre <span class="caslon azure">le réseau.</span>'),
  ph: phone(el, [cap('home_bas'), ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => cap('adh_' + i)), cap('adh_fin'), cap('suivi'), cap('a_adhesions'), cap('connexion')]),
  lg: legendes(el, ['Toucher « Rejoindre le réseau »', ...ETAPES.map((e, i) => `Étape ${i + 1} sur 8 · ${e}`), 'Demande envoyée', 'Suivre sa candidature', 'Validation par le Bureau exécutif', "L'e-mail de bienvenue", 'Se connecter']),
  d1: doigt(el), d2: doigt(el), okb: tag(el, ok + 'Candidature approuvée', 250, 1640),
  voile: H(`<div class="abs" style="left:${PH.x + 12}px;top:${PH.y + 12}px;width:${PH.w}px;height:${PH.h}px;border-radius:${PH.w * 0.072}px;background:rgba(2,15,48,.72);z-index:5;opacity:0"></div>`, el),
  mail: H(`<div class="mail" style="left:90px;top:660px;width:900px;z-index:6"><div class="hd" style="padding:38px 46px"><img src="brand/rejcc-logo-white.svg" alt="" style="height:84px"><div><div style="font-weight:800;font-size:34px">REJCC</div><div style="opacity:.75;font-size:25px">Bienvenue dans le réseau</div></div></div>
    <div class="bd" style="padding:44px 46px 50px;font-size:32px"><h3 style="font-size:46px;margin-bottom:20px">Bienvenue, Rodrigue !</h3>Votre candidature a été acceptée par le Bureau exécutif. Votre espace membre est prêt : connectez-vous avec l'adresse e-mail et le mot de passe choisis lors de votre adhésion.<br><span class="btn" style="margin-top:32px;padding:22px 38px">Accéder à mon espace →</span></div></div>`, el),
}), function (t) {
  const a = this.a, f = cs(8) - 0.2, d = (cs(9) - 0.2 - f) / 7, st = [0, 1, 2, 3, 4, 5, 6].map((i) => f + i * d), r = cs(9) - 0.2, fin = ce(9) - 1.1, su = cs(10) - 0.3, ad = cs(11) - 0.2, ma = at(11, 0.5), lo = ce(11) - 1.2;
  titreA(this.tb, t, a + 0.1, this.b); entre(this.ph, t, a, this.b);
  ecrans(this.ph, t, [0, ...st, r, fin, su, ad, lo]);
  const R = this.ph.im[8]; if (t >= r && t < fin + 0.6) R.style.transform += ` translateY(${-P(t, r + 0.7, fin - r - 1, E.io) * (R.naturalHeight / 3 - 700) * this.ph.k}px)`;
  legendesA(this.lg, t, [a + 0.5, ...st, r, fin, su, ad, ma, lo], this.b);
  this.d1(t, a + 0.7, f - 0.45, f, 170, 315); this.d2(t, ad + 0.6, at(11, 0.26), at(11, 0.26) + 0.6, 194, 424);
  pop(this.okb, t, at(11, 0.28), ma);
  const m = P(t, ma, 0.9), q = P(t, lo, 0.4, E.io); this.voile.style.opacity = m * (1 - q);
  this.mail.style.opacity = P(t, ma, 0.6) * (1 - q); this.mail.style.transform = `translateY(${(1 - m) * 160}px) rotate(${(1 - m) * -3}deg)`;
});

/* ---------- 4. L'espace membre ---------- */
scene(T.s4, T.s5, (el) => ({
  tb: titre(el, '03 · Espace membre', 'Votre <span class="caslon azure">espace.</span>'),
  ph: phone(el, [null, ...['m_carte', 'm_qr', 'm_annuaire', 'm_groupes', 'm_messagerie', 'm_formation', 'm_parcours', 'm_certificats', 'm_mentorat', 'm_evenements', 'm_projets', 'm_emplois', 'm_marketplace'].map(cap)]),
  lg: legendes(el, ['Le tableau de bord', 'La carte de membre numérique', 'Le QR code, en un geste', "L'annuaire des membres", 'Les groupes sectoriels', 'La messagerie', 'Les formations en ligne', 'Les parcours guidés', 'Les certificats vérifiables', 'Le mentorat', 'Les événements', 'Les projets', 'Les emplois et stages', 'La marketplace']),
  ac: [tag(el, 'Imprimer', 90, 1630), tag(el, 'Enregistrer en image', 90, 1630, 'red', true)],
  t2: titre(el, 'Application', 'Sur votre <span class="caslon azure">téléphone.</span>'),
  p3: [['m_formation', 40, 700, 440, 1], ['m_notifications', 576, 700, 440, 2], ['m_accueil', 238, 560, 580, 3]].map(([s, x, y, w, z]) => phone(el, [cap(s)], { x, y, w, z })),
  toast: H(`<div class="toast" style="left:130px;top:390px;width:820px;z-index:9;font-size:31px;padding:28px 32px;border-radius:40px;gap:24px"><img src="brand/rejcc-monogram-white.svg" alt="" style="width:78px;height:78px;border-radius:20px;padding:10px"><div><b>REJCC</b> · maintenant<br>Nouvelle session live : « Rédiger son business plan », samedi à 10 h.</div></div>`, el),
}), function (t) {
  const a = this.a, z = cs(17) - 0.3, m = [cs(13) - 0.3, at(13, 0.38), cs(14) - 0.3, at(14, 0.12), at(14, 0.58), cs(15) - 0.3, at(15, 0.18), at(15, 0.32), at(15, 0.5), cs(16) - 0.3, at(16, 0.11), at(16, 0.22), at(16, 0.4)];
  titreA(this.tb, t, a + 0.1, z + 0.2); entre(this.ph, t, a, z + 0.3);
  setSrc(this.ph.im[0], rec('vdash', t, a + 0.5, 240)); ecrans(this.ph, t, [0, ...m]); legendesA(this.lg, t, [a + 0.5, ...m], z + 0.2);
  this.ac.forEach((x, i) => pop(x, t, at(13, 0.62 + i * 0.12), m[2]));
  titreA(this.t2, t, z + 0.3, this.b); this.p3.forEach((d, i) => entre(d, t, z + [0.5, 0.65, 0.2][i], this.b, { r1: [-5, 5, 0][i] }));
  const q = P(t, at(17, 0.6), 0.7, E.back); this.toast.style.opacity = clamp(q * 1.5) * (1 - P(t, this.b - 0.4, 0.4)); this.toast.style.transform = `translateY(${(1 - q) * -110}px)`;
});

/* ---------- 5. Back-office ---------- */
scene(T.s5, T.s6, (el) => ({
  tb: titre(el, '04 · Back-office', 'En <span class="caslon azure">coulisses.</span>'),
  ph: phone(el, ['a_accueil', 'a_adhesions', 'a_evenements', 'a_statistiques'].map(cap)),
  lg: legendes(el, ["Vue d'ensemble", 'Valider les adhésions', 'Publier les contenus', 'Suivre la vie du réseau']),
}), function (t) {
  const m = [at(18, 0.38), at(18, 0.6), at(18, 0.78)]; titreA(this.tb, t, this.a + 0.1, this.b); entre(this.ph, t, this.a, this.b); ecrans(this.ph, t, [0, ...m]); legendesA(this.lg, t, [this.a + 0.5, ...m], this.b);
});

/* ---------- 6. Signature ---------- */
scene(T.s6, END + 1, (el) => ({
  logo: H('<img class="abs" src="brand/rejcc-logo-white.svg" style="left:50%;top:330px;height:360px" alt="">', el),
  l1: H('<div class="abs anton" style="left:0;right:0;top:800px;text-align:center;font-size:92px;line-height:1.12"><span class="mask"><span>Un réseau, des talents,<br><span class="caslon azure" style="font-size:104px">une même foi.</span></span></span></div>', el).querySelector('.mask > span'),
  l2: H('<div class="abs anton" style="left:0;right:0;top:1080px;text-align:center;font-size:160px;line-height:1.05"><span class="mask"><span>Ensemble,<br><span class="caslon red" style="font-size:142px">pour l\'excellence.</span></span></span></div>', el).querySelector('.mask > span'),
  url: H('<div class="tag red" style="left:50%;top:1500px;font-size:52px;padding:26px 56px">rejcc.org</div>', el),
  sub: H('<div class="abs" style="left:90px;right:90px;top:1670px;text-align:center;font-weight:800;font-size:25px;line-height:1.7;letter-spacing:.2em;text-transform:uppercase;opacity:.7">Réseau Entrepreneurial des Jeunes Chrétiens Catholiques · Côte d\'Ivoire</div>', el),
  noir: H('<div class="abs" style="inset:0;background:#000;opacity:0;z-index:9"></div>', el),
}), function (t) {
  const a = this.a; this.logo.style.opacity = P(t, a, 1, E.out3); this.logo.style.transform = `translateX(-50%) scale(${lerp(0.9, 1, P(t, a, 1.6, E.out3))})`;
  this.l1.style.transform = `translateY(${(1 - P(t, cs(19) - 0.1, 0.9)) * 120}%)`; this.l2.style.transform = `translateY(${(1 - P(t, cs(20) - 0.1, 0.9)) * 120}%)`;
  const u = P(t, cs(21) - 0.2, 0.7, E.back); this.url.style.opacity = clamp(u * 1.5); this.url.style.transform = `translateX(-50%) scale(${0.7 + 0.3 * u})`;
  fade(this.sub, t, cs(21) + 0.4); this.noir.style.opacity = P(t, END - 1, 1, E.io);
});

const barre = H('<div class="abs" style="left:0;bottom:0;height:8px;width:100%;background:var(--red);transform-origin:left;z-index:50"></div>', stage);
window.FILM_END = END;
window.renderAt = async (t) => {
  for (const s of scenes) { const on = t >= s.a && t < s.b; s.el.style.display = on ? 'block' : 'none'; s.el.style.visibility = 'visible'; if (on) s.render(t); }
  barre.style.transform = `scaleX(${t / END})`; barre.style.opacity = t > T.s1 && t < T.s6 ? 1 : 0;
  while (pending.length) await pending.shift();
  return true;
};
if (!Q.has('capture')) { const t0 = performance.now(), st = +(Q.get('t') || 0), sc = () => { stage.style.zoom = Math.min(innerWidth / W, innerHeight / HT); }; sc(); addEventListener('resize', sc);
  const loop = async () => { await window.renderAt(st + (performance.now() - t0) / 1000); requestAnimationFrame(loop); }; loop(); }
