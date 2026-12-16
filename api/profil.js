// TFTClimb – Live-Stats von CrazYSlayt (Seitenleiste und Profil /about/crazyslayt): Platz auf der EUW-Rangliste, Rang, LP, Spiele, Top 4, Siege.
// Läuft als Vercel-Funktion unter /api/profil. Quelle: die öffentliche EUW-Bestenliste von tactics.tools (dieselbe Seite wie /api/cutoffs) –
// dort steht jeder Spieler als JSON-Objekt {"num":217,"playerName":"…","tag":"…","rank":["MASTER I",59],"games":121,"top4":74,"won":20,…}.
// Vercel speichert die Antwort 10 Minuten zwischen. Steht er nicht in der Liste (zu weit unten) → {found:false}, die Seite zeigt dann den letzten Stand.
const NAME = 'CrazYSlayt', TAG = 'siQVi';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36 TFTClimb';

function parse(html){
  const i = html.indexOf(`"playerName":"${NAME}","tag":"${TAG}"`); if (i < 0) return null;
  const a = html.lastIndexOf('{"num":', i); if (a < 0) return null;
  const n = (k) => { const m = new RegExp(`"${k}":(\\d+)`).exec(html.slice(a, i + 600)); return m ? +m[1] : null; };
  const r = /"rank":\["([A-Z]+)(?: ([IV]+))?",(\d+)\]/.exec(html.slice(i, i + 400));
  if (!r) return null;
  return {num: n('num'), tier: r[1], div: r[2] || '', lp: +r[3], games: n('games'), top4: n('top4'), won: n('won')};
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch('https://tactics.tools/leaderboards/euw', {headers: {'user-agent': UA}, signal: ctl.signal});
    if (!r.ok) throw new Error('leaderboard ' + r.status);
    const me = parse(await r.text());
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1800');
    res.end(JSON.stringify(me ? {found: true, region: 'EUW', source: 'tactics.tools', checked: new Date().toISOString(), ...me} : {found: false}));
  } catch (e) {
    res.statusCode = 200; res.setHeader('Cache-Control', 's-maxage=60');
    res.end(JSON.stringify({found: null}));
  } finally { clearTimeout(timer); }
};
