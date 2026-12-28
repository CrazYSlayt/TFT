// TFTClimb – Sitemap für Suchmaschinen unter /sitemap.xml (Weiterleitung in vercel.json).
// Listet jede Seite auf Deutsch und Englisch, unter der Domain, über die die Sitemap abgerufen wird.
const fs = require('fs');
const path = require('path');

// Sprechende Adressen mit Keyword – gleiche Liste wie in assets/js/app.js (TOOL_SLUG, CS_SLUG, BUILDER_PATH)
const TOOL_SLUG = {rolldown: 'tft-rolldown-rechner', drops: 'tft-item-drop-chance', tierlist: 'tft-tierlist-maker', simulator: 'tft-kampf-simulator', dps: 'tft-dps-rechner', augments: 'tft-augment-chancen', streak: 'tft-streak-rechner', traitcalc: 'tft-trait-rechner', ladder: 'tft-trait-ladder-calculator', smeech: 'tft-smeech-rechner', illbeats: 'tft-illbeats-mixer', fast8: 'tft-fast-8-planer', heartsteel: 'tft-heartsteel-rechner'};
const BIS = Object.fromEntries([1, 2, 3, 4, 5].map(k => ['item-builds-' + k, `tft-${k}-cost-bis`]));
const CS_SLUG = {roles: 'tft-rollen-mana', shop: 'tft-shop-odds', power: 'tft-hierarchy-of-power', augments: 'tft-augment-stufen', orbs: 'tft-loot-orbs', loot: 'tft-loot-verteilung', damage: 'tft-spielerschaden', emblems: 'tft-embleme', solo: 'tft-stage-1-solo', 'patch-schedule': 'tft-patch-plan', carousel: 'tft-karussell', ...BIS,
  crowns: 'tft-kronen-und-reife', 'prismatic-quests': 'tft-prismatische-quests', 'beach-pop': 'tft-beach-pop-instrumente'};
const csPath = id => '/cheatsheet/' + (CS_SLUG[id] || 'tft-' + id);
// Englische Adressen – gleiche Tabellen wie in app.js (TOOL_SLUG_EN, CS_SLUG_EN, PAGE_EN, langPath)
const TOOL_SLUG_EN = {rolldown: 'tft-rolldown-calculator', drops: 'tft-item-drop-odds', tierlist: 'tft-tierlist-maker', simulator: 'tft-battle-simulator', dps: 'tft-dps-calculator', augments: 'tft-augment-odds', streak: 'tft-streak-calculator', traitcalc: 'tft-trait-calculator', ladder: 'tft-trait-ladder-calculator', smeech: 'tft-smeech-unlock-calculator', illbeats: 'tft-illbeats-mixer', fast8: 'tft-fast-8-planner', heartsteel: 'tft-heartsteel-calculator'};
const CS_SLUG_EN = {roles: 'tft-roles-mana', shop: 'tft-shop-odds', power: 'tft-hierarchy-of-power', augments: 'tft-augment-tiers', orbs: 'tft-loot-orbs', loot: 'tft-loot-distribution', damage: 'tft-player-damage', emblems: 'tft-emblems', solo: 'tft-solo-stage-1', 'patch-schedule': 'tft-patch-schedule', carousel: 'tft-carousel', ...BIS,
  crowns: 'tft-crowns-and-circlets', 'prismatic-quests': 'tft-prismatic-quests', 'beach-pop': 'tft-beach-pop-instruments'};
