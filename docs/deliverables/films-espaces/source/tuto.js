// Film d'un espace : sommaire, puis chaque parcours rejoué pas à pas. Tout est fonction du temps : window.renderAt(t).
// Adresse : film.html?sp=file:///…&slug=membre  (plan.js vient de montage.py, les images de enregistrer.js)
const Q = new URLSearchParams(location.search); const SP = Q.get('sp'), SLUG = Q.get('slug');
const V = /-v$/.test(SLUG); // version verticale (1080 × 1920) pour téléphone
const B = '../../film-presentation/source/brand/';
const $ = (s, r = document) => r.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)); const lerp = (a, b, p) => a + (b - a) * p;
const E = { out: (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)), in: (t) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)), io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), out3: (t) => 1 - Math.pow(1 - t, 3), back: (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) };
const P = (t, a, d, e = E.out) => e(clamp((t - a) / d));
const H = (html, parent) => { const d = document.createElement('div'); d.innerHTML = html.trim(); const el = d.firstChild; parent.appendChild(el); return el; };
const stage = $('#stage'); if (V) Object.assign(stage.style, { width: '1080px', height: '1920px' }); const pending = []; const scenes = [];
const setSrc = (img, src) => { if (img.getAttribute('src') !== src) { img.setAttribute('src', src); pending.push(img.decode().catch(() => { window.__err = 'image manquante : ' + src; })); } };
const IMG = (f) => `${SP}/espaces/${SLUG}/${f}`;
const fondu = (t, a, b, i = 0.4, o = 0.35) => P(t, a, i, E.out3) * (1 - P(t, b - o, o, E.io));
const leve = (el, t, a, b) => { el.style.transform = `translateY(${(1 - P(t, a, 0.9)) * 120 + P(t, b - 0.45, 0.45, E.io) * 120}%)`; };
const curseur = V ? `<div class="abs" style="width:74px;height:74px;border-radius:50%;z-index:60;background:rgba(3,29,89,.30);border:4px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.35)"></div>` : `<svg viewBox="0 0 24 24" class="abs" style="width:46px;height:46px;z-index:60;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))"><path d="M4 2 L4 19 L8.6 14.8 L11.6 21.4 L14.4 20.1 L11.5 13.7 L17.6 13.4 Z" fill="#fff" stroke="#031d59" stroke-width="1.4" stroke-linejoin="round"/></svg>`;

// Valeurs qui glissent d'une clé à la suivante (caméra, curseur)
function glisse(cles, t, champs, d) { const v = {}; for (const c of champs) v[c] = cles[0][c]; for (const k of cles.slice(1)) { if (t < k.t) break; const p = P(t, k.t, k.d || d, E.io); for (const c of champs) v[c] = lerp(v[c], k[c], p); } return v; }

/* ---------- Ouverture ---------- */
function ouverture(F) {
  const [a, b] = F.intro; const el = H('<div class="scene bg-navy"></div>', stage);
  const logo = H(`<img class="abs" src="${B}rejcc-logo-white.svg" style="${V ? 'left:90px;top:130px;height:190px' : 'left:120px;top:120px;height:150px'}" alt="">`, el);
  const g = H(`<div class="abs" style="${V ? 'left:90px;top:430px;width:920px' : 'left:120px;top:360px;width:800px'}"></div>`, el);
  const kk = H(`<div class="kicker" style="font-size:22px"><i></i><span class="mask"><span>${F.kicker}</span></span></div>`, g);
  const h = H(`<div class="anton" style="font-size:${V ? 150 : 136}px;margin-top:34px"></div>`, g);
  const ls = F.titre.map((l, i) => H(`<span class="mask"><span class="${i ? 'caslon azure' : ''}">${l}</span></span>`, h).firstChild);
  const n = F.parcours.length; const l = H(`<div class="abs" style="${V ? `left:90px;top:960px;width:900px` : `left:1060px;top:${540 - n * 35}px;width:740px`}"></div>`, el);
  const its = F.parcours.map((p, i) => H(`<div class="som${V ? ' v' : ''}"><b>${i + 1}</b><span>${p.titre}</span></div>`, l));
  scenes.push({ a, b, el, render(t) {
    logo.style.opacity = fondu(t, a + 0.1, b, 0.9);
    $('i', kk).style.transform = `scaleX(${P(t, a + 0.4, 0.7, E.io)})`; leve($('.mask>span', kk), t, a + 0.5, b); ls.forEach((x, i) => leve(x, t, a + 0.6 + i * 0.15, b));
    its.forEach((x, i) => { const s = a + 1.4 + i * Math.min(0.35, (b - a - 4) / n); x.style.opacity = fondu(t, s, b, 0.5); x.style.transform = `translateX(${(1 - P(t, s, 0.7)) * 60}px)`; });
  } });
}

