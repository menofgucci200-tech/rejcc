// Pilote minimal de Google Chrome par le protocole DevTools (aucune dépendance).
// node --experimental-websocket … ; utilisé par capture.js et render.js.
const { spawn } = require('child_process');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Aucune mention de l'abonnement ni de son prix dans les films : ces éléments sont masqués à la capture
// (encart du back-office, entrées de menu, liens de pied de page, étiquettes). L'application n'est pas modifiée.
const SANS_ABONNEMENT = `(() => { const RE = /abonn|10[\\s\\u00a0\\u202f]000[\\s\\u00a0\\u202f]*F|^\\s*À jour ·/i;
  const masquer = () => { if (!document.body) return; const w = document.createTreeWalker(document.body, 4); const l = [];
    while (w.nextNode()) { const n = w.currentNode; if (/(127\\.0\\.0\\.1|localhost)(:80\\d\\d)?/.test(n.textContent) && !/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName)) n.textContent = n.textContent.replace(/(127\\.0\\.0\\.1|localhost)(:80\\d\\d)?/g, 'rejcc.org'); if (RE.test(n.textContent) && !/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(n.parentElement.tagName)) l.push(n.parentElement); }
    for (const e of l) { const c = e.closest('[data-encart-abonnement]') || [...(function* (x) { while (x && x !== document.body) { yield x; x = x.parentElement; } })(e)].find((x) => x.querySelector && [...x.querySelectorAll('button')].some((b) => /activer les abonnements/i.test(b.textContent)) && /rounded/.test(x.className)) || e.closest('nav a, aside a, footer li, footer a, label') || e;
      if (c.style.display !== 'none') c.style.setProperty('display', 'none', 'important'); } };
  let p = false; const plan = () => { if (p) return; p = true; Promise.resolve().then(() => { p = false; masquer(); }); };
  new MutationObserver(plan).observe(document, { childList: true, subtree: true, characterData: true }); document.addEventListener('DOMContentLoaded', masquer); })()`;
async function launch({ port = 9333, profile }) {
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--force-color-profile=srgb',
    '--allow-file-access-from-files', '--disable-background-timer-throttling', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
  let ver;
  for (let i = 0; i < 60; i++) { try { ver = await (await fetch(`http://127.0.0.1:${port}/json/version`)).json(); break; } catch { await sleep(250); } }
  const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pageWs = list.find((t) => t.type === 'page').webSocketDebuggerUrl;
  const ws = new WebSocket(pageWs); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(); const waiters = [];
  ws.onmessage = (m) => { const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { const { res, rej } = pend.get(d.id); pend.delete(d.id); d.error ? rej(new Error(d.error.message)) : res(d.result); }
    else if (d.method) { for (const w of [...waiters]) if (w.m === d.method) { waiters.splice(waiters.indexOf(w), 1); w.r(d.params); } } };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pend.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const once = (m, ms = 30000) => new Promise((r) => { waiters.push({ m, r }); setTimeout(r, ms); });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', { source: "try{sessionStorage.setItem('rejcc_intro_seen','1')}catch(e){}" });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: SANS_ABONNEMENT });
  const api = {
    send,
    async size(w, h, mobile = false, dpr = 1) {
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile });
      await send('Emulation.setUserAgentOverride', { userAgent: mobile
        ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
        : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36' });
      if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    },
    async go(url, wait = 1500) { const l = once('Page.loadEventFired'); await send('Page.navigate', { url }); await l; await sleep(wait); },
    async ev(expr) { const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
    async shot(path, { full = false, type = 'png', quality = 92 } = {}) {
      const fs = require('fs'); let clip;
      if (full) { const m = await send('Page.getLayoutMetrics'); clip = { x: 0, y: 0, width: m.cssContentSize.width, height: Math.min(m.cssContentSize.height, 16000), scale: 1 }; }
      const r = await send('Page.captureScreenshot', { format: type, quality: type === 'jpeg' ? quality : undefined, clip, captureBeyondViewport: full, optimizeForSpeed: !full });
      fs.writeFileSync(path, Buffer.from(r.data, 'base64'));
    },
    sleep,
    close() { try { ws.close(); } catch {} proc.kill(); },
  };
  return api;
}
module.exports = { launch, sleep };