const PAGE_EN = {'tft-erklaert': 'tft-explained', bibliothek: 'library', impressum: 'legal-notice', datenschutz: 'privacy-policy', bedingungen: 'terms', 'tft-patch-countdown': 'tft-next-patch-countdown'};
const keyOf = (map, slug) => (Object.entries(map).find(([, v]) => v === slug) || [slug])[0];
function enPath(p) {
  if (p === '/') return '/en/';
  const s = p.split('/');
  if (s[1] === 'tools' && s[2]) { const k = keyOf(TOOL_SLUG, s[2]); if (TOOL_SLUG_EN[k]) s[2] = TOOL_SLUG_EN[k]; }
  if (s[1] === 'cheatsheet' && s[2]) { const k = keyOf(CS_SLUG, s[2]); s[2] = CS_SLUG_EN[k] || (k !== s[2] ? 'tft-' + k : s[2]); }
  if (PAGE_EN[s[1]]) s[1] = PAGE_EN[s[1]];
  if (/^tft-set-\d+$/.test(s[1]) && s[2]) { const n = newsList().find(x => x.slug.de === s[2]); if (n) s[2] = n.slug.en; }
  if (s[1] === 'guides' && s[2]) { const g = guideList().find(x => x.de === s[2]); if (g) s[2] = g.en; }
  return '/en' + s.join('/');
}
// Guides aus data/guides.js (Veröffentlichungsplan TFT_GUIDE_PLAN): nur freigegebene (frei), englisch erst mit en:true.
// Adresse wie in app.js: GUIDE_SLUG (deutsch) und se im Plan (englisch, sonst gleich)
function guideList(){
  try { const w = {}; new Function('window', fs.readFileSync(path.join(process.cwd(), 'data', 'guides.js'), 'utf8'))(w);
    const slug = {encounters: 'tft-encounters', anfaenger: 'tft-anfaenger-guide', ...Object.fromEntries((w.TFT_GUIDES || []).map(g => [g.key, g.slug]))};
    return (w.TFT_GUIDE_PLAN || []).filter(p => slug[p.key]).map(p => ({key: p.key, de: slug[p.key], en: p.se || slug[p.key], frei: !!p.frei, enOk: !!p.en}));
  } catch (e) { return []; }
}
const guidesOn = () => guideList().filter(g => g.frei);
// TFT erklärt (data/articles.js): nur erschienene Artikel (frei, mit Text), englisch erst mit en:true – Adresse /tft-erklaert/<slug>, englisch /en/tft-explained/<slug>
function articlesOn(){
  try { const w = {}; new Function('window', fs.readFileSync(path.join(process.cwd(), 'data', 'articles.js'), 'utf8'))(w);
    return (w.TFT_ARTICLES || []).filter(a => a.frei && a.body).map(a => ({p: '/tft-erklaert/' + a.slug, en: !!a.en})); } catch (e) { return []; }
}
// News-Beiträge aus data/news.js (Adresse wie in app.js: nwHref, englisch mit slug.en)
function newsList(){
  try { const w = {}; new Function('window', fs.readFileSync(path.join(process.cwd(), 'data', 'news.js'), 'utf8'))(w); return w.TFT_NEWS || []; } catch (e) { return []; }
}
const news = () => newsList().map(n => `/tft-set-${n.set}/${n.slug.de}`);

// Cheatsheets des Live-Sets: hat data/custom-<Set>.js eine Liste cheatsShow, genau diese (wie app.js; „item-builds“ = die fünf BIS-Seiten),
// sonst die feste Liste von Set 18 (Augment-/Attribut-Tabellen aus cheats.augTables / traitTables, dazu der Patch-Plan)
const CS_SET18 = ['shop', 'power', 'augments', 'encounters', 'damage', 'orbs', 'loot', 'gold-subscription', 'reroll-subscription', 'emblems', 'solo',
  'trait-ladder', 'we-stick-together', 'loaded-dice', 'blossoms-call', 'expedition', 'booster-pack', 'frontline-foundation', 'backline-blueprint', 'warpath',
  'slightly-magic-roll', 'magic-roll', 'expected-unexpectedness', 'call-to-chaos', 'golden-egg', 'missed-connections', 'slice-of-life', 'hard-commit', 'solo-leveling',
  'prismatic-traits', 'coven', 'riftbeast', 'blackthorn', 'fae', 'primal', 'avatar-lux', 'sprykin', 'patch-schedule'];