/* ---------- Carte de titre d'un parcours ---------- */
function carte(F, p, i) {
  const a = p.carte, b = p.debut; const el = H('<div class="scene bg-cloud"></div>', stage);
  const num = H(`<div class="abs anton" style="${V ? 'left:80px;top:300px;font-size:640px' : 'left:140px;top:250px;font-size:560px'};line-height:1;color:rgba(79,111,191,.16)">${i + 1}</div>`, el);
  const g = H(`<div class="abs" style="${V ? 'left:90px;top:1000px;width:920px' : 'left:620px;top:0;width:1180px;height:1080px;display:flex;flex-direction:column;justify-content:center'}"></div>`, el);
  const kk = H(`<div class="kicker" style="color:#4f6fbf"><i></i><span class="mask"><span>Parcours ${i + 1} sur ${F.parcours.length}</span></span></div>`, g);
  const h = H(`<div class="anton" style="font-size:118px;margin-top:30px;line-height:1.06"><span class="mask"><span>${p.titre}</span></span></div>`, g);
  scenes.push({ a, b, el, render(t) {
    num.style.opacity = fondu(t, a, b, 0.5); num.style.transform = `translateX(${(1 - P(t, a, 1.2)) * -80}px)`;
    $('i', kk).style.transform = `scaleX(${P(t, a + 0.1, 0.6, E.io)})`; leve($('.mask>span', kk), t, a + 0.1, b); leve($('.mask>span', h), t, a + 0.2, b);
  } });
}

