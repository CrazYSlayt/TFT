/* ================= KAMPF-SIMULATOR =================
   Wird VOR app.js geladen: hier stehen nur Funktionen und Konstanten ohne Abhängigkeiten.
   Die Daten (CH_DATA, findItem, Builder-Bretter …) kommen erst beim Aufruf aus app.js.

   Regeln (Quellen: League-Wiki „TFT: Mana“, tftips.app „Battle“):
   - Ziel: nächster Gegner – wenigste Schritte bis zu einer Angriffsposition, dann Feld-Abstand, bei Gleichstand nach Rolle
     (Tanks zuerst, Assassins zuletzt – Riot, Patch 15.1), dann echter Abstand, dann bisheriges Ziel.
     Neuwahl nach jedem gelaufenen Feld, bis das Ziel in Reichweite ist. Nach Betäubung kein neues Ziel (Riot, Set 18).
   - Bewegung 500 (Verlängerung 700) Einheiten/s, ein Feld ≈ 180 Einheiten. Das Zielfeld wird beim Losgehen belegt.
   - Mana je Rolle (Riot, Patch 15.1): Tank 5 pro Angriff + erlittener Schaden (1 % vor + 3 % nach Abzug, max. 42,5),
     Fighter/Assassin/Marksman 10, Caster 7 + 2 pro Sekunde. Kein Mana bei Betäubung/während der Fähigkeit.
   - Schaden = Basis × Krit × Schadenssteigerung × 100/(100+Resistenz) × Durchhaltevermögen (multiplikativ).
   - Verlängerung ab 30 s: pro Sekunde Schaden und Angriffstempo ×1,1, Heilung/Schilde/CC −10 % (bis −70 %), ab 38 s CC-immun.
*/
const SIM_DT = 0.05, SIM_OT = 30, SIM_END = 45, SIM_HEXU = 180;
const SIM_STAR_HP = [1, 1.8, 3.24, 5.832], SIM_STAR_AD = [1, 1.5, 2.25, 3.375];
// Geschätzte Fähigkeitsstärke (Riot liefert die Zahlen für Set 18 nicht mit): [Kosten 1–5][Stern 1–3]
const SIM_MAGIC = [[260,390,585],[340,510,770],[440,660,1040],[600,900,2200],[900,1350,5200]];   // magischer Schaden bei 100 AP
const SIM_PHYS  = [[2.9,2.9,3],[3.2,3.2,3.4],[3.7,3.7,4],[4.3,4.3,7],[5.2,5.2,15]];          // × Angriffsschaden
const SIM_SHIELD = [[250,325,425],[325,425,550],[400,525,700],[500,650,1200],[600,800,2500]];
const SIM_STUN = [1.25, 1.5, 2];
const SIM_NOCOMBAT = ['Elderwood','Avatar','Bounty Seeker','Coven','Primal','Greenfather','Rival','Old Growth','Summoner','Apex Predator'];

