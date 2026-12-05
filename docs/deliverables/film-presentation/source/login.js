// Connexion au site local avec un compte de test (mot de passe lu dans .work/passation, jamais affiché)
const fs = require('fs');
const PW = (fs.readFileSync(__dirname + '/../../../../.work/passation/comptes-locaux.txt', 'utf8').match(/mot de passe\s*:?\s*(\S+)/i) || [])[1];
async function login(c, email, base = 'http://127.0.0.1:8022', path = '/connexion') {
  await c.go(base + path, 2500);
  await c.ev(`(() => { const set=(el,v)=>{el.value=v; el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true}));};
    const e=document.querySelector('input[type=email],input[name=email],#email'); const p=document.querySelector('input[type=password]'); if(!e||!p) return;
    set(e, ${JSON.stringify(email)}); set(p, ${JSON.stringify(PW || '')});
    (p.form && p.form.querySelector('button[type=submit]') || document.querySelector('button[type=submit]')).click(); })()`);
  await c.sleep(5000);
  return c.ev('location.href');
}
module.exports = { login };
