/*
  TFTClimb – Team-Planer-Codes der Champions holen → data/planner-<Set>.json
  ---------------------------------------------------------------------------
  Riot vergibt jedem Champion eine Nummer für den Team-Planer im Spiel. Damit baut die Tierlist einen Code, den man im Spiel
  in den Team-Planer einfügen kann (app.js: plannerCode): „02“ + 10 × 3 Hex-Ziffern (leer = 000) + „TFTSet<N>“.
  Die Datei wird erst beim Klick auf „Planer-Code kopieren“ geladen.

  Quelle: TFT Academy (hexIndex in https://tftacademy.com/api/assets/champions?set=<N>), seit Set 18.6 –
  CommunityDragon liest nur noch den alten LoL-Client, dessen Nummern im neuen TFT-Client nicht mehr stimmen
  (CrazYSlayt hat am 28.11.2026 Set-18- und Set-19-Codes im Spiel getestet). TFTA nach Absprache mit ihm.
  Platzhalter (mehrere Champions mit derselben Nummer) werden weggelassen und gemeldet; fehlende Nummern von Hand in
  NACHTRAG eintragen (z. B. aus einem Code aus dem Team-Planer im Spiel). Laut CrazYSlayt hat tactics.tools die richtigen Codes –
  beim nächsten Set dort gegenprüfen, wenn TFTA Platzhalter hat.

  Aufruf:  node tools/planer-codes.js 19        – nach einem neuen Set / wenn TFTA neue Champions hat
*/
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..'), set = +(process.argv[2] || 0);
const NACHTRAG = {   // Set → {Name: Nummer}, wenn TFTA keine eindeutige Nummer hat
  19: {Graves: 0x449, Nasus: 0x44A, Mordekaiser: 0x44B},   // im Spiel geprüft 29.11.2026 (TFTA hat 449 bei allen dreien)
};
if (!set) { console.error('Aufruf: node tools/planer-codes.js <Set>'); process.exit(1); }
(async () => {
  const r = await fetch(`https://tftacademy.com/api/assets/champions?set=${set}`);
  if (!r.ok) throw new Error('TFTA HTTP ' + r.status);
  const list = ((await r.json()).champions || []).filter(c => c.hexIndex && /^[0-9a-f]+$/i.test(c.hexIndex));
  const ctx = {window: {}}; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', `tft-data-${set}.js`), 'utf8'), ctx);
  const ours = ctx.window.TFT_DATA.champions;
  const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
  const apiKey = s => norm(String(s).replace(/^DA_|^TFT\d+_/, '').replace(/_?\d+_?/g, ''));   // DA_19_Ahri = DA_Ahri19
  const count = {}; list.forEach(c => count[c.hexIndex] = (count[c.hexIndex] || 0) + 1);
  const codes = {}, fehlt = [], doppelt = [];
  for (const o of ours) {
    const t = list.find(c => c.apiName === o.api) || list.find(c => apiKey(c.apiName) === apiKey(o.api)) || list.filter(c => norm(c.name) === norm(o.n)).find((c, i, a) => a.length === 1);
    if (NACHTRAG[set] && NACHTRAG[set][o.n] != null) { codes[o.n] = NACHTRAG[set][o.n]; continue; }
    if (!t) { fehlt.push(o.n); continue; }
    if (count[t.hexIndex] > 1) { doppelt.push(`${o.n} (${t.hexIndex})`); continue; }
    codes[o.n] = parseInt(t.hexIndex, 16);
  }
  const f = path.join(ROOT, 'data', `planner-${set}.json`), txt = JSON.stringify({set, key: `TFTSet${set}`, codes});
  fs.writeFileSync(f, txt);
  console.log(`  geschrieben: data\\planner-${set}.json (${Object.keys(codes).length} von ${ours.length} Champions)`);
  if (doppelt.length) console.log('  Platzhalter bei TFTA (weggelassen, NACHTRAG):', doppelt.join(', '));
  if (fehlt.length) console.log('  nicht bei TFTA:', fehlt.join(', '));
})().catch(e => { console.error('Fehler:', e.message); process.exit(1); });