/* ---------- Un parcours ---------- */
function parcours(F, p, i) {
  const a = p.debut, b = p.fin, mob = p.mobile; const el = H('<div class="scene bg-navy"></div>', stage);
  const pan = H(`<div class="pan${V ? ' v' : ''}"></div>`, el);
  const kk = H(`<div class="kicker" style="font-size:16px"><i></i><span>${V ? `${F.kicker} · ${i + 1} / ${F.parcours.length}` : `Parcours ${i + 1}`}</span></div>`, pan);
  const h = H(`<h2 class="anton">${p.titre}</h2>`, pan); if (!V && p.titre.length > 24) h.style.fontSize = '58px';
  const ets = p.etapes.map((e, k) => H(`<div class="et"><b>${k + 1}</b><span>${e.label}</span></div>`, pan));
  const W = mob ? 390 : 1440, HH = V ? 700 : mob ? 844 : 900, w = V ? 860 : mob ? 396 : 1290, hh = Math.round(w * HH / W), K = w / W;
  const x = V ? 98 : mob ? 1010 : 558, y = V ? 324 : mob ? 92 : 124; let app, vue, adr;
  if (mob) { app = H(`<div class="phone" style="left:${x}px;top:${y}px"><div class="view" style="width:${w}px;height:${hh}px"></div></div>`, el); vue = $('.view', app); }
  else { app = H(`<div class="browser" style="left:${x}px;top:${y}px;width:${w}px"><div class="bar"><i></i><i></i><i></i><div class="url"></div></div><div class="view" style="height:${hh}px"></div></div>`, el); vue = $('.view', app); adr = $('.url', app); }
  const cam = H(`<div class="cam" style="width:${w}px;height:${hh}px"><img alt=""><img alt=""><div class="halo"></div></div>`, vue);
  const [i0, i1] = cam.querySelectorAll('img'); const halo = $('.halo', cam);
  const onde = H('<div class="abs" style="width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:5px solid var(--red);z-index:59"></div>', vue); const cur = H(curseur, vue);
  // Lignes de temps
  const ims = [], urls = [], cams = [{ t: a, cx: W / 2, cy: HH / 2, z: 1 }], curs = [{ t: a, x: W * 0.62, y: HH * 0.72 }], clics = [], halos = [], gestes = [];
  const vise = (r, t) => { const z = mob ? 1 : clamp(Math.min(1.5, 0.78 * W / r.w, 0.7 * HH / r.h), 1, 1.5); cams.push({ t, cx: r.x + r.w / 2, cy: r.y + r.h / 2, z }); };
  const large = (t) => cams.push({ t, cx: W / 2, cy: HH / 2, z: 1 });
  p.etapes.forEach((e) => e.actes.forEach((o, k) => {
    const d = o.b - o.a; const suite = e.actes[k + 1];
    if (o.t === 'page') { ims.push([o.a, o.img, 0.35]); urls.push([o.a, o.url]); large(o.a); }
    if (o.t === 'defile') { large(o.a); const dd = Math.min(d * 0.9, 1.15); o.imgs.forEach((f, n) => ims.push([o.a + (n + 1) * dd / o.imgs.length, f, 0])); }
    if (o.t === 'montre') { ims.push([o.a, o.img, 0.2]); urls.push([o.a, o.url]); vise(o.r, o.a); halos.push([o.a + 0.35, o.b - 0.05, o.r]); curs.push({ t: o.a, x: o.r.x + Math.min(o.r.w * 0.8, o.r.w - 14), y: o.r.y + o.r.h * 0.72 }); gestes.push([o.a, o.b]); }
    if (o.t === 'saisie') { ims.push([o.a, o.avant, 0.2]); vise(o.r, o.a); curs.push({ t: o.a, d: 0.45, x: o.r.x + Math.min(90, o.r.w / 2), y: o.r.y + Math.min(o.r.h / 2, 60) }); clics.push(o.a + 0.42); gestes.push([o.a, o.b]);
      const n = o.imgs.length; o.imgs.forEach((f, q) => ims.push([o.a + 0.45 + (q + 0.5) * (d - 0.6) / n, f, 0.08])); }
    if (o.t === 'clic') { const c = o.a + Math.min(0.75, d * 0.48); ims.push([o.a, o.avant, 0.2]); urls.push([o.a, o.url0]); vise(o.r, o.a); curs.push({ t: o.a, d: c - o.a, x: o.r.x + o.r.w / 2, y: o.r.y + o.r.h / 2 }); clics.push(c); gestes.push([o.a, o.b]);
      ims.push([c + 0.12, o.img, 0.3]); urls.push([c + 0.12, o.url]); if (o.url !== o.url0 || !suite || !['clic', 'saisie'].includes(suite.t)) large(c + 0.2); }
  }));
  const trie = (l, f) => l.sort((m, n) => f(m) - f(n)); trie(ims, (m) => m[0]); trie(urls, (m) => m[0]); trie(cams, (m) => m.t); trie(curs, (m) => m.t);
  const dernier = (l, t) => { let k = -1; while (k + 1 < l.length && l[k + 1][0] <= t) k++; return k; };
  scenes.push({ a, b, el, render(t) {
    const o = fondu(t, a, b); pan.style.opacity = o; $('i', kk).style.transform = `scaleX(${P(t, a, 0.6, E.io)})`; pan.style.transform = `translateX(${(1 - P(t, a, 0.8)) * -50}px)`;
    const q = P(t, b - 0.35, 0.35, E.io); app.style.opacity = P(t, a, 0.4, E.out3) * (1 - q); app.style.transform = `translateY(${(1 - P(t, a, 0.9)) * 90 - q * 40}px)`;
    ets.forEach((x2, k) => { const e = p.etapes[k]; const s = t >= e.fin && k < ets.length - 1 ? 'et ok' : t >= e.debut ? 'et on' : 'et'; if (x2.className !== s) { x2.className = s; $('b', x2).textContent = s === 'et ok' ? '✓' : k + 1; } });
    const k = Math.max(0, dernier(ims, t)), f = P(t, ims[k][0], ims[k][2] || 0.001, E.out3);
    setSrc(i0, IMG(ims[f < 1 && k ? k - 1 : k][1])); if (f < 1 && k) { setSrc(i1, IMG(ims[k][1])); i1.style.opacity = f; } else i1.style.opacity = 0;
    if (adr && urls.length) { const u = '🔒 ' + F.hote + (urls[Math.max(0, dernier(urls, t))][1] || '/').split('?')[0].replace(/\/$/, ''); if (adr.textContent !== u) adr.textContent = u; }
    const c = glisse(cams, t, ['cx', 'cy', 'z'], 0.75); const tx = clamp(w / 2 - c.cx * K * c.z, w - w * c.z, 0), ty = clamp(hh / 2 - c.cy * K * c.z, hh - hh * c.z, 0);
    cam.style.transform = `translate(${tx}px, ${ty}px) scale(${c.z})`;
    const ha = halos.find((m) => t >= m[0] && t < m[1]); halo.style.visibility = ha ? 'inherit' : 'hidden';
    if (ha) { const r = ha[2], m = 8, pp = fondu(t, ha[0], ha[1], 0.3, 0.2); halo.style.opacity = pp; Object.assign(halo.style, { left: (r.x - m) * K + 'px', top: (r.y - m) * K + 'px', width: (r.w + 2 * m) * K + 'px', height: (r.h + 2 * m) * K + 'px' }); }
    const g = glisse(curs, t, ['x', 'y'], 0.6); const X2 = tx + g.x * K * c.z, Y2 = ty + g.y * K * c.z; const der = clics.filter((m) => m <= t + 0.08).pop(); const dt = der === undefined ? 9 : t - der;
    cur.style.opacity = gestes.length && t > gestes[0][0] ? P(t, gestes[0][0], 0.2) * (gestes.some((m) => t >= m[0] - 0.1 && t <= m[1] + 0.8) ? 1 : 0) : 0;
    cur.style.transform = `translate(${X2 - (V ? 37 : 7)}px, ${Y2 - (V ? 37 : 4)}px) scale(${Math.abs(dt) < 0.09 ? 0.84 : 1})`; cur.style.left = cur.style.top = onde.style.left = onde.style.top = '0';
    onde.style.opacity = dt >= 0 && dt < 0.5 ? 1 - dt / 0.5 : 0; onde.style.transform = `translate(${X2}px, ${Y2}px) scale(${1 + E.out3(clamp(dt / 0.5)) * 2.6})`;
  } });
}

