// Découpage d'un espace en lignes de voix : node plan.js <espace> > lignes.json
const X = require('./espaces/' + process.argv[2] + '.js');
const O = X.parcours.map((p) => ({ titre: p.titre, dit: p.dit, mobile: !!p.mobile, etapes: p.etapes.map((e) => ({ label: e.label, dit: e.dit })) }));
process.stdout.write(JSON.stringify({ slug: X.slug, hote: X.hote, kicker: X.kicker, titre: X.titre, intro: X.intro, fin: X.fin, parcours: O }));
