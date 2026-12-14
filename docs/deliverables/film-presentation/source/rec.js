// Enregistrement image par image d'un défilement réel, en temps virtuel (animations à vitesse réelle).
// node --experimental-websocket rec.js <scénario>
const { launch } = require('./cdp'); const { login } = require('./login'); const fs = require('fs');
const SP = process.env.SP, S = 'http://127.0.0.1:8022', FPS = 30;
const io = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
// clés : [temps (s), position de défilement (px)] ; interpolation adoucie entre deux clés
const SC = {
  home: { url: S + '/', w: 1440, h: 900, dpr: 4 / 3, dur: 16, warm: 3500,
    keys: [[0, 0], [2.6, 0], [5.2, 900], [6.4, 900], [10.8, 4300], [11.4, 4300], [14.0, 4980], [16, 4980]] },
  vhome: { url: S + '/', w: 390, h: 700, dpr: 3, mobile: true, dur: 16, warm: 10100, // version verticale ; « servir » tombe avec la voix
    keys: [[0, 0], [5.6, 0], [6.8, 1150], [7.4, 1150], [8.3, 2050], [9.2, 2050], [10.9, 5200], [16, 5260]] },
  dash: { url: S + '/espace-membre', w: 1440, h: 900, dpr: 4 / 3, dur: 8, warm: 3000, login: true, novt: true,
    keys: [[0, 0], [2.5, 0], [6.5, 520], [8, 520]] },
};
const name = process.argv[2], sc = SC[name];
const yAt = (t) => { const k = sc.keys; for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) return k[i][1] + (k[i + 1][1] - k[i][1]) * io((t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1)); return k[k.length - 1][1]; };
(async () => {
  const out = `${SP}/rec_${name}`; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
  const c = await launch({ profile: `${SP}/chrome-rec-${name}`, port: 9340 + Object.keys(SC).indexOf(name) });
  await c.size(sc.w, sc.h, !!sc.mobile, sc.dpr);
  if (sc.login) await login(c, 'dash.membre@rejcc.test');
  await c.go(sc.url, sc.warm);
  const budget = () => new Promise(async (r) => { const t = setTimeout(r, 3000); c.onceExpired = () => { clearTimeout(t); r(); };
    await c.send('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: 1000 / FPS }); });
  const N = Math.round(sc.dur * FPS);
  for (let i = 0; i < N; i++) {
    const y = Math.round(yAt(i / FPS));
    await c.ev(`(window.__lenis ? window.__lenis.scrollTo(${y},{immediate:true,force:true}) : scrollTo(0,${y}))`);
    if (!sc.novt) { await c.send('Emulation.setVirtualTimePolicy', { policy: 'advance', budget: 1000 / FPS }); await c.sleep(45); } else await c.sleep(25);
    await c.shot(`${out}/f${String(i).padStart(4, '0')}.jpg`, { type: 'jpeg', quality: 90 });
    if (i % 60 === 0) process.stdout.write(`${name} ${i}/${N}\n`);
  }
  c.close();
})().catch((e) => { console.error(e); process.exit(1); });