/* ---------- Signature ---------- */
function signature(F) {
  const a = F.outro, b = F.end; const el = H('<div class="scene bg-navy"></div>', stage);
  const logo = H(`<img class="abs" src="${B}rejcc-logo-white.svg" style="left:50%;top:${V ? 420 : 170}px;height:${V ? 320 : 240}px" alt="">`, el);
  const l1 = H(`<div class="abs anton" style="left:0;right:0;top:${V ? 860 : 500}px;text-align:center;font-size:${V ? 150 : 120}px"><span class="mask"><span>Ensemble,${V ? '<br>' : ' '}<span class="caslon red" style="font-size:132px">pour l'excellence.</span></span></span></div>`, el).querySelector('.mask>span');
  const u = H(`<div class="tag red" style="left:50%;top:${V ? 1270 : 735}px;font-size:36px;padding:20px 40px">${F.hote}</div>`, el);
  const s = H(`<div class="abs" style="left:${V ? 90 : 0}px;right:${V ? 90 : 0}px;top:${V ? 1480 : 880}px;text-align:center;font-weight:800;font-size:${V ? 24 : 20}px;line-height:1.7;letter-spacing:${V ? ".2em" : ".3em"};text-transform:uppercase">Réseau Entrepreneurial des Jeunes Chrétiens Catholiques · Côte d'Ivoire</div>`, el);
  const noir = H('<div class="abs" style="inset:0;background:#000;z-index:9"></div>', el);
  scenes.push({ a, b: b + 1, el, render(t) { logo.style.opacity = P(t, a, 0.9, E.out3); logo.style.transform = `translateX(-50%) scale(${lerp(0.9, 1, P(t, a, 1.5, E.out3))})`; leve(l1, t, a + 0.6, 1e9);
    const k = P(t, a + 1.4, 0.7, E.back); u.style.opacity = clamp(k * 1.5); u.style.transform = `translateX(-50%) scale(${0.7 + 0.3 * k})`; s.style.opacity = 0.7 * P(t, a + 1.9, 0.7); noir.style.opacity = P(t, b - 0.9, 0.9, E.io); } });
}

window.pret = new Promise((ok) => { const s = document.createElement('script'); s.src = `${SP}/tuto/${SLUG}/plan.js`; s.onload = () => {
  const F = window.PLAN; ouverture(F); F.parcours.forEach((p, i) => { carte(F, p, i); parcours(F, p, i); }); signature(F);
  const hud = H(`<div id="hud"><div class="brand"><img src="${B}rejcc-logo-white.svg" alt=""><span>${F.kicker}</span></div><div class="seg"></div></div>`, stage); const seg = $('.seg', hud);
  const barres = F.parcours.map((p) => $('u', H(`<i style="flex:${p.fin - p.carte}"><u></u></i>`, seg)));
  window.FILM_END = F.end;
  window.renderAt = async (t) => {
    for (const s2 of scenes) { const on = t >= s2.a && t < s2.b; s2.el.style.visibility = on ? 'visible' : 'hidden'; if (on) s2.render(t); }
    const carte2 = F.parcours.some((p) => t >= p.carte && t < p.debut); hud.style.opacity = t < F.parcours[0].carte ? 0 : fondu(t, F.parcours[0].carte, F.outro, 0.5);
    $('.brand', hud).style.opacity = carte2 || V ? 0 : 1; seg.style.filter = carte2 ? 'invert(0)' : ''; barres.forEach((u, i) => { const p = F.parcours[i]; u.style.transform = `scaleX(${clamp((t - p.carte) / (p.fin - p.carte))})`; u.parentNode.style.background = carte2 ? 'rgba(3,29,89,.12)' : ''; });
    while (pending.length) await pending.shift(); return true; };
  ok(true); }; document.body.appendChild(s); });
if (!Q.has('capture')) window.pret.then(() => { const t0 = performance.now(), st = +(Q.get('t') || 0); stage.style.zoom = Math.min(innerWidth / (V ? 1080 : 1920), innerHeight / (V ? 1920 : 1080)); const f = async () => { await window.renderAt(st + (performance.now() - t0) / 1000); requestAnimationFrame(f); }; f(); });
