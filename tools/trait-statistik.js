// Trait-Rechner: Welche Units stehen in Boards mit vielen Traits am häufigsten?
// Geht ALLE Boards auf Level 9 mit mindestens 10 nicht-einzigartigen Traits durch (gleiche Suche wie das Tool, trSearch aus app.js)
// (ohne Traits, die je Partie wechseln: traitCalc.vary) und schreibt das Ergebnis als traitTop in data/custom-<Set>.js (Artikel unter dem Rechner, trcArticle).
// Aufruf nach Änderungen an Champions oder Traits:  node tools/trait-statistik.js 19
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), S = process.argv[2] || '19', LV = 9, MIN = 10;
const box = {}; box.window = box; vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', `tft-data-${S}.js`), 'utf8'), box);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', `custom-${S}.js`), 'utf8'), box);
const D = Object.values(box).find(v => v && v !== box && v.champions && v.traits) || Object.values(box).flatMap(v => v && v !== box ? Object.values(v) : []).find(v => v && v.champions);
const app = fs.readFileSync(path.join(ROOT, 'assets', 'js', 'app.js'), 'utf8');
const trSearch = vm.runInNewContext('(' + app.slice(app.indexOf('function trSearch(o){'), app.indexOf('const TRC_T =')) + ')', {Date});
const cfg = box.TFT_CUSTOM.traitCalc || {};
const T = D.traits.filter(t => !(t.bp.length === 1 && +t.bp[0] === 1) && !(cfg.vary || []).includes(t.n)), I = Object.fromEntries(T.map((t, i) => [t.n, i])), CH = D.champions.filter(c => c.c <= 5);
const r = trSearch({bp: T.map(t => +t.bp[0]), emb: T.map(() => 0), not: (cfg.not || []).map(p => p.map(n => CH.findIndex(c => c.n === n))), cost: [1, 2, 3, 4, 5], N: LV, G: MIN, sort: 'cheap', K: 1e6, ms: 6e5,
  C: CH.map((c, i) => ({i, n: c.n, c: c.c, own: false, must: false, t: c.t.filter(t => I[t] !== undefined).map(t => I[t])})).filter(c => c.t.length)});
if (r.stop || r.goal < MIN) { console.log('Abbruch: Suche nicht vollständig', r.stop, r.goal); process.exit(1); }
const n = r.list.length, cnt = {}, pair = {}, tr = {};
r.list.forEach(b => { const us = b.u.map(i => CH[i]);
  us.forEach(a => { cnt[a.n] = (cnt[a.n] || 0) + 1; us.forEach(c => { if (c !== a) { (pair[a.n] = pair[a.n] || {})[c.n] = ((pair[a.n] || {})[c.n] || 0) + 1; } }); });
  const k = {}; us.forEach(c => c.t.forEach(t => k[t] = (k[t] || 0) + 1)); T.forEach(t => { if ((k[t.n] || 0) >= +t.bp[0]) tr[t.n] = (tr[t.n] || 0) + 1; }); });
const pc = x => Math.round(x / n * 100), top = (o, m) => Object.entries(o).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, m);
const out = {lv: LV, n: MIN, boards: n, units: top(cnt, 12).map(([u, k]) => [u, pc(k), top(pair[u], 3).map(x => x[0])]), traits: top(tr, 8).map(([t, k]) => [t, pc(k)])};
const f = path.join(ROOT, 'data', `custom-${S}.js`); let s = fs.readFileSync(f, 'utf8');
const line = `  traitTop: ${JSON.stringify(out)},   // tools/trait-statistik.js`;
s = /^  traitTop: .*$/m.test(s) ? s.replace(/^  traitTop: .*$/m, () => line) : s.replace(/^(  traitCalc: .*)$/m, (m) => m + '\n' + line);
fs.writeFileSync(f, s);
console.log(n + ' Boards'); out.units.forEach(u => console.log(u[0], u[1] + ' %', '·', u[2].join(', '))); console.log(out.traits.map(t => t.join(' ') + ' %').join(' · '));