function cheatsheets(){
  let ids = CS_SET18;
  try {
    const sets = fs.readFileSync(path.join(process.cwd(), 'data', 'sets.js'), 'utf8');
    const live = JSON.parse(sets.slice(sets.indexOf('['), sets.lastIndexOf(']') + 1)).find(s => s.status === 'live');
    const w = {}; new Function('window', fs.readFileSync(path.join(process.cwd(), 'data', `custom-${live.set}.js`), 'utf8'))(w);
    const show = w.TFT_CUSTOM && w.TFT_CUSTOM.cheatsShow;
    // ohne Karussell: in app.js vorerst ausgeschaltet (CS_SHOW_CAROUSEL) – die Seite wäre nur die Übersicht
    if (show && show.length) ids = show.filter(id => id !== 'carousel').flatMap(id => id === 'item-builds' ? [1, 2, 3, 4, 5].map(k => 'item-builds-' + k) : [id]);
  } catch (e) {}
  return ids.map(csPath);
}

// Unter-Tierlists (Items, Augments, Holds) nur, wenn in tierlist-data-<Set>.js schon bewertet – sonst zeigt die Seite nur „kommt in Kürze“
// (gleiche Regel wie tlRated in app.js, dort dann noindex)
function subTierlists(){
  const rated = o => Array.isArray(o) ? o.length > 0 : !!o && typeof o === 'object' && Object.values(o).some(rated);
  try {
    const sets = fs.readFileSync(path.join(process.cwd(), 'data', 'sets.js'), 'utf8');
    const live = JSON.parse(sets.slice(sets.indexOf('['), sets.lastIndexOf(']') + 1)).find(s => s.status === 'live');
    const txt = fs.readFileSync(path.join(process.cwd(), 'tierlist-data-' + live.set + '.js'), 'utf8'), d = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
    return [['items', d.itemTL], ['augments', d.augTL], ['holds', d.holdTL]].filter(([, o]) => rated(o)).map(([k]) => '/tierlist/' + k);
  } catch (e) { return ['/tierlist/items', '/tierlist/augments', '/tierlist/holds']; }
}

const PAGES = [
  '/',
  '/tierlist', ...subTierlists(),
  '/tools', ...Object.values(TOOL_SLUG).map(s => '/tools/' + s), '/tft-team-builder',
  '/bibliothek', '/bibliothek/traits', '/bibliothek/items', '/bibliothek/augments',
  '/ranks',
  ...['iron', 'bronze', 'silver', 'gold', 'platinum', 'emerald', 'diamond', 'master', 'grandmaster', 'challenger'].map(k => '/ranks/' + k),
  '/patches', '/tft-patch-countdown',
  '/cheatsheet', ...cheatsheets(),
  '/coaching', '/apply',
  '/about', '/about/crazyslayt', '/about/humbadobo',
  '/impressum', '/datenschutz', '/bedingungen',
];

// Patch-Seiten aus data/patches.js (wird vom Update-Skript gepflegt) – dazu je Patch-Aktualisierung eine eigene Seite (19.1b, 19.1c …) wie in app.js (PATCH_SUBS)
const MON = {jan: 1, feb: 2, 'mär': 3, mar: 3, apr: 4, mai: 5, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dez: 12, dec: 12};
const dayKey = d => { const m = String(d).match(/(\d{1,2})\.?\s+(\S+)/) || String(d).match(/(\S+)\s+(\d{1,2})/), [day, mon] = m ? (/^\d/.test(m[1]) ? [m[1], m[2]] : [m[2], m[1]]) : [0, ''];
  return (MON[String(mon).toLowerCase().slice(0, 3)] || 0) * 100 + +day; };
function patchSubs(p){
  const keys = new Set();
  (p.notes || []).filter(s => /PATCH-AKTUALISIERUNG|MID-PATCH/i.test(s.grp || '') && (s.ch || []).length).forEach(s => String(s.grp).split('·').slice(1).forEach(d => { const k = dayKey(d.trim()); if (k) keys.add(k); }));
  const y = +String(p.date).slice(0, 4), pm = +String(p.date).slice(5, 7);
  return [...keys].sort((a, b) => a - b).map((k, i) => ({path: '/patches/' + String(p.id).replace('.', '-') + String.fromCharCode(98 + i),
    date: `${Math.floor(k / 100) < pm ? y + 1 : y}-${String(Math.floor(k / 100)).padStart(2, '0')}-${String(k % 100).padStart(2, '0')}`}));
}
function patchList(){
  const txt = fs.readFileSync(path.join(process.cwd(), 'data', 'patches.js'), 'utf8');
  return JSON.parse(txt.slice(txt.indexOf('['), txt.lastIndexOf(']') + 1));
}
function patches(){
  try { return patchList().flatMap(p => ['/patches/' + String(p.id).replace('.', '-'), ...patchSubs(p).map(x => x.path)]); } catch (e) { return []; }
}

