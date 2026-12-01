// Nach jedem PBE-Patch: prüft, ob die Patchnotes (data/patches-pbe.js) wirklich in den Set-19-Daten angekommen sind.
//   node tools/set19/bauen.js && node tools/set19/pruefen.js
// 1. Champions: neuester Wert je Champion + Feld muss im Fähigkeitstext stehen. Texte zeigen AD + AP zusammen
//    (Lucian 98 = 90 AD + 8 AP); abv sind alte Client-Werte und werden auf der Seite nicht gezeigt.
//    Meldungen sind Hinweise: Felder ohne Zahl im Text (z. B. „Raketen aufs Hauptziel“) tauchen immer auf.
// 2. Deutsch gegen Englisch: andere Zahlen im deutschen Text = deutsche Übersetzung hängt hinterher (z. B. Gragas 15 → 12 %).
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..'), d = {window: {}}; vm.createContext(d);
for (const f of ['tft-data-19.js', 'tft-data-19-en.js', 'patches-pbe.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8'), d);
const D = d.window.TFT_DATA, E = d.window.TFT_DATA_EN, P = d.window.TFT_PATCHES_PBE[0];
const nums = s => (String(s).match(/\d[\d.,]*/g) || []).map(x => /^\d{1,3}(\.\d{3})+$/.test(x) ? x.replace(/\./g, '') : x.replace(',', '.')).map(Number);

console.log('— Champions (neuester Patchwert nicht im Text gefunden) —');
const seen = new Set();
for (const g of P.notes) { if (!/Champions/.test(g.sec)) continue; for (const [n, f, o, nw] of g.ch) {
  if (seen.has(n + '|' + f)) continue; seen.add(n + '|' + f);
  const c = D.champions.find(x => x.n === n); if (!c) { console.log('? ' + n); continue; }
  const N = nums(nw).slice(0, 3); if (!N.length) continue;
  const txt = (c.ab && c.ab.d || '') + ' ' + JSON.stringify(c.unlock || '') + ' ' + JSON.stringify(c.st || {});
  const AV = (c.ab && c.ab.v) || {}, V = [...txt.matchAll(/@(v_\w+)@/g)].map(m => AV[m[1]] || m[1].slice(2).split('_').map(x => +x.replace('p', '.'))), A = Object.values(c.abv || {}).map(a => a.slice(0, 3));
  const eq = x => x.length >= N.length && N.every((v, i) => Math.abs(x[i] - v) < 0.6);
  const ok = V.some(eq) || V.some(v => A.some(a => eq(v.map((x, i) => x - a[i])))) || N.every(v => new RegExp('(^|[^0-9])' + String(v).replace('.', '[.,]') + '([^0-9]|$)').test(txt));
  if (!ok) console.log(`${g.grp.split('·')[0].trim()} | ${n} – ${f}: ${o} → ${nw}   Text: ${V.map(v => v.join('/')).join(' · ')}`);
} }

console.log('\n— Deutsch ≠ Englisch (Zahlen) —');
const N2 = s => (String(s || '').replace(/@[^@]*@/g, ' ').replace(/%i:[^%]*%/g, ' ').replace(/<[^>]+>/g, ' ').replace(/TFT\d+|Set\s?\d+|\b20\d\d\b/g, ' ').match(/\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(',', '.'));
const rep = (k, n, de, en) => { if (!de || !en) return; const B = N2(en), a = []; for (const x of N2(de)) { const i = B.indexOf(x); if (i >= 0) B.splice(i, 1); else a.push(x); } if (a.length || B.length) console.log(`${k} ${n}: nur DE [${a}] · nur EN [${B}]`); };
D.champions.forEach(c => { rep('Champion', c.n, c.ab && c.ab.d, (E.champions[c.api] || {}).d); if (c.unlock) rep('Unlock', c.n, c.unlock.de, c.unlock.en); });
D.traits.forEach(t => rep('Trait', t.n, t.desc, E.traits[t.api]));
D.augments.forEach(a => rep('Augment', a.de, a.desc, E.augments[a.id]));
D.items.forEach(i => rep('Item', i.de, i.desc, E.items[i.id]));
