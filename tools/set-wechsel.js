// TFTClimb – Set-Wechsel am Release-Tag (z. B. Set 19 am 2.12.2026). Gleiche Adressen bleiben, Google sieht danach nur das neue Set.
//
//   node tools/set-wechsel.js 19 vorbereiten     (vorher, solange das alte Set live ist) merkt sich alle Seiten aus data/seo-meta.json
//                                                 → tools/set19/seiten-vorher.json
//   node tools/set-wechsel.js 19                 Set 19 live schalten:
//                                                 · data/tft-data-19(-en).js: channel "live", Version ohne „PBE“ (bauen.js behält das danach bei,
//                                                   update-data.ps1 lässt ein Live-Set mit manual:true in Ruhe)
//                                                 · data/sets.js: 19 live, ältere archiv
//                                                 · vercel.json: /tft-set-19/tierlist → /tierlist (DE/EN)
//   node tools/seo-meta.js                       Kopfdaten fürs neue Set (dauert)
//   node tools/set-wechsel.js 19 weiterleitungen Seiten, die es nur im alten Set gab (Champions, Cheatsheets …), per 301 auf ihre Übersicht
//   node tools/og-bilder.js                      Vorschaubilder der neuen Seiten
//   node tools/startseite.js                     index.html neu (Pflicht vor jedem Push)
//
// Zurück (nur lokal, vor dem Push): git checkout -- data/sets.js data/tft-data-19.js data/tft-data-19-en.js vercel.json data/seo-meta.json
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const [, , nArg, mode = 'live'] = process.argv;
const N = parseInt(nArg, 10);
if (!N) { console.log('Aufruf: node tools/set-wechsel.js <Set> [vorbereiten|weiterleitungen]'); process.exit(1); }
const file = (...p) => path.join(ROOT, ...p);
const read = f => fs.readFileSync(file(f), 'utf8');
const write = (f, s) => { fs.writeFileSync(file(f), s); console.log('  geschrieben:', f); };
const snap = path.join('tools', `set${N}`, 'seiten-vorher.json');

// Weiterleitungen in vercel.json ergänzen (vorhandene Quellen werden nicht doppelt eingetragen); Reihenfolge: vor allen übrigen
function addRedirects(list) {
  const v = JSON.parse(read('vercel.json')), have = new Set(v.redirects.map(r => r.source));
  const neu = list.filter(r => !have.has(r.source));
  if (!neu.length) { console.log('  vercel.json: nichts Neues.'); return; }
  v.redirects.push(...neu.map(([source, destination]) => ({source, destination, permanent: true})));
  // eine Weiterleitung pro Zeile wie im Rest der Datei, kurze „has“-Bedingungen ebenfalls einzeilig
  const txt = JSON.stringify(v, null, 2).replace(/\{\n\s+"source": ("[^"]*"),\n\s+"destination": ("[^"]*"),\n\s+"permanent": true\n\s+\}/g, '{ "source": $1, "destination": $2, "permanent": true }')
    .replace(/"has": \[\n\s+\{\n\s+"type": "query",\n\s+"key": ("[^"]*")\n\s+\}\n\s+\]/g, '"has": [{ "type": "query", "key": $1 }]');
  write('vercel.json', txt + '\n');
  neu.forEach(([s, d]) => console.log(`    ${s} → ${d}`));
}

if (mode === 'vorbereiten') {
  const pages = Object.keys(JSON.parse(read('data/seo-meta.json')).pages || {});
  write(snap, JSON.stringify(pages, null, 0).replace(/","/g, '",\n"') + '\n');
  console.log(`  ${pages.length} Seiten gemerkt.`);
}
else if (mode === 'live') {
  for (const f of [`data/tft-data-${N}.js`, `data/tft-data-${N}-en.js`]) {
    if (!fs.existsSync(file(f))) continue;
    const s = read(f), t = s.replace(/channel:"pbe"/, 'channel:"live"').replace(/version:"([^"]*?) PBE"/, 'version:"$1"').replace(/^(\/\/ TFTClimb – Set \d+ )\(PBE\)/, '$1(Live)');
    if (t !== s) write(f, t); else console.log('  unverändert:', f);
  }
  // data/sets.js im gleichen Format wie update-data.ps1
  const st = read('data/sets.js'), sets = JSON.parse(st.slice(st.indexOf('['), st.lastIndexOf(']') + 1));
  if (!sets.some(s => s.set === N)) { console.log(`  data/sets.js kennt Set ${N} nicht – erst tools/set${N}/bauen.js laufen lassen.`); process.exit(1); }
  sets.forEach(s => { s.status = s.set === N ? 'live' : s.set > N ? 'pbe' : 'archiv'; if (s.set === N) s.version = String(s.version).replace(/ PBE$/, ''); });
  write('data/sets.js', st.slice(0, st.indexOf('[')) + '[\n' + sets.map(s => JSON.stringify(s)).join(',\n') + '\n];\n');
  // die eigene Adresse der PBE-Tierlist gibt es nicht mehr – die Tierlist ist jetzt die normale
  addRedirects([[`/tft-set-${N}/tierlist`, '/tierlist'], [`/tft-set-${N}/tier-list`, '/tierlist'], [`/en/tft-set-${N}/tier-list`, '/en/tier-list'], [`/en/tft-set-${N}/tierlist`, '/en/tier-list']]);
  console.log(`\nSet ${N} ist live. Weiter: node tools/seo-meta.js, dann node tools/set-wechsel.js ${N} weiterleitungen`);
}
else if (mode === 'weiterleitungen') {
  if (!fs.existsSync(file(snap))) { console.log(`  ${snap} fehlt – „vorbereiten“ wurde nicht ausgeführt.`); process.exit(1); }
  const before = JSON.parse(read(snap)), now = new Set(Object.keys(JSON.parse(read('data/seo-meta.json')).pages || {}));
  // Übersicht je Bereich (erster Teil der Adresse); Champions → Bibliothek
  const HUB = {champions: ['/bibliothek', '/en/library']};
  const gone = before.filter(p => !now.has(p) && !/^\/(en\/)?tft-set-\d+\/tier-?list$/.test(p));
  const list = [], rest = [];
  for (const p of gone) {
    const en = p.startsWith('/en/'), seg = p.replace(/^\/en/, '').split('/')[1];
    if (!seg || p.replace(/^\/en/, '').split('/').length < 3) { rest.push(p); continue; }   // Bereichsseiten selbst nie umleiten
    // gibt es eine Nachfolge-Seite mit gleichem Anfang (/champions/akali → /champions/akali-k-da), dorthin, sonst auf die Übersicht
    const heir = [...now].filter(x => x.startsWith(p + '-')).sort()[0];
    const hub = heir || (HUB[seg] ? HUB[seg][en ? 1 : 0] : (en ? '/en/' : '/') + seg);
    list.push([p, hub]);
  }
  console.log(`  ${gone.length} Seiten gibt es nicht mehr.`);
  addRedirects(list);
  if (rest.length) console.log('  Bitte von Hand prüfen (keine Unterseite):', rest.join(' '));
}
else { console.log('Unbekannter Schritt:', mode); process.exit(1); }
