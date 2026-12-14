// Rendu d'un film d'espace : node --experimental-websocket rendu.js <espace> stills "t1,t2…" | frames <dossier> [de] [à]
const { launch } = require('../../film-presentation/source/cdp'); const path = require('path'); const fs = require('fs');
const [slug, mode, a, b, c] = process.argv.slice(2); const SP = process.env.SP; const FPS = 30;
(async () => {
  const br = await launch({ profile: `${SP}/chrome-rendu-${process.pid}`, port: 9400 + (process.pid % 500) });
  const V = /-v$/.test(slug); await br.size(V ? 1080 : 1920, V ? 1920 : 1080, false, 1);
  await br.go('file://' + path.resolve(__dirname, 'film.html') + `?capture=1&slug=${slug}&sp=file://${SP}`, 1200);
  await br.ev('window.pret.then(() => document.fonts.ready).then(() => true)');
  const photo = (t, f, q) => br.ev(`window.renderAt(${t})`).then(() => br.shot(f, { type: 'jpeg', quality: q }));
  if (mode === 'stills') for (const t of a.split(',').map(Number)) { await photo(t, `${SP}/tuto/${slug}/s_${t.toFixed(1).padStart(5, '0')}.jpg`, 84); }
  else { fs.mkdirSync(a, { recursive: true }); const end = await br.ev('window.FILM_END'); const de = Math.round((+b || 0) * FPS), to = Math.round((c ? +c : end) * FPS);
    for (let i = de; i < to; i++) await photo(i / FPS, `${a}/f${String(i).padStart(5, '0')}.jpg`, 92); }
  const e = await br.ev('window.__err || null'); if (e) console.log('!!', e);
  br.close();
})().catch((e) => { console.error(e); process.exit(1); });
