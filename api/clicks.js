// TFTClimb – Aufrufe der Tools zählen (Blitze + Zahlen auf den Tool-Kacheln unter /tools, Hot-Bereich).
// Läuft als Vercel-Funktion unter /api/clicks:
//   GET            → {counts: {rolldown: 123, …}, today: {rolldown: 7, …}}   (60 s zwischengespeichert)
//   POST ?t=<tool> → zählt einen Aufruf dieses Tools (gesamt + heute)
// „Heute“ = Kalendertag in deutscher Zeit; die Tageszähler löschen sich nach 3 Tagen selbst.
// Speicher: Upstash Redis (Vercel → Storage → Upstash for Redis verbinden). Vercel legt die Zugangsdaten als
// KV_REST_API_URL / KV_REST_API_TOKEN (bzw. UPSTASH_REDIS_REST_URL / _TOKEN) an – sie stehen nie im Code.
// Ohne Speicher antwortet die Funktion mit counts: null, die Kacheln zeigen dann keine Zahl.
// Es wird nur die Zahl pro Tool gespeichert – keine IP, kein Cookie, nichts über die Besucher.
const TOOLS = ['builder', 'augments', 'drops', 'dps', 'rolldown', 'simulator', 'tierlist', 'streak', 'traitcalc', 'ladder', 'smeech', 'illbeats', 'fast8', 'heartsteel'];
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const DAY_TTL = 3 * 86400;

async function redis(path){
  const res = await fetch(`${URL_}/${path}`, {headers: {Authorization: `Bearer ${TOKEN}`}});
  if (!res.ok) throw new Error('Redis ' + res.status);
  return (await res.json()).result;
}
const day = () => new Intl.DateTimeFormat('sv-SE', {timeZone: 'Europe/Berlin'}).format(new Date());   // 2026-12-13
const dayKey = t => `tftclimb:clicksd:${day()}:${t}`;

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (!URL_ || !TOKEN) { res.setHeader('Cache-Control', 's-maxage=300'); res.end(JSON.stringify({counts: null})); return; }
  try {
    if (req.method === 'POST') {
      const t = String((req.query && req.query.t) || '');
      if (!TOOLS.includes(t)) { res.statusCode = 400; res.end(JSON.stringify({error: 'unknown tool'})); return; }
      const dk = dayKey(t);
      const [n, d] = await Promise.all([redis(`incr/tftclimb:clicks:${t}`), redis(`incr/${dk}`)]);
      if (d === 1) await redis(`expire/${dk}/${DAY_TTL}`);
      res.setHeader('Cache-Control', 'no-store');
      res.end(JSON.stringify({tool: t, count: n, today: d}));
      return;
    }
    const vals = await redis('mget/' + TOOLS.map(t => `tftclimb:clicks:${t}`).concat(TOOLS.map(dayKey)).join('/'));
    const counts = {}, today = {}, num = i => parseInt(vals && vals[i], 10) || 0;
    TOOLS.forEach((t, i) => { counts[t] = num(i); today[t] = num(TOOLS.length + i); });
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
    res.end(JSON.stringify({counts, today}));
  } catch (e) {
    res.statusCode = 502; res.setHeader('Cache-Control', 's-maxage=30');
    res.end(JSON.stringify({counts: null}));
  }
};
