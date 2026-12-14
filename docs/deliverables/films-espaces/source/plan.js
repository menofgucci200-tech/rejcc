// Découpage d'un espace en lignes de voix : [MOBILE=1] node plan.js <espace>. Sur téléphone, on « touche » au lieu de « cliquer ».
const V = !!process.env.MOBILE; const X = require('./espaces/' + process.argv[2] + '.js');
const geste = (s) => (V ? s.replace(/\bcliquez sur/g, 'touchez').replace(/\bCliquez sur/g, 'Touchez').replace(/^Cliquer sur/, 'Toucher').replace(/Un clic,/g, 'Un geste,').replace(/en un clic/g, 'en un geste') : s);
const c = (o, k) => geste((V && o[k + 'V']) || o[k]);
const O = X.parcours.map((p) => ({ titre: c(p, 'titre'), dit: c(p, 'dit'), mobile: V || !!p.mobile, etapes: p.etapes.map((e) => ({ label: c(e, 'label'), dit: c(e, 'dit') })) }));
process.stdout.write(JSON.stringify({ slug: X.slug, hote: X.hote, kicker: X.kicker, titre: X.titre, intro: c(X, 'intro'), fin: c(X, 'fin'), parcours: O }));