// Champion-Seiten des Live-Sets (data/sets.js → data/tft-data-<Set>.js), Adresse wie in app.js (champSlug)
function champions(){
  try {
    const dir = path.join(process.cwd(), 'data');
    const sets = fs.readFileSync(path.join(dir, 'sets.js'), 'utf8');
    const list = JSON.parse(sets.slice(sets.indexOf('['), sets.lastIndexOf(']') + 1));
    const live = list.find(s => s.status === 'live') || list[0];
    const all = fs.readFileSync(path.join(dir, live.file), 'utf8');
    const start = all.indexOf('champions:['), end = all.indexOf('traits:[', start);
    const txt = all.slice(start, end > start ? end : undefined);   // nur der Champion-Abschnitt (danach kommen die Traits)
    const names = [...txt.matchAll(/^\{"api":"[^"]*","n":"([^"]+)"/gm)].map(m => m[1]);
    const slug = n => n.toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return [...new Set(names.map(slug))].map(s => '/champions/' + s);
  } catch (e) { return []; }
}

// Seite zum nächsten Set (/tft-set-<Live-Set + 1>, app.js: renderNextSet) – steht schon vor dem PBE in der Sitemap, damit Google sie früh findet
function nextSet(){
  try {
    const sets = fs.readFileSync(path.join(process.cwd(), 'data', 'sets.js'), 'utf8');
    const list = JSON.parse(sets.slice(sets.indexOf('['), sets.lastIndexOf(']') + 1)), live = list.find(s => s.status === 'live') || list[0];
    // dazu die PBE-Tierlist (/tft-set-19/tierlist), solange das nächste Set im PBE ist – ab Release leitet sie auf /tierlist weiter
    const pbe = live && list.find(s => s.set === live.set + 1 && s.status === 'pbe');
    // die Seite des Live-Sets bleibt nach dem Release drin (rankt für „TFT Set 19“, ihre News hängen daran) – Set-Seiten gibt es ab Set 19
    return live ? [...(live.set >= 19 ? ['/tft-set-' + live.set] : []), '/tft-set-' + (live.set + 1), ...(pbe ? ['/tft-set-' + pbe.set + '/tierlist'] : [])] : [];
  } catch (e) { return []; }
}

// Comp-Seiten aus der veröffentlichten Tierlist des Live-Sets (tierlist-data-<Set>.js), Adresse wie in app.js (compHref)
function compPages(){
  try {
    const sets = fs.readFileSync(path.join(process.cwd(), 'data', 'sets.js'), 'utf8');
    const list = JSON.parse(sets.slice(sets.indexOf('['), sets.lastIndexOf(']') + 1));
    const live = list.find(s => s.status === 'live') || list[0];
    const txt = fs.readFileSync(path.join(process.cwd(), 'tierlist-data-' + live.set + '.js'), 'utf8');
    const data = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
    const slug = n => String(n || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const seen = new Set();
    return (data.comps || []).filter(c => !c.hidden).map(c => { const base = slug(c.name) || 'comp'; let k = base, n = 2; while (seen.has(k)) k = base + '-' + n++; seen.add(k); return '/comps/' + k; });
  } catch (e) { return []; }
}

// Flowcharts (app.js: FC, renderFlowcharts, renderProFc): Übersicht, Item-Holder, Pro-Auswahl, jeder Pro-Flowchart des Live-Sets und die Pro-Profile
// ab 2 Flowcharts (darunter noindex – dünne Kopie). Der Match-Flowchart (/flowcharts/tft-match-flowchart) kommt erst mit dem Patch-Read dazu – bis dahin noindex.
function flowcharts(){
  const out = ['/flowcharts', '/flowcharts/tft-item-holder-flowchart', '/flowcharts/tft-pro-flowchart'];
  try {
    const sets = fs.readFileSync(path.join(process.cwd(), 'data', 'sets.js'), 'utf8');
    const live = JSON.parse(sets.slice(sets.indexOf('['), sets.lastIndexOf(']') + 1)).find(s => s.status === 'live');
    const w = {}; new Function('window', fs.readFileSync(path.join(process.cwd(), 'data', 'flowcharts-pro.js'), 'utf8'))(w);
    const fc = (w.TFT_PRO_FC || []).filter(e => !e.set || !live || e.set === live.set), pros = new Set((w.TFT_PROS || []).map(p => p.slug));
    if ((w.TFT_ARTIFACT_FC || []).some(e => !e.set || !live || e.set === live.set)) out.push('/flowcharts/tft-artifact-flowchart');   // Artifact Flowchart (Vorschau unter dem Item-Holder)
    const mf = (w.TFT_MATCH_FC || []).filter(e => !e.set || !live || e.set === live.set);   // mein Profil, je Patch-Gruppe der Patchplan, je Pro-Vergleich eine Seite (wie mfPages in app.js)
    if (mf.length) out.push('/flowcharts/tft-match-flowchart', ...[...new Set(mf.map(e => String(e.patch).replace(/[a-z]$/i, '')))].map(g => '/flowcharts/tft-match-flowchart/patch-' + g.replace(/\./g, '-')),
      ...mf.filter(e => e.vs).map(e => '/flowcharts/tft-match-flowchart/pro-comparison-patch-' + String(e.patch).replace(/\./g, '-')));
    [...new Set(fc.map(e => e.pro))].filter(p => pros.has(p)).forEach(p => { const l = fc.filter(e => e.pro === p);
      out.push(...(l.length >= 2 ? ['/flowcharts/tft-pro-flowchart/' + p] : []), ...l.map(e => `/flowcharts/tft-pro-flowchart/${p}/${e.slug}`)); });
  } catch (e) {}
  return out;
}

// Reihenfolge nach Bereichen (erster Teil der Adresse), damit die Sitemap im Browser geordnet lesbar ist (assets/sitemap.xsl zeigt je Bereich eine Überschrift).
// Innerhalb eines Bereichs: Übersicht zuerst, Champions und Cheatsheets alphabetisch, sonst in der festen Reihenfolge (Ränge Eisen → Challenger, Patches neu → alt)
const SECTIONS = ['', 'tierlist', 'tools', 'tft-team-builder', 'flowcharts', 'cheatsheet', 'bibliothek', 'champions', 'guides', 'tft-erklaert', 'patches', 'tft-patch-countdown', 'ranks', 'tft-set', 'coaching', 'apply', 'about', 'impressum', 'datenschutz', 'bedingungen'];
function ordered(list){
  const sec = p => { const s = p.split('/')[1] || ''; return /^tft-set-\d+$/.test(s) ? 'tft-set' : s; };
  const rank = p => { const i = SECTIONS.indexOf(sec(p)); return i < 0 ? SECTIONS.length : i; };
  const abc = new Set(['champions', 'cheatsheet']);
  return list.map((p, i) => [p, i]).sort(([a, i], [b, j]) => rank(a) - rank(b) || (sec(a) === 'tft-set' ? a.split('/')[1].localeCompare(b.split('/')[1]) : 0)
    || (a.split('/').length - b.split('/').length) || (abc.has(sec(a)) ? a.localeCompare(b) : i - j)).map(([p]) => p);
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Änderungsdatum: Seiten, die aus den Spieldaten entstehen (Tools, Cheatsheets, Champions), ändern sich mit jedem Daten-Update;
// Patch-Seiten tragen ihr Patch-Datum. Andere Seiten bekommen kein Datum (lieber keins als ein falsches – Google nutzt es nur, wenn es stimmt)
function lastmods(){
  const out = {};
  try {
    const sets = fs.readFileSync(path.join(process.cwd(), 'data', 'sets.js'), 'utf8');
    const live = JSON.parse(sets.slice(sets.indexOf('['), sets.lastIndexOf(']') + 1)).find(s => s.status === 'live');
    if (live && live.generated) out.data = live.generated;
    // Haupt-Patch: Datum der letzten Patch-Aktualisierung (die steht mit auf der Seite)
    patchList().forEach(p => { const subs = patchSubs(p); if (p.date) out['/patches/' + String(p.id).replace('.', '-')] = subs.length ? subs[subs.length - 1].date : p.date; subs.forEach(x => { out[x.path] = x.date; }); });
  } catch (e) {}
  return out;
}
const modOf = (p, lm) => lm[p] || (/^\/(tools\/|cheatsheet|champions\/)/.test(p) ? lm.data : '');
// Vorschaubilder (1200 × 630) aus den Kopfdaten der Seiten (data/seo-meta.json) – als Bild-Angabe in der Sitemap
function ogImages(){
  try { const pages = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data', 'seo-meta.json'), 'utf8')).pages || {}; const out = {};
    Object.entries(pages).forEach(([p, m]) => { if (m.img && /\/assets\/og\//.test(m.img)) out[p] = m.img; }); return out; } catch (e) { return {}; }
}

// Erst alle deutschen, dann alle englischen Seiten. Jeder Eintrag nennt beide Sprachfassungen (hreflang) –
// so ordnet Google die deutsche und die englische Seite einander zu (zusätzlich zu den Verweisen im Kopf jeder Seite, app.js).
module.exports = (req, res) => {
  let host = req.headers['x-forwarded-host'] || req.headers.host || 'localhost';
  if (host === 'tftclimb.com') host = 'www.tftclimb.com';   // immer die kanonische Domain
  const base = (req.headers['x-forwarded-proto'] || 'https') + '://' + host;
  // Guides: Übersicht ab dem ersten erschienenen Guide, jeder Guide ab Freigabe – englisch nur mit fertiger Übersetzung
  const gOn = guidesOn(), aOn = articlesOn(), deOnly = new Set([...gOn.filter(g => !g.enOk).map(g => '/guides/' + g.de), ...aOn.filter(a => !a.en).map(a => a.p)]);
  // ohne Comp-Seiten (seit 16.11. nur noch in der Tierlist, /comps/… leitet dorthin um – compPages() bleibt für einen möglichen Neustart)
  const paths = ordered([...PAGES, ...flowcharts(), ...nextSet(), ...news(), ...champions(), ...patches(), ...(gOn.length ? ['/guides', ...gOn.map(g => '/guides/' + g.de)] : []), ...(aOn.length ? ['/tft-erklaert', ...aOn.map(a => a.p)] : [])]);
  const alt = p => (deOnly.has(p) ? ['de', p, 'x-default', p] : ['de', p, 'en', enPath(p), 'x-default', p]).reduce((s, v, i, a) => i % 2 ? s : s + `\n    <xhtml:link rel="alternate" hreflang="${v}" href="${esc(base + a[i + 1])}"/>`, '');
  const lm = lastmods(), img = ogImages();
  const entry = (loc, p) => { const d = modOf(p, lm), im = img[loc];
    return `  <url><loc>${esc(base + loc)}</loc>${d ? `<lastmod>${esc(d)}</lastmod>` : ''}${alt(p)}${im ? `\n    <image:image><image:loc>${esc(/^https?:/.test(im) ? im : base + im)}</image:loc></image:image>` : ''}\n  </url>`; };
  const urls = [...paths.map(p => entry(p, p)), ...paths.filter(p => !deOnly.has(p)).map(p => entry(enPath(p), p))];
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=86400');
  // Stylesheet nur für die Ansicht im Browser (eine Adresse pro Zeile, geordnet) – Suchmaschinen lesen weiter die XML
  res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?>\n<?xml-stylesheet type="text/css" href="/assets/sitemap.css"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`);
};
