// TFTClimb – Ist CrazYSlayt gerade live auf Twitch? (Knopf in der Topleiste, links neben den LP-Grenzen)
// Läuft als Vercel-Funktion unter /api/live → {live: true, viewers, title} | {live: false} | {live: null} (unbekannt)
// Quelle: die Kanal-Abfrage von TFT-Esports (/api/channels, hat die Twitch-Zugangsdaten) – serverseitig geholt, weil
// der Browser sie wegen CORS nicht direkt lesen darf. Hier liegen keine Zugangsdaten. 60 s im CDN zwischengespeichert.
const LOGIN = 'crazyslayt';
const SRC = `https://www.tft-esports.com/api/channels?login=${LOGIN}`;

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch(SRC, {signal: ctl.signal}); clearTimeout(t);
    if (!r.ok) throw new Error('channels ' + r.status);
    const ch = ((await r.json()).channels || {})[LOGIN];
    if (!ch) throw new Error('no channel');
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=120');
    res.end(JSON.stringify(ch.live ? {live: true, viewers: ch.viewers || 0, title: ch.title || ''} : {live: false}));
  } catch (e) {
    res.statusCode = 200; res.setHeader('Cache-Control', 's-maxage=30');
    res.end(JSON.stringify({live: null}));
  }
};
