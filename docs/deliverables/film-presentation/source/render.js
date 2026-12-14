// Rendu du film : node --experimental-websocket render.js stills "t1,t2,…" | frames <dossier> [de] [à]
const { launch } = require('./cdp'); const path = require('path'); const fs = require('fs');
const [mode, a, b, c] = process.argv.slice(2); const SP = process.env.SP; const FPS = 30;
(async () => {
  const br = await launch({ profile: `${SP}/chrome-render-${process.pid}`, port: 9950 + (process.pid % 500) });
  const V = !!process.env.MOBILE; // version verticale (film-v.js)
  await br.size(V ? 1080 : 1920, V ? 1920 : 1080, false, 1);
  await br.go('file://' + path.resolve('film.html') + '?capture=1&rec=file://' + SP + (V ? `&v=1&cues=file://${SP}/film-v/cues.js` : ''), 1500);
  await br.ev('document.fonts.ready.then(() => true)');
  const errs = await br.ev('window.__err || null'); if (errs) console.log(errs);
  if (mode === 'stills') {
    for (const t of a.split(',').map(Number)) { await br.ev(`window.renderAt(${t})`); await br.sleep(60); await br.shot(`${SP}/still_${t.toFixed(1).padStart(5, '0')}.jpg`, { type: 'jpeg', quality: 80 }); }
  } else {
    fs.mkdirSync(a, { recursive: true }); const end = await br.ev('window.FILM_END');
    const from = Math.round((+b || 0) * FPS), to = Math.round((c ? +c : end) * FPS);
    for (let i = from; i < to; i++) { await br.ev(`window.renderAt(${i / FPS})`); await br.shot(`${a}/f${String(i).padStart(5, '0')}.jpg`, { type: 'jpeg', quality: 92 }); if (i % 150 === 0) console.log('image', i, '/', to); }
  }
  br.close();
})().catch((e) => { console.error(e); process.exit(1); });