// Spielfeld: 8 Reihen × 7 Felder (Reihe 0–3 Gegner, 4–7 du), ungerade Reihen um ein halbes Feld nach rechts versetzt
const SIM_GRID = (()=>{
  const cube = i => { const R = Math.floor(i/7), C = i%7; return [C - (R - (R&1))/2, R]; };
  const D = [];
  for(let a=0;a<56;a++){ const [xa,za] = cube(a); D[a] = new Int8Array(56); for(let b=0;b<56;b++){ const [xb,zb] = cube(b), dx = xa-xb, dz = za-zb; D[a][b] = (Math.abs(dx) + Math.abs(dz) + Math.abs(dx+dz)) / 2; } }
  const NB = D.map(row=>{ const o = []; row.forEach((d,j)=>{ if(d===1) o.push(j); }); return o; });
  const P = Array.from({length:56}, (_, i)=>{ const R = Math.floor(i/7), C = i%7; return {x:C + (R&1)*0.5 + 0.5, y:R*0.866 + 0.577}; });
  return {D, NB, P};
})();
const SIM_W = 7.5, SIM_H = 7*0.866 + 1.1547;
const simEu = (a, b) => { const p = SIM_GRID.P[a], q = SIM_GRID.P[b]; return Math.hypot(p.x-q.x, p.y-q.y); };
const simCell = (side, h) => { const r = Math.floor(h/7), c = h%7; return side===0 ? (4+r)*7 + c : (3-r)*7 + (6-c); };
function simRng(seed){ let a = seed >>> 0; return ()=>{ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- Fähigkeit aus dem offiziellen Text lesen ---------- */
const SIM_SPEC = {};
function simSpec(n){
  if(SIM_SPEC[n]) return SIM_SPEC[n];
  const d = CH_DATA[n] || {}, st = d.st || {};
  const txt = plainDesc(String((d.ab && (d.ab.dDe || d.ab.d)) || '').replace(/%i:scale\w+%/g, ' ').replace(/\\n|\r/g, ' ')).replace(/\{[^}]*\}/g, '').replace(/\s+/g, ' ');
  let act = txt, pas = '';
  const ia = txt.search(/Aktiv:/);
  if(ia >= 0){ pas = txt.slice(0, ia); act = txt.slice(ia + 6); }
  else if(/^\s*Passiv:/.test(txt)){ pas = txt; act = ''; }
  act = act.replace(/(\S+ Buff|Quest|Ahnendrachen-Buff):[\s\S]*$/, '')
    .replace(/(Verbrennen|Verbrennung|Verwundung|Verlangsamung|Magiefraktur|Fraktur|Manaraub|Präzision): [^.]*\.?/g, '');   // Begriffserklärungen am Ende
  // „Jede 4. Aktivierung …“: Zielwahl/Fläche gilt nur für diese Sonder-Aktivierung, sonst trifft die Fähigkeit normal
  const ev = act.match(/Jede (\d+)\. Aktivierung([\s\S]*)$/);
  const extra = ev ? ev[2] : '';
  if(ev) act = act.slice(0, ev.index);
  const has = re => re.test(act);
  const sents = act.split(/\.\s/);
  const s = {name:(d.ab && d.ab.n) || '', cost:d.c || 1, dt:'phys', dmg:false, tgt:'target', n:1, r:0, line:false, bounce:0, dot:false,
    self:{shield:false, heal:false}, ally:{shield:false, heal:false}, stun:false, taunt:false, dash:null, as:0, emp:0, burn:false, wound:false,
    shred:false, sunder:false, slow:false, counter:0, onHit:false, transform:false, splash:0, regen:false, aura:false, healOnHit:false, omni:0, ct:0.5, noCast:false};
  s.dmg = /Schaden/.test(act.replace(/den meisten Schaden verursacht hat/g, ''));
  s.dt = /magische[nm]? Schaden|magischen/.test(act) ? 'magic' : /absolute[nm]? Schaden/.test(act) ? 'true' : 'phys';
  if(has(/größte[n]? Gruppe|meisten Gegner|von den meisten Gegnern/)) s.tgt = 'cluster';
  else if(has(/(wenigsten|niedrigsten) Leben/)) s.tgt = 'lowest';
  else if(has(/entferntesten/)) s.tgt = 'farthest';
  else if(has(/nächstbefindlichen|Gegner in der Nähe|nahe Gegnergruppe|Gegnern in der Nähe/)){ s.tgt = 'near'; s.n = 3; }
  s.line = has(/Linie|durchbohrt|durchdrungen/);
  // Fläche: „Umkreis“ in einem Sprung-Satz ist die Sprungweite, keine Fläche
  const area = sents.filter(se=>!/Springt zu|springt zu|Springt zum/.test(se)).join('. ');
  const rm = area.match(/Umkreis von (\d+)/);
  s.r = rm ? +rm[1] : /angrenzende[n]? Gegner|angrenzenden Gegnern|an das Ziel angrenzen/.test(area) ? 1 : /Umkreis|kegelförmig|Feuersturm|Schwächungsfeld|alle Gegner/.test(area) ? 2 : 0;
  s.bounce = has(/abprall|Abpraller|aufteilt, um|zusätzliche Sterne|Kugeln, die sich/) ? 3 : 0;
  s.dot = sents.some(se=>/Schaden/.test(se) && /(über|im Verlauf von) +Sekunden|pro Sekunde|jede Sekunde|kanalisier/.test(se));
  if(has(/kanalisier|Laser auf das Ziel/)) s.ct = 1.5;
  sents.forEach(se=>{
    const al = /Verbündete/.test(se);
    if(/Schild/.test(se) && !/wenn der Schild bricht|Wenn der Schild bricht|Schilde dieser/.test(se)){ if(al) s.ally.shield = true; if(!al || /Shen|erhält|erhältst/.test(se)) s.self.shield = true; }
    if(/Leben wieder|heilt|heilst|heilen/.test(se) && !/Verwundung|Heilung\./.test(se)){ if(al) s.ally.heal = true; else s.self.heal = true; }
    if(/Angriffstempo/.test(se) && /(Erhält|erhält|erhältst|Erhalte|nächsten)/.test(se) && !/dem Verbündeten/.test(se)) s.as = 0.5;
  });
  s.stun = has(/betäub|hochgeschleudert|Schlaf versetzt/);
  s.taunt = has(/Verspottet Gegner/);
  if(has(/Springt zu|springt in|Stürmt los|stürmst durch|Springt zum/) && !has(/aus dem Boden/)) s.dash = s.tgt==='target' || s.tgt==='near' ? 'target' : s.tgt;
  if(has(/teleportierst vom/)) s.dash = 'away';
  if(s.dash) s.ct = 0.4;
  if(has(/nächsten (\S+ )?Angriffe/)) s.emp = 4;
  s.burn = has(/Verbrennung|brennt|entzünd|In Brand/);
  s.wound = has(/Verwundung/);
  s.shred = has(/Magieresistenz[^.]*(verringert|um)|verringert[^.]*Magieresistenz|Magiefraktur/);
  s.sunder = has(/Rüstung (des Gegners )?um|verringert die Rüstung|Rüstung um/) && !/Rüstung sowie|erhältst/.test(act);
  s.slow = has(/verlangsamt|Verlangsamung/);
  // Passiv und Sonderfälle
  if(ev) s.every = {n:+ev[1], line:/Linie|durchdrung|durchbohrt/.test(extra), cluster:/größte[n]? Gruppe|meisten Gegner/.test(extra)};
  if(st.mana > 0 && st.mana <= 5){ s.counter = st.mana; s.noCast = true; }
  if(!st.mana) s.noCast = true;
  if(/Angriffe verursachen[^.]*zusätzlichen magischen/.test(pas) || (!st.mana && /Angriffe/.test(pas))) s.onHit = true;
  if(has(/Angriffe in \S+gestalt|Verwandelt sich in eine Spinne/)) s.transform = true;
  if(/Angriffe werden durch einen Tanz|an das Ziel angrenzen/.test(pas)) s.splash = 0.5;
  if(/(Stellt|stellt) jede Sekunde[^.]*Leben wieder/.test(pas)) s.regen = true;
  if(/jede Sekunde[^.]*Schaden an Gegnern im Umkreis/.test(pas)) s.aura = true;
  if(/bei einem Angriff[^.]*Leben wieder/.test(pas)) s.healOnHit = true;
  if(/Omnivampir/.test(pas)) s.omni = 0.15;
  // eigene Werte (z. B. data/custom-<Set>.js → abilities) haben Vorrang vor der Schätzung
  const vals = Object.assign({}, (d.ab && d.ab.v) || {}, ((typeof TFT_CUSTOM_SET!=='undefined' && TFT_CUSTOM_SET.abilities) || {})[n] || {});
  const dk = Object.keys(vals).find(k=>/^((Magic|Physical)DamageCalc1|(Base|Spell|Magic|Physical)?Damage)$/i.test(k));
  if(dk && Array.isArray(vals[dk])) s.val = vals[dk];
  // Sets ohne Riot-Variablennamen (Set 19 von Hand gebaut: @v_31_47_74@): der erste Wert im aktiven Teil, auf den „… Schaden“ folgt
  if(!s.val){ const raw = String((d.ab && (d.ab.dDe || d.ab.d)) || ''), ia2 = raw.search(/Aktiv:/), part = ia2 >= 0 ? raw.slice(ia2) : raw;
    const m = part.match(/@(v_[A-Za-z0-9_]+)@(?:(?!@v_)[^.@])*?Schaden/); if(m && Array.isArray(vals[m[1]])) { s.val = vals[m[1]]; s.valAD = true;
      // mehrere Treffer aufs selbe Ziel („3 Konfettiregen auf das Ziel, die jeweils …“, „Fuchsfeuer auf das Ziel, jedes verursacht …“): Wert × Anzahl
      const at = part.indexOf(m[0]), se = part.slice(Math.max(0, part.lastIndexOf('.', at) + 1), at + m[0].length);
      if(/jeweils|jede[sr]? verursacht/.test(se) && /auf (das|dein) (aktuelle )?Ziel/.test(se)){
        let k = +((se.replace(/@[^@]+@/g, '').match(/(?:^|\s)(\d{1,2}) [A-ZÄÖÜ]/) || [])[1] || 0);
        if(!k){ const noun = (se.match(/\b([A-ZÄÖÜ][a-zäöüß]{4,})\b/g) || []).find(w=>new RegExp('(\\d{1,2}) ' + w).test(raw)); if(noun) k = +raw.match(new RegExp('(\\d{1,2}) ' + noun))[1]; }
        if(k > 1 && k <= 20) s.val = s.val.map(x=>x * k);
      } } }
  return SIM_SPEC[n] = s;
}
const simStarVal = (arr, star) => arr.length >= 4 ? arr[star] : arr[Math.min(arr.length, star) - 1];
// Riot legt Fähigkeiten nach Manakosten aus: billige Fähigkeiten (30 Mana) sind schwächer als teure (100+ Mana)
const simManaF = u => u.maxMana > 5 ? Math.min(1.5, Math.max(0.4, u.maxMana / 70)) : 1;
function simPow(u){   // Schaden einer Fähigkeit (vor Aufteilung), geschätzt nach Kosten, Sternen und Manakosten
  const sp = u.spec, c = Math.min(5, Math.max(1, u.cost)) - 1, s = u.star - 1;
  // Set-19-Werte (valAD) sind schon mit dem Grund-AD verrechnet – mit Items/Buffs wächst normaler Schaden mit dem AD-Bonus
  if(sp.val) return (+simStarVal(sp.val, u.star) || 0) * (sp.dt==='magic' ? sAP(u)/100 : sp.valAD && sp.dt==='phys' ? sAD(u)/Math.max(1, u.ad0) : 1);
  return (sp.dt==='phys' ? sAD(u) * SIM_PHYS[c][s] * sAP(u)/100 : SIM_MAGIC[c][s] * sAP(u)/100) * simManaF(u);
}
const simShieldVal = u => SIM_SHIELD[Math.min(5, Math.max(1, u.cost)) - 1][u.star - 1] * sAP(u)/100 * simManaF(u);

/* ---------- Kampf-Zustand und Grundfunktionen ---------- */
let SS = null;   // laufende Simulation
const sOtN = () => Math.max(0, Math.floor(SS.t - SIM_OT));
const sOtDmg = () => Math.pow(1.1, sOtN());
const sOtRed = () => Math.max(0.3, 1 - 0.1 * sOtN());
const sBuff = (u, k) => { let v = 0; for(const b of u.buffs) if(b.k===k && b.end > SS.t) v += b.v; return v; };
const sDeb = (u, k) => { let v = 0; for(const b of u.debs) if(b.k===k && b.end > SS.t && b.v > v) v = b.v; return v; };
function sAD(u){ return u.ad0 * Math.max(0, 1 + u.adP + sBuff(u, 'adP')); }
function sAP(u){ return u.ap + sBuff(u, 'ap'); }
function sAS(u){ const a = u.as0 * (u.asLock ? 1 : 1 + u.asP + sBuff(u, 'asP')) * (1 - sDeb(u, 'slow')) * (SS.t >= SIM_OT ? Math.pow(1.1, sOtN()) : 1); return Math.min(5, Math.max(0.2, a)); }
function sAR(u){ return (u.ar + sBuff(u, 'ar') + (u.gargRes||0) + (u.monoRes||0) + (u.teamRes||0)) * (1 - sDeb(u, 'sunder')); }
function sMR(u){ return (u.mr + sBuff(u, 'mr') + (u.gargRes||0) + (u.monoRes||0) + (u.teamRes||0)) * (1 - sDeb(u, 'shred')); }
const sAlive = side => SS.units.filter(u=>u.alive && u.side===side);
const sTargetable = e => e.alive && e.untarget <= SS.t;
const sEnemiesNear = (u, cell, r) => SS.units.filter(e=>e.alive && e.side!==u.side && SIM_GRID.D[cell][e.cell] <= r);
const sLowestAlly = u => sByKey(SS.units.filter(a=>a.alive && a.side===u.side && !a.plant), a=>a.hp/a.maxHp)[0];
function sEvery(u, p, f){ let next = p; u.on.tick.push(()=>{ while(SS.t >= next - 1e-9){ next += p; f(); } }); }
function sAt(u, time, f){ let done = false; u.on.tick.push(()=>{ if(!done && SS.t >= time - 1e-9){ done = true; f(); } }); }
function sLow(u, p, f){ u.on.low.push({p, f, done:false}); }
function sDebuff(t, k, v, dur, src){ if(!t.alive) return; const ex = t.debs.find(b=>b.k===k && b.src===src); if(ex){ ex.v = Math.max(ex.v, v); ex.end = Math.max(ex.end, SS.t + dur); } else t.debs.push({k, v, end:SS.t + dur, src}); }
function sDot(src, tgt, total, dur, type){ if(total > 0 && tgt.alive) SS.dots.push({src, tgt, dps:total/dur, end:SS.t + dur, type}); }
function sLog(k, o){ if(!SS.quiet) SS.ev.push(Object.assign({t:SS.t, k}, o)); }
const sName = u => `\u0001${u.id}\u0002`;   // wird in der Ansicht durch den farbigen Namen ersetzt

function sShield(src, tgt, v, dur, label, onBreak){
  if(!tgt.alive || v <= 0) return;
  v *= sOtRed();
  tgt.shields.push({v, end:SS.t + dur, onBreak});
  if(src) src.shielded += v;
  tgt.recv = (tgt.recv||0) + v;
  if(label) sLog('shield', {s:tgt.id, txt:L(`${sName(tgt)} erhält ${Math.round(v)} Schild (${label})`, `${sName(tgt)} gains ${Math.round(v)} shield (${label})`)});
}
function sHeal(src, tgt, v){
  if(!tgt.alive || v <= 0) return 0;
  v *= (1 - sDeb(tgt, 'wound')) * sOtRed();
  const h = Math.min(v, tgt.maxHp - tgt.hp);
  tgt.hp += h; if(src) src.healed += h;
  tgt.recv = (tgt.recv||0) + h;
  return h;
}
function sStun(src, tgt, dur){
  if(!tgt.alive || tgt.ccImm > SS.t || SS.t >= SIM_OT + 8) return;
  dur *= sOtRed();
  tgt.stunEnd = Math.max(tgt.stunEnd, SS.t + dur);
  sLog('stun', {s:src ? src.id : -1, d:tgt.id, txt:L(`${sName(tgt)} ist ${fmtNum(Math.round(dur*10)/10)} s betäubt`, `${sName(tgt)} is stunned for ${fmtNum(Math.round(dur*10)/10)} s`)});
}
function sDamage(src, tgt, raw, type, o){
  o = o || {};
  if(!tgt.alive || raw <= 0 || tgt.invuln > SS.t) return 0;
  let dmg = raw, crit = false;
  if(src && o.canCrit && SS.rng() < Math.min(1, src.crit + sBuff(src, 'crit'))){ dmg *= src.critD; crit = true; }
  if(src && src.dmgMul) dmg *= src.dmgMul;   // Rakan-Klone: 30 % Schaden
  if(src && !o.dot){ let amp = 1 + src.amp + sBuff(src, 'amp') - sDeb(src, 'weak') + sDeb(tgt, 'vuln'); for(const f of src.on.amp) amp += f(tgt, type, o); dmg *= amp; }
  if(src && sDeb(src, 'capt') && SS.team[1 - src.side].classical) dmg *= 0.9;   // Classical: Gefesselte verursachen 10 % weniger Schaden
  dmg *= sOtDmg();
  const pre = dmg;
  if(type==='phys') dmg *= 100 / (100 + Math.max(0, sAR(tgt) * (1 - (o.arPen||0))));
  else if(type==='magic') dmg *= 100 / (100 + Math.max(0, sMR(tgt) * (1 - (o.mrPen||0))));
  if(type!=='true'){
    let m = 1;
    for(const x of tgt.dr) m *= 1 - (typeof x==='function' ? x() : x);
    for(const b of tgt.buffs) if(b.k==='dr' && b.end > SS.t) m *= 1 - b.v;
    if(o.atk) m *= tgt.atkTaken;
    if(o.ab && tgt.abRed) m *= 1 - tgt.abRed;
    dmg *= m;
  }
  if(tgt.flatRed && !o.dot) dmg = Math.max(0, dmg - tgt.flatRed);   // Kennen: fester Abzug von jedem Treffer
  if(tgt.link && tgt.link.alive && dmg > 0){ const r = dmg * 0.7; dmg -= r; sDamage(src, tgt.link, r, 'true', {dot:true, noHooks:true}); }   // R&B: Mel → Rell
  if(tgt.role === 'tank' && tgt.maxMana > 5 && tgt.manaLock <= SS.t && tgt.stunEnd <= SS.t) tgt.mana = Math.min(tgt.maxMana, tgt.mana + Math.min(42.5, pre*0.01 + dmg*0.03));
  let rest = dmg;
  if(tgt.shields.length){
    tgt.shields.sort((a,b)=>a.end - b.end);
    for(const s of tgt.shields){ if(s.end <= SS.t || s.v <= 0) continue; const take = Math.min(s.v, rest); s.v -= take; rest -= take; if(s.v <= 0 && s.onBreak) s.onBreak(); if(rest <= 0) break; }
    tgt.shields = tgt.shields.filter(s=>s.v > 0 && s.end > SS.t);
  }
  const loss = Math.min(tgt.hp, rest);
  tgt.hp -= loss;
  if(src){ src.dealt[type] += dmg; }
  tgt.taken += dmg;
  if(src && src.alive && loss > 0){ const ov = src.omni + sBuff(src, 'omni'); if(ov > 0) sHeal(src, src, loss * ov); }
  if(src && !o.noHooks) for(const f of src.on.hit) f(tgt, dmg, type, o, crit);
  if(!o.noHooks) for(const f of tgt.on.hurt) f(src, dmg, type, o);
  // Pentakill: die ersten Gegner unter 10 % Leben werden hingerichtet
  if(tgt.alive && tgt.hp > 0.5 && tgt.hp / tgt.maxHp < 0.1 && !tgt.plant && SS.team[1 - tgt.side].pk > 0){
    SS.team[1 - tgt.side].pk--; sLog('proc', {s:src ? src.id : -1, d:tgt.id, txt:L(`Pentakill richtet ${sName(tgt)} hin`, `Pentakill executes ${sName(tgt)}`)}); sDie(tgt, src); }
  if(tgt.alive){
    if(tgt.hp <= 0.5) sDie(tgt, src);
    else for(const l of tgt.on.low) if(!l.done && tgt.hp / tgt.maxHp < l.p){ l.done = true; l.f(); }
  }
  if(o.sum) o.sum.v += dmg;
  return dmg;
}
function sDie(u, killer){
  if(!u.alive) return;
  if(u.revive){ const f = u.revive; u.revive = null; if(f()) return; }   // z. B. Olaf
  u.hp = 0; u.alive = false; u.deathT = SS.t; u.st = 'dead';
  if(SS.occ[u.cell]===u.id) SS.occ[u.cell] = -1;
  sLog('death', {s:u.id, txt:L(`${sName(u)} wurde besiegt${killer && killer!==u ? ' von ' + sName(killer) : ''}`, `${sName(u)} was defeated${killer && killer!==u ? ' by ' + sName(killer) : ''}`)});
  if(killer && killer.alive){ killer.kills++; for(const f of killer.on.kill) f(u); }
  for(const f of SS.team[1 - u.side].enemyDeath) f(u, killer);
}

/* ---------- Bewegung und Zielwahl ---------- */
function sBfs(u){
  const dist = new Int16Array(56).fill(-1), prev = new Int16Array(56).fill(-1), q = [u.cell];
  dist[u.cell] = 0;
  // Nachbarn in zufälliger Drehung abarbeiten: bei gleich langen Wegen gewinnt keine Seite systematisch
  const off = Math.floor(SS.rng() * 6);
  for(let i=0;i<q.length;i++){ const c = q[i], nbs = SIM_GRID.NB[c], L = nbs.length; for(let j=0;j<L;j++){ const nb = nbs[(j + off) % L]; if(dist[nb] >= 0 || SS.occ[nb] !== -1) continue; dist[nb] = dist[c] + 1; prev[nb] = c; q.push(nb); } }
  return {dist, prev, tie:SS.rng()};
}
function sStepsTo(u, e, bfs){
  const D = SIM_GRID.D;
  if(D[u.cell][e.cell] <= u.range) return {steps:0, goal:u.cell};
  let best = 99, goal = -1, bk = Infinity;
  for(let c=0;c<56;c++){
    const d = bfs.dist[c]; if(d <= 0 || D[c][e.cell] > u.range) continue;
    const k = d * 100 + simEu(c, e.cell) + ((c * 7919 + bfs.tie * 1e4) % 97) / 1e5;   // Gleichstand: zufällig, aber pro Suche fest
    if(k < bk){ bk = k; best = d; goal = c; }
  }
  return {steps:best, goal};
}
function sPick(u, bfs){
  if(u.taunt && u.taunt.alive && u.tauntEnd > SS.t && sTargetable(u.taunt)) return u.taunt;
  // Reihenfolge: Schritte bis zur Angriffsposition, Feld-Abstand, Rolle (Tanks zuerst, Assassins zuletzt – Riot seit Patch 15.1),
  // echter Abstand (±0,05 Felder), bisheriges Ziel, sonst Zufall
  const cmp = (a, b) => { for(let i=0;i<a.length;i++) if(a[i]!==b[i]) return a[i] - b[i]; return 0; };
  let best = null, bk = null;
  for(const e of SS.units){
    if(e.side===u.side || !sTargetable(e)) continue;
    const k = [sStepsTo(u, e, bfs).steps, SIM_GRID.D[u.cell][e.cell], SIM_AGGRO[e.role] != null ? SIM_AGGRO[e.role] : 1, Math.round(simEu(u.cell, e.cell)*20), e===u.tgt ? 0 : 1, SS.rng()];
    if(!bk || cmp(k, bk) < 0){ best = e; bk = k; }
  }
  return best;
}
function sMoveTo(u, cell, dur, jump){
  if(SS.occ[u.cell]===u.id) SS.occ[u.cell] = -1;
  u.from = u.cell; u.cell = cell; SS.occ[cell] = u.id;
  u.mvT0 = SS.t; u.mvT1 = SS.t + dur; u.jump = !!jump;
}
function sStep(u, tg, bfs){
  const {goal} = sStepsTo(u, tg, bfs);
  if(goal < 0 || goal===u.cell){ u.st = 'idle'; u.path = null; return; }
  const path = []; let c = goal;
  while(c !== u.cell && c >= 0){ path.unshift(c); c = bfs.prev[c]; }
  u.path = path;
  sMoveTo(u, path[0], SIM_HEXU / (SS.t >= SIM_OT ? 700 : 500), false);
  u.st = 'move';
}
function sFreeNear(cell, ref){   // freies Feld neben `cell`, möglichst nah an `ref`
  const c = SIM_GRID.NB[cell].filter(x=>SS.occ[x]===-1).map(x=>[x, simEu(x, ref) + SS.rng()*1e-3]).sort((a,b)=>a[1] - b[1]);
  return c.length ? c[0][0] : -1;
}
const sByKey = (list, key) => list.map(x=>[x, key(x) + SS.rng()*1e-3]).sort((a,b)=>a[1] - b[1]).map(x=>x[0]);   // sortieren, Gleichstand zufällig
function sLine(u, main, en){   // Ziel plus die Gegner, die (grob) dahinter auf derselben Linie stehen
  const D = SIM_GRID.D, dm = D[u.cell][main.cell];
  return [main, ...en.filter(e=>e!==main && D[u.cell][e.cell] > dm && D[u.cell][e.cell] - D[main.cell][e.cell] >= dm - 0.5).slice(0, 3)];
}
function sCluster(u, list, r){
  let best = null, bn = -1;
  for(const e of list){ const n = list.filter(x=>SIM_GRID.D[x.cell][e.cell] <= Math.max(1, r)).length + SS.rng()*0.5; if(n > bn){ bn = n; best = e; } }
  return best;
}

/* ---------- Angriff und Fähigkeit ---------- */
function sAttack(u, tg){
  u.atkCD = 1 / sAS(u);
  u.attacks++;
  for(const f of u.on.atk) f(tg);
  sLog('atk', {s:u.id, d:tg.id, r:u.range > 1 ? 1 : 0});
  const sp = u.spec, ad = sAD(u);
  if(u.empAtk && u.empAtk.n > 0){ const e = u.empAtk; e.n--; if(!e.n){ u.empAtk = null; if(e.b) e.b.end = SS.t; } e.f(tg); }   // verstärkte/ersetzte Angriffe (Set 19)
  else if(u.atkRep && u.atkRep(tg)){}
  else if(sp.counter && u.attacks % sp.counter===0){
    const sum = {v:0}; sDamage(u, tg, simPow(u) * 0.6, sp.dt, {ab:true, canCrit:u.prec, sum});
    sLog('cast', {s:u.id, d:tg.id, hits:[tg.id], v:Math.round(sum.v), txt:L(`${sName(u)}: ${esc(sp.name || 'Fähigkeit')} trifft ${sName(tg)} für ${Math.round(sum.v)}`, `${sName(u)}: ${esc(sp.name || 'Ability')} hits ${sName(tg)} for ${Math.round(sum.v)}`)});
  } else sDamage(u, tg, ad, 'phys', {atk:true, canCrit:true});
  if(u.emp > 0){ u.emp--; sDamage(u, tg, u.empD, sp.dt, {ab:true, canCrit:u.prec}); }
  if(sp.onHit || (sp.transform && u.casts > 0)) sDamage(u, tg, simPow(u) * 0.15, 'magic', {ab:true});
  if(sp.splash) sEnemiesNear(u, tg.cell, 1).filter(e=>e!==tg).forEach(e=>sDamage(u, e, ad * sp.splash, 'phys', {noHooks:true}));
  if(sp.healOnHit) sHeal(u, u, u.maxHp * 0.02);
  if(u.manaLock <= SS.t && u.maxMana > 5) u.mana = Math.min(u.maxMana, u.mana + u.manaAtk + u.manaOnAtk);   // Mana pro Angriff je Rolle
}
function sCast(u, tg, free){
  const sp = u.spec, t = SS.t;
  if(!free) u.mana = 0;
  u.casts++;
  if(u.ab19){   // Set 19: Fähigkeit einzeln nach Riots Text
    const ab = u.ab19, prev = SC;
    SC = {u, sum:{v:0}, hits:[], main:tg, raw:0, parts:[]};
    u.castEnd = Math.max(u.castEnd, t + (ab.ct || 0.5)); u.manaLock = Math.max(u.manaLock, u.castEnd);
    ab.cast(u, tg);
    const c = SC; SC = prev;
    if(u.encore && ab.proj && c.raw > 0){   // Encore: ein zusätzliches Projektil mit geringerer Wirkung
      const e = c.main && c.main.alive ? c.main : sNearest(u, u.cell, 1)[0];
      if(e){ c.sum.v += sDamage(u, e, c.raw * u.encore, ab.proj, {ab:true, noHooks:true}); c.parts.push(L('Zugabe-Projektil', 'Encore projectile')); }
    }
    for(const g of u.on.cast) g();
    SS.units.forEach(e=>{ if(e.alive && e.side!==u.side && e.ionic && SIM_GRID.D[e.cell][u.cell] <= 2) sDamage(e, u, u.maxMana * e.ionic, 'magic', {noHooks:true}); });
    const m = c.main || tg, hits = c.hits;
    sLog('cast', {s:u.id, d:m ? m.id : -1, hits, r:0, c:m ? m.cell : u.cell, v:Math.round(c.sum.v), txt:`${sName(u)} ${L('wirkt', 'casts')} ${esc(sp.name || L('Fähigkeit', 'ability'))}${hits.length ? L(' auf ', ' on ') + hits.slice(0,3).map(id=>sName(SS.units[id])).join(', ') + (hits.length > 3 ? ` +${hits.length-3}` : '') : ''}${c.sum.v ? ` – ${Math.round(c.sum.v)} ${L('Schaden', 'damage')}` : ''}${c.parts.length ? (c.sum.v ? ', ' : ' – ') + c.parts.join(', ') : ''}`});
    return;
  }
  u.castEnd = t + sp.ct; u.manaLock = t + sp.ct;
  const sum = {v:0}, hits = [];
  const P = simPow(u), dt = sp.dt, en = sAlive(1 - u.side).filter(sTargetable);
  let main = tg;
  if(sp.dash){
    const pool = en.filter(e=>SIM_GRID.D[u.cell][e.cell] <= 4);
    const pick = sp.dash==='lowest' ? sByKey(pool, e=>e.hp/e.maxHp)[0] : sp.dash==='farthest' ? sByKey(pool, e=>-SIM_GRID.D[u.cell][e.cell])[0] : sp.dash==='cluster' ? sCluster(u, pool, 1) : tg;
    if(sp.dash==='away'){
      const c = SIM_GRID.NB[u.cell].concat(...SIM_GRID.NB[u.cell].map(x=>SIM_GRID.NB[x])).filter((x,i,a)=>a.indexOf(x)===i && SS.occ[x]===-1).sort((a,b)=>SIM_GRID.D[b][tg.cell] - SIM_GRID.D[a][tg.cell])[0];
      if(c !== undefined && SIM_GRID.D[c][tg.cell] <= u.range){ const from = u.cell; sMoveTo(u, c, 0.3, true); sLog('jump', {s:u.id, from, to:c, txt:L(`${sName(u)} teleportiert sich von ${sName(tg)} weg`, `${sName(u)} teleports away from ${sName(tg)}`)}); }
    } else if(pick){
      const dest = SIM_GRID.D[u.cell][pick.cell]===1 ? u.cell : sFreeNear(pick.cell, u.cell);
      if(dest >= 0 && dest !== u.cell){
        const from = u.cell; sMoveTo(u, dest, 0.35, true);
        u.taunt = null; u.tauntEnd = 0;   // wer per Fähigkeit wegspringt, ist dem Spott entkommen und bleibt beim Sprungziel
        const why = sp.dash==='lowest' ? L(' (wenigstes Leben)', ' (lowest health)') : sp.dash==='farthest' ? L(' (am weitesten weg)', ' (farthest away)') : sp.dash==='cluster' ? L(' (größte Gruppe)', ' (largest group)') : '';
        sLog('jump', {s:u.id, from, to:dest, d:pick.id, txt:L(`${sName(u)} springt zu ${sName(pick)}${why}`, `${sName(u)} jumps to ${sName(pick)}${why}`)});
      }
      main = pick; if(u.tgt !== pick){ u.tgt = pick; u.tgtSince = t; }
    }
  } else if(sp.tgt==='lowest'){ main = sByKey(en.filter(e=>SIM_GRID.D[u.cell][e.cell] <= u.range + 2), e=>e.hp/e.maxHp)[0] || tg; }
  else if(sp.tgt==='farthest'){ main = sByKey(en.filter(e=>SIM_GRID.D[u.cell][e.cell] <= 6), e=>-SIM_GRID.D[u.cell][e.cell])[0] || tg; }
  else if(sp.tgt==='cluster'){ main = sCluster(u, en, sp.r || 1) || tg; }
  // Wer wird getroffen?
  let targets = [], f = 1;
  const center = u.range <= 1 && sp.r === 1 && sp.tgt!=='cluster' ? u.cell : main.cell;
  if(sp.tgt==='near'){ targets = sByKey(en, e=>SIM_GRID.D[u.cell][e.cell] + simEu(u.cell, e.cell)/100).slice(0, sp.n); f = 0.6; }
  else if(sp.line){ targets = sLine(u, main, en); f = 0.75; }
  else if(sp.r > 0){ targets = en.filter(e=>SIM_GRID.D[center][e.cell] <= sp.r); if(!targets.includes(main) && center===main.cell) targets.unshift(main); f = 0.65; }
  else if(sp.bounce){ targets = [main, ...sByKey(en.filter(e=>e!==main), e=>SIM_GRID.D[main.cell][e.cell]).slice(0, sp.bounce)]; }
  else targets = [main];
  targets = targets.filter(Boolean);
  if(sp.self.shield || sp.self.heal || sp.ally.shield || sp.ally.heal) f *= 0.75;
  if(sp.emp){ u.emp = sp.emp; u.empD = P * 0.35; }
  if(sp.as) u.buffs.push({k:'asP', v:sp.as, end:t + 4});
  if(sp.dmg && !sp.emp){
    targets.forEach((e, i)=>{
      const v = P * f * (sp.bounce && i > 0 ? 0.5 : 1);
      if(sp.dot) sDot(u, e, v, 3, dt); else sDamage(u, e, v, dt, {ab:true, canCrit:u.prec, sum});
      hits.push(e.id);
    });
  }
  if(sp.every && u.casts % sp.every.n===0){   // Sonder-Aktivierung (z. B. jede 4.): stärker, ggf. als Linie durch die größte Gruppe
    const c = (sp.every.cluster && sCluster(u, en, 1)) || main;
    if(c) (sp.every.line ? sLine(u, c, en) : [c]).forEach(e=>{ sDamage(u, e, P * (sp.every.line ? 1.1 : 1.5), dt, {ab:true, canCrit:u.prec, sum}); if(!hits.includes(e.id)) hits.push(e.id); });
  }
  targets.forEach(e=>{
    if(sp.burn) sDebuff(e, 'burn', 0.015, 3, u);
    if(sp.wound) sDebuff(e, 'wound', 0.33, 3, u);
    if(sp.shred) sDebuff(e, 'shred', 0.3, 4, u);
    if(sp.sunder) sDebuff(e, 'sunder', 0.3, 4, u);
    if(sp.slow) sDebuff(e, 'slow', 0.3, 2, u);
  });
  if(sp.stun) (sp.r > 0 ? targets : [main]).forEach(e=>sStun(u, e, SIM_STUN[u.star-1]));
  // Spott: Gegner im Umkreis von 2 Feldern – wer gerade springt (z. B. Kha'Zix auf die Backline), wird nicht zurückgezogen
  if(sp.taunt) sEnemiesNear(u, u.cell, 2).filter(e=>!(e.jump && e.mvT1 > t)).forEach(e=>{ e.taunt = u; e.tauntEnd = t + 2; e.tgt = u; });
  if(sp.self.shield) sShield(u, u, simShieldVal(u), 4);
  if(sp.self.heal) sHeal(u, u, simShieldVal(u) * 0.8);
  if(sp.ally.shield || sp.ally.heal){
    sByKey(SS.units.filter(a=>a.alive && a.side===u.side && a!==u && !a.plant), a=>a.hp/a.maxHp).slice(0, 2).forEach(a=>{
      if(sp.ally.shield) sShield(u, a, simShieldVal(u) * 0.6, 4); else sHeal(u, a, simShieldVal(u) * 0.5);
    });
  }
  for(const g of u.on.cast) g();
  // Ionenfunke in der Nähe: Wirken kostet Leben
  SS.units.forEach(e=>{ if(e.alive && e.side!==u.side && e.ionic && SIM_GRID.D[e.cell][u.cell] <= 2) sDamage(e, u, u.maxMana * e.ionic, 'magic', {noHooks:true}); });
  const parts = [];
  if(sum.v) parts.push(L(`${Math.round(sum.v)} Schaden`, `${Math.round(sum.v)} damage`));
  if(sp.dot && sp.dmg && !sp.emp) parts.push(L('Schaden über Zeit', 'damage over time'));
  if(sp.emp) parts.push(L(`nächste ${sp.emp} Angriffe verstärkt`, `next ${sp.emp} attacks empowered`));
  if(sp.self.shield) parts.push(L('Schild', 'shield')); if(sp.self.heal) parts.push(L('Heilung', 'healing'));
  if(sp.stun) parts.push(L('Betäubung', 'stun')); if(sp.taunt) parts.push(L('Spott', 'taunt'));
  sLog('cast', {s:u.id, d:main ? main.id : -1, hits, r:sp.r, c:center, v:Math.round(sum.v), txt:`${sName(u)} ${L('wirkt', 'casts')} ${esc(sp.name || L('Fähigkeit', 'ability'))}${hits.length ? L(' auf ', ' on ') + hits.slice(0,3).map(id=>sName(SS.units[id])).join(', ') + (hits.length > 3 ? ` +${hits.length-3}` : '') : ''}${parts.length ? ' – ' + parts.join(', ') : ''}`});
}

/* ---------- Ein Schritt pro Unit ---------- */
function sTick(u){
  const t = SS.t;
  for(const f of u.on.tick) f();
  if(!u.alive || u.plant){ if(u.plant) u.st = 'idle'; return; }
  if(u.stunEnd > t){ u.st = 'stun'; return; }
  u.atkCD -= SIM_DT;
  if(u.maxMana > 5 && u.manaLock <= t && u.regen) u.mana = Math.min(u.maxMana, u.mana + u.regen * SIM_DT);
  if(u.mvT1 > t){ u.st = u.jump ? 'jump' : 'move'; return; }
  if(u.castEnd > t){ u.st = 'cast'; return; }
  u.jump = false;
  let tg = u.tgt;
  const forced = u.taunt && u.taunt.alive && u.tauntEnd > t && sTargetable(u.taunt) ? u.taunt : null;
  if(forced) tg = forced;
  if(!(tg && sTargetable(tg) && SIM_GRID.D[u.cell][tg.cell] <= u.range)){
    const bfs = sBfs(u), nt = forced || sPick(u, bfs);
    if(nt !== u.tgt){ u.tgt = nt; u.tgtSince = t; if(nt) sLog('tgt', {s:u.id, d:nt.id, txt:L(`${sName(u)} nimmt ${sName(nt)} ins Visier`, `${sName(u)} targets ${sName(nt)}`)}); }
    tg = nt;
    if(!tg){ u.st = 'idle'; u.path = null; return; }
    if(SIM_GRID.D[u.cell][tg.cell] > u.range){ sStep(u, tg, bfs); return; }
  }
  u.path = null;
  if(!u.spec.noCast && u.maxMana > 5 && u.mana >= u.maxMana){ sCast(u, tg); u.st = 'cast'; return; }
  if(u.atkCD <= 0) sAttack(u, tg);
  u.st = 'atk';
}
function sTickDots(){   // alle 0,5 s: Verbrennung, Blutung, Schaden über Zeit
  SS.units.forEach(u=>{
    if(!u.alive) return;
    ['burn','burnI'].forEach(k=>{ const b = u.debs.filter(x=>x.k===k && x.end > SS.t).sort((a,c)=>c.v - a.v)[0]; if(b) sDamage(b.src && b.src.alive ? b.src : null, u, u.maxHp * b.v * 0.5, 'true', {dot:true, noHooks:true}); });
    u.debs = u.debs.filter(b=>b.end > SS.t); u.buffs = u.buffs.filter(b=>b.end > SS.t);
  });
  SS.dots = SS.dots.filter(d=>{ if(d.tgt.alive) sDamage(d.src, d.tgt, d.dps * 0.5, d.type, {dot:true, noHooks:true, ab:true}); return d.end > SS.t + 0.01 && d.tgt.alive; });
  SS.hots = SS.hots.filter(h=>{ if(h.tgt.alive) sHeal(h.src, h.tgt, h.ps * 0.5); return h.end > SS.t + 0.01 && h.tgt.alive; });
  SS.zones = SS.zones.filter(z=>{ if(!z.keep && !z.src.alive) return false; z.f(); return z.end > SS.t + 0.01; });
}

/* ---------- Items, Traits, Augments ---------- */
function sItemStats(u, fx){
  Object.entries(fx || {}).forEach(([k, v])=>{
    if(typeof v !== 'number') return;
    if(k==='AD') u.adP += v; else if(k==='AP') u.ap += v; else if(k==='AS') u.asP += v/100;
    else if(k==='Health') u.hpF += v; else if(k==='BonusPercentHP') u.hpP += v;
    else if(k==='Armor') u.ar += v; else if(k==='MagicResist') u.mr += v;
    else if(k==='CritChance') u.crit += v/100; else if(k==='ManaRegen') u.regen += v; else if(k==='StatOmnivamp') u.omni += v;
  });
}
const SIM_ITEMS = {
  adaptivehelm(u, fx){ if(u.row <= 1){ u.ar += fx.FrontlineResists||30; u.mr += fx.FrontlineResists||30; } else { u.adP += (fx.BacklineADAP||10)/100; u.ap += fx.BacklineADAP||10; } },
  archangelsstaff(u, fx){ sEvery(u, fx.IntervalSeconds||5, ()=>{ u.ap += fx.APPerInterval||20; }); },
  bloodthirster(u, fx){ sLow(u, (fx.HealthThreshold||40)/100, ()=>{ sShield(u, u, u.maxHp*(fx.ShieldHealthPercent||25)/100, fx.ShieldDuration||5, L('Blutdürster', 'Bloodthirster')); u.omni += (fx.BonusOmnivamp||0)/100; }); },   // BonusOmnivamp: Set 19
  bluebuff(u, fx){ u.mana += fx.StartMana||0; },   // Set 19: Kampfbeginn +10 Mana
  bramblevest(u, fx){ u.atkTaken *= 1 - (fx.AutoDamageReduction||0.05); let cd = 0;
    u.on.hurt.push((src, d, ty, o)=>{ if(!o.atk || SS.t < cd) return; cd = SS.t + (fx.ICD||2); sEnemiesNear(u, u.cell, 1).forEach(e=>sDamage(u, e, fx['1StarAoEDamage']||100, 'magic', {noHooks:true})); }); },
  crownguard(u, fx){ u.on.start.push(()=>sShield(u, u, u.maxHp*(fx.ShieldSize||25)/100, fx.ShieldDuration||8, L('Kronenwächter', 'Crownguard'))); sAt(u, fx.ShieldDuration||8, ()=>{ u.ap += fx.ShieldBonusAP||0; }); },   // Set 19 ohne AP-Bonus (stattdessen stärkere Heilung/Schilde, nicht simuliert)
  deathblade(u, fx){ u.amp += fx.BonusDamage||fx.ModifiedAD||0.1; },   // Set 19: +15 % AD aus allen Quellen ≈ 15 % mehr Schaden
  dragonsclaw(u, fx){ sEvery(u, fx.HealthRegenInterval||2, ()=>sHeal(u, u, u.maxHp*(fx.PercentHealthDamage||2.5)/100)); },
  edgeofnight(u, fx){ sLow(u, (fx.HealthThreshold||60)/100, ()=>{ u.untarget = SS.t + (fx.StealthDuration||1); u.debs = []; u.stunEnd = Math.min(u.stunEnd, SS.t);
    SS.units.forEach(e=>{ if(e.tgt===u){ e.tgt = null; } }); sLog('proc', {s:u.id, txt:L(`${sName(u)} wird kurz unangreifbar (Schneide der Nacht)`, `${sName(u)} becomes untargetable for a moment (Edge of Night)`)}); }); },
  evenshroud(u, fx){ u.buffs.push({k:'ar', v:fx.BonusResists||15, end:fx.BonusResistDuration||15}, {k:'mr', v:fx.BonusResists||15, end:fx.BonusResistDuration||15});
    sEvery(u, 0.5, ()=>sEnemiesNear(u, u.cell, fx.HexRange||2).forEach(e=>{ sDebuff(e, 'sunder', (fx.ARReductionAmount||30)/100, 1, u); sDebuff(e, 'shred', (fx.ARReductionAmount||30)/100, 1, u); })); },
  gargoylestoneplate(u, fx){ sEvery(u, 0.25, ()=>{ u.gargRes = SS.units.filter(e=>e.alive && e.side!==u.side && e.tgt===u).length * (fx.ArmorPerEnemy||10); }); },
  giantslayer(u, fx){ u.on.amp.push(t=>t.maxHp > 1750 ? (fx.DamageAmp||0.15) : 0); },
  guinsoosrageblade(u, fx){ u.on.atk.push(()=>{ u.asP += (fx.AttackSpeedPerStack||7)/100; }); },
  handofjustice(u, fx){ u.omni += fx.StatOmnivamp_NotStatBar||0.12; u.adP += fx.AD_NotStatBar||0.15; u.ap += fx.AP_NotStatBar||15; },
  hextechgunblade(u, fx){ u.on.hit.push((t, d)=>{ const a = sLowestAlly(u); if(a) sHeal(u, a, d*(fx.AllyHealing||0.2)); }); },
  infinityedge(u){ u.prec = true; },
  jeweledgauntlet(u){ u.prec = true; },
  ionicspark(u, fx){ u.ionic = (fx.ManaRatio||150)/100; sEvery(u, 0.5, ()=>sEnemiesNear(u, u.cell, fx.HexRange||2).forEach(e=>sDebuff(e, 'shred', (fx.MRShred||30)/100, 1, u))); },
  krakensfury(u, fx){ let n = 0; const cap = fx.MaxStacks||15; u.on.atk.push(()=>{ if(n < cap){ n++; u.adP += fx.ADOnAttack||0.035; if(n===cap) u.asP += fx.ASCapstone||0.15; } }); },
  lastwhisper(u, fx){ u.on.hit.push(t=>sDebuff(t, 'sunder', (fx.ArmorReductionPercent||30)/100, fx.ArmorBreakDuration||3, u)); },
  morellonomicon(u, fx){ u.on.hit.push((t, d, ty, o)=>{ if(!o.ab) return; sDebuff(t, 'burn', (fx.BurnPercent||1)/100, fx.BurnDuration||10, u); sDebuff(t, 'wound', (fx.GrievousWoundsPercent||33)/100, fx.BurnDuration||10, u); }); },
  nashorstooth(u, fx){ u.manaOnAtk += fx.BaseManaOnHit||2; },
  protectorsvow(u, fx){ u.mana += fx.CombatStartMana||20; sLow(u, (fx.HealthThreshold||40)/100, ()=>sShield(u, u, u.maxHp*(fx.ShieldHealthPercent||20)/100, fx.ShieldDuration||60, L('Beschützerschwur', 'Protector\'s Vow'))); },
  quicksilver(u, fx){ u.ccImm = fx.SpellShieldDuration||18; sEvery(u, 2, ()=>{ if(SS.t < u.ccImm) u.asP += fx.ProcAttackSpeed||0.03; }); },
  rabadonsdeathcap(u, fx){ u.amp += fx.BonusDamage||fx.ModifiedAP||0.15; },
  redbuff(u, fx){ u.amp += fx.BonusDamage||0.06; u.on.hit.push(t=>{ sDebuff(t, 'burn', (fx.BurnPercent||1)/100, fx.Duration||5, u); sDebuff(t, 'wound', (fx.HealingReductionPct||33)/100, fx.Duration||5, u); }); },
  spearofshojin(u, fx){ u.manaOnAtk += fx.FlatManaRestore||5; },
  spiritvisage(u, fx){ sEvery(u, fx.HealTickRate||1, ()=>sHeal(u, u, Math.min(fx.MaxHeal||250, (u.maxHp - u.hp)*(fx.MissingHealthHeal||0.02)))); },
  steadfastheart(u, fx){ u.dr.push(()=>u.hp/u.maxHp > (fx.ThresholdForEmpower||0.5) ? (fx.EmpoweredDurability||0.15) : (fx.BaseDurability||0.05)); },
  steraksgage(u, fx){ sLow(u, (fx.HealthThreshold||60)/100, ()=>sShield(u, u, u.maxHp*(fx.PercentHealthShield||0.4), fx.ShieldDuration||4, L('Steraks Pfand', 'Sterak\'s Gage'))); },
  strikersflail(u, fx){ u.on.hit.push((t, d, ty, o, crit)=>{ if(crit && u.buffs.filter(b=>b.k==='amp' && b.flail && b.end > SS.t).length < (fx.MaxStacks||4)) u.buffs.push({k:'amp', v:fx.BuffDamageAmp||0.05, end:SS.t + (fx.Duration||5), flail:1}); }); },
  sunfirecape(u, fx){ sEvery(u, fx.ICD||2, ()=>sEnemiesNear(u, u.cell, fx.HexRange||2).forEach(e=>{ sDebuff(e, 'burn', (fx.BurnPercent||1)/100, fx.BurnDuration||10, u); sDebuff(e, 'wound', (fx.GrievousWoundsPercent||33)/100, fx.BurnDuration||10, u); })); },
  titansresolve(u, fx){ let n = 0; const cap = fx.StackCap||25; const add = ()=>{ if(n >= cap) return; n++; u.adP += fx.StackingAD||0.02; u.ap += fx.StackingSP||2; if(n===cap){ u.amp += fx.StackedAmp||0; if(fx.StackedHealth){ const h = u.maxHp*fx.StackedHealth/100; u.maxHp += h; u.hp += h; } } }; u.on.atk.push(add); u.on.hurt.push(add); },   // Set 18: Schadensverstärkung, Set 19: +20 % max. Leben
  voidstaff(u, fx){ u.on.hit.push(t=>sDebuff(t, 'shred', (fx.MRShred||30)/100, fx.MRShredDuration||5, u)); },
  zhonyasparadox(u, fx){ sLow(u, (fx.PercentHealthThreshold||40)/100, ()=>{ u.invuln = SS.t + (fx.InvulnDuration||3); u.stunEnd = Math.max(u.stunEnd, u.invuln); sLog('proc', {s:u.id, txt:L(`${sName(u)} ist ${fx.InvulnDuration||3} s unverwundbar (Zhonyas Paradoxon)`, `${sName(u)} is invulnerable for ${fx.InvulnDuration||3} s (Zhonya's Paradox)`)}); }); },
  statikkshiv(u, fx){ u.on.atk.push(()=>{ if(u.attacks % 3) return; sByKey(sAlive(1-u.side), e=>SIM_GRID.D[u.cell][e.cell]).slice(0, fx.NumTargets||4).forEach(e=>{ sDamage(u, e, (fx.Damage||30) * sAP(u)/100, 'magic', {noHooks:true}); sDebuff(e, 'shred', 0.3, 5, u); }); }); },
  titanichydra(u, fx){ u.on.hit.push((t, d, ty, o)=>{ if(!o.atk) return; sEnemiesNear(u, t.cell, 1).filter(e=>e!==t).forEach(e=>sDamage(u, e, sAD(u)*(fx.PercentAttackDamageSplash||6)/100 + u.maxHp*(fx.PercentMaxHealthSplash||4)/100, 'phys', {noHooks:true})); }); },
  mittens(u, fx){ u.dr.push((fx.PercentDR||25)/100 * 0.4); },
};
// Schwarzdorn-Opferfeld und Rollen kommen aus data/custom-<Set>.js
const simBlackthorn = () => (typeof TFT_CUSTOM_SET!=='undefined' && TFT_CUSTOM_SET.blackthorn) || null;
const SIM_ROLE_DE = {tank:'Tank', ad:'AD', ap:'AP'};
const SIM_TANK_TRAITS = ['Defender','Juggernaut','Vanguard','Brawler','Monolith','Bastion','Bruiser','Warden','Guardian','Juggernaut'];
// Kampf-Rollen (seit Set 15, Patch 15.1 – Riot): Mana pro Angriff je Rolle, Caster zusätzlich 2 Mana pro Sekunde, Mana aus erlittenem
// Schaden nur für Tanks. Zielwahl bei gleichem Abstand: Tanks zuerst, Assassins zuletzt. Specialists haben eigene Regeln – hier wie Fighter.
const SIM_ROLE_MANA = {tank:5, fighter:10, assassin:10, marksman:10, caster:7, specialist:10};
const SIM_AGGRO = {tank:0, assassin:2};   // alle anderen 1
function simCombatRole(n){
  const r = ((typeof TFT_CUSTOM_SET!=='undefined' && TFT_CUSTOM_SET.combatRoles) || {})[n]; if(r) return r;
  return simRole(n) === 'tank' ? 'tank' : 'fighter';   // ohne Eintrag: Tank-Traits und Nahkampf → Tank, sonst Fighter
}
function simRole(n){
  const r = ((typeof TFT_CUSTOM_SET!=='undefined' && TFT_CUSTOM_SET.roles) || {})[n]; if(r) return r;
  const d = CH_DATA[n] || {}, st = d.st || {};
  if((st.range||1) <= 1 && (d.t||[]).some(t=>SIM_TANK_TRAITS.includes(t))) return 'tank';
  return simSpec(n).dt==='magic' ? 'ap' : 'ad';
}
// Steht auf dem Opferfeld eine Unit und ist Schwarzdorn aktiv? (Das Opfer zählt vor dem Kampf noch für die Traits mit.)
function simSacrifice(board){
  const cfg = simBlackthorn(), b = cfg && board[cfg.hex];
  if(!b || !CH_DATA[b.u]) return null;
  const team = {board:Object.entries(board).map(([h, x])=>({u:x.u, h:+h, s:x.s, i:x.i}))};
  return compTraits(team).some(t=>t.n==='Blackthorn') ? b : null;
}
const simTraitVals = (name, k) => { const tr = TFT_DATA.traits.find(x=>x.n===name); return tr ? Object.assign({}, ...(tr.fx||[]).filter(f=>f.min <= k).map(f=>f.v||{})) : {}; };
// Rückgabe: 'teil' = vereinfacht, sonst voll simuliert
const SIM_TRAITS = {
  Ravager(v, m){ m.forEach(u=>{ u.omni += v.Omnivamp||0; u.on.amp.push(t=>(v.BonusDamagePercentBase||0) * (t.hp/t.maxHp < (v.EnemyHealthThreshold||0.5) ? 2 : 1)); }); },
  Solar(v, m, all){ all.forEach(u=>{ u.on.start.push(()=>sShield(u, u, u.maxHp*(v.ShieldRatio||0.05), 99)); u.on.amp.push((t, ty)=>ty==='magic' ? (v.BonusMagicDamage||0) : 0); }); return 'teil'; },
  Sprykin(v, m){ const r = m.slice().sort((a,b)=>b.cost - a.cost || b.star - a.star)[0]; if(r){ r.hpP += v.HealthIncrease||0; r.asP += v.AttackSpeedIncrease||0; } return 'teil'; },
  Adaptor(v, m){ m.forEach(u=>{ if(u.spec.dt==='magic') u.ap += (v.ADAPGain||0)*100; else u.adP += v.ADAPGain||0; }); },
  Hunter(v, m){ m.forEach(u=>{ u.adP += v.HunterAD||0; u.on.amp.push(t=>t===u.tgt && SS.t - u.tgtSince >= (v.HunterDuration||3) ? (v.DamageAmp||0) : 0); }); },
  Invoker(v, m, all){ all.forEach(u=>{ u.regen += m.includes(u) ? (v.InvokerManaBonus||0) : (v.TeamManaRegen||0); }); },
  Rapidfire(v, m, all){ all.forEach(u=>{ u.asP += v.TeamAS||0; }); m.forEach(u=>{ let n = 0; u.on.atk.push(()=>{ if(n < (v.MaxStacks||10)){ n++; u.asP += v.ASperAttack||v.ASPerAttack||0; } }); }); },
  Juggernaut(v, m, all){ all.forEach(u=>u.dr.push(m.includes(u) ? (v.JuggernautDurability||0) : (v.TeamDurability||0))); },
  Inferno(v, m){ m.forEach(u=>u.on.hit.push(t=>{ sDebuff(t, 'burnI', (v.HPBurnPerSecond||1)/100, v.Duration||3, u); sDebuff(t, 'wound', (v.WoundPercent||33)/100, v.Duration||3, u); })); },
  Attuned(v, m, all){ all.forEach(u=>{ u.dr.push((v.Durability||0)/2); u.amp += (v.DamageAmp||0)/2; }); return 'teil'; },
  Vanguard(v, m){ m.forEach(u=>{ const sh = ()=>sShield(u, u, u.maxHp*(v.MaxHealthShield||0), v.ShieldDuration||10, L('Frontkämpfer', 'Vanguard')); u.on.start.push(sh); sLow(u, v.HealthThreshold||0.5, sh); if(v.DurabilityIncrease) u.dr.push(()=>u.shields.length ? v.DurabilityIncrease : 0); }); },
  Brawler(v, m, all){ all.forEach(u=>{ u.hpF += v.BrawlerTeamHealth||0; }); m.forEach(u=>{ u.hpP += v.BrawlerHealthPercent||0; }); },
  Blackthorn(v, m, all, k, ctx){
    const cfg = simBlackthorn(), s = ctx.sac;
    if(!cfg){ all.forEach(u=>{ u.hpF += v.Health||0; }); return 'teil'; }
    if(!s) return 'nein';   // ohne Opfer auf dem Feld gibt es keinen Bonus
    const d = CH_DATA[s.u], role = simRole(s.u), r = cfg.role[role] || {};
    const f = ((cfg.mult[(d ? d.c : 1) - 1] || [])[(s.s||1) - 1] || 0) * (1 + (v.StatMultiplier||0));
    all.forEach(u=>{ u.hpF += v.Health||0; });
    m.forEach(u=>{ u.hpP += (r.hpP||0)*f; u.ar += (r.res||0)*f; u.mr += (r.res||0)*f; u.adP += (r.adP||0)*f; u.asP += (r.asP||0)*f; u.regen += (r.regen||0)*f; u.amp += (r.amp||0)*f; });
    const bits = [];
    if(r.hpP) bits.push(`+${fmtNum(Math.round(r.hpP*f*1000)/10)} % ${L('Leben', 'health')}`); if(r.res) bits.push(`+${fmtNum(Math.round(r.res*f*10)/10)} ${L('Rüstung & MR', 'armor & MR')}`);
    if(r.adP) bits.push(`+${fmtNum(Math.round(r.adP*f*1000)/10)} % AD`); if(r.asP) bits.push(`+${fmtNum(Math.round(r.asP*f*1000)/10)} % ${L('Angriffstempo', 'attack speed')}`);
    if(r.regen) bits.push(`+${fmtNum(Math.round(r.regen*f*10)/10)} ${L('Manareg.', 'mana regen')}`); if(r.amp) bits.push(`+${fmtNum(Math.round(r.amp*f*1000)/10)} % ${L('Schadenssteigerung', 'damage amp')}`);
    ctx.info.sac = {u:s.u, s:s.s||1, role, f, hp:v.Health||0, bits};
    sLog('sac', {s:-1, side:ctx.side, txt:L(`${esc(s.u)} ${'★'.repeat(s.s||1)} wird auf dem Schwarzdorn-Feld geopfert (${SIM_ROLE_DE[role]}) – alle Champions +${v.Health||0} Leben, Schwarzdorn: ${bits.join(', ')}`, `${esc(s.u)} ${'★'.repeat(s.s||1)} is sacrificed on the Blackthorn hex (${SIM_ROLE_DE[role]}) – all champions +${v.Health||0} health, Blackthorn: ${bits.join(', ')}`)});
    return 'ja';
  },
  Executioner(v, m){ m.forEach(u=>{ u.crit += v.CritChance||0; u.prec = true; if(v.BonusBleedPercent) u.on.hit.push((t, d)=>sDot(u, t, d*v.BonusBleedPercent, v.BleedDuration||3, 'true')); }); },
  Riftbeast(v, m){ if(!v.CapstoneAD) return 'teil'; m.forEach(u=>{ const grow = ()=>{ u.adP += v.CapstoneAD; u.ap += (v.CapstoneAP||0)*100; u.asP += v.CapstoneAspd||0; u.ar += v.CapstoneArmor||0; u.mr += v.CapstoneMR||0; u.maxHp += v.CapstoneHealth||0; u.hp += v.CapstoneHealth||0; }; u.on.start.push(grow); sEvery(u, 5, grow); }); return 'teil'; },
  Caustic(v, m){ m.forEach(u=>u.on.hit.push(t=>{ sDebuff(t, 'sunder', (v.ShredPercent||30)/100, v.ShredDuration||4, u); sDebuff(t, 'shred', (v.ShredPercent||30)/100, v.ShredDuration||4, u); })); },
  Fae(v, m){ m.forEach(u=>{ let el = 0; sEvery(u, 2.5, ()=>{ if(el < 7){ el++; u.adP += (v.ADAP||0)/100; u.ap += v.ADAP||0; } }); sLow(u, v.HealThreshold||0.5, ()=>sHeal(u, u, u.maxHp*(v.Heal||0)/100*Math.max(1, el))); }); return 'teil'; },
  Lunar(v, m, all){ const got = new Set(); m.forEach(l=>{ got.add(l); all.forEach(a=>{ if(SIM_GRID.D[a.cell][l.cell]===1) got.add(a); }); });
    got.forEach(u=>{ const x = m.includes(u) ? 1 + (v.LunarMultiplier||0) : 1; u.asP += (v.AttackSpeed||0)*x; u.ap += (v.AbilityPower||0)*100*x; }); },
  Defender(v, m, all){ all.forEach(u=>{ const x = m.includes(u) ? (v.DefenderDefenseGain||0) : (v.NonDefenderDefenseGain||0); u.ar += x; u.mr += x; }); },
  Spellweaver(v, m, all){ all.forEach(u=>{ u.ap += (m.includes(u) ? (v.SpellweaverAP||0) : (v.TeamwideAP||0))*100; }); m.forEach(u=>u.on.cast.push(()=>{ u.ap += (v.APPerCast||0)*100; })); },
  Thornmaiden(v, m, all){ all.forEach(u=>u.dr.push(v.BaseDurability||0)); return 'teil'; },
  'Flora Fatalis'(v, m){ m.forEach(u=>u.on.kill.push(()=>{ u.mana = Math.min(u.maxMana, u.mana + (v.Mana||10)); if(v.PercentHeal){ const a = sLowestAlly(u); if(a) sHeal(u, a, a.maxHp*v.PercentHeal); } })); },
  Monolith(v, m){ m.forEach(u=>sEvery(u, 0.25, ()=>{ u.monoRes = SS.units.filter(e=>e.alive && e.side!==u.side && e.tgt===u).length*(v.Resists||10); })); },
  Blossom(v, m){ m.forEach(u=>{ u.adP += v.ADAP||0; u.ap += (v.ADAP||0)*100; u.hpP += v.BonusHealth||0; }); },
};
function simTraitGeneric(v, m){   // unbekannte Traits (andere Sets): erkennbare Werte auf die Träger anwenden
  let any = false;
  Object.entries(v).forEach(([k, x])=>{
    if(typeof x !== 'number') return; const kk = k.toLowerCase();
    const add = f=>{ m.forEach(f); any = true; };
    if(/^(ad|bonusad|adpercent)$/.test(kk)) add(u=>{ u.adP += x; });
    else if(/^(ap|abilitypower)$/.test(kk)) add(u=>{ u.ap += x < 2 ? x*100 : x; });
    else if(/^(as|attackspeed)$/.test(kk)) add(u=>{ u.asP += x < 2 ? x : x/100; });
    else if(/^(health|bonushealth|hp)$/.test(kk)) add(u=>{ if(x < 2) u.hpP += x; else u.hpF += x; });
    else if(/^(armor|bonusarmor)$/.test(kk)) add(u=>{ u.ar += x; });
    else if(/^(magicresist|mr|bonusmr)$/.test(kk)) add(u=>{ u.mr += x; });
    else if(/^resists$/.test(kk)) add(u=>{ u.ar += x; u.mr += x; });
    else if(/durability/.test(kk)) add(u=>{ u.dr.push(x); });
    else if(/^damageamp$/.test(kk)) add(u=>{ u.amp += x; });
    else if(/omnivamp/.test(kk)) add(u=>{ u.omni += x; });
    else if(/^critchance$/.test(kk)) add(u=>{ u.crit += x < 1 ? x : x/100; });
    else if(/manaregen/.test(kk)) add(u=>{ u.regen += x; });
  });
  return any ? 'teil' : 'nein';
}
const simAugKey = en => normN(String(en).replace(/\+$/, '').replace(/\s+(I{1,3}|IV)$/, ''));
const SIM_AUGS = {
  tonsofstats(fx, all){ all.forEach(u=>{ u.hpF += fx.Health||0; u.adP += fx.ADAP||0; u.ap += (fx.ADAP||0)*100; u.ar += fx.Resists||0; u.mr += fx.Resists||0; u.asP += fx.AttackSpeed||0; u.mana += fx.Mana||0; }); },
  celestialblessing(fx, all){ const o = fx.OmnivampI||fx.OmnivampII||fx.OmnivampIII||0; all.forEach(u=>{ u.omni += o; }); },
  focusedfire(fx, all){ all.forEach(u=>{ u.adP += fx.AD||fx.BaselineAD||0; sEvery(u, fx.Timer||fx.ProcDelay||5, ()=>{ u.adP += fx.StackAD||fx.ADPerProc||0; }); }); },
  glasscannon(fx, all){ all.filter(u=>u.row >= 2).forEach(u=>{ u.amp += fx.DamageAmp||0; u.on.start.push(()=>{ u.hp = u.maxHp*(fx.StartingHP||fx.Health||0.8); }); }); },
  ascension(fx, all){ all.forEach(u=>sAt(u, fx.Delay||12, ()=>{ u.amp += (fx.DamageAmp||0)/100; })); },
  partialascension(fx, all){ all.forEach(u=>sAt(u, fx.Delay||12, ()=>{ u.amp += (fx.DamageAmp||0)/100; })); },
  maceswill(fx, all){ all.forEach(u=>{ u.crit += fx.CritChance||0; }); },
  jeweledlotus(fx, all){ all.forEach(u=>{ u.crit += (fx.CritChance||0)/100; u.critD += fx.CritDamage||0; u.prec = true; }); },
  waterlotus(fx, all){ all.forEach(u=>{ u.crit += fx.CritChance||0; u.prec = true; }); },
  bodyguardtraining(fx, all){ const v = (fx.ArmorBonus||0) + 8*(fx.PlayerLevelBonus||0); all.forEach(u=>{ u.ar += v; u.mr += v; }); },
  boxinglessons(fx, all){ const n = all.filter(u=>u.row===0).length; all.forEach(u=>{ u.hpF += n*(fx.Health||fx.HealthIncreasePerFrontLiner||0); }); },
  crownswill(fx, all){ all.forEach(u=>{ u.ap += fx.AP||0; u.ar += fx.Armor||0; }); },
  spearswill(fx, all){ all.forEach(u=>{ u.adP += fx.AD||0; u.mana += fx.Mana||0; }); },
  youhavemybow(fx, all){ all.forEach(u=>{ u.asP += (fx.AS||0)/100; }); },
  cyberneticimplants(fx, all){ all.filter(u=>u.items.length).forEach(u=>{ u.hpF += fx.HP||fx.HPFromGold||0; u.adP += fx.AD||fx.ADFromGold||0; }); },
  cyberneticuplink(fx, all){ all.filter(u=>u.items.length).forEach(u=>{ u.hpF += fx.Health||fx.HPFromGold||0; u.regen += fx.ManaRegen||fx.ManaRegenFromGold||0; }); },
  findyourcenter(fx, all){ const u = all.find(x=>x.row===0 && x.col===3); if(u){ u.amp += fx.DamageAmpPercent||0; u.hpP += fx.MaxHealthMultiplier||0; } },
  grouphug(fx, all){ all.forEach(u=>{ const n = all.filter(a=>a!==u && SIM_GRID.D[a.cell][u.cell]===1).length; u.ar += n*(fx.Resists||0); u.mr += n*(fx.Resists||0); }); },
  keepers(fx, all){ all.forEach(u=>{ if(all.some(a=>a!==u && SIM_GRID.D[a.cell][u.cell]===1)) u.on.start.push(()=>sShield(u, u, fx.ShieldHealth||0, fx.ShieldDuration||8)); }); },
  makeshiftarmor(fx, all){ all.filter(u=>!u.items.length && !u.plant).forEach(u=>{ u.ar += fx.Resists||0; u.mr += fx.Resists||0; }); },
  bestfriends(fx, all){ const nb = u=>all.filter(a=>a!==u && SIM_GRID.D[a.cell][u.cell]===1); all.forEach(u=>{ const n = nb(u); if(n.length===1 && nb(n[0]).length===1){ u.asP += fx.AS||0; u.ar += fx.Armor||0; u.mr += fx.Armor||0; } }); },
  itemcollector(fx, all){ const k = Math.min(new Set(all.flatMap(u=>u.items.map(i=>i.id))).size, fx.MaxCap||99); all.forEach(u=>{ u.adP += k*(fx.AD||0); u.ap += k*(fx.AP||0); u.hpF += (fx.BaseHP||0) + k*(fx.Health||0); }); },
  standunited(fx, all, ctx){ const n = ctx.traits.filter(t=>!t.uniq).length; all.forEach(u=>{ u.adP += n*(fx.AD||0); u.ap += n*(fx.AP||0); }); },
  verticality(fx, all){ all.forEach(u=>{ const n = all.filter(a=>a!==u && a.tr.some(t=>u.tr.includes(t))).length; u.adP += n*(fx.ADAP||0); u.ap += n*(fx.ADAP||0)*100; u.ar += n*(fx.Resists||0); u.mr += n*(fx.Resists||0); }); },
  misfits(fx, all, ctx){ const n = ctx.traits.filter(t=>t.uniq).length; all.forEach(u=>{ u.hpF += n*(fx.Health||0); }); },
  gildedsteel(fx, all){ if(all.some(u=>u.cost===5)) all.filter(u=>u.cost < 5).forEach(u=>u.dr.push(fx.Durability||0)); },
  holdtheline(fx, all){ const n = all.filter(u=>u.row===0).length; all.filter(u=>u.row >= 2).forEach(u=>{ u.adP += n*(fx.AD||0); u.ap += n*(fx.AP||0); }); },
  legionofthrees(fx, all){ all.filter(u=>u.cost===3 || u.items.some(i=>i.cat==='emblem')).forEach(u=>{ u.hpF += fx.HealthAmount||0; u.asP += fx.AS||0; }); },
  vampiricvitality(fx, all){ all.forEach(u=>{ u.omni += fx.OmnivampStatBonus||0; }); },
  sunandmoon(fx, all){ const solar = new Set(all.filter(u=>u.tr.includes('Solar')).map(u=>u.n)).size; all.filter(u=>u.tr.includes('Lunar')).forEach(u=>{ u.hpF += fx.Health||0; u.amp += solar*(fx.DamageAmp||0); }); },
  healingorbs(fx, all, ctx){ const v = fx.HealthFromHealingOrbSilver||fx.HealthFromHealingOrbGold||0; ctx.team.enemyDeath.push(dead=>{ const a = sByKey(sAlive(ctx.side).filter(x=>!x.plant), x=>SIM_GRID.D[x.cell][dead.cell])[0]; if(a) sHeal(a, a, v); }); },
  chargetransfer(fx, all){ all.forEach(u=>{ u.amp += (fx.DamageAmp||0)/100; }); },
  natureshelter(fx, all){ all.filter(u=>!u.plant && all.some(p=>p.plant && SIM_GRID.D[p.cell][u.cell]===1)).forEach(u=>{ u.asP += fx.AS||0; sEvery(u, fx.HealInterval||2, ()=>sHeal(u, u, u.maxHp*(fx.Heal||0))); }); },
  cursedcrown(fx, all){ all.forEach(u=>u.dr.push(fx.DurabilityBonus||0)); },
  flexible(fx, all){ const n = all.reduce((s, u)=>s + u.items.filter(i=>i.cat==='emblem').length, 0); all.forEach(u=>{ u.hpF += n*(fx.Health||0); }); },
  sweettreats(fx, all){ const n = all.reduce((s, u)=>s + u.items.length, 0); all.forEach(u=>{ u.hpF += n*(fx.HealthPerItem||0); }); },
  urf(fx, all){ all.filter(u=>u.items.some(i=>/spatula|fryingpan/i.test(i.id))).forEach(u=>{ u.asP += fx.AS||0; u.regen += fx.ManaRegen||0; }); },
  messhall(fx, all){ all.forEach(u=>sAt(u, fx.EndSeconds||10, ()=>{ u.asP += fx.AttackSpeed||0; })); },
  bronzeforlife(fx, all, ctx){ const n = ctx.traits.filter(t=>t.cls===1).length; all.forEach(u=>{ u.amp += n*(fx.DamageAmp||fx.DamageAmpBonus||0); u.ar += n*(fx.Armor||fx.Resists||0); u.mr += n*(fx.Armor||fx.Resists||0); }); },
  retribution(fx, all){ all.filter(u=>u.items.some(i=>normN(i.en)==='handofjustice')).forEach(u=>{ u.crit += fx.CritChance||0; u.prec = true; }); },
};

/* ================= SET 19: FÄHIGKEITEN UND TRAITS NACH RIOTS TEXT =================
   Jede Fähigkeit ist einzeln nachgebaut (Sprünge, Hechtrollen, Hinrichtungen, verstärkte Angriffe, Zonen …).
   Werte: die @v_…@-Zahlen aus dem Fähigkeitstext in ihrer Reihenfolge – sV(u, i) –, skaliert mit AD/AP wie im Text markiert
   (normale Werte sind schon mit dem Grund-AD verrechnet → × AD-Bonus, magische × AP/100). Neue Werte per Patch kommen so automatisch mit. */
const simSet = () => (typeof TFT_DATA!=='undefined' && TFT_DATA.set) || 0;
function simVals(n){
  const d = CH_DATA[n] || {}, raw = String((d.ab && (d.ab.dDe || d.ab.d)) || ''), out = [], re = /@v_([0-9p_]+)@/g;
  let m, last = 0;
  while((m = re.exec(raw))){ const pre = raw.slice(last, m.index).slice(-40); last = re.lastIndex;
    out.push({v:m[1].split('_').map(x=>+x.replace('p', '.')), ad:/scaleAD/.test(pre), ap:/scaleAP/.test(pre)}); }
  return out;
}
function sV(u, i){
  const t = u.vals[i]; if(!t) return 0;
  const b = +simStarVal(t.v, u.star) || 0, fa = sAD(u) / Math.max(1, u.ad0), fp = sAP(u) / 100;
  return b * (t.ad && t.ap ? Math.max(fa, fp) : t.ad ? fa : t.ap ? fp : 1);
}
const sAbv = (u, k, d) => { const a = ((CH_DATA[u.n] || {}).abv || {})[k]; return a ? +simStarVal(a, u.star) : d; };
let SC = null;   // laufende Fähigkeit (Summe, Getroffene, Hauptziel)
function sHit(u, e, v, type, o){
  if(!e || !e.alive || !(v > 0)) return 0;
  o = Object.assign({ab:true, canCrit:u.prec}, o || {});
  if(SC && SC.u===u){ o.sum = SC.sum; if(!SC.hits.includes(e.id)) SC.hits.push(e.id); if(e===SC.main) SC.raw += v; }
  return sDamage(u, e, v, type, o);
}
const sFoes = u => sAlive(1 - u.side).filter(sTargetable);
const sWithin = (u, cell, r) => sFoes(u).filter(e=>SIM_GRID.D[cell][e.cell] <= r);
const sNearest = (u, cell, n, list) => sByKey(list || sFoes(u), e=>SIM_GRID.D[cell][e.cell] + simEu(cell, e.cell)/100).slice(0, n);
const sAllies = u => SS.units.filter(a=>a.alive && a.side===u.side && !a.plant);
const sTopDealer = u => sByKey(sFoes(u), e=>-(e.dealt.phys + e.dealt.magic + e.dealt.true))[0];
const sCapt = (u, e, d) => { if(e && e.alive) sDebuff(e, 'capt', 1, d, u); };
const sDr = (u, v, d) => u.buffs.push({k:'dr', v, end:SS.t + d});
function sLater(dt, f){ SS.later.push({t:SS.t + dt, f}); }
function sRunLater(){
  if(!SS.later.length) return;
  const due = SS.later.filter(x=>x.t <= SS.t + 1e-9); if(!due.length) return;
  SS.later = SS.later.filter(x=>x.t > SS.t + 1e-9); due.forEach(x=>x.f());
}
function sZone(src, dur, f, keep){ SS.zones.push({src, end:SS.t + dur, f, keep}); }   // f() alle 0,5 s
function sHot(src, tgt, perSec, dur){ SS.hots.push({src, tgt, ps:perSec, end:SS.t + dur}); }
function sJumpTo(u, c, txt, dur){
  if(c == null || c < 0 || c===u.cell) return false;
  const from = u.cell; sMoveTo(u, c, dur || 0.3, true); u.taunt = null; u.tauntEnd = 0;
  sLog('jump', {s:u.id, from, to:c, txt}); return true;
}
function sJumpNear(u, e, txt, dur){   // auf ein freies Feld neben e (das nächste zu u)
  if(!e) return false;
  if(SIM_GRID.D[u.cell][e.cell]===1) return true;
  return sJumpTo(u, sFreeNear(e.cell, u.cell), txt || L(`${sName(u)} springt zu ${sName(e)}`, `${sName(u)} dashes to ${sName(e)}`), dur);
}
function sBehind(u, e){   // freies Feld hinter e (von u aus gesehen)
  const c = SIM_GRID.NB[e.cell].filter(x=>SS.occ[x]===-1).map(x=>[x, SIM_GRID.D[x][u.cell]*10 + simEu(x, u.cell) + SS.rng()*1e-3]).sort((a,b)=>b[1] - a[1]);
  return c.length ? c[0][0] : -1;
}
function sTumble(u, txt){   // Hechtrolle: ein Feld weiter, Ziel bleibt in Reichweite, möglichst wenig Nahkämpfer daneben
  const tg = u.tgt, c = SIM_GRID.NB[u.cell].filter(x=>SS.occ[x]===-1 && (!tg || !tg.alive || SIM_GRID.D[x][tg.cell] <= u.range))
    .map(x=>[x, -sWithin(u, x, 1).length*10 + (tg && tg.alive ? SIM_GRID.D[x][tg.cell] : 0) + SS.rng()*0.5]).sort((a,b)=>b[1] - a[1]);
  return c.length ? sJumpTo(u, c[0][0], txt || L(`${sName(u)} rollt zur Seite`, `${sName(u)} tumbles`), 0.25) : false;
}
function sEmpower(u, n, f, as){
  if(u.empAtk && u.empAtk.b) u.empAtk.b.end = SS.t;
  const b = as ? {k:'asP', v:as, end:SS.t + 60} : null; if(b) u.buffs.push(b);
  u.empAtk = {n, f, b};
}
function sSplit(u, list, total, type, o){ if(list.length) list.forEach(e=>sHit(u, e, total / list.length, type, o)); }
function sSetTgt(u, e){ if(e && u.tgt !== e){ u.tgt = e; u.tgtSince = SS.t; } }
const sBetween = (u, t) => sFoes(u).filter(e=>SIM_GRID.D[u.cell][e.cell] + SIM_GRID.D[e.cell][t.cell] <= SIM_GRID.D[u.cell][t.cell] + 0.5);
function sBestLine(u, list){   // Linie (vom Champion aus) durch die meisten Gegner
  let best = null, bn = -1;
  for(const e of list){ const n = sLine(u, e, list).length + SS.rng()*0.1; if(n > bn){ bn = n; best = e; } }
  return best ? sLine(u, best, list) : [];
}
function sDecayAS(u, v, dur){ [1, 2, 3].forEach(i=>u.buffs.push({k:'asP', v:v/3, end:SS.t + dur*i/3})); }
function sAddHp(u, v){ u.maxHp += v; u.hp += v; }

// Fähigkeiten: init(u) = Passive (läuft nach Traits und Items), cast(u, tg) = aktive Fähigkeit, ct = Wirkdauer,
// noCast = wirkt nie über Mana, proj = Schadensart des Projektils für Encore
const SIM_AB19 = {
  'Elise':{cast(u){ if(!u.spider){ u.spider = 1; sAddHp(u, sV(u,0)); SC.parts.push(L('Spinnengestalt', 'spider form')); } else sHeal(u, u, sV(u,2));
    const e = sTopDealer(u) || u.tgt; if(e){ SC.main = e; sHit(u, e, sV(u,1), 'magic'); sStun(u, e, 1.5); } }},
  'Gnar':{noCast:1, init(u){ u.atkRep = tg=>{ if(u.attacks % 3) return false; sHit(u, tg, sV(u,0), 'phys', {atk:true}); u.asP += 0.09; return true; }; }},
  'Katarina':{cast(u, tg){ sWithin(u, u.cell, 1).forEach(e=>{ sHit(u, e, sV(u,0), 'magic'); sCapt(u, e, 8); }); sHit(u, tg, sV(u,1), 'magic'); sCapt(u, tg, 8); }},
  'Kayn':{init(u){ if(u.hs){ sLow(u, 0.7, ()=>{ u.untarget = SS.t + 1; u.shadow = 1; sLog('proc', {s:u.id, txt:L(`${sName(u)} wird zum Schattenassassinen`, `${sName(u)} becomes the Shadow Assassin`)}); });
      u.on.hit.push((t, d)=>{ if(u.shadow) sDamage(u, t, d*0.35, 'magic', {noHooks:true}); }); } },
    cast(u, tg){ sJumpNear(u, tg); sLine(u, tg, sFoes(u)).slice(0, 2).forEach(e=>sHit(u, e, sV(u,0), 'phys')); }},
  'Kennen':{noCast:1, init(u){ u.flatRed = sV(u,0); sEvery(u, 1, ()=>{ if(u.stunEnd <= SS.t) sWithin(u, u.cell, 1).forEach(e=>sDamage(u, e, sV(u,1), 'magic', {ab:true, noHooks:true})); }); }},
  'Kobuko':{cast(u){ sHot(u, u, sV(u,0), 8); SC.parts.push(L('Heilung über 8 s', 'healing over 8 s')); }},
  'Lillia':{cast(u, tg){ sHeal(u, u, sV(u,0)); sWithin(u, tg.cell, 1).forEach(e=>{ sHit(u, e, sV(u,1), 'magic'); sDebuff(e, 'weak', 0.1, 5, u); }); }},
  'Neeko':{proj:'magic', init(u){ u.on.kill.push(()=>{ if(SC && SC.u===u) u.ap += 1; }); }, cast(u, tg){ for(let i = 0; i < 3 && tg.alive; i++) sHit(u, tg, sV(u,0), 'magic'); }},
  'Olaf':{noCast:1, init(u){ u.on.atk.push(()=>sHeal(u, u, sV(u,0)));
    u.revive = ()=>{ u.hp = u.maxHp; u.asP += 1; sLog('proc', {s:u.id, txt:L(`${sName(u)} weigert sich zu sterben: volles Leben, +100 % Angriffstempo`, `${sName(u)} refuses to die: full health, +100% attack speed`)});
      sEvery(u, 0.5, ()=>{ u.hp -= u.maxHp*0.11; if(u.hp <= 0.5) sDie(u, null); }); return true; }; }},
  'Sett':{init(u){ u.hpMul = 1.3; if(u.hs) sEvery(u, 4, ()=>sHeal(u, u, u.maxHp*0.04*(2 - u.hp/u.maxHp))); },
    cast(u, tg){ sHeal(u, u, sV(u,0)); for(let i = 0; i < 2; i++) sHit(u, tg, sAD(u)*1.09, 'phys'); }},
  'Taric':{cast(u){ sShield(u, u, sV(u,0), 4); const a = sByKey(sAllies(u).filter(a=>a!==u && a.hp < a.maxHp && SIM_GRID.D[a.cell][u.cell] <= 3), a=>a.hp/a.maxHp)[0]; if(a) sShield(u, a, sV(u,0), 4); }},
  'Varus':{proj:'phys', cast(u, tg){ sHit(u, tg, sV(u,0), 'phys'); sDebuff(tg, 'slow', 0.2, 4, u); sWithin(u, tg.cell, 1).filter(e=>e!==tg).forEach(e=>{ sHit(u, e, sV(u,1), 'phys'); sDebuff(e, 'slow', 0.2, 4, u); }); }},
  'Yunara':{init(u){ u.on.atk.push(tg=>{ if(u.orbs) sHit(u, tg, sV(u,0), 'phys', {atk:true, noHooks:true}); }); }, cast(u){ u.orbs = 1; SC.parts.push(L('Angriffe feuern ab jetzt eine Kugel mehr', 'attacks now fire an extra orb')); }},
  'Ziggs':{proj:'magic', init(u){ u.on.hit.push((t, d, ty, o)=>{ if(o.atk) sDamage(u, t, sV(u,0), 'magic', {ab:true, noHooks:true}); }); },
    cast(u, tg){ sHit(u, tg, sV(u,1), 'magic'); sWithin(u, tg.cell, 1).filter(e=>e!==tg).forEach(e=>sHit(u, e, sV(u,2), 'magic')); }},
  'Zoe':{proj:'magic', cast(u){ const e = sByKey(sFoes(u), x=>-SIM_GRID.D[u.cell][x.cell])[0]; if(!e) return; SC.main = e;
    const pool = e.hp + e.shields.reduce((s, x)=>s + x.v, 0), d = sHit(u, e, sV(u,0), 'magic');
    if(!e.alive && d > pool){ const n = sNearest(u, e.cell, 1)[0]; if(n) sHit(u, n, d - pool, 'magic'); } }},
  'Annie':{cast(u, tg){ sShield(u, u, sV(u,0), 4); [tg, ...sWithin(u, tg.cell, 1).filter(e=>e!==tg && SIM_GRID.D[u.cell][e.cell] <= 3)].forEach(e=>{ sHit(u, e, sV(u,1), 'magic'); sDebuff(e, 'burn', 0.01, 4, u); sDebuff(e, 'wound', 0.33, 4, u); }); }},
  'Ashe':{cast(u){ sEmpower(u, 6, tg=>{ for(let i = 0; i < 3; i++) sHit(u, tg, sV(u,0), 'phys', {atk:true}); }, 0.5); SC.parts.push(L('nächste 6 Angriffe: je 3 Pfeile', 'next 6 attacks: 3 arrows each')); }},
  'Camille':{init(u){ SS.team[u.side].enemyDeath.push(dead=>{ if(!u.alive || dead!==u.tgt || u.stunEnd > SS.t) return; const n = sNearest(u, u.cell, 1)[0]; if(!n) return;
      sJumpNear(u, n, L(`${sName(u)} zieht sich mit dem Enterhaken zu ${sName(n)}`, `${sName(u)} hookshots to ${sName(n)}`)); sSetTgt(u, n); sDamage(u, n, sV(u,0), 'phys', {ab:true}); }); },
    cast(u, tg){ [tg, ...sWithin(u, tg.cell, 1).filter(e=>e!==tg && SIM_GRID.D[u.cell][e.cell] <= 2)].forEach(e=>sHit(u, e, sV(u,1), 'phys')); }},
  'Ezreal':{proj:'phys', cast(u, tg){ const f = u.hs ? 1.25 : 1, r = u.hs && u.casts % 3===0 ? 2 : 1; sHit(u, tg, sV(u,0)*f, 'phys'); sWithin(u, tg.cell, r).filter(e=>e!==tg).forEach(e=>sHit(u, e, sV(u,1)*f, 'phys')); }},
  'Gragas':{init(u){ u.on.start.push(()=>{ u.gragF = 1 + 0.12*sAllies(u).filter(a=>a.star >= 3 && a.tr.includes('K/DA')).length; });
      u.on.hit.push((t, d, ty, o)=>{ if(o.atk && u.gragEnd > SS.t) sDamage(u, t, sV(u,1)*(u.gragF||1), 'magic', {ab:true, noHooks:true}); }); },
    cast(u){ u.gragEnd = SS.t + 5; sHot(u, u, sV(u,0)*(u.gragF||1), 5); SC.parts.push(L('5 s Heilung + Bonusschaden', '5 s healing + bonus damage')); }},
  'Illaoi':{cast(u, tg){ sHeal(u, u, sV(u,0)); sLine(u, tg, sFoes(u)).slice(0, 2).forEach(e=>sHit(u, e, sV(u,1), 'magic')); }},
  'Jax':{cast(u, tg){ const d = sHit(u, tg, sV(u,0), 'magic'); sHeal(u, u, d*0.2); u.asP += 0.15;
    if(u.edm) sNearest(u, u.cell, 2).forEach(e=>sHit(u, e, sV(u,1), 'magic')); }},
  'Karthus':{ct:1, cast(u, tg){ let e = tg, f = 1;
    for(let i = 0; i < 6 && e; i++){ sHit(u, e, sV(u,0)*f, 'magic'); if(e.alive) break; f *= 0.7; e = sNearest(u, u.cell, 1)[0]; if(e) SC.parts.push(L('Wiederholung', 'recast')); } }},
  'Lucian':{proj:'phys', cast(u, tg){ sTumble(u, L(`${sName(u)} springt zur Seite`, `${sName(u)} dashes aside`)); for(let i = 0; i < 2; i++) sHit(u, tg, sV(u,0), 'phys'); }},
  'Lulu':{cast(u){ const al = sAllies(u); u.luluN = (u.luluN||0) + 1;
    if(u.luluN % 2){ const a = sByKey(al.filter(a=>a.role!=='tank'), a=>-(sAD(a)*sAS(a)))[0] || u, v = sV(u,0)/100, end = SS.t + 5;
      sDecayAS(a, v, 5); a.on.hit.push((t, d, ty, o)=>{ if(o.atk && SS.t < end && u.alive) sDamage(u, t, sV(u,1), 'magic', {ab:true, noHooks:true}); });
      SC.parts.push(L(`Whimsy für ${sName(a)}`, `Whimsy on ${sName(a)}`)); }
    else { const a = sByKey(al, a=>a.hp/a.maxHp)[0] || u, h = sV(u,2); sAddHp(a, h);
      sLater(5, ()=>{ a.maxHp -= h; a.hp = Math.min(a.hp, a.maxHp); });
      sZone(u, 5, ()=>{ if(a.alive) sWithin(u, a.cell, 1).forEach(e=>sDamage(u, e, sV(u,3)*0.5, 'magic', {ab:true, noHooks:true})); });
      SC.parts.push(L(`Wildwuchs für ${sName(a)}`, `Wild Growth on ${sName(a)}`)); } }},
  'Lux':{cast(u, tg){ const o = sNearest(u, tg.cell, 2).filter(e=>e!==tg)[0]; sHit(u, tg, sV(u,0), 'magic'); if(o) sHit(u, o, sV(u,1), 'magic');
    const k = [tg, o].filter(e=>e && !e.alive).length; if(k) sLater(0.01, ()=>{ u.mana = Math.min(u.maxMana, u.mana + 8*k); }); }},
  'Nasus':{cast(u){ const end = SS.t + 5;
    sZone(u, 5, ()=>{ if(!u.alive) return; sHeal(u, u, sV(u,0)*0.5);
      sAllies(u).filter(a=>a!==u && SIM_GRID.D[a.cell][u.cell] <= 2).forEach(a=>sHeal(u, a, sV(u,1)*0.5));
      sWithin(u, u.cell, 2).forEach(e=>{ sDamage(u, e, sV(u,2)*0.5, 'magic', {ab:true, noHooks:true}); if(e.maxHp < u.maxHp) sCapt(u, e, 1); }); });
    SC.parts.push(L('Feld für 5 s', 'field for 5 s')); }},
  'Qiyana':{cast(u, tg){ let col = Math.floor(SS.t / 4) % 4; if(col===3){ u.gold = (u.gold||0) + 1; col = Math.floor(SS.rng()*3); }
    const f = col===0 ? 1.2 : 1; sJumpNear(u, tg);
    const hit = sLine(u, tg, sFoes(u)); let dealt = 0; hit.forEach((e, i)=>{ dealt += sHit(u, e, (i ? sV(u,1) : sV(u,0))*f, 'phys'); });
    if(col===1) sHeal(u, u, dealt*0.2); if(col===2) sLater(0.01, ()=>{ u.mana = Math.min(u.maxMana, u.mana + 10); });
    SC.parts.push(L(['Rot: +20 % Schaden', 'Grün: Heilung', 'Blau: 10 Mana zurück'][col], ['Red: +20% damage', 'Green: healing', 'Blue: 10 mana back'][col])); }},
  'Renata Glasc':{cast(u, tg){ const cap = e=>sCapt(u, e, e.star < u.star ? 6 : 3);
    sDot(u, tg, sV(u,0)*2, 15, 'magic'); cap(tg); SC.hits.push(tg.id);
    sByKey(sFoes(u).filter(e=>e!==tg), e=>(e.toxin ? 10 : 0) + SIM_GRID.D[tg.cell][e.cell]).slice(0, 2).forEach(e=>{ e.toxin = 1; sDot(u, e, sV(u,0), 15, 'magic'); cap(e); SC.hits.push(e.id); });
    tg.toxin = 1; SC.parts.push(L('Gift über 15 s', 'toxin over 15 s')); }},
  'Renekton':{cast(u){ sAddHp(u, sV(u,0)); sWithin(u, u.cell, 1).forEach(e=>sHit(u, e, sV(u,1), 'phys')); }},
  'Samira':{init(u){ u.on.hit.push((t, d, ty, o, crit)=>{ if(crit) sCapt(u, t, 7); }); }, cast(u, tg){ for(let i = 0; i < 10 && tg.alive; i++) sHit(u, tg, sV(u,0), 'phys'); }},
  'Seraphine':{ct:2.5, proj:'magic', cast(u, tg){ sDot(u, tg, sV(u,0), 2.5, 'magic'); SC.hits.push(tg.id); SC.raw += sV(u,0); SC.parts.push(L('Noten über 2,5 s', 'notes over 2.5 s')); }},
  'Tristana':{cast(u){ const t3 = sNearest(u, u.cell, 3); t3.forEach((e, i)=>sHit(u, e, i===t3.length - 1 ? sV(u,1) : sV(u,0), 'phys')); }},
  'Amumu':{cast(u){ sHeal(u, u, sV(u,0)); sNearest(u, u.cell, 4).forEach(e=>{ sHit(u, e, sV(u,1), 'magic'); sStun(u, e, 1.25); }); }},
  'Bard':{cast(u, tg){ sLine(u, tg, sFoes(u)).forEach((e, i)=>sHit(u, e, sV(u,0)*Math.max(0.25, 1 - 0.3*i), 'magic')); }},
  'Braum':{cast(u){ sShield(u, u, sV(u,0), 4); sWithin(u, u.cell, 1).forEach(e=>{ sHit(u, e, sV(u,1), 'magic'); sStun(u, e, 1.5); }); }},
  'Briar':{cast(u, tg){ sHeal(u, u, sV(u,0)); const e = sByKey(sFoes(u).filter(x=>SIM_GRID.D[u.cell][x.cell] <= 3), x=>-SIM_GRID.D[u.cell][x.cell])[0] || tg;
    SC.main = e; sJumpNear(u, e, L(`${sName(u)} kickt einen Snack zu ${sName(e)} und stürmt hinterher`, `${sName(u)} kicks a snack at ${sName(e)} and dashes after it`)); sSetTgt(u, e);
    sWithin(u, e.cell, 1).forEach(x=>sHit(u, x, sV(u,1), 'phys'));
    sEmpower(u, 3, t=>sHit(u, t, sV(u,2), 'phys', {atk:true}), 2); }},
  'Draven':{cast(u, tg){ sHit(u, tg, sV(u,0), 'phys'); const c = tg.cell;
    sZone(u, 3, ()=>{ const l = sWithin(u, c, 1); l.forEach(e=>sDamage(u, e, sV(u,1)*0.5/l.length, 'phys', {ab:true, noHooks:true})); }, true); }},
  'Ekko':{init(u){ u.rew = [];
      u.on.hurt.push((s, d)=>{ if(!u.alive || d <= 0) return; const r = Math.min(d, u.maxHp - u.hp)*0.35; if(r <= 0) return; u.hp += r; u.rew.push({v:r, left:8}); });
      sEvery(u, 0.5, ()=>{ u.rew = u.rew.filter(x=>{ u.hp -= x.v/8; x.left--; return x.left > 0; }); if(u.hp <= 0.5) sDie(u, null); }); },
    cast(u, tg){ u.rew = []; sHeal(u, u, sV(u,0)); sHit(u, tg, sV(u,1), 'magic'); SC.parts.push(L('Zurückspulen: verzögerter Schaden geheilt', 'rewind: delayed damage healed')); }},
  'Evelynn':{init(u){ u.on.start.push(()=>{ const e = sNearest(u, u.cell, 1)[0]; if(e){ sJumpTo(u, sBehind(u, e), L(`${sName(u)} teleportiert sich hinter ${sName(e)}`, `${sName(u)} teleports behind ${sName(e)}`), 0.2); sSetTgt(u, e); }
      u.untarget = SS.t + 15; });
      u.dr.push(()=>u.untarget > SS.t ? 0.5 : 0);
      sEvery(u, 0.25, ()=>{ if(u.untarget > SS.t && sAllies(u).length - 1 < 3) u.untarget = SS.t; }); },
    cast(u, tg){ sHit(u, tg, sV(u,0), 'magic', {mrPen:0.35}); sWithin(u, u.cell, 1).filter(e=>e!==tg).forEach(e=>sHit(u, e, sV(u,1), 'magic', {mrPen:0.35})); }},
  'Galio':{cast(u){ sShield(u, u, sV(u,0), 4); const e = sTopDealer(u); if(e){ SC.main = e; sStun(u, e, 1); sHit(u, e, sV(u,1), 'magic'); } }},
  "K'Sante":{init(u){ if(u.hs){ u.ar += 25; u.mr += 25; u.on.hit.push((t, d, ty, o)=>{ if(o.atk) sDamage(u, t, sV(u,2), 'phys', {ab:true, noHooks:true}); }); } },
    cast(u, tg){ sShield(u, u, sV(u,0), 4); const near = sWithin(u, tg.cell, 1);
      const back = sBehind(u, tg); if(back >= 0){ sMoveTo(tg, back, 0.25, false); tg.path = null; }
      [tg, ...near.filter(e=>e!==tg)].forEach(e=>sStun(u, e, 1.25)); sHit(u, tg, sV(u,1), 'phys');
      sEnemiesNear(u, u.cell, 2).forEach(e=>{ e.taunt = u; e.tauntEnd = SS.t + 2; e.tgt = u; }); SC.parts.push(L('Spott', 'taunt')); }},
  "Kai'Sa":{init(u){ u.on.atk.push(tg=>{ if(u.attacks % 3===0) for(let i = 0; i < 3; i++) sDamage(u, tg, sV(u,0), 'phys', {ab:true}); }); }, cast(u){ u.asP += 0.15; SC.parts.push(L('+15 % Angriffstempo', '+15% attack speed')); }},
  'Malzahar':{ct:1, cast(u, tg){ sDot(u, tg, sV(u,0), 2, 'magic'); SC.hits.push(tg.id);
    for(let i = 1; i <= 4; i++) sLater(i*0.5, ()=>{ if(!u.alive) return; sWithin(u, tg.cell, 1).forEach(e=>{ sDebuff(e, 'shred', 0.3, 4, u); sDamage(u, e, sV(u,1), 'magic', {ab:true}); }); });
    SC.parts.push(L('Strahl 2 s, 4 Explosionen mit Magiefraktur', 'beam for 2 s, 4 explosions with shred')); }},
  'Senna':{init(u){ u.on.kill.push(d=>{ if(d.senna===u){ u.amp += 0.08; } }); },
    cast(u, tg){ if(tg.senna===u){ tg.senna = null; sHit(u, tg, sV(u,1), 'phys'); u.amp += 0.08; SC.parts.push(L('Markierung gezündet: +8 % Schaden', 'mark detonated: +8% damage')); }
      else { tg.senna = u; sHit(u, tg, sV(u,0), 'phys'); } }},
  'Swain':{cast(u){ if(!u.demon){ u.demon = 1; u.demonB = 0; sAddHp(u, sV(u,0)); SC.parts.push(L('Dämonengestalt', 'demon form'));
      sEvery(u, 1, ()=>{ if(u.stunEnd <= SS.t) sWithin(u, u.cell, 1).forEach(e=>sDamage(u, e, sV(u,1) + u.demonB, 'magic', {ab:true, noHooks:true})); }); }
    else { sHeal(u, u, sV(u,2)); u.demonB += sV(u,3); } }},
  'Syndra':{cast(u, tg){ sHit(u, tg, sV(u,0), 'magic');
    const b = sByKey(sFoes(u).filter(e=>e!==tg && SIM_GRID.D[tg.cell][e.cell] <= 2 && SIM_GRID.D[u.cell][e.cell] >= SIM_GRID.D[u.cell][tg.cell]), e=>e.items.length*10 + SIM_GRID.D[tg.cell][e.cell])[0];
    if(b) sHit(u, b, sV(u,1), 'magic'); }},
  'Tibbers':{init(u){ const rage = ()=>{ if(u.rage || !u.alive) return; u.rage = 1; sAddHp(u, sV(u,0)); u.adP += 1; sDecayAS(u, 2, 6);
        sLog('proc', {s:u.id, txt:L(`${sName(u)} wird wütend: +Leben, +100 % AD, +200 % Angriffstempo`, `${sName(u)} becomes enraged: +health, +100% AD, +200% attack speed`)}); };
      sLow(u, 0.3, rage);
      SS.team[1 - u.side].enemyDeath.push(d=>{ if(d.n==='Annie' && d.side===u.side && !sAllies(u).some(a=>a.n==='Annie')) rage(); }); },
    cast(u){ sShield(u, u, sV(u,1), 4); if(u.rage) sDecayAS(u, 2, 6); }},
  'Viego':{ct:0.6, cast(u, tg){ for(let i = 0; i < 10 && tg.alive; i++) sHit(u, tg, sV(u,0), 'phys'); }},
  'Ahri':{init(u){ u.ff = 6; },
    cast(u, tg){ if(!u.flow){ for(let i = 0; i < u.ff && tg.alive; i++) sHit(u, tg, sV(u,0), 'magic'); }
      else { sHit(u, tg, sV(u,1), 'magic'); const l = sWithin(u, tg.cell, 2); for(let i = 0; i < u.ff && l.length; i++) sHit(u, l[i % l.length], sV(u,0), 'magic'); }
      u.ff = Math.min(14, u.ff + 2); if(u.ff >= 14 && !u.flow){ u.flow = 1; SC.parts.push(L('im Flow', 'in the flow')); } }},
  'Alistar':{cast(u, tg){ sHeal(u, u, sV(u,0)*(2 - u.hp/u.maxHp)); sWithin(u, tg.cell, sAbv(u, 'HexRadius', 1)).forEach(e=>{ sStun(u, e, 1.5); sHit(u, e, sV(u,1), 'magic'); }); }},
  'Alune':{cast(u, tg){ const pool = tg.hp, d = sHit(u, tg, sV(u,0), 'magic'); sSplit(u, sWithin(u, tg.cell, 2), sV(u,1), 'magic');
    if(!tg.alive && d > pool) sSplit(u, sNearest(u, tg.cell, 2), d - pool, 'magic');
    if(u.hs) for(let i = 0; i < 5; i++){ const e = tg.alive ? tg : sNearest(u, u.cell, 1)[0]; if(e) sHit(u, e, sV(u,2), 'magic'); } }},
  'Aurora':{cast(u){ const hit = sBestLine(u, sFoes(u)); const big = sByKey(hit, e=>-e.hp).slice(0, 2);
    hit.forEach(e=>sHit(u, e, big.includes(e) ? sV(u,0) : sV(u,1), 'magic')); if(hit[0]) SC.main = hit[0]; SC.parts.push(L('blinzelt weg und zurück', 'blinks away and back')); }},
  'Garen':{cast(u, tg){ sHeal(u, u, sV(u,0)); sLine(u, tg, sFoes(u)).forEach(e=>{ sHit(u, e, sV(u,1), 'phys'); sDebuff(e, 'weak', 0.1, 4, u); }); }},
  'Graves':{init(u){ u.on.kill.push(()=>{ if(u.empAtk) u.empAtk.n++; }); },
    cast(u){ sEmpower(u, 2, tg=>{ sJumpNear(u, tg, L(`${sName(u)} stürmt zu ${sName(tg)}`, `${sName(u)} dashes to ${sName(tg)}`), 0.15);
      for(let i = 0; i < 3; i++) sHit(u, tg, sV(u,0), 'phys', {atk:true});
      sWithin(u, tg.cell, 1).filter(e=>e!==tg).slice(0, 2).forEach(e=>sHit(u, e, sV(u,0), 'phys', {atk:true})); }, 1.25); SC.parts.push(L('nächste 2 Angriffe: Schrotkegel mit Sprung', 'next 2 attacks: dashing shotgun cones')); }},
  'Jhin':{noCast:1, init(u){ u.on.start.push(()=>{ u.adP += u.asP*0.8; u.asP = 0; u.asLock = 1; });
    u.atkRep = tg=>{ const k = u.attacks % 4; if(u.attacks > 16 && !u.jhinMax){ u.jhinMax = 1; u.range = 8; }
      sCapt(u, tg, 4);
      if(k===0){ sHit(u, tg, sV(u,1), 'phys', {atk:true}); if(u.jhinMax) sLine(u, tg, sFoes(u)).slice(1).forEach((e, i)=>sHit(u, e, sV(u,1)*Math.pow(0.4, i + 1), 'phys')); return true; }
      sDamage(u, tg, sAD(u), 'phys', {atk:true, canCrit:true}); sHit(u, tg, sV(u,0), 'phys', {noHooks:true}); return true; }; }},
  'Jinx':{cast(u, tg){ const bonusAS = Math.max(0, sAS(u)/u.as0 - 1), n = Math.round(sAbv(u, 'BaseMissiles', 16) + bonusAS / sAbv(u, 'BonusASPerBonusMissile', 0.35));
    const near = sWithin(u, tg.cell, 2).filter(e=>e!==tg), rest = sFoes(u).filter(e=>e!==tg && !near.includes(e));
    for(let i = 0; i < n; i++){ const r = SS.rng(), e = r < 0.75 || (!near.length && !rest.length) ? tg : (r < 0.9 && near.length) || !rest.length ? near[Math.floor(SS.rng()*near.length)] : rest[Math.floor(SS.rng()*rest.length)];
      sHit(u, e && e.alive ? e : sNearest(u, u.cell, 1)[0], sV(u,0), 'phys'); }
    SC.parts.push(L(`${n} Raketen`, `${n} missiles`)); }},
  'Kayle':{init(u){ u.on.hit.push((t, d, ty, o)=>{ if(o.atk) sDamage(u, t, sV(u,0), 'magic', {ab:true, noHooks:true}); }); },
    cast(u){ const r0 = u.range, a0 = u.attacks; u.range = 8; u.buffs.push({k:'asP', v:0.8, end:SS.t + 4.5});
      sLater(4.5, ()=>{ u.range = r0; if(!u.alive) return; const tg = u.tgt && u.tgt.alive ? u.tgt : sNearest(u, u.cell, 1)[0]; if(!tg) return; const sw = u.attacks - a0, sum = {v:0};
        sWithin(u, tg.cell, 2).forEach(e=>sDamage(u, e, sV(u,1), 'magic', {ab:true, sum})); sDamage(u, tg, sV(u,2)*sw, 'magic', {ab:true, sum});
        sLog('cast', {s:u.id, d:tg.id, hits:[tg.id], r:2, c:tg.cell, v:Math.round(sum.v), txt:L(`${sName(u)}: Schwertregen (${sw} Schwerter) – ${Math.round(sum.v)} Schaden`, `${sName(u)}: sword rain (${sw} swords) – ${Math.round(sum.v)} damage`)}); });
      SC.parts.push(L('4 s unendliche Reichweite, danach Schwertregen', '4 s infinite range, then sword rain')); }},
  'Leona':{cast(u){ sShield(u, u, sV(u,0), 4); const l = sNearest(u, u.cell, 4).filter(e=>SIM_GRID.D[u.cell][e.cell] <= 3);
    for(let i = 0; i < 7 && l.length; i++){ const e = l[i % l.length]; sHit(u, e, sV(u,1), 'magic'); e.mr -= 4; } }},
  'Locke':{init(u){ u.on.hit.push((t, d, ty, o)=>{ if(o.atk) sDamage(u, t, sV(u,0), 'magic', {ab:true, noHooks:true}); }); u.on.amp.push(t=>0.15*((t.lockeM||0))); },
    cast(u, tg){ const e = sByKey(sFoes(u).filter(x=>SIM_GRID.D[u.cell][x.cell] <= 4), x=>-SIM_GRID.D[u.cell][x.cell])[0] || tg; SC.main = e;
      const path = sBetween(u, e); for(let i = 0; i < 3; i++) path.forEach(x=>{ sHit(u, x, sV(u,1), 'magic'); x.lockeM = (x.lockeM||0) + 1; });
      if(!e.alive) return;
      const c = sBehind(u, e) >= 0 ? sBehind(u, e) : sFreeNear(e.cell, u.cell);
      sJumpTo(u, c, L(`${sName(u)} teleportiert sich zu ${sName(e)} (weitester Gegner in 4 Feldern)`, `${sName(u)} teleports to ${sName(e)} (furthest enemy within 4 hexes)`), 0.2);
      sSetTgt(u, e); sHit(u, e, sV(u,2), 'magic'); }},
  'Mel':{cast(u){ const l = sNearest(u, u.cell, 3); if(!l.length) return;
    for(let i = 0; i < 30; i++){ const e = l[i % l.length]; if(!e.alive) continue; e.blues = (e.blues||0) + 1; sHit(u, e, sV(u,0)*(1 + 0.05*Math.floor(e.blues/3)), 'magic'); } }},
  'Shyvana':{init(u){ sLow(u, 0.7, ()=>{ u.dragon = 1; sAddHp(u, 250); u.asP += 1.5; sLog('proc', {s:u.id, txt:L(`${sName(u)} verwandelt sich in einen Drachen`, `${sName(u)} transforms into a dragon`)}); });
      u.on.atk.push(tg=>{ if(u.dragon && u.attacks % 3===0) sWithin(u, tg.cell, 1).forEach(e=>sDamage(u, e, sV(u,0), 'magic', {ab:true})); }); },
    cast(u){ sShield(u, u, sV(u,1), 4); }},
  'Thresh':{init(u){ sEvery(u, 6, ()=>{ const e = sByKey(sFoes(u).filter(x=>!sDeb(x, 'capt')), x=>-SIM_GRID.D[u.cell][x.cell])[0]; if(e) sCapt(u, e, 12); }); },
    cast(u){ sHeal(u, u, sV(u,0)); sDr(u, 0.15, 3); const l = sNearest(u, u.cell, 3).filter(e=>SIM_GRID.D[u.cell][e.cell] <= 3);
      l.forEach(e=>{ SC.hits.push(e.id); for(let i = 1; i <= 6; i++) sLater(i*0.5, ()=>{ if(!e.alive || !u.alive) return; const v = sV(u,1)/6; e.maxHp = Math.max(1, e.maxHp - v); sDamage(u, e, v, 'magic', {ab:true, noHooks:true}); }); });
      SC.parts.push(L('entzieht max. Leben über 3 s', 'drains max health over 3 s')); }},
  'Vayne':{init(u){ u.tumbleCD = 0; const tumble = ()=>{ if(!u.alive || SS.t < u.tumbleCD || u.stunEnd > SS.t || u.mvT1 > SS.t) return; u.tumbleCD = SS.t + 4; sDr(u, 0.4, 2); sTumble(u); };
      u.on.hurt.push((s, d, ty, o)=>{ if(s && !o.dot) tumble(); }); u.on.cast.push(tumble); },
    cast(u){ sEmpower(u, 3, tg=>{ sHit(u, tg, sV(u,0), 'phys', {atk:true}); sDamage(u, tg, tg.maxHp*0.015, 'true', {ab:true, noHooks:true}); }); SC.parts.push(L('nächste 3 Angriffe verstärkt', 'next 3 attacks empowered')); }},
  'Wukong':{cast(u){ sHeal(u, u, sV(u,0)); const l = sWithin(u, u.cell, 2);
    l.forEach(e=>{ sHit(u, e, sV(u,1), 'phys'); e.ar -= 5; e.mr -= 5; }); sLater(1, ()=>{ u.ar += 5*l.length; u.mr += 5*l.length; }); }},
  'Xayah':{cast(u, tg){ for(let i = 0; i < 30 && tg.alive; i++){ sHit(u, tg, sV(u,0), 'phys'); tg.ar -= 1; } }},
  'Yasuo':{cast(u, tg){ sJumpNear(u, tg); if(u.casts % 3===0){ sStun(u, tg, 1); sHit(u, tg, sV(u,1), 'phys'); sWithin(u, tg.cell, 1).forEach(e=>sHit(u, e, sV(u,2), 'phys')); SC.parts.push(L('Hochschleudern', 'knock-up')); }
    else sLine(u, tg, sFoes(u)).slice(0, 3).forEach(e=>sHit(u, e, sV(u,0), 'phys')); }},
  'Yone':{ct:0.8, cast(u, tg){ const o = u.hs ? {arPen:0.3} : {}, n = u.hs ? 12 : 10, others = sNearest(u, tg.cell, 3).filter(e=>e!==tg).slice(0, 2);
    const share = others.length ? Math.floor(n*0.3) : 0; others.forEach(e=>{ for(let i = 0; i < share; i++) sHit(u, e, sV(u,1), 'phys', o); });
    for(let i = 0; i < n - share*others.length && tg.alive; i++) sHit(u, tg, sV(u,1), 'phys', o);
    const e = tg.alive ? tg : sNearest(u, u.cell, 1)[0]; if(e) sHit(u, e, sV(u,2), 'phys', o); }},
  'Yorick':{cast(u){ sHeal(u, u, sV(u,0)); const c = u.cell;
    sZone(u, 3, ()=>sWithin(u, c, 2).forEach(e=>sDamage(u, e, sV(u,1)*0.5, 'magic', {ab:true, noHooks:true})));
    sLater(3, ()=>{ if(u.alive) sWithin(u, c, 2).forEach(e=>{ sDamage(u, e, sV(u,2), 'magic', {ab:true}); sDebuff(e, 'slow', 0.2, 4, u); }); }); SC.parts.push(L('Solo-Zone 3 s', 'solo zone 3 s')); }},
  'Yuumi':{proj:'magic', cast(u, tg){ const raw = sV(u,0); sHit(u, tg, raw, 'magic'); tg.mr -= 1;
    const dc = tg.disc || (tg.disc = {n:0, v:0}); dc.n++; dc.v += raw;
    if(dc.n >= 5){ const tot = dc.v; tg.disc = null; sHit(u, tg, tot*0.45, 'magic'); sSplit(u, sNearest(u, tg.cell, 5).filter(e=>e!==tg).slice(0, 4), tot*0.45, 'magic'); SC.parts.push(L('Scheibenturm stürzt ein', 'disc stack topples')); } }},
  'Zac':{ct:2, cast(u, tg){ sDr(u, 0.15, 2); sHeal(u, u, sV(u,0));
    sLater(1.5, ()=>{ if(!u.alive || u.stunEnd > SS.t) return; const e = tg.alive ? tg : sNearest(u, u.cell, 1)[0]; if(!e) return;
      sJumpNear(u, e, L(`${sName(u)} springt auf ${sName(e)}`, `${sName(u)} leaps onto ${sName(e)}`), 0.4); sSetTgt(u, e); const sum = {v:0};
      sLater(0.4, ()=>{ const l = sWithin(u, e.cell, 1); l.forEach(x=>{ sDamage(u, x, sV(u,1), 'magic', {ab:true, sum}); sStun(u, x, 0.75); });
        sLog('cast', {s:u.id, d:e.id, hits:l.map(x=>x.id), r:1, c:e.cell, v:Math.round(sum.v), txt:L(`${sName(u)} landet – ${Math.round(sum.v)} Schaden, Gegner hochgeschleudert`, `${sName(u)} lands – ${Math.round(sum.v)} damage, enemies knocked up`)}); }); });
    SC.parts.push(L('lädt 2 s auf, dann Sprung', 'charges for 2 s, then leaps')); }},
  'Akali (K/DA)':{cast(u){ const en = sFoes(u), fresh = en.filter(e=>!e.paint); const hit = sBestLine(u, fresh.length ? fresh : en); if(!hit.length) return; SC.main = hit[0];
    hit.forEach(e=>{ sHit(u, e, sV(u,0), 'phys'); e.paint = 1; sDebuff(e, 'vuln', 0.08, 99, u); });
    sJumpTo(u, sBehind(u, hit[hit.length - 1]), L(`${sName(u)} skatet durch ${hit.length} Gegner`, `${sName(u)} skates through ${hit.length} enemies`), 0.3);
    if(u.casts % 3===0){ sFoes(u).filter(e=>e.paint).forEach(e=>sHit(u, e, sV(u,1), 'phys')); SC.parts.push(L('Farbe gezündet', 'paint ignited')); } }},
  'Akali (True Damage)':{ct:1, cast(u, tg){ sDr(u, 0.3, 1); u.untarget = Math.max(u.untarget, SS.t + 1);
    sHit(u, tg, sV(u,0)*(tg.role==='tank' ? 1.5 : 1), 'magic');
    sLater(1, ()=>{ if(!u.alive) return; const c = tg.alive ? sBehind(u, tg) : -1; if(c >= 0) sJumpTo(u, c, L(`${sName(u)} blinzelt über ${sName(tg)}`, `${sName(u)} blinks over ${sName(tg)}`), 0.15);
      const l = sWithin(u, tg.cell, 2); l.forEach(e=>sDamage(u, e, sV(u,1)/l.length, 'magic', {ab:true})); }); }},
  'Aphelios':{init(u){ u.chak = 0; u.on.start.push(()=>{ if(u.hs) u.chak = 5; });
      u.on.atk.push(()=>{ if(u.attacks % 4===0 && u.chak < 15){ u.chak++; if(u.chak===15){ u.adP += 0.3; u.range = 8; } } });
      u.on.hit.push((t, d, ty, o)=>{ if(o.atk && u.chak) sDamage(u, t, sV(u,0)*u.chak, 'phys', {ab:true, noHooks:true}); }); },
    cast(u){ const p = sNearest(u, u.cell, 3); p.forEach(e=>sHit(u, e, sV(u,1), 'phys'));
      const area = sFoes(u).filter(e=>p.some(x=>SIM_GRID.D[x.cell][e.cell] <= 2)); for(let i = 0; i < 16 && area.length; i++) sHit(u, area[i % area.length], sV(u,2), 'phys');
      u.buffs.push({k:'asP', v:0.75, end:SS.t + 4}); }},
  'Dr. Mundo':{init(u){ u.on.start.push(()=>{ if(u.maxHp >= 3000){ u.pumped = 1; sAddHp(u, u.maxHp*0.25); } });
      u.on.hit.push((t, d, ty, o)=>{ if(o.atk && u.pumped) sDamage(u, t, sV(u,0), 'magic', {ab:true, noHooks:true}); }); },
    cast(u){ sHeal(u, u, sV(u,1)*0.4); sHot(u, u, sV(u,1)*0.6/5, 5); sZone(u, 5, ()=>{ if(u.alive) sWithin(u, u.cell, 2).forEach(e=>sDamage(u, e, sV(u,2)*0.5, 'magic', {ab:true, noHooks:true})); }); SC.parts.push(L('Heilung + Schaden über 5 s', 'healing + damage over 5 s')); }},
  'Gwen':{init(u){ u.on.atk.push(tg=>{ if(u.gwLast && u.gwLast !== tg) sJumpNear(u, tg, L(`${sName(u)} springt zu ${sName(tg)}`, `${sName(u)} dashes to ${sName(tg)}`), 0.15); u.gwLast = tg; });
      u.on.hit.push((t, d, ty, o)=>{ if(!o.atk) return; sDamage(u, t, sV(u,0), 'magic', {ab:true, noHooks:true}); sWithin(u, t.cell, 1).filter(e=>e!==t && SIM_GRID.D[u.cell][e.cell] <= 3).forEach(e=>sDamage(u, e, sV(u,1), 'magic', {ab:true, noHooks:true})); }); },
    cast(u, tg){ const row = Math.floor(tg.cell / 7), l = sFoes(u).filter(e=>Math.floor(e.cell / 7)===row);
      l.forEach(e=>sHit(u, e, sV(u,2) + sV(u,3)/l.length, 'magic')); if(l.length <= 1){ sLater(0.01, ()=>{ u.mana = Math.min(u.maxMana, u.mana + 50); }); SC.parts.push(L('50 Mana zurück', '50 mana refunded')); } }},
  'Janna':{cast(u){ sNearest(u, u.cell, 3).forEach(e=>sHit(u, e, sV(u,0), 'magic'));
    if(u.casts===4){ sFoes(u).forEach(e=>sDot(u, e, sV(u,1), 45, 'magic')); SC.parts.push(L('Himmelssturm über dem ganzen Brett', 'Heaven\'s Gale over the whole board')); } }},
  'Lee Sin':{ct:1, cast(u, tg){ const n = Math.round(sV(u,0)) + u.casts - 1;
    for(let i = 0; i < n; i++){ const e = tg.alive ? tg : sNearest(u, u.cell, 1)[0]; if(!e) break; const k = i % 3;
      if(k===0){ const v = sV(u,1); sHit(u, e, v, 'phys'); sWithin(u, e.cell, 2).filter(x=>x!==e).forEach(x=>sHit(u, x, v*0.4, 'phys')); }
      else if(k===1){ const v = sV(u,2); sHit(u, e, v, 'phys'); sStun(u, e, 1); sWithin(u, e.cell, 1).filter(x=>x!==e).forEach(x=>sHit(u, x, v*0.5, 'phys')); }
      else { const v = sV(u,3); sHit(u, e, v, 'phys'); if(e.leeM){ sHit(u, e, v*4, 'true'); e.leeM = 0; } else e.leeM = 1; } }
    SC.parts.push(L(`${n}-teilige Kombo`, `${n}-part combo`)); }},
  'Miss Fortune':{cast(u, tg){ let e = tg, last = null;
    for(let i = 0; i < 12 && e; i++){ sHit(u, e, sV(u,0)*Math.max(0.2, Math.pow(0.7, i)), 'phys'); last = e;
      const nx = sNearest(u, e.cell, 3).filter(x=>x!==last); e = nx[0] || (last.alive ? last : null); } }},
  'Mordekaiser':{cast(u, tg){ sDr(u, 0.4, 1.5); const hit = sLine(u, tg, sFoes(u)), close = sNearest(u, u.cell, 4);
    [...new Set([...hit, ...close])].forEach(e=>sHit(u, e, sV(u,0)*(close.includes(e) ? 1.25 : 1), 'magic'));
    close.forEach(e=>{ if(!e.alive || SIM_GRID.D[u.cell][e.cell] <= 1) return; const c = sFreeNear(u.cell, e.cell); if(c >= 0){ sMoveTo(e, c, 0.3, false); e.path = null; } });
    if(!u.morde){ u.morde = 1; u.omni += 0.2; u.range += 1; SC.parts.push(L('ab jetzt Schmetterangriffe', 'attacks become slams'));
      u.atkRep = t=>{ sHit(u, t, sV(u,1), 'magic', {atk:true}); sWithin(u, t.cell, 2).filter(e=>e!==t).forEach(e=>sHit(u, e, sV(u,2), 'magic', {atk:true, noHooks:true})); return true; }; } }},
  'Nidalee':{init(u){ sLow(u, 0.5, ()=>sTumble(u, L(`${sName(u)} springt weg und wird wieder Mensch`, `${sName(u)} leaps away and turns human`))); },
    cast(u, tg){ if(u.hp / u.maxHp > 0.75){ let e = tg; SC.parts.push(L('Puma: 4 Sprünge', 'cougar: 4 pounces'));
        for(let i = 0; i < 4 && e; i++){ if(i) sJumpNear(u, e, null, 0.1); sHit(u, e, sV(u,0)*(1 + 0.4*i), 'magic'); e = e.alive ? e : sNearest(u, u.cell, 1)[0]; } }
      else { sHeal(u, u, sV(u,1)); sHit(u, tg, sV(u,2), 'magic'); const c = tg.cell;
        sLater(0.6, ()=>{ if(!u.alive) return; sWithin(u, c, 1).forEach(e=>sDamage(u, e, sV(u,3)*(e.cell===c ? 3 : 1), 'magic', {ab:true})); }); } }},
  'Nunu & Willump':{init(u){ u.regen += 10; u.ball = 1;
      sEvery(u, 2, ()=>{ const c = sCluster(u, sFoes(u), 1); if(c) sWithin(u, c.cell, 1).forEach(e=>sDamage(u, e, sV(u,0)*u.ball, 'magic', {ab:true, noHooks:true})); }); },
    cast(u){ u.ball *= 1.3; SC.parts.push(L('Discokugel +30 %', 'disco ball +30%'));
      if(u.casts===5 && u.disco){ sAllies(u).forEach(a=>{ a.asP += 1.25; }); SC.parts.push(L('Disco-Fieber: Team +125 % Angriffstempo', 'Disco Fever: team +125% attack speed')); } }},
  'Pyke':{init(u){ sEvery(u, 0.1, ()=>{ if(u.stunEnd > SS.t || u.castEnd > SS.t) return; const thr = sV(u,0)/100;
      const e = sFoes(u).find(x=>!x.pyke && x.hp/x.maxHp < thr); if(!e) return; e.pyke = 1; const back = u.tgt;
      sJumpNear(u, e, L(`${sName(u)} springt zu ${sName(e)} (unter ${Math.round(thr*100)} % Leben)`, `${sName(u)} dashes to ${sName(e)} (below ${Math.round(thr*100)}% health)`), 0.15);
      sCast(u, e, true); if(back && back.alive && back !== e){ sSetTgt(u, back); sLater(0.2, ()=>{ if(u.alive) sJumpNear(u, back, L(`${sName(u)} springt zurück zu ${sName(back)}`, `${sName(u)} dashes back to ${sName(back)}`), 0.15); }); } }); },
    cast(u, tg){ const thr = sV(u,0)/100; sHit(u, tg, sV(u,1), 'phys');
      sByKey(sFoes(u).filter(e=>e!==tg && SIM_GRID.D[tg.cell][e.cell] <= 2), e=>SIM_GRID.D[tg.cell][e.cell]).slice(0, 4).forEach(e=>sHit(u, e, sV(u,2), 'phys'));
      sFoes(u).filter(e=>SC.hits.includes(e.id) && e.alive && e.hp/e.maxHp < thr).forEach(e=>{ sLog('proc', {s:u.id, d:e.id, txt:L(`${sName(u)} richtet ${sName(e)} hin`, `${sName(u)} executes ${sName(e)}`)}); sDie(e, u); }); }},
  'Rell':{init(u){ if(!u.beatMaster) return; sLow(u, 0.5, ()=>{ u.mounted = 1; u.maxMana = Math.max(10, u.maxMana - 45); sHot(u, u, u.maxHp/1.5, 1.5);
      sLog('proc', {s:u.id, txt:L(`${sName(u)} steigt auf und heilt sich voll`, `${sName(u)} mounts up and fully heals`)}); });
      u.on.atk.push(tg=>{ if(u.mounted && u.attacks % 3===0) sLine(u, tg, sFoes(u)).forEach(e=>sDamage(u, e, (sAR(u) + sMR(u))*[0.7, 1.05, 5][u.star - 1], 'magic', {ab:true})); }); },
    cast(u){ if(!u.mounted){ sShield(u, u, sV(u,0), 4); sZone(u, 4, ()=>{ if(u.alive) sWithin(u, u.cell, 2).forEach(e=>sDamage(u, e, sV(u,1)*0.5, 'magic', {ab:true, noHooks:true})); }); SC.parts.push(L('3 Lautsprecher für 4 s', '3 speakers for 4 s')); return; }
      const c = sCluster(u, sFoes(u).filter(e=>SIM_GRID.D[u.cell][e.cell] <= 4), 2); if(!c) return; SC.main = c; sJumpNear(u, c, null, 0.3);
      sHit(u, c, sV(u,2), 'magic'); sSplit(u, sWithin(u, c.cell, 2), sV(u,3), 'magic'); }},
  'Taliyah':{proj:'magic', cast(u, tg){ if(u.casts % 3===0){ const hit = sBestLine(u, sFoes(u)); hit.forEach(e=>{ sHit(u, e, sV(u,1) + e.maxHp*sV(u,2)/100, 'magic'); sStun(u, e, 0.75); }); if(hit[0]) SC.main = hit[0]; SC.parts.push(L('surft durch eine Linie', 'surfs through a line')); }
    else for(let i = 0; i < 3 && tg.alive; i++) sHit(u, tg, sV(u,0), 'magic'); }},
  'Teemo':{init(u){ u.viral = e=>{ if(!e.alive || e.viral) return; e.viral = u; sDot(u, e, sV(u,0), 15, 'magic'); };
      u.on.atk.push(tg=>u.viral(tg));
      SS.team[u.side].enemyDeath.push(d=>{ if(d.viral===u && u.alive) sLater(0.5, ()=>{ sWithin(u, d.cell, 1).forEach(e=>{ sDamage(u, e, sV(u,1), 'magic', {ab:true, noHooks:true}); u.viral(e); }); }); }); },
    cast(u, tg){ sWithin(u, tg.cell, 3).forEach(e=>{ u.viral(e); sHit(u, e, sV(u,2)*Math.max(0, 1 - 0.2*SIM_GRID.D[tg.cell][e.cell]), 'magic'); }); }},
  'Twisted Fate':{cast(u){ sEmpower(u, 5, tg=>{ sHit(u, tg, sV(u,0), 'magic', {atk:true}); sNearest(u, tg.cell, 3).filter(e=>e!==tg).slice(0, 2).forEach(e=>sHit(u, e, sV(u,1), 'magic', {noHooks:true})); }, 1); SC.parts.push(L('nächste 5 Angriffe: Karten', 'next 5 attacks: cards')); }},
  'Vi':{ct:1, cast(u, tg){ sShield(u, u, sV(u,0), 2); sByKey(sAllies(u).filter(a=>a!==u), a=>SIM_GRID.D[a.cell][u.cell]).slice(0, 2).forEach(a=>sShield(u, a, sV(u,1), 2));
    let d = 0; for(let i = 0; i < (u.edm ? 6 : 5); i++){ const e = tg.alive ? tg : sNearest(u, u.cell, 1)[0]; if(!e) break; d += sHit(u, e, sV(u,2), 'phys'); sWithin(u, e.cell, 2).filter(x=>x!==e).forEach(x=>{ d += sHit(u, x, sV(u,3), 'phys'); }); }
    if(u.edm) sHeal(u, u, d*0.15); }},
  'Vladimir':{init(u){ u.omni += 0.3; u.vlad = 1; },
    cast(u, tg){ sNearest(u, u.cell, 3).forEach(e=>{ sHit(u, e, sV(u,0), 'magic'); sCapt(u, e, 3); });
      if(u.casts % 5===0){ const c = tg.cell; sFoes(u).forEach(e=>sHit(u, e, sV(u,1)*Math.max(0, 1 - 0.1*SIM_GRID.D[c][e.cell]), 'magic')); SC.parts.push(L('Kronleuchter', 'chandelier')); } }},
  'Zeri':{ct:1.2, cast(u, tg){ sTumble(u, L(`${sName(u)} saust über das Brett`, `${sName(u)} dashes around the arena`)); for(let i = 0; i < 6; i++){ const e = tg.alive ? tg : sNearest(u, u.cell, 1)[0]; if(!e) break; sLine(u, e, sFoes(u)).forEach(x=>sHit(u, x, sV(u,0), 'phys', {arPen:0.35})); } }},
  'Baron Nashor':{ct:1, cast(u){ const all = sFoes(u); all.forEach(e=>sStun(u, e, 1)); sSplit(u, all, sV(u,0), 'phys'); sSplit(u, all, sV(u,1), 'magic');
    for(let s = 1; s <= 4; s++) sLater(s, ()=>{ const l = sFoes(u); for(let i = 0; i < 9 && l.length; i++) sDamage(u, l[Math.floor(SS.rng()*l.length)], sV(u,2), 'phys', {ab:true, noHooks:true}); });
    if(u.monsterBand && !u.stole){ u.stole = 1; sFoes(u).forEach(e=>{ e.adP -= 0.05; e.ap -= 5; e.asP -= 0.05; e.crit -= 0.05; u.adP += 0.05; u.ap += 5; u.asP += 0.05; u.crit += 0.05; }); SC.parts.push(L('stiehlt 5 % Werte', 'steals 5% stats')); } }},
  // Rakan und seine Klone (Boy Band) wirken gleich – der echte Rakan trifft 2 Felder um die Gruppe, die Klone 1 Feld; alle schleudern hoch
  'Rakan':{cast(u){ const c = sCluster(u, sFoes(u).filter(e=>SIM_GRID.D[u.cell][e.cell] <= 4), 1); if(!c) return; SC.main = c;
    sJumpNear(u, c, L(`${sName(u)} springt in die Gruppe um ${sName(c)}`, `${sName(u)} dashes into the group around ${sName(c)}`), 0.3);
    const l = sWithin(u, c.cell, u.clone ? 1 : 2); l.forEach(e=>sStun(u, e, 0.75)); for(let i = 0; i < 8 && l.length; i++) sHit(u, l[i % l.length], sV(u,0), 'magic'); }},
  'Smeech':{noCast:1, init(u){ u.beats = 0; u.on.atk.push(()=>{ u.beats += 1 + Math.floor(SS.rng()*4); });
      sEvery(u, 4, ()=>{ if(u.alive && u.stunEnd <= SS.t){ const t = u.tgt && u.tgt.alive ? u.tgt : sNearest(u, u.cell, 1)[0]; if(t) sCast(u, t, true); } }); },
    cast(u, tg){ sShield(u, u, sV(u,0), 3); sWithin(u, u.cell, 2).forEach(e=>sHit(u, e, sV(u,1), 'phys'));
      for(let i = 0; i < 4; i++){ const e = tg.alive ? tg : sNearest(u, u.cell, 1)[0]; if(e) sHit(u, e, sV(u,2) + sV(u,3)*u.beats, 'phys'); }
      SC.parts.push(L(`${u.beats} Beats entfesselt`, `${u.beats} beats unleashed`)); u.beats = 0; }},
};
const simAb = n => simSet()===19 ? SIM_AB19[n] : null;

// Traits Set 19 – Werte aus Riots Trait-Texten; lvl = erreichte Stufe (1 …)
const sLv = (ctx, arr) => arr[Math.max(0, Math.min(arr.length, ctx.lvl || 1) - 1)];
const SIM_TRAITS19 = {
  'Ionic Spark'(v, m, all, k, ctx){ const hp = sLv(ctx, [100, 225, 400, 400]);
    m.forEach(u=>{ u.hpF += hp; sEvery(u, 4, ()=>{ sHeal(u, u, u.maxHp*0.02); u.asP += 0.08; });
      if((ctx.lvl||1) >= 2) sAt(u, 4, ()=>{ if(u.spec.dt==='magic') u.ap += 25; else u.adP += 0.25; }); }); return 'teil'; },
  'K/DA'(v, m, all, k){ if(!m.length) return 'nein'; const st = m.reduce((s, u)=>s + u.star, 0), b = st >= 10 ? 1.25 : 1;
    if(st >= 3) m.forEach(u=>{ if(u.maxMana > 5) u.maxMana = Math.round(u.maxMana*(1 - 0.08*b)); });
    const song = ()=>{ if(st >= 5) m.forEach(u=>{ if(u.alive) sShield(u, u, u.maxHp*0.12*b, 8); });
      if(st >= 7) m.forEach(u=>{ if(u.alive) sDecayAS(u, 0.45*b, 8); });
      const en = sAlive(1 - m[0].side);
      if(st >= 13) en.forEach(e=>sStun(m[0], e, 0.8*b));
      if(st >= 15) en.forEach(e=>sDot(m[0], e, e.maxHp*0.08*b, 8, 'magic')); };
    m[0].on.start.push(song); sLater(8, song); return st >= 3 ? 'ja' : 'nein'; },
  'True Damage'(v, m, all, k){ const p = k >= 5 ? 0.3 : 0.18; m.forEach(u=>u.on.hit.push((t, d, ty)=>{ if(ty!=='true') sDamage(u, t, d*p, 'true', {noHooks:true, dot:true}); })); return 'teil'; },
  // Teamboni je Heartsteel-Champion auf dem Feld (Emblem-Träger: 3 % Durchhaltevermögen), ab 7 bekommen Heartsteel-Champions 140 % mehr (19.2).
  // Bias (ab 3, ab 5 zwei): die stärkste Unit – 2 Sterne und mit Items (CrazYSlayt: in der Ahri-Comp immer Alune)
  'Heartsteel'(v, m, all, k){ const has = n=>m.some(u=>u.n===n), emb = m.filter(u=>!u.tr.includes('Heartsteel')).length;
    const b = {hp:has('Sett') ? 75 : 0, ad:has('Kayn') ? 0.07 : 0, crit:has('Ezreal') ? 0.1 : 0, res:has("K'Sante") ? 8 : 0, ap:has('Alune') ? 7 : 0, omni:has('Yone') ? 0.05 : 0, as:has('Aphelios') ? 0.06 : 0, dr:0.03*emb};
    all.forEach(u=>{ const f = k >= 7 && m.includes(u) ? 2.4 : 1; u.hpF += b.hp*f; u.adP += b.ad*f; u.crit += b.crit*f; u.ar += b.res*f; u.mr += b.res*f; u.ap += b.ap*f; u.omni += b.omni*f; u.asP += b.as*f; if(b.dr) u.dr.push(b.dr*f); });
    sByKey(m, u=>-(u.star*10 + Math.min(3, u.items.length)*5 + u.cost)).slice(0, k >= 5 ? 2 : k >= 3 ? 1 : 0).forEach(u=>{ u.hs = 1; }); return 'ja'; },
  'Pentakill'(v, m, all, k, ctx){ const x = sLv(ctx, [0.15, 0.35, 0.4, 0.4]); m.forEach(u=>{ u.adP += x; u.ap += x*100; }); SS.team[ctx.side].pk = sLv(ctx, [2, 3, 4, 4]); return 'teil'; },
  // Instrumente: in der Praxis stehen alle Units daneben (CrazYSlayt) → das ganze Team regeneriert, Beach-Pop-Champions bekommen dazu Tempo und Mana
  'Beach Pop'(v, m, all, k, ctx){ const as = sLv(ctx, [0.25, 0.45, 0.45]), mana = sLv(ctx, [5, 9, 9]);
    all.forEach(u=>sEvery(u, 3, ()=>sHeal(u, u, u.maxHp*0.02)));
    m.forEach(u=>{ u.asP += as; sEvery(u, 3, ()=>{ if(u.maxMana > 5 && u.manaLock <= SS.t) u.mana = Math.min(u.maxMana, u.mana + mana); });
      if((ctx.lvl||1) >= 3) sEvery(u, 10, ()=>{ sHeal(u, u, u.maxHp*0.2); if(u.maxMana > 5) u.mana = Math.min(u.maxMana, u.mana + 30); }); }); return 'ja'; },
  'Classical'(v, m, all, k, ctx){ if(!m.length) return 'nein'; const amp = sLv(ctx, [0.08, 0.2, 0.38]), tm = SS.team[ctx.side]; tm.classical = 1;
    m.forEach(u=>{ u.amp += amp; });
    const capt = e=>sDeb(e, 'capt') || (all.some(a=>a.vlad && a.alive) && e.debs.some(b=>b.end > SS.t && b.k!=='capt'));
    sEvery(m[0], 1, ()=>{ const c = sAlive(1 - ctx.side).filter(capt).length; if(c) m.forEach(u=>{ u.amp += 0.01*c/6; }); });
    if((ctx.lvl||1) >= 2) tm.enemyDeath.push(d=>{ if(!capt(d)) return; const a = sByKey(m.filter(x=>x.alive), x=>x.hp/x.maxHp)[0]; if(a) sHeal(a, a, a.maxHp*0.08); });
    return (ctx.lvl||1) >= 3 ? 'teil' : 'ja'; },
  'Rock'(){ return 'ja'; },
  'Jazz'(v, m, all, k, ctx){ const n = (ctx.traits || []).filter(t=>!t.uniq).length, hp = sLv(ctx, [0.01, 0.015, 0.02]), amp = sLv(ctx, [0.01, 0.015, 0.0175]);
    all.forEach(u=>{ u.hpP += n*hp; u.amp += n*amp; }); return 'ja'; },
  'R&B'(v, m, all, k, ctx){ all.forEach(u=>{ u.abRed = (u.abRed||0) + 0.06; });
    if((ctx.lvl||1) >= 2){ const mel = m.find(u=>u.n==='Mel'), rell = m.find(u=>u.n==='Rell'); if(mel && rell){ mel.link = rell; mel.on.hit.push((t, d)=>{ if(rell.alive) sHeal(rell, rell, d*0.25); }); } } return 'ja'; },
  'EDM'(v, m){ m.forEach(u=>{ u.edm = 1; }); return 'ja'; },
  'Arcanist'(v, m, all, k, ctx){ const t = sLv(ctx, [12, 18, 35]), a = sLv(ctx, [25, 50, 80]); all.forEach(u=>{ u.ap += m.includes(u) ? a : t; }); return 'ja'; },
  'Bodyguard'(v, m, all, k, ctx){ const x = sLv(ctx, [22, 55, 105]); m.forEach(u=>{ u.ar += x; u.mr += x; });
    all.filter(u=>!m.includes(u)).forEach(u=>sEvery(u, 0.5, ()=>{ u.teamRes = m.some(b=>b.alive) ? 15 : 0; })); all.filter(u=>!m.includes(u)).forEach(u=>{ u.teamRes = 15; }); return 'ja'; },
  'Choreographer'(v, m, all, k, ctx){ const sh = sLv(ctx, [150, 225, 375, 550]), amp = sLv(ctx, [0.06, 0.09, 0.13, 0.18]);
    all.forEach(u=>{ const f = m.includes(u) ? 2 : 1; if(u.row <= 1) u.on.start.push(()=>sShield(u, u, sh*f, 15)); else u.amp += amp*f; }); return 'ja'; },
  'Collab'(v, m, all, k, ctx){ const x = sLv(ctx, [0.12, 0.22]);
    m.forEach(u=>{ let n = 0; const tick = ()=>{ if(++n===8){ u.adP += x; u.ap += x*100; } }; u.on.hit.push(tick); u.on.hurt.push(tick); }); return 'ja'; },
  'Encore'(v, m, all, k, ctx){ const x = sLv(ctx, [0.25, 0.5]); m.forEach(u=>{ u.encore = x; }); return 'ja'; },
  'Frontman'(v, m, all, k, ctx){ const a = sLv(ctx, [0.15, 0.22, 0.35]), b = sLv(ctx, [0.25, 0.4, 0.6]);
    all.forEach(u=>{ u.hpF += 100; }); m.forEach(u=>{ u.hpP += a; let done = false; u.on.cast.push(()=>{ if(done) return; done = true; sAddHp(u, (u.hp0 + u.hpF)*(b - a)); }); }); return 'ja'; },
  'Hitmaker'(v, m, all, k, ctx){ m.forEach(u=>{ u.adP += 0.12; }); sByKey(m, u=>-u.items.length).slice(0, sLv(ctx, [1, 2])).forEach(u=>{ u.adP += sLv(ctx, [0.2, 0.45]); }); return 'ja'; },
  'Juggernaut'(v, m, all, k, ctx){ const a = sLv(ctx, [0.18, 0.28, 0.35]), b = sLv(ctx, [0.25, 0.35, 0.48]); m.forEach(u=>u.dr.push(()=>a + (b - a)*(1 - u.hp/u.maxHp))); return 'ja'; },
  // Rampenlichtfeld: immer hinten rechts (data/custom-<Set>.js spotlight.hex) – die Unit darauf bekommt die Boni
  'Manager'(v, m, all, k, ctx){ const hx = ((typeof TFT_CUSTOM_SET!=='undefined' && TFT_CUSTOM_SET.spotlight) || {}).hex, s = all.find(u=>u.row*7 + u.col===hx); if(!s) return 'nein';
    const go = ()=>{ if(!s.alive) return; s.adP += 0.06; s.ap += 6; if((ctx.lvl||1) >= 2 && s.maxMana > 5) s.mana = Math.min(s.maxMana, s.mana + 8); }; s.on.start.push(go); sEvery(s, 5, go); return 'ja'; },
  // Illbeats: Standard-Mix nach CrazYSlayt bei 2 Illbeats 4 dB Leben, 3 AD, 3 AP (bei 3: 6/5/5, bei 4: 6/6/6 und 50 % stärker); Team bekommt die Hälfte
  'Illbeats'(v, m, all, k, ctx){ const lv = Math.min(3, ctx.lvl || 1), mix = [[4, 3, 3], [6, 5, 5], [6, 6, 6]][lv - 1], t = sIbTable(), x = lv >= 3 ? 1.5 : 1;
    const hp = t[mix[0] - 1][1]*x/100, ad = t[mix[1] - 1][2]*x/100, ap = t[mix[2] - 1][3]*x;
    all.forEach(u=>{ const f = m.includes(u) ? 1 : 0.5; u.hpP += hp*f; u.adP += ad*f; u.ap += ap*f; }); return 'ja'; },
  // Gu Feng: Werte pro Spielerstufe (SIM_PLAYER_LEVEL, bis CrazYSlayt eine Stufe vorgibt)
  'Gu Feng'(v, m, all, k, ctx){ const p = SIM_PLAYER_LEVEL; m.forEach(u=>{ u.adP += 0.02*p; u.ap += 2*p; u.ar += 2*p; u.mr += 2*p; if((ctx.lvl||1) >= 2) u.hpP += 0.02*p; }); return 'teil'; },
  'Boy Band'(){ return 'ja'; },   // Klone: sSetup
  'Prodigy'(v, m, all, k, ctx){ const x = sLv(ctx, [2, 3, 5, 6]); all.forEach(u=>{ u.regen += m.includes(u) ? x : 1; });
    if((ctx.lvl||1) >= 4) m.forEach(u=>u.on.hit.push((t, d, ty, o)=>{ if(o.ab){ const a = sByKey(sAllies(u), a=>a.hp/a.maxHp)[0]; if(a) sHeal(u, a, d*0.1); } })); return 'ja'; },
  'Renegade'(v, m, all, k, ctx){ m.forEach(u=>{ u.crit += sLv(ctx, [0.15, 0.2, 0.25, 0.35]); u.critD += sLv(ctx, [0.12, 0.16, 0.2, 0.22]); u.prec = true; if((ctx.lvl||1) >= 4) u.dr.push(0.1); }); return 'ja'; },
  'Slayer'(v, m, all, k, ctx){ const as = sLv(ctx, [0.2, 0.35, 0.55]), om = sLv(ctx, [0.08, 0.1, 0.12]);
    m.forEach(u=>{ let ca = 0, co = 0; const upd = ()=>{ const f = 2 - u.hp/Math.max(1, u.maxHp), na = as*f, no = om*f; u.asP += na - ca; u.omni += no - co; ca = na; co = no; }; u.on.start.push(upd); sEvery(u, 0.25, upd); }); return 'ja'; },
  'Swiftstriker'(v, m, all, k, ctx){ const x = sLv(ctx, [0.05, 0.08, 0.15, 0.22]); all.forEach(u=>{ u.asP += 0.1; });
    m.forEach(u=>{ let n = 0; sEvery(u, 2, ()=>{ if(n < 5){ n++; u.asP += x; } }); }); return 'ja'; },
  'Trickshot'(v, m, all, k, ctx){ const n = sLv(ctx, [1, 1, 2]), p = sLv(ctx, [0.22, 0.3, 0.3]);
    m.forEach(u=>u.on.hit.push((t, d, ty, o)=>{ if(o.ric || !(o.atk || (o.ab && u.ricCast !== u.casts))) return; if(o.ab) u.ricCast = u.casts;
      let last = t, dmg = d; for(let i = 0; i < n; i++){ const e = sNearest(u, last.cell, 2).filter(x=>x!==last && x!==t)[0]; if(!e) break; dmg *= p; sDamage(u, e, dmg, ty, {noHooks:true, ric:true}); last = e; } })); return 'ja'; },
  'Disco'(v, m, all){ all.forEach(u=>{ u.disco = 1; sEvery(u, 1, ()=>sHeal(u, u, u.maxHp*0.008)); }); return 'ja'; },
  'Emo'(v, m, all){ m.forEach(u=>u.on.start.push(()=>{ if(!all.some(a=>a!==u && SIM_GRID.D[a.cell][u.cell]===1)){ const x = [25, 40, 55][u.star - 1]; u.ar += x; u.mr += x; } })); return 'ja'; },
  'Country'(v, m){ m.forEach(u=>u.on.start.push(()=>{ if(u.maxHp - u.hp0 > 450) u.dr.push(0.15); })); return 'ja'; },
  'Goth'(v, m){ m.forEach(u=>{ let done = false; u.on.hit.push(t=>{ if(done) return; done = true; t.adP -= 0.08; u.adP += 0.08; }); }); return 'ja'; },
  'Melodic Heart'(v, m){ m.forEach(u=>{ u.untarget = 12; }); return 'teil'; },
  'Windblessed'(v, m){ m.forEach(u=>u.on.start.push(()=>{ const x = SIM_GRID.P[u.cell].x; sAlive(1 - u.side).filter(e=>Math.abs(SIM_GRID.P[e.cell].x - x) < 0.6).forEach(e=>sStun(u, e, [1.25, 1.75, 99][u.star - 1])); })); return 'ja'; },
  'Beat Master'(v, m){ m.forEach(u=>{ u.beatMaster = 1; }); return 'ja'; },
  'Synthwave'(v, m){ m.forEach(u=>sLow(u, 0.35, ()=>sShield(u, u, (u.recv||0)*0.4, 4, 'Synthwave'))); return 'ja'; },
  'Tango'(v, m, all){ m.forEach(tf=>tf.on.start.push(()=>{ const p = sByKey(all.filter(a=>a!==tf), a=>SIM_GRID.D[a.cell][tf.cell])[0]; if(!p) return; p.asP += 0.15;
    p.on.hit.push(t=>{ sDebuff(t, 'burn', 0.01, 3, p); sDebuff(t, 'wound', 0.33, 3, p); }); })); return 'ja'; },
  'One Monster Band'(v, m){ m.forEach(u=>{ u.monsterBand = 1; }); return 'ja'; },
};
const SIM_PLAYER_LEVEL = 8;
function sIbTable(){   // Illbeats-Mixer: Zeilen [dB, Leben %, AD %, AP, Gold] aus data/custom-<Set>.js (wie der Illbeats-Mixer)
  try { const t = typeof csTrt==='function' && csTrt('illbeats'); if(t && t.mix) return t.mix; } catch(e){}
  return [[1,1.8,3.5,3.2],[2,3.6,7,6.4],[3,5.2,10.2,9.4],[4,6.8,13.4,12.4],[5,8.4,16.2,14.9],[6,10,19,17.4],[7,11.6,21.5,19.7],[8,13.2,24,22],[9,14.6,26,24],[10,16,28,26]];
}
['Composer', '8-Bit', 'Freestyle', 'Hype Man', 'Indie', 'Mariachi', 'Producer', 'Record Mogul'].forEach(n=>{ SIM_TRAITS19[n] = ()=>n==='Mariachi' ? 'ja' : 'nein'; });
const simTraitFn = n => (simSet()===19 && SIM_TRAITS19[n]) || SIM_TRAITS[n];
// Handschuhe des Diebs: jede Runde 2 zufällige fertige Items (im Kampf-Simulator pro Durchlauf neu gezogen)
function sThiefsGloves(u, S){
  const pool = (TFT_DATA.items || []).filter(i=>i.cat==='craft' && !/thief/i.test(i.id) && !(i.comp || []).some(c=>/Spatula|FryingPan/i.test(c)));
  const got = [];
  for(let i = 0; i < 2 && pool.length; i++){ const it = pool.splice(Math.floor(S.rng()*pool.length), 1)[0]; got.push(it);
    sItemStats(u, it.fx); const f = SIM_ITEMS[normN(it.en)]; if(f) f(u, it.fx || {}); }
  return got;
}

/* ---------- Aufbau und Ablauf ---------- */
function sNewUnit(S, b, side, h, label){
  // Beschworene Unit mit Kampfwerten (Infernal Idol): Werte gelten schon für ihre Sternstufe, Fähigkeit siehe sIdol()
  const sm = !CH_DATA[b.u] && SUMMONS[b.u] && SUMMONS[b.u].sim;
  const d = CH_DATA[b.u], st = sm || (d && d.st) || {}, star = sm ? sm.star || 1 : Math.min(3, Math.max(1, b.s||1)), plant = !d && !sm, sf = sm ? [1, 1] : [SIM_STAR_HP[star-1], SIM_STAR_AD[star-1]];
  const u = {id:S.units.length, side, n:b.u, label:sm ? plantName(b.u) : label, star, cost:d ? d.c : 1, tr:d ? d.t.slice() : [], plant, summon:!!sm, spec:sm ? Object.assign({}, simSpec(''), {name:plantName(b.u), dmg:true, dt:'magic', noCast:false, val:[0]}) : plant ? simSpec('') : simSpec(b.u),
    cell:simCell(side, h), row:Math.floor(h/7), col:h%7, items:[], hp0:(st.hp || (plant ? 650 : 700)) * sf[0], ad0:(st.ad || (plant ? 0 : 45)) * sf[1],
    as0:st.as || 0.7, ar:st.ar || 30, mr:st.mr || 30, range:plant ? 0 : (st.range || 1), mana:st.mana0 || 0, maxMana:st.mana || 0,
    hpF:0, hpP:0, adP:0, ap:100, asP:0, crit:st.crit != null ? st.crit : 0.25, critD:1.4, omni:0, amp:0, dr:[], regen:0, prec:false, manaOnAtk:0, atkTaken:1,
    alive:true, hp:0, maxHp:0, shields:[], buffs:[], debs:[], on:{start:[], tick:[], atk:[], hit:[], hurt:[], cast:[], kill:[], low:[], amp:[]},
    atkCD:0, tgt:null, tgtSince:0, path:null, from:null, mvT0:0, mvT1:0, jump:false, castEnd:0, stunEnd:0, untarget:0, invuln:0, ccImm:0, manaLock:0, taunt:null, tauntEnd:0,
    attacks:0, casts:0, emp:0, empD:0, kills:0, deathT:null, st:'idle', dealt:{phys:0, magic:0, true:0}, taken:0, healed:0, shielded:0};
  (b.i||[]).forEach(id=>{ const it = findItem(id); if(it) u.items.push(it); });
  // Set 19: eigene Fähigkeit – die groben Text-Erkennungen (Zähler, Passiv-Flags) gelten dann nicht
  const ab = !plant && !sm ? simAb(b.u) : null;
  if(ab){ u.ab19 = ab; u.vals = simVals(b.u); u.hpMul = 1;
    u.spec = Object.assign({}, u.spec, {counter:0, onHit:false, transform:false, splash:0, regen:false, aura:false, healOnHit:false, omni:0, emp:0, as:0, noCast:!!ab.noCast || !(st.mana > 5)}); }
  u.role = plant ? '' : sm ? sm.role || 'tank' : simCombatRole(b.u); u.manaAtk = SIM_ROLE_MANA[u.role] || 10;
  if(u.role === 'caster') u.regen += 2;   // Caster: 2 Mana pro Sekunde
  u.omni += u.spec.omni || 0;
  if(u.spec.regen) sEvery(u, 1, ()=>sHeal(u, u, u.maxHp*0.015));
  if(u.spec.aura) sEvery(u, 1, ()=>sEnemiesNear(u, u.cell, 1).forEach(e=>sDamage(u, e, simPow(u)*0.1, 'magic', {noHooks:true})));
  S.units.push(u); S.occ[u.cell] = u.id;
  return u;
}
// Infernal Idol (Rock): Fähigkeit = Schaden × AP aufs Ziel + Selbstheilung × AP, ab 5 Rock dazu ein Stoß × AD durch die meisten Gegner (Linie).
// 4 Rock: heilt sich um einen Teil des Schadens der Rock-Champions; 7 Rock: alle 3 s 2 Bolzen auf nahe Gegner mit einem Teil dieses Schadens als magischer Schaden
function sIdol(u, traits, fighters){
  const sm = SUMMONS[u.n].sim, t = traits.find(x=>x.n === SUMMONS[u.n].trait), k = t ? t.k : 0;
  const tv = Object.entries(sm.tiers || {}).filter(([m])=>k >= +m).sort((a, b)=>b[0] - a[0])[0]; if(!tv) return;
  const v = tv[1]; u.spec.val = [v.dmg || 0]; u.rockPool = 0;
  u.on.cast.push(()=>{
    sHeal(u, u, (v.heal || 0) * sAP(u) / 100);
    if(!v.blast) return; const en = sAlive(1 - u.side).filter(sTargetable), c = sCluster(u, en, 1) || u.tgt; if(!c) return;
    const sum = {v:0}, hit = sLine(u, c, en); hit.forEach(e=>sDamage(u, e, v.blast * sAD(u), 'phys', {ab:true, sum}));
    sLog('cast', {s:u.id, d:c.id, hits:hit.map(e=>e.id), r:0, c:c.cell, v:Math.round(sum.v), txt:L(`${sName(u)} feuert einen gewaltigen Stoß durch ${hit.length} Gegner – ${Math.round(sum.v)} Schaden`, `${sName(u)} fires a massive blast through ${hit.length} enemies – ${Math.round(sum.v)} damage`)});
  });
  // Schaden der Rock-Champions: Heilung (ab 4) und Vorrat für die Bolzen (ab 7)
  fighters.filter(f=>f !== u && f.tr.includes(SUMMONS[u.n].trait)).forEach(f=>f.on.hit.push((tg, dmg)=>{ if(!u.alive) return; if(k >= 4) sHeal(u, u, dmg * (sm.heal4 || 0)); u.rockPool += dmg; }));
  if(k >= 7) sEvery(u, 3, ()=>{ if(!u.alive) return; const pool = u.rockPool; u.rockPool = 0; if(!pool) return;
    const near = sByKey(sAlive(1 - u.side).filter(sTargetable), e=>SIM_GRID.D[u.cell][e.cell]).slice(0, 2);
    near.forEach(e=>sDamage(u, e, pool * (sm.bolts7 || 0), 'magic', {noHooks:true, ab:true})); });
}
function sSetup(S, side, board, augs){
  const all = Object.entries(board).map(([h, b])=>[+h, b]).sort((a,b)=>a[0]-b[0]);
  const sac = simSacrifice(board), sacHex = sac ? simBlackthorn().hex : -1;
  const entries = all.filter(([h])=>h !== sacHex);   // das Opfer kämpft nicht mit
  const cnt = {};
  const units = entries.map(([h, b])=>{ cnt[b.u] = (cnt[b.u]||0) + 1; const n = entries.filter(e=>e[1].u===b.u).length; return sNewUnit(S, b, side, h, b.u + (n > 1 ? ' ' + cnt[b.u] : '')); });
  // Boy Band (Set 19): 2 Rakan-Klone auf freie Felder direkt neben Rakan – 50 % Leben, 30 % Schaden, gleiche Items und Fähigkeit (zählen nicht für Traits)
  const rk = simSet()===19 && units.find(u=>u.n==='Rakan'), rkB = rk && entries.find(([, b])=>b.u==='Rakan');
  if(rk && rkB){
    const free = sByKey([...Array(28).keys()].filter(h=>S.occ[simCell(side, h)]===-1), h=>SIM_GRID.D[simCell(side, h)][rk.cell]*10 + simEu(simCell(side, h), rk.cell));
    free.slice(0, 2).forEach((h, i)=>{ const c = sNewUnit(S, {u:'Rakan', s:rkB[1].s, i:rkB[1].i}, side, h, L(`Rakan-Klon ${i + 1}`, `Rakan clone ${i + 1}`)); c.clone = 1; c.hp0 *= 0.5; c.dmgMul = 0.3; units.push(c); });
  }
  const team = {board:all.map(([h, b])=>({u:b.u, h, s:b.s, i:b.i}))};
  const traits = compTraits(team), info = {traits:[], augs:[], items:[], sac:null};
  const fighters = units.filter(u=>!u.plant);
  const tctx = {sac, side, info, traits};
  traits.forEach(t=>{
    const v = simTraitVals(t.n, t.k);
    const m = fighters.filter(u=>u.tr.includes(t.n) || u.items.some(i=>emblemTrait(i)===t.n));
    let res;
    tctx.lvl = t.lvl;
    const fn = simTraitFn(t.n);
    if(SIM_NOCOMBAT.includes(t.n)) res = 'nein';
    else if(fn) res = fn(v, m, fighters, t.k, tctx) || 'ja';
    else res = simTraitGeneric(v, m);
    info.traits.push({n:t.n, k:t.k, cls:t.cls, uniq:t.uniq, res});
  });
  fighters.forEach(u=>u.items.forEach(it=>{
    sItemStats(u, it.fx);
    const base = it.cat==='radiant' ? (radiantBase(it) || it) : it, key = normN(base.en);
    if(SIM_ITEMS[key]) SIM_ITEMS[key](u, it.fx || {});
    if(key==='thiefsgloves'){ const got = sThiefsGloves(u, S);
      if(got.length) sLog('proc', {s:u.id, txt:L(`${sName(u)} zieht mit den Handschuhen des Diebs: ${got.map(i=>esc(i.de || i.en)).join(' + ')}`, `${sName(u)} draws with Thief's Gloves: ${got.map(i=>esc(i.en)).join(' + ')}`)}); }
  }));
  fighters.forEach(u=>{ if(u.ab19 && u.ab19.init) u.ab19.init(u); });   // Passive nach Traits/Items (Heartsteel-Bias, EDM, Encore …)
  units.filter(u=>u.summon).forEach(u=>sIdol(u, traits, fighters));
  const ctx = {traits, team:S.team[side], side};
  (augs||[]).forEach(id=>{
    const a = augById[id]; if(!a) return;
    const f = SIM_AUGS[simAugKey(a.en)];
    if(f) f(a.fx || {}, fighters, ctx);
    info.augs.push({id, n:a.en, res:f ? 'ja' : 'nein'});
  });
  return info;
}
function simRun(boards, seed, quiet){
  const S = SS = {t:0, rng:simRng(seed), units:[], occ:new Int16Array(56).fill(-1), ev:[], frames:[], quiet:!!quiet, team:[{enemyDeath:[]}, {enemyDeath:[]}], info:[], dots:[], hots:[], zones:[], later:[], seed};
  boards.forEach((b, side)=>{ S.info[side] = sSetup(S, side, b.board, b.augs); });
  S.units.forEach(u=>{ u.maxHp = (u.hp0 + u.hpF) * (1 + u.hpP) * (u.hpMul || 1); u.hp = u.maxHp; if(u.maxMana > 5) u.mana = Math.min(u.mana, u.maxMana); u.atkCD = 0.2 + S.rng()*0.1; });
  S.units.forEach(u=>u.on.start.forEach(f=>f()));
  sLog('start', {txt:L('Kampfbeginn', 'Combat starts')});
  const order = S.units.slice();
  let winner = -1;
  for(let step = 0; ; step++){
    S.t = Math.round(step * SIM_DT * 1000) / 1000;
    if(step && step % 10===0) sTickDots();
    sRunLater();
    for(let i = order.length - 1; i > 0; i--){ const j = Math.floor(S.rng() * (i+1)); [order[i], order[j]] = [order[j], order[i]]; }
    for(const u of order) if(u.alive) sTick(u);
    if(S.t===SIM_OT) sLog('ot', {txt:L('Verlängerung: Schaden und Angriffstempo steigen jede Sekunde', 'Overtime: damage and attack speed increase every second')});
    if(!quiet) sFrame(S, step);
    const a0 = S.units.some(u=>u.alive && u.side===0 && !u.plant), a1 = S.units.some(u=>u.alive && u.side===1 && !u.plant);
    if(!a0 || !a1){ winner = a0 ? 0 : a1 ? 1 : -1; break; }
    if(S.t >= SIM_END){ winner = -1; break; }
  }
  S.winner = winner; S.end = S.t;
  sLog('end', {txt:winner===0 ? L('Sieg! Dein Team gewinnt.', 'Victory! Your team wins.') : winner===1 ? L('Niederlage – der Gegner gewinnt.', 'Defeat – the enemy wins.') : L('Unentschieden – Zeit abgelaufen.', 'Draw – time ran out.')});
  SS = null;
  return S;
}
/* ---------- DPS-Rechner: ein Champion schlägt auf Trainingspuppen ---------- */
// Die Puppen greifen nicht an und fallen nicht um (Leben/Rüstung/MR nach Profil). Ohne Traits und Augments.
const SIM_DPS_STEP = 0.25;
function simDpsRun(o, seed){
  const S = SS = {t:0, rng:simRng(seed), units:[], occ:new Int16Array(56).fill(-1), ev:[], frames:[], quiet:true, team:[{enemyDeath:[]}, {enemyDeath:[]}], info:[], dots:[], hots:[], zones:[], later:[], seed};
  const u = sNewUnit(S, {u:o.champ, s:o.star, i:o.items}, 0, 3);
  // Hauptziel direkt vor dem Champion, weitere Gegner daneben (für Flächenschaden)
  const dummies = [3, 4, 2].slice(0, o.n).map(h=>sNewUnit(S, {u:'Dummy'}, 1, h, 'Dummy'));
  // Traits auf der gewählten Stufe (o.traits = [{n, k}]) – wie im Kampf-Simulator, nur mit dem einen Champion als Träger
  const tctx = {sac:null, side:0, info:{traits:[], augs:[], items:[], sac:null}};
  (o.traits || []).forEach(t=>{
    if(!t.k || SIM_NOCOMBAT.includes(t.n)) return;
    const v = simTraitVals(t.n, t.k), tr = TFT_DATA.traits.find(x=>x.n===t.n), fn = simTraitFn(t.n);
    tctx.lvl = tr ? (tr.bp || []).filter(x=>+x <= t.k).length || 1 : 1;
    if(fn) fn(v, [u], [u], t.k, tctx); else simTraitGeneric(v, [u]);
  });
  u.items.forEach(it=>{
    sItemStats(u, it.fx);
    const base = it.cat==='radiant' ? (radiantBase(it) || it) : it, f = SIM_ITEMS[normN(base.en)];
    if(f) f(u, it.fx || {});
    if(normN(base.en)==='thiefsgloves') sThiefsGloves(u, S);
  });
  if(u.ab19 && u.ab19.init) u.ab19.init(u);
  u.maxHp = (u.hp0 + u.hpF) * (1 + u.hpP) * (u.hpMul || 1); u.hp = u.maxHp; if(u.maxMana > 5) u.mana = Math.min(u.mana, u.maxMana); u.atkCD = 0.2 + S.rng()*0.1;
  dummies.forEach(d=>{ d.maxHp = o.hp; d.hp = 1e12; d.ar = o.ar; d.mr = o.mr; });
  // Shred/Sunder aus dem eigenen Team (ein anderer Champion trägt es): dauerhaft −30 %, stapelt nicht mit dem des Champions (sDeb nimmt den höchsten Wert)
  if(o.shred) dummies.forEach(d=>sDebuff(d, 'shred', 0.3, 1e9, 'team'));
  if(o.sunder) dummies.forEach(d=>sDebuff(d, 'sunder', 0.3, 1e9, 'team'));
  u.on.start.forEach(f=>f());
  const per = Math.round(SIM_DPS_STEP / SIM_DT), rec = {ph:[0], mg:[0], tr:[0]};
  for(let step = 1; ; step++){
    S.t = Math.round(step * SIM_DT * 1000) / 1000;
    if(step % 10===0) sTickDots();
    sRunLater();
    sTick(u);
    if(step % per===0){ rec.ph.push(u.dealt.phys); rec.mg.push(u.dealt.magic); rec.tr.push(u.dealt.true); }
    if(S.t >= o.dur - 1e-9) break;
  }
  rec.atk = u.attacks; rec.casts = u.casts;
  SS = null;
  return rec;
}
// Mittelwert aus mehreren Durchläufen (Krits sind Zufall) → kumulierter Schaden alle 0,25 s
function simDps(o, runs){
  runs = runs || 24;
  const acc = {ph:null, mg:null, tr:null, atk:0, casts:0};
  for(let r = 0; r < runs; r++){
    const x = simDpsRun(o, 1000 + r * 7919);
    ['ph','mg','tr'].forEach(k=>{ if(!acc[k]) acc[k] = new Array(x[k].length).fill(0); x[k].forEach((v, i)=>{ acc[k][i] += v / runs; }); });
    acc.atk += x.atk / runs; acc.casts += x.casts / runs;
  }
  acc.tot = acc.ph.map((v, i)=>v + acc.mg[i] + acc.tr[i]);
  acc.t = acc.tot.map((_, i)=>i * SIM_DPS_STEP);
  return acc;
}

function sPos(u){
  const P = SIM_GRID.P;
  if(u.alive && u.mvT1 > SS.t && u.from !== null){
    const k = Math.min(1, (SS.t - u.mvT0) / (u.mvT1 - u.mvT0)), a = P[u.from], b = P[u.cell];
    return {x:a.x + (b.x - a.x)*k, y:a.y + (b.y - a.y)*k - (u.jump ? Math.sin(Math.PI*k)*0.6 : 0)};
  }
  return P[u.cell];
}
function sFrame(S, step){
  S.frames.push(S.units.map(u=>{
    const p = sPos(u);
    const f = {x:p.x, y:p.y, hp:u.hp, mh:u.maxHp, sh:u.shields.reduce((s, x)=>s + (x.end > S.t ? x.v : 0), 0), m:u.mana, mm:u.maxMana,
      st:u.alive ? u.st : 'dead', tg:u.alive && u.tgt && u.tgt.alive ? u.tgt.id : -1, pa:u.alive && (u.st==='move') ? u.path : null, c:u.cell,
      dp:u.dealt.phys, dm:u.dealt.magic, dt:u.dealt.true, tk:u.taken, hl:u.healed + u.shielded, un:u.untarget > S.t ? 1 : 0};
    if(step % 5===0) f.s = [sAD(u), sAP(u), sAS(u), sAR(u), sMR(u), Math.min(1, u.crit + sBuff(u, 'crit'))];
    return f;
  }));
}

/* ================= ANSICHT ================= */
let simView = 'edit';   // 'edit' = Aufstellung (ein gemeinsames Brett), 'fight' = Kampf-Ansicht – nie beides gleichzeitig
let simRes = null, simT = 0, simPlaying = false, simSpeedV = 1, simRaf = 0, simSel = null, simSeed = 7, simLastFrame = -1, simMC = null, simMeterTab = 'd', simLogAtk = false, simPrevTs = 0, simW = 60;
const simFmt = v => fmtNum(Math.round(v*10)/10);
// beschworene Units kämpfen nur mit, wenn es Kampfwerte gibt (summons.sim, z. B. Infernal Idol ab 5 Rock)
const simNoSummons = b => Object.fromEntries(Object.entries(b).filter(([, x])=>!SUMMONS[x.u] || SUMMONS[x.u].sim));
function simBoards(){ return [{board:simNoSummons(bBoard), augs:bAugs}, {board:simNoSummons(eBoard), augs:eAugs}]; }
function simMount(){
  const p = $('#simPanel'); if(!p) return;
  if(!p.dataset.built){
    p.dataset.built = '1';
    p.innerHTML = `<div class="sim-head">
        <div class="sim-picks">
          <label class="sim-pick s0"><span>Dein Team</span><select class="input" id="simPickM">${simCompOptions()}</select></label>
          <span class="sim-vs" aria-hidden="true">VS</span>
          <label class="sim-pick s1"><span>Gegner</span><select class="input" id="simPickE">${simCompOptions()}</select></label>
        </div>
        <button class="btn btn-primary sim-go" id="simRun" type="button">⚔ Kampf starten</button>
        <button class="b-tbtn sim-view" id="simView" type="button" hidden></button>
        <div class="sim-ctrl" id="simCtrl" hidden>
          <button class="sim-ib" id="simBack" type="button" title="1 s zurück" aria-label="1 Sekunde zurück">«</button>
          <button class="sim-ib sim-play" id="simPlay" type="button" title="Abspielen / Pause (Leertaste)" aria-label="Abspielen oder Pause">❚❚</button>
          <button class="sim-ib" id="simFwd" type="button" title="1 s vor" aria-label="1 Sekunde vor">»</button>
          <input type="range" id="simSeek" min="0" max="1000" value="0" aria-label="Zeitleiste">
          <span class="sim-time" id="simTime">0,0 s</span>
          <div class="bp-pills sim-speed" id="simSpeed"><button type="button" data-sp="0.25">¼×</button><button type="button" data-sp="0.5">½×</button><button type="button" data-sp="1" class="on">1×</button><button type="button" data-sp="2">2×</button></div>
        </div>
        <div class="sim-extra" id="simExtra" hidden>
          <button class="b-tbtn" id="simReroll" type="button" title="Gleiche Teams, anderer Zufall (Krits, Gleichstände bei der Zielwahl)">Neu würfeln</button>
          <button class="b-tbtn" id="simMany" type="button" title="Den Kampf 100-mal mit unterschiedlichem Zufall rechnen">Siegchance (100 Kämpfe)</button>
        </div>
        <span class="sim-hint" id="simHint"></span>
      </div>
      <div class="sim-body" id="simBody" hidden>
        <div class="sim-arena-wrap"><div class="sim-arena" id="simArena"></div><div class="sim-banner" id="simBanner" hidden></div></div>
        <aside class="sim-side card" id="simSide"></aside>
      </div>
      <div class="sim-lower" id="simLower" hidden>
        <div class="card sim-meter"><div class="sim-boxhead"><h4>Auswertung</h4><div class="bp-pills" id="simMeterTabs"><button type="button" data-mt="d" class="on">Schaden</button><button type="button" data-mt="t">Erlitten</button><button type="button" data-mt="h">Heilung &amp; Schild</button></div></div><div id="simMeter"></div></div>
        <div class="card sim-logbox"><div class="sim-boxhead"><h4>Kampf-Log</h4><label class="b-sw"><input type="checkbox" id="simLogAtk"><span>Angriffe</span><i aria-hidden="true"></i></label></div><ol class="sim-log" id="simLog"></ol></div>
      </div>
      <details class="card sim-rules"><summary>So rechnet der Simulator</summary>
        <ul>
          <li><b>Spielfeld:</b> 7 × 8 Felder, jede Seite 4 Reihen – genau wie im Spiel. Reichweite und Abstände zählen in Feldern.</li>
          <li><b>Zielwahl:</b> der nächste Gegner – zuerst wenigste Schritte bis zu einer Angriffsposition, dann Feld-Abstand. Bei gleichem Abstand entscheidet die Rolle: Tanks zuerst, Assassins zuletzt. Danach echter Abstand, dann das bisherige Ziel. Nach jedem gelaufenen Feld wird neu gewählt, bis das Ziel in Reichweite ist. Stirbt es oder wird es unangreifbar, sucht sich die Unit ein neues – nach einer Betäubung behält sie ihr Ziel.</li>
          <li><b>Laufen:</b> 500 Einheiten pro Sekunde (≈ 0,36 s pro Feld), in der Verlängerung 700. Das nächste Feld wird beim Losgehen belegt, gelaufen wird der kürzeste freie Weg.</li>
          <li><b>Angriffe:</b> Tempo = Angriffe pro Sekunde (max. 5). Krit: 25 % Grundchance, 140 % Schaden. Fähigkeiten kritten nur mit Präzision (z. B. Infinity Edge, Jeweled Gauntlet, Henker).</li>
          <li><b>Mana:</b> je nach Rolle – Tank 5 pro Angriff plus Mana aus erlittenem Schaden, Fighter, Assassin und Marksman 10 pro Angriff, Caster 7 pro Angriff plus 2 pro Sekunde. Während einer Fähigkeit und bei Betäubung gibt es kein Mana.</li>
          <li><b>Schaden:</b> Basis × Krit × Schadenssteigerung × 100/(100 + Rüstung bzw. MR) × Durchhaltevermögen. Absoluter Schaden ignoriert Resistenzen. Schilde fangen zuerst ab, Omnivamp heilt nur aus Lebensschaden.</li>
          <li><b>Effekte:</b> Fraktur/Magiefraktur −30 %, Verwundung −33 % Heilung, Verbrennung 1 % max. Leben pro Sekunde. Bei gleichen Effekten zählt der stärkste.</li>
          <li><b>Sterne:</b> Leben ×1,8 und Angriffsschaden ×1,5 pro Stern. Items, Traits und Augments werden mit ihren offiziellen Werten eingerechnet.</li>
          <li><b>Schwarzdorn:</b> Ist der Trait aktiv, wird die Unit auf dem Opferfeld (3. Reihe von vorne, Mitte) vor dem Kampf geopfert. Alle Champions erhalten das Leben der Trait-Stufe, Schwarzdorn-Champions zusätzlich Werte je nach Rolle des Opfers – Tank: Leben, Rüstung, MR · AD: Angriffsschaden, Angriffstempo · AP: Manaregeneration, Schadenssteigerung – mal Faktor nach Kosten und Sternen des Opfers, verstärkt um 30 % bzw. 60 % auf Stufe 4 und 6.</li>
          <li><b>Verlängerung ab 30 s:</b> jede Sekunde Schaden und Angriffstempo ×1,1, Heilung, Schilde und Kontrolle −10 % (bis −70 %), ab 38 s keine Kontrolle mehr. Nach 45 s: Unentschieden.</li>
          <li><b>Geschätzt:</b> Riot liefert für Set ${TFT_DATA.set} die Zahlen der Fähigkeiten nicht in den Spieldaten mit. Was eine Fähigkeit tut (Ziel, Fläche, Sprung, Schild, Heilung, Betäubung, Spott) liest der Simulator aus dem offiziellen Text, die Stärke wird nach Kosten und Sternen geschätzt. Beschwörungen, Verwandlungen und reine Set-Mechaniken (z. B. Kopfgeld, Hexenzirkel, Urjäger-Segen) fehlen oder sind vereinfacht.</li>
        </ul>
      </details>`;
    window.addEventListener('resize', ()=>{ if(simRes && $('#page-builder.active.sim-mode')) simLayout(); });
  }
  simSyncHead();
}
// Teams per Auswahl laden: Comps aus der Tierlist (nach Tier), Team Builder, Zufall, leeren
const simPickList = () => comps.filter(c=>!c.hidden && (c.board||[]).length);
function simCompOptions(){
  const list = simPickList();
  let html = '<option value="">Team laden …</option><option value="@builder">Aus dem Team Builder</option>' + (list.length ? '<option value="@random">Zufällige Comp aus der Tierlist</option>' : '') + '<option value="@clear">Brett leeren</option>';
  [['S','S-Tier'],['A','A-Tier'],['B','B-Tier'],['C','C-Tier'],['X','Situational']].forEach(([t, l])=>{
    const g = list.filter(c=>c.main && c.tier===t);
    if(g.length) html += `<optgroup label="Tierlist · ${l}">${g.map(c=>`<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join('')}</optgroup>`;
  });
  const v = list.filter(c=>!c.main);
  if(v.length) html += `<optgroup label="Tierlist · Varianten">${v.map(c=>`<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join('')}</optgroup>`;
  return html;
}
function simLoadPick(side, val){
  if(!val) return;
  let board = {}, augs = [], label = '';
  if(val==='@clear') label = 'geleert';
  else if(val==='@builder'){
    let st = null; try { st = bDecode(localStorage.getItem(BUILDER_KEY) || ''); } catch(e){}
    if(!st || !Object.keys(st.board).length){ bHint('Im Team Builder ist noch kein Team aufgestellt.'); return; }
    board = st.board; augs = st.augs; label = 'aus dem Team Builder geladen';
  } else {
    const c = val==='@random' ? pickOne(simPickList()) : compBySlug[val]; if(!c) return;
    // Units ohne Sternangabe in der Tierlist: 2 Sterne (typisch fürs Lategame), 3★-Angaben bleiben
    (c.board||[]).forEach(b=>{ if(b.h==null || b.h<0 || b.h>27) return; board[b.h] = {u:b.u, s:b.s||2, i:(b.i||[]).map(id=>(findItem(id)||{}).id).filter(Boolean).slice(0,3)}; });
    // Augments der Tierlist sind nur Vorschläge – nicht automatisch mitnehmen, die wählt man selbst
    label = `„${c.name}“ geladen`;
  }
  if(side==='e'){ eBoard = board; eAugs = augs; } else { bBoard = board; bAugs = augs; }
  simView = 'edit'; simPause();   // neues Team: erst die Aufstellung zeigen
  bSel = null; renderBuilder();
  bHint(`${side==='e' ? 'Gegner' : 'Dein Team'}: ${label}.`);
}
function simSyncHead(){
  const has = !!simRes;
  $('#simCtrl').hidden = !has; $('#simExtra').hidden = !has; $('#simBody').hidden = !has; $('#simLower').hidden = !has;
  $('#simRun').textContent = has ? '⚔ Neu starten' : '⚔ Kampf starten';
  // nur ein Feld sichtbar: Aufstellung oder Kampf
  const fight = has && simView==='fight';
  $('#page-builder').classList.toggle('sim-fight', fight);
  $('#simView').hidden = !has; $('#simView').textContent = fight ? '✎ Aufstellung bearbeiten' : '▶ Zum Kampf';
  if(!fight){ $('#simBody').hidden = true; $('#simLower').hidden = true; $('#simCtrl').hidden = true; $('#simExtra').hidden = true; }
  const n0 = Object.keys(bBoard).length, n1 = Object.keys(eBoard).length;
  const stale = has && simRes.code !== bEncode();
  $('#simHint').textContent = !has ? (n0 && n1 ? `${n0} gegen ${n1} Units – bereit.` : 'Stell unten dein Team und das Gegner-Team auf.') : stale ? 'Teams geändert – „Neu starten“ für den neuen Stand.' : '';
  $('#simHint').classList.toggle('warn', stale);
}
function simOnEdit(){ if($('#simPanel') && $('#simPanel').dataset.built) simSyncHead(); }
function simStart(reroll){
  if(!Object.keys(bBoard).length || !Object.keys(eBoard).length){ simSyncHead(); bHint('Für einen Kampf brauchen beide Seiten mindestens eine Unit.'); return; }
  if(reroll) simSeed = (Math.random() * 1e9) >>> 0;
  simView = 'fight';
  simRes = simRun(simBoards(), simSeed, false);
  simRes.code = bEncode();
  simT = 0; simSel = null; simLastFrame = -1; simMC = null;
  simSyncHead(); simBuildArena(); simPlay(true);
  const top = $('#simPanel').getBoundingClientRect().top + scrollY - 70;
  if(Math.abs(scrollY - top) > 40) scrollTo({top, behavior:'smooth'});
}
function simLayout(){
  const a = $('#simArena'); if(!a) return;
  simW = a.clientWidth / SIM_W;
  a.style.height = (SIM_H * simW) + 'px';
  a.style.setProperty('--w', simW + 'px');
  a.querySelectorAll('.sa-hex').forEach(h=>{ const i = +h.dataset.c, R = Math.floor(i/7), C = i%7; h.style.left = ((C + (R&1)*0.5) * simW) + 'px'; h.style.top = (R * 0.866 * simW) + 'px'; });
  simLastFrame = -1; simDraw();
}
function simBuildArena(){
  const a = $('#simArena');
  let cells = '';
  for(let i=0;i<56;i++) cells += `<div class="sa-hex${i < 28 ? ' e' : ''}" data-c="${i}"></div>`;
  const toks = simRes.units.map(u=>{
    const img = PLANT_IMG[u.n] ? `url('${PLANT_IMG[u.n]}')` : champBg(u.n);
    return `<button type="button" class="su s${u.side} c${u.cost}${u.plant ? ' plant' : ''}" data-su="${u.id}" title="${esc(u.label)}"><span class="su-img" style="background-image:${img}"></span>`
      + `<span class="su-star">${'★'.repeat(u.star)}</span><span class="su-bars"><i class="su-hp"></i><i class="su-sh"></i></span><span class="su-mana"><i></i></span><span class="su-st"></span></button>`;
  }).join('');
  a.innerHTML = `<div class="sa-cells">${cells}</div><svg class="sa-svg" viewBox="0 0 ${SIM_W} ${SIM_H.toFixed(4)}" preserveAspectRatio="none" aria-hidden="true"><defs>
      <marker id="saArr0" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5aa9ff"/></marker>
      <marker id="saArr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff5a6a"/></marker></defs><g id="saFx"></g></svg>${toks}`;
  simLayout();
}
function simPlay(on){
  simPlaying = on === undefined ? !simPlaying : on;
  if(simPlaying && simT >= simRes.end) simT = 0;
  const b = $('#simPlay'); if(b){ b.textContent = simPlaying ? '❚❚' : '▶'; b.classList.toggle('on', simPlaying); }
  cancelAnimationFrame(simRaf);
  if(simPlaying){ simPrevTs = 0; simRaf = requestAnimationFrame(simLoop); }
}
function simPause(){ if(simPlaying) simPlay(false); }
function simLoop(ts){
  if(!simPlaying) return;
  if(!$('#page-builder').classList.contains('active') || !document.body.contains($('#simArena'))){ simPlay(false); return; }
  if(simPrevTs) simT = Math.min(simRes.end, simT + (ts - simPrevTs)/1000 * simSpeedV);
  simPrevTs = ts;
  simDraw();
  if(simT >= simRes.end){ simPlay(false); return; }
  simRaf = requestAnimationFrame(simLoop);
}
function simSeek(t){ simT = Math.max(0, Math.min(simRes.end, t)); simDraw(); }
const simEvAt = t => { const ev = simRes.ev; let lo = 0, hi = ev.length; while(lo < hi){ const m = (lo + hi) >> 1; if(ev[m].t < t) lo = m + 1; else hi = m; } return lo; };
function simDraw(){
  const r = simRes; if(!r || !r.frames.length) return;
  const fi = Math.min(r.frames.length - 1, simT / SIM_DT), i0 = Math.floor(fi), i1 = Math.min(r.frames.length - 1, i0 + 1), k = fi - i0;
  const F0 = r.frames[i0], F1 = r.frames[i1], W = simW;
  const pos = r.units.map((u, i)=>{ const a = F0[i], b = F1[i]; return {x:a.x + (b.x - a.x)*k, y:a.y + (b.y - a.y)*k}; });
  r.units.forEach((u, i)=>{
    const el = document.querySelector(`.su[data-su="${i}"]`); if(!el) return;
    const f = F0[i], p = pos[i];
    el.style.transform = `translate(${p.x*W}px, ${p.y*W}px)`;
    el.classList.toggle('dead', f.st==='dead'); el.classList.toggle('stun', f.st==='stun'); el.classList.toggle('cast', f.st==='cast');
    el.classList.toggle('jump', f.st==='jump'); el.classList.toggle('untg', !!f.un); el.classList.toggle('sel', simSel===i);
    const tot = Math.max(f.mh, f.hp + f.sh);
    el.querySelector('.su-hp').style.width = (f.hp / tot * 100) + '%';
    const sh = el.querySelector('.su-sh'); sh.style.left = (f.hp / tot * 100) + '%'; sh.style.width = (f.sh / tot * 100) + '%';
    el.querySelector('.su-mana i').style.width = (f.mm > 5 ? Math.min(100, f.m / f.mm * 100) : 0) + '%';
    el.querySelector('.su-st').textContent = f.st==='stun' ? '⚡' : f.st==='cast' ? '✦' : '';
  });
  // Linien, Laufwege, Effekte
  const P = SIM_GRID.P, T = simT; let g = '';
  const hexPts = c => { const p = P[c], w = 0.5, h = 0.577; return [[0,-h],[w,-h/2],[w,h/2],[0,h],[-w,h/2],[-w,-h/2]].map(([x,y])=>`${(p.x+x*0.92).toFixed(3)},${(p.y+y*0.92).toFixed(3)}`).join(' '); };
  r.units.forEach((u, i)=>{
    const f = F0[i]; if(f.st==='dead') return;
    const on = simSel===null || simSel===i || f.tg===simSel;
    if(f.pa && f.pa.length && on){
      const pts = [`${pos[i].x.toFixed(3)},${pos[i].y.toFixed(3)}`, ...f.pa.map(c=>`${P[c].x.toFixed(3)},${P[c].y.toFixed(3)}`)].join(' ');
      g += `<polyline class="sa-path s${u.side}" points="${pts}"/><polygon class="sa-dest s${u.side}" points="${hexPts(f.pa[f.pa.length-1])}"/>`;
    }
    if(f.tg >= 0 && F0[f.tg].st!=='dead' && on){
      const a = pos[i], b = pos[f.tg], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, s = 0.3 / L, e = 1 - 0.36 / L;
      if(L > 0.5) g += `<line class="sa-tl s${u.side}${simSel===i ? ' hi' : ''}" x1="${(a.x + dx*s).toFixed(3)}" y1="${(a.y + dy*s).toFixed(3)}" x2="${(a.x + dx*e).toFixed(3)}" y2="${(a.y + dy*e).toFixed(3)}" marker-end="url(#saArr${u.side})"/>`;
    }
  });
  const ev = r.ev;
  for(let j = simEvAt(T - 0.9); j < ev.length && ev[j].t <= T; j++){
    const e = ev[j], age = T - e.t;
    if(e.k==='atk' && age < 0.22 && e.d >= 0){
      const a = pos[e.s], b = pos[e.d], q = Math.min(1, age / 0.18);
      if(e.r) g += `<circle class="sa-proj s${r.units[e.s].side}" cx="${(a.x + (b.x - a.x)*q).toFixed(3)}" cy="${(a.y + (b.y - a.y)*q).toFixed(3)}" r="0.07"/>`;
      else if(age < 0.15) g += `<circle class="sa-slash" cx="${b.x.toFixed(3)}" cy="${b.y.toFixed(3)}" r="${(0.22 + age).toFixed(3)}"/>`;
    } else if(e.k==='cast' && age < 0.7){
      const u = r.units[e.s], a = pos[e.s], op = (1 - age/0.7).toFixed(2);
      g += `<circle class="sa-cast s${u.side}" cx="${a.x.toFixed(3)}" cy="${a.y.toFixed(3)}" r="${(0.35 + age*0.9).toFixed(3)}" style="opacity:${op}"/>`;
      if(e.r && e.c != null) g += `<circle class="sa-aoe s${u.side}" cx="${P[e.c].x.toFixed(3)}" cy="${P[e.c].y.toFixed(3)}" r="${(e.r*0.9 + 0.45).toFixed(3)}" style="opacity:${op}"/>`;
      (e.hits || []).forEach(h=>{ g += `<circle class="sa-hit" cx="${pos[h].x.toFixed(3)}" cy="${pos[h].y.toFixed(3)}" r="${(0.25 + age*0.4).toFixed(3)}" style="opacity:${op}"/>`; });
      if(e.v && e.d >= 0) g += `<text class="sa-num s${u.side}" x="${pos[e.d].x.toFixed(3)}" y="${(pos[e.d].y - 0.45 - age*0.6).toFixed(3)}" style="opacity:${op}">${e.v}</text>`;
    } else if(e.k==='jump' && age < 0.8){
      const a = P[e.from], b = P[e.to], mx = (a.x + b.x)/2, my = Math.min(a.y, b.y) - 0.9;
      g += `<path class="sa-jump s${r.units[e.s].side}" d="M${a.x.toFixed(3)} ${a.y.toFixed(3)} Q${mx.toFixed(3)} ${my.toFixed(3)} ${b.x.toFixed(3)} ${b.y.toFixed(3)}" style="opacity:${(1 - age/0.8).toFixed(2)}"/>`;
    } else if(e.k==='death' && age < 0.9){
      const a = pos[e.s]; g += `<text class="sa-dead" x="${a.x.toFixed(3)}" y="${(a.y + 0.12).toFixed(3)}" style="opacity:${(1 - age/0.9).toFixed(2)}">✕</text>`;
    }
  }
  $('#saFx').innerHTML = g;
  $('#simTime').textContent = `${simFmt(T)} s / ${simFmt(r.end)} s`;
  const sk = $('#simSeek'); if(document.activeElement !== sk) sk.value = Math.round(T / r.end * 1000);
  const ban = $('#simBanner');
  if(T >= r.end - 1e-6){ ban.hidden = false; ban.className = 'sim-banner w' + r.winner; ban.textContent = r.winner===0 ? 'Sieg' : r.winner===1 ? 'Niederlage' : 'Unentschieden'; }
  else if(T >= SIM_OT){ ban.hidden = false; ban.className = 'sim-banner ot'; ban.textContent = 'Verlängerung'; }
  else ban.hidden = true;
  if(i0 !== simLastFrame){ simLastFrame = i0; simSide(i0); simMeter(i0); simLog(); }
}
const simNameHTML = id => { const u = simRes.units[id]; return u ? `<b class="sn s${u.side}" data-su="${id}">${esc(u.label)}</b>` : '?'; };
const simTxt = s => String(s).replace(/\u0001(\d+)\u0002/g, (m, id)=>simNameHTML(+id));
const SIM_ST = {move:'läuft', atk:'greift an', cast:'wirkt Fähigkeit', stun:'betäubt', jump:'springt', idle:'wartet', dead:'besiegt'};
function simLastStats(i, fi){ for(let j = fi; j >= 0; j--){ const s = simRes.frames[j][i].s; if(s) return s; } return null; }
function simAbilityText(u){
  if(u.summon) return L(`Beschworen durch Rock: Fähigkeit mit ${Math.round(u.spec.val[0])} AP magischem Schaden und Selbstheilung, dazu ein gewaltiger Stoß durch die meisten Gegner. Heilt sich ab 4 Rock über den Schaden der Rock-Champions, ab 7 Rock Bolzen alle 3 Sekunden.`, `Summoned by Rock: ability with ${Math.round(u.spec.val[0])} AP magic damage and a self-heal, plus a massive blast through the most enemies. Heals from Rock champions' damage at 4 Rock, bolts every 3 seconds at 7 Rock.`);
  const sp = u.spec; if(u.plant) return L('Pflanze: steht im Weg und fängt Angriffe ab, greift selbst nicht an.', 'Plant: blocks the way and absorbs attacks, doesn\'t attack itself.');
  if(simAb(u.n)){   // Set 19: Riots Text mit den Werten der Sternstufe – genau so wird die Fähigkeit simuliert
    const d = CH_DATA[u.n] || {}, c = (TFT_DATA.champions || []).find(x=>x.n===u.n), en = EN && c && typeof TFT_DATA_EN!=='undefined' && TFT_DATA_EN.champions && TFT_DATA_EN.champions[c.api];
    const raw = String((en && en.d) || (d.ab && (d.ab.dDe || d.ab.d)) || '');
    return plainDesc(raw.replace(/@v_([0-9p_]+)@/g, (m, v)=>fmtNum(+simStarVal(v.split('_').map(x=>+x.replace('p', '.')), u.star))).replace(/%i:\w+%|NaN:\w+%/g, '').replace(/\\n|\n/g, ' · ')).replace(/\s+/g, ' ').trim();
  }
  const bits = [];
  if(sp.counter) bits.push(L(`jeder ${sp.counter}. Angriff ist verstärkt`, `every ${sp.counter}rd attack is empowered`));
  else if(sp.noCast) bits.push(L('nur passiv (kein Mana)', 'passive only (no mana)'));
  if(sp.dash) bits.push((EN ? {lowest:'jumps to the enemy with the lowest health', farthest:'jumps to the farthest enemy', cluster:'jumps into the largest group', away:'teleports away from the target', target:'jumps/dashes to the target'} : {lowest:'springt zum Gegner mit dem wenigsten Leben', farthest:'springt zum entferntesten Gegner', cluster:'springt in die größte Gruppe', away:'teleportiert sich vom Ziel weg', target:'springt/stürmt zum Ziel'})[sp.dash]);
  else if(sp.tgt==='cluster') bits.push(L('zielt auf die größte Gruppe', 'targets the largest group'));
  else if(sp.tgt==='lowest') bits.push(L('zielt auf den Gegner mit dem wenigsten Leben', 'targets the enemy with the lowest health'));
  else if(sp.tgt==='farthest') bits.push(L('zielt auf den entferntesten Gegner', 'targets the farthest enemy'));
  else if(sp.tgt==='near') bits.push(L(`trifft die ${sp.n} nächsten Gegner`, `hits the ${sp.n} nearest enemies`));
  if(sp.line) bits.push(L('trifft in einer Linie', 'hits in a line')); else if(sp.r) bits.push(EN ? `area ${sp.r} ${sp.r===1 ? 'hex' : 'hexes'}` : `Fläche ${sp.r} ${sp.r===1 ? 'Feld' : 'Felder'}`);
  if(sp.bounce) bits.push(L('springt auf weitere Gegner über', 'bounces to more enemies'));
  if(sp.dmg && !sp.noCast) bits.push(EN ? `${sp.dot ? 'damage over time' : 'damage'}: ${sp.dt==='magic' ? 'magic' : sp.dt==='true' ? 'true' : 'physical'}` : `${sp.dot ? 'Schaden über Zeit' : 'Schaden'}: ${sp.dt==='magic' ? 'magisch' : sp.dt==='true' ? 'absolut' : 'normal'}`);
  if(sp.emp) bits.push(L(`verstärkt die nächsten ${sp.emp} Angriffe`, `empowers the next ${sp.emp} attacks`));
  if(sp.self.shield) bits.push(L('Schild', 'shield')); if(sp.self.heal) bits.push(L('Heilung', 'healing'));
  if(sp.ally.shield) bits.push(L('Schild für Verbündete', 'shield for allies')); if(sp.ally.heal) bits.push(L('heilt Verbündete', 'heals allies'));
  if(sp.stun) bits.push(L('Betäubung', 'stun')); if(sp.taunt) bits.push(L('Spott', 'taunt')); if(sp.as) bits.push(L('+Angriffstempo', '+attack speed'));
  if(sp.shred) bits.push(L('Magiefraktur', 'shred')); if(sp.sunder) bits.push(L('Fraktur', 'sunder')); if(sp.burn) bits.push(L('Verbrennung', 'burn')); if(sp.wound) bits.push(L('Verwundung', 'wound'));
  return bits.join(' · ');
}
function simSide(fi){
  const r = simRes, box = $('#simSide'), F = r.frames[fi];
  if(simSel !== null){
    const u = r.units[simSel], f = F[simSel], s = simLastStats(simSel, fi) || [];
    const tg = f.tg >= 0 ? simNameHTML(f.tg) : null;
    let act;
    if(f.st==='dead') act = `Besiegt nach ${simFmt(u.deathT)} s.`;
    else if(f.st==='move') act = `Läuft Richtung ${tg || 'Gegner'} – noch ${f.pa ? f.pa.length : 1} ${f.pa && f.pa.length===1 ? 'Feld' : 'Felder'} bis in Reichweite.`;
    else if(f.st==='atk' && tg) act = `Greift ${tg} an (Abstand ${SIM_GRID.D[f.c][F[f.tg].c]}, Reichweite ${u.range}).`;
    else if(f.st==='cast') act = `Wirkt ${esc(u.spec.name || 'seine Fähigkeit')}${tg ? ' auf ' + tg : ''}.`;
    else if(f.st==='jump') act = `Springt${tg ? ' zu ' + tg : ''}.`;
    else if(f.st==='stun') act = 'Ist betäubt und kann nichts tun.';
    else act = u.plant ? 'Steht auf dem Feld.' : 'Wartet – gerade ist kein Weg frei.';
    let next = '';
    if(f.st!=='dead' && !u.plant){
      if(u.spec.counter) next = `Verstärkter Angriff bei jedem ${u.spec.counter}. Angriff.`;
      else if(f.mm > 5) next = f.m >= f.mm ? 'Mana voll – Fähigkeit kommt beim nächsten Schritt.' : `Fähigkeit bei vollem Mana: ${Math.floor(f.m)} / ${f.mm} (noch ≈ ${Math.ceil((f.mm - f.m)/((u.manaAtk || 10) + (u.manaOnAtk || 0)))} Angriffe).`;
    }
    const its = u.items.map(it=>`<img src="${it.img}" alt="" title="${esc(it.en)}">`).join('');
    box.innerHTML = `<div class="ss-head">${PLANTS[u.n] ? `<div class="av av-46 c1"><img src="${PLANT_IMG[u.n]}" alt=""></div>` : avatar(u.n, 46)}<div><b class="sn s${u.side}">${esc(u.label)}</b> <span class="ss-star">${'★'.repeat(u.star)}</span><small>${u.side ? 'Gegner' : 'Dein Team'} · ${SIM_ST[f.st] || ''}</small></div><button class="ss-x" type="button" data-sim-desel aria-label="Auswahl aufheben">✕</button></div>
      <div class="ss-bar"><i style="width:${(f.hp / Math.max(f.mh, f.hp + f.sh) * 100).toFixed(1)}%"></i><em style="left:${(f.hp / Math.max(f.mh, f.hp + f.sh) * 100).toFixed(1)}%;width:${(f.sh / Math.max(f.mh, f.hp + f.sh) * 100).toFixed(1)}%"></em><span>${Math.round(f.hp)} / ${Math.round(f.mh)}${f.sh ? ` +${Math.round(f.sh)}` : ''}</span></div>
      ${f.mm > 5 ? `<div class="ss-bar mana"><i style="width:${Math.min(100, f.m / f.mm * 100).toFixed(1)}%"></i><span>${Math.floor(f.m)} / ${f.mm} Mana</span></div>` : ''}
      <p class="ss-act"><b>Jetzt:</b> ${act}</p>${next ? `<p class="ss-next">${next}</p>` : ''}
      ${u.plant ? '' : `<div class="ss-stats"><span><small>AD</small>${Math.round(s[0]||0)}</span><span><small>AP</small>${Math.round(s[1]||0)}</span><span><small>Tempo</small>${simFmt(s[2]||0)}</span><span><small>Rüstung</small>${Math.round(s[3]||0)}</span><span><small>MR</small>${Math.round(s[4]||0)}</span><span><small>Krit</small>${Math.round((s[5]||0)*100)} %</span><span><small>Reichweite</small>${u.range}</span></div>`}
      ${its ? `<div class="ss-items">${its}</div>` : ''}
      <p class="ss-ab"><b>${esc(u.spec.name || 'Fähigkeit')}</b> ${simAbilityText(u)}${u.spec.val ? '' : ' <span class="ss-est" title="Riot liefert die Fähigkeitswerte für dieses Set nicht mit – die Stärke ist nach Kosten und Sternen geschätzt">Werte geschätzt</span>'}</p>
      <p class="ss-sum">Bisher: <b>${Math.round(f.dp + f.dm + f.dt)}</b> Schaden · <b>${Math.round(f.tk)}</b> erlitten · <b>${Math.round(f.hl)}</b> Heilung/Schild</p>`;
    return;
  }
  const alive = s => F.filter((f, i)=>f.st!=='dead' && r.units[i].side===s && !r.units[i].plant).length;
  const done = simT >= r.end - 1e-6;
  const res = done ? `<div class="ss-res w${r.winner}">${r.winner===0 ? 'Sieg' : r.winner===1 ? 'Niederlage' : 'Unentschieden'} <small>nach ${simFmt(r.end)} s</small></div>` : '';
  const mc = simMC ? (simMC.n < 100 ? `<p class="note">Rechne … ${simMC.n} / 100</p>` : `<div class="ss-mc"><div class="ss-mcbar"><i class="w0" style="width:${simMC.w0}%"></i><i class="wd" style="width:${simMC.wd}%"></i><i class="w1" style="width:${simMC.w1}%"></i></div><p><b class="s0">${simMC.w0} % Sieg</b> · ${simMC.wd} % Unentschieden · <b class="s1">${simMC.w1} % Niederlage</b><br><small>Ø ${simFmt(simMC.dur)} s · Ø ${simFmt(simMC.left)} Units übrig beim Sieger</small></p></div>`) : '';
  const status = side => { const inf = r.info[side]; const ch = (t, res)=>`<span class="ss-chip ${res}" title="${res==='ja' ? 'wird simuliert' : res==='teil' ? 'vereinfacht simuliert' : 'wirkt nicht im Kampf / nicht simuliert'}">${esc(t)}</span>`;
    const bt = inf.traits.find(t=>t.n==='Blackthorn');
    const sac = inf.sac ? `<p class="ss-sac"><b>${L('Schwarzdorn-Opfer:', 'Blackthorn sacrifice:')}</b> ${esc(inf.sac.u)} <span class="ss-star">${'★'.repeat(inf.sac.s)}</span> (${SIM_ROLE_DE[inf.sac.role]}) – ${L(`alle Champions +${inf.sac.hp} Leben; Schwarzdorn-Champions`, `all champions +${inf.sac.hp} health; Blackthorn champions`)} ${inf.sac.bits.join(', ')}.</p>`
      : bt && simBlackthorn() ? '<p class="ss-sac off">Schwarzdorn ist aktiv, aber auf dem Opferfeld (3. Reihe, Mitte) steht kein Champion – kein Bonus.</p>' : '';
    return (inf.traits.length ? inf.traits.map(t=>ch(`${t.n} ${t.k}`, t.res)).join('') : '<small>keine aktiven Traits</small>') + (inf.augs.length ? '<br>' + inf.augs.map(a=>ch(a.n, a.res)).join('') : '') + sac; };
  box.innerHTML = `${res}<div class="ss-count"><span class="s0">Du: <b>${alive(0)}</b> Units</span><span class="s1">Gegner: <b>${alive(1)}</b> Units</span></div>${mc}
    <p class="ss-tip">Tipp: Klick eine Unit an – dann siehst du ihr Ziel, ihren Laufweg, ihre Werte und was sie als Nächstes tut.</p>
    <h5>Dein Team</h5><div class="ss-chips">${status(0)}</div><h5>Gegner</h5><div class="ss-chips">${status(1)}</div>
    <p class="ss-legend"><span class="ss-chip ja">simuliert</span><span class="ss-chip teil">vereinfacht</span><span class="ss-chip nein">nicht im Kampf</span></p>`;
}
function simMeter(fi){
  const r = simRes, F = r.frames[fi];
  const val = (f)=>simMeterTab==='d' ? f.dp + f.dm + f.dt : simMeterTab==='t' ? f.tk : f.hl;
  const rows = r.units.map((u, i)=>({u, f:F[i], v:val(F[i])})).filter(x=>!x.u.plant || simMeterTab==='t');
  const max = Math.max(1, ...rows.map(x=>x.v));
  const col = side => rows.filter(x=>x.u.side===side).sort((a,b)=>b.v - a.v).map(x=>{
    const f = x.f, w = x.v / max * 100;
    const bar = simMeterTab==='d' && x.v ? `<i class="ph" style="width:${f.dp/max*100}%"></i><i class="mg" style="width:${f.dm/max*100}%"></i><i class="tr" style="width:${f.dt/max*100}%"></i>` : `<i class="${simMeterTab==='t' ? 'tk' : 'hl'}" style="width:${w}%"></i>`;
    return `<button type="button" class="sm-row${f.st==='dead' ? ' dead' : ''}${simSel===x.u.id ? ' sel' : ''}" data-su="${x.u.id}">${PLANTS[x.u.n] ? `<div class="av av-26 c1"><img src="${PLANT_IMG[x.u.n]}" alt=""></div>` : avatar(x.u.n, 26)}<span class="sm-n">${esc(x.u.label)} <small>${'★'.repeat(x.u.star)}</small></span><span class="sm-bar">${bar}</span><b>${Math.round(x.v)}</b></button>`;
  }).join('');
  $('#simMeter').innerHTML = `<div class="sm-cols"><div><h5 class="s0">Dein Team</h5>${col(0)}</div><div><h5 class="s1">Gegner</h5>${col(1)}</div></div>`
    + (simMeterTab==='d' ? '<p class="sm-legend"><i class="ph"></i>normal <i class="mg"></i>magisch <i class="tr"></i>absolut</p>' : '');
}
function simLog(){
  const r = simRes, T = simT;
  const list = [];
  for(let j = 0; j < r.ev.length && r.ev[j].t <= T + 1e-9; j++){ const e = r.ev[j]; if(e.k==='atk' ? simLogAtk : e.txt) list.push(e); }
  const shown = list.slice(-120);
  const el = $('#simLog');
  const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 30;
  el.innerHTML = shown.map(e=>{
    const side = e.side != null ? e.side : e.s >= 0 && r.units[e.s] ? r.units[e.s].side : -1;
    const txt = e.k==='atk' ? `${simNameHTML(e.s)} greift ${simNameHTML(e.d)} an` : simTxt(e.txt);
    return `<li class="lg-${e.k} lg-s${side}"><time>${simFmt(e.t)} s</time><span>${txt}</span></li>`;
  }).join('');
  if(atBottom) el.scrollTop = el.scrollHeight;
}
function simMany(){
  const boards = simBoards(), base = (Math.random() * 1e9) >>> 0;
  simMC = {n:0, w:[0,0,0], dur:0, left:0};
  const btn = $('#simMany'); btn.disabled = true;
  const step = ()=>{
    for(let i = 0; i < 10 && simMC.n < 100; i++, simMC.n++){
      const S = simRun(boards, base + simMC.n * 7919, true);
      simMC.w[S.winner===0 ? 0 : S.winner===1 ? 2 : 1]++; simMC.dur += S.end;
      simMC.left += S.units.filter(u=>u.alive && !u.plant).length;
    }
    if(simMC.n < 100){ simLastFrame = -1; simDraw(); setTimeout(step, 0); return; }
    simMC.w0 = simMC.w[0]; simMC.wd = simMC.w[1]; simMC.w1 = simMC.w[2]; simMC.dur /= 100; simMC.left /= 100;
    btn.disabled = false; simLastFrame = -1; simDraw();
  };
  setTimeout(step, 0);
}
document.addEventListener('click', e=>{
  if(!e.target.closest || !e.target.closest('#simPanel')) return;
  const t = e.target, id = (t.closest('button') || {}).id;
  if(id==='simRun'){ simStart(false); return; }
  if(id==='simView'){ simView = simView==='fight' ? 'edit' : 'fight'; if(simView==='edit') simPause(); simSyncHead(); if(simView==='fight'){ simLayout(); } scrollTo({top:$('#simPanel').getBoundingClientRect().top + scrollY - 70, behavior:'smooth'}); return; }
  if(!simRes) return;
  if(id==='simPlay'){ simPlay(); return; }
  if(id==='simBack'){ simPause(); simSeek(simT - 1); return; }
  if(id==='simFwd'){ simPause(); simSeek(simT + 1); return; }
  if(id==='simReroll'){ simStart(true); return; }
  if(id==='simMany'){ simMany(); return; }
  const sp = t.closest('[data-sp]'); if(sp){ simSpeedV = +sp.dataset.sp; document.querySelectorAll('#simSpeed [data-sp]').forEach(b=>b.classList.toggle('on', b===sp)); return; }
  const mt = t.closest('[data-mt]'); if(mt){ simMeterTab = mt.dataset.mt; document.querySelectorAll('#simMeterTabs [data-mt]').forEach(b=>b.classList.toggle('on', b===mt)); simLastFrame = -1; simDraw(); return; }
  if(t.closest('[data-sim-desel]')){ simSel = null; simLastFrame = -1; simDraw(); return; }
  const su = t.closest('[data-su]');
  if(su){ const i = +su.dataset.su; simSel = simSel===i && su.classList.contains('su') ? null : i; simLastFrame = -1; simDraw(); return; }
  if(t.closest('#simArena')){ simSel = null; simLastFrame = -1; simDraw(); }
});
document.addEventListener('input', e=>{
  if(e.target.id==='simSeek' && simRes){ simPause(); simSeek(+e.target.value / 1000 * simRes.end); }
});
document.addEventListener('change', e=>{
  if(e.target.id==='simPickM' || e.target.id==='simPickE'){ const v = e.target.value; simLoadPick(e.target.id==='simPickE' ? 'e' : 'm', v); if(v.startsWith('@')) e.target.value = ''; return; }
  if(e.target.id==='simLogAtk'){ simLogAtk = e.target.checked; simLastFrame = -1; if(simRes) simDraw(); } });
document.addEventListener('keydown', e=>{
  if(!simRes || e.key !== ' ' || bMode !== 'sim' || !$('#page-builder').classList.contains('active')) return;
  if(/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement.tagName) && document.activeElement.id !== 'simPlay') return;
  e.preventDefault(); simPlay();
});
