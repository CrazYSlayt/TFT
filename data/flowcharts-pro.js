// Progamer Match Flowchart (/flowcharts/tft-pro-flowchart): was die Pros spielen – je Quelle (Video, Post, Bild) ein Eintrag, neuester zuerst.
// Units = Champion-Namen wie in data/tft-data-<Set>.js, Items = englische Item-Namen oder IDs (findItem), Augments = englische Namen.
// t = Sekunde im Video (Sprungmarke). Texte {de, en}. Nur übernehmen, was der Pro wirklich sagt oder zeigt – eigene Einordnung steht in „take“.
// Profile der Pros (/flowcharts/tft-pro-flowchart/<slug>): Name, Region (EMEA, AMER, APAC, CN), Land, Team (optional), Bild (Hochformat, transparent), Links.
// Ohne Bild: Platzhalter mit Initialen
window.TFT_PROS = [
  {slug: 'wasianiverson', name: 'Wasianiverson', region: 'AMER', country: {de: 'Kanada', en: 'Canada'}, team: 'TFT Academy', img: 'assets/img/flowcharts/pros/wasianiverson.webp',
    links: [['YouTube', 'https://www.youtube.com/channel/UCEzbyAM4eejprw4tuCgVz4g'], ['Twitch', 'https://twitch.tv/wasianiverson'], ['X', 'https://x.com/wasianiverson']]},
  {slug: 'sologesang', name: 'Sologesang', region: 'EMEA', country: {de: 'Deutschland', en: 'Germany'}, team: {de: 'Aktuell kein Team', en: 'No team at the moment'}, img: 'assets/img/flowcharts/pros/sologesang.webp', links: []},
  {slug: 'broseph', name: 'Broseph', region: 'AMER', country: {de: 'Kanada', en: 'Canada'}, team: 'GodLike Esports', img: 'assets/img/flowcharts/pros/broseph.webp', links: []}
];
// Flowcharts der Pros: pro = Slug aus TFT_PROS, slug = Adresse unter dem Profil (/flowcharts/tft-pro-flowchart/<pro>/<slug>)
window.TFT_PRO_FC = [
  {
    id: 'wasianiverson-set19-flowchart', slug: 'set-19-flowchart', set: 19, patch: '19.1', date: '2026-12-04',
    pro: 'wasianiverson', title: {de: 'TFT Flowchart für Set 19', en: 'TFT flowchart for set 19'},
    links: [['YouTube', 'https://www.youtube.com/watch?v=FDhy4VXuLWo']],
    video: {id: 'FDhy4VXuLWo', img: 'assets/img/flowcharts/wasianiverson-set19-flowchart.webp', title: 'The TFT Flowchart to Follow for INFINITE LP in Set 19'},
    stand: {de: 'Platz 4 der NA-Rangliste nach rund 40 Spielen (laut Video)', en: 'Rank 4 on the NA ladder after about 40 games (as stated in the video)'},
    sum: {
      de: ['Seine Lieblings-Opener: Ziggs-Tempo, Wutklinge auf Yunara oder Gnar, Slayer und True Damage.',
        'Ahri mit Alune ist für ihn die stärkste Comp des Patches – auch die erste Wahl aus der Lose-Streak.',
        'Jinx, Vayne und Graves sind sichere Top-4-Comps, gewinnen aber seltener. Mit guten Combat-Augments ist der Sieg drin.',
        'Fast 9 spielt er fast immer als Zeri + Vladimir mit Jazz und Smeech. Sona und K/DA-Opener lässt er liegen.'],
      en: ['His favourite openers: Ziggs tempo, Rageblade on Yunara or Gnar, Slayer and True Damage.',
        'Ahri with Alune is the strongest comp of the patch for him – also his first pick from a lose streak.',
        'Jinx, Vayne and Graves are consistent top-4 comps but win less often. With good combat augments a win is possible.',
        'His fast 9 is almost always Zeri + Vladimir with Jazz and Smeech. He skips Sona and the K/DA opener.']
    },
    flows: [
      {opener: {name: {de: 'Ziggs-Tempo', en: 'Ziggs tempo'}, t: 30, units: ['Ziggs', 'Kobuko', 'Swain', 'Galio', 'Bard'], items: {Ziggs: ['Spear of Shojin', 'Jeweled Gauntlet']},
        txt: {de: 'Sein liebster Opener. Ziggs mit Shojin und JG statt Rabadon, Kobuko auf 2 Sterne als Frontline, dazu jeder Swiftstriker, Arcanist oder Frontman. Gewinnt viele Runden und farmt nebenbei Hyperpop-Gold.',
          en: 'His favourite opener. Ziggs with Shojin and JG instead of Rabadon, Kobuko 2-star as frontline, plus any Swiftstriker, Arcanist or Frontman. Wins a lot of rounds and farms Hyperpop gold on the side.'}},
        into: ['ahri', 'fast9']},
      {opener: {name: {de: 'Wutklinge-Yunara', en: 'Rageblade Yunara'}, t: 150, units: ['Yunara', 'Annie', 'Elise', 'Ziggs'], items: {Yunara: ["Guinsoo's Rageblade"]},
        txt: {de: 'Yunara mit 3 Ionic Spark ist mit Wutklinge ein Biest – sie macht damit etwa doppelt so viel Schaden. Ohne Wutklinge ist der Opener schwach.',
          en: 'Yunara with 3 Ionic Spark is a beast with Rageblade – it roughly doubles her damage. Without Rageblade the opener is weak.'}},
        into: ['jinx']},
      {opener: {name: {de: 'Wutklinge-Gnar', en: 'Rageblade Gnar'}, t: 256, units: ['Gnar', 'Olaf', 'Taric', 'Samira'], items: {Gnar: ["Guinsoo's Rageblade"]},
        txt: {de: 'Pentakill und Juggernaut am Anfang, eventuell Trickshot. Auf Level 7 schaltest du Zac über die Juggernauts fast nebenbei frei, Vayne über Trickshot und Rock – dann wandert die Wutklinge zu ihr.',
          en: 'Pentakill and Juggernaut early, maybe Trickshot. At level 7 you unlock Zac almost for free through the Juggernauts and Vayne through Trickshot and Rock – then the Rageblade moves to her.'}},
        into: ['vayne']},
      {opener: {name: {de: 'Slayer', en: 'Slayer'}, t: 350, units: ['Kayn', 'Katarina', 'Kennen', 'Nasus'],
        txt: {de: '2 Slayer plus 2 Frontline, meist Bodyguard. Stark in Stage 2, fällt in Stage 3 etwas ab. Von hier geht fast alles – am liebsten Graves.',
          en: '2 Slayer plus 2 frontline, usually Bodyguard. Strong in stage 2, falls off a bit in stage 3. Almost anything works from here – Graves is his favourite.'}},
        into: ['graves', 'fast9']},
      {opener: {name: {de: 'True Damage', en: 'True Damage'}, t: 620, units: ['Qiyana', 'Kennen', 'Senna', 'Gragas'],
        txt: {de: 'Qiyana aus dem True-Damage-Opener – oder wenn du früh Hand der Gerechtigkeit oder Saum der Nacht für sie hast. Yasuo und Yone hält er dagegen für sehr schwach.',
          en: 'Qiyana out of the True Damage opener – or when you have Hand of Justice or Edge of Night for her early. He thinks Yasuo and Yone are very weak.'}},
        into: ['qiyana', 'graves']}
    ],
    comps: {
      ahri: {name: {de: 'Ahri Alune', en: 'Ahri Alune'}, t: 76, tag: {de: 'Stärkste Comp', en: 'Strongest comp'}, lvl: 8,
        units: ['Ahri', 'Alune', 'Garen', 'Leona', 'Viego', 'Yone'], alt: {units: ['Nidalee', 'Dr. Mundo'], txt: {de: 'mit Legendaries statt Viego + Yone', en: 'with legendaries instead of Viego + Yone'}},
        items: {Ahri: ['Spear of Shojin', 'Jeweled Gauntlet'], Garen: ['Gargoyle Stoneplate', "Sterak's Gage"]},
        txt: {de: 'Für ihn die stärkste Comp des Patches und die erste Wahl aus der Lose-Streak. Ahri trägt. Alune freischalten: 4 Heartsteel oder Prodigy – früh 1–2 Heartsteel halten. Anti-Heal ja, einen Leerenstab braucht es nicht.',
          en: 'The strongest comp of the patch for him and his first pick from a lose streak. Ahri carries. Unlock Alune: 4 Heartsteel or Prodigy – hold 1–2 Heartsteel early. Anti-heal yes, no Void Staff needed.'}},
      jinx: {name: {de: 'Jazz Jinx', en: 'Jazz Jinx'}, t: 178, tag: {de: 'Top 4', en: 'Top 4'}, lvl: 8,
        units: ['Jinx', 'Yuumi', 'Mel', 'Shyvana', 'Galio', 'Braum'], cap: ['Smeech'],
        items: {Jinx: ["Guinsoo's Rageblade"], Braum: ['Gargoyle Stoneplate', "Warmog's Armor", 'Crownguard']},
        txt: {de: 'Einfacher Pivot: Wutklinge von Yunara zu Jinx. Stark früh, stark im Midgame, dann aufwerten. Braum 2 Sterne > Shyvana 1 Stern, Shyvana 2 Sterne > alle. Yuumi trägt besser als Mel. Hohe Top-4-, niedrige Sieg-Rate – Cap mit Smeech.',
          en: 'Simple pivot: Rageblade moves from Yunara to Jinx. Strong early, strong mid game, then upgrade. Braum 2-star > Shyvana 1-star, Shyvana 2-star > everyone. Yuumi carries better than Mel. High top-4, low win rate – cap with Smeech.'}},
      vayne: {name: {de: 'Vayne Juggernaut', en: 'Vayne Juggernaut'}, t: 280, tag: {de: 'Top 4', en: 'Top 4'}, lvl: 7,
        units: ['Vayne', 'Zac', 'Yorick', 'Braum', 'Pyke', 'Twisted Fate'],
        items: {Vayne: ["Kraken's Fury", 'Infinity Edge', 'Last Whisper', 'Deathblade'], Zac: ["Warmog's Armor"], Yorick: ["Warmog's Armor"]},
        txt: {de: '4 Juggernaut mit Trickshot. Yorick tankt meist besser als Zac (Pentakill aktiv, Beach Pop nicht). Twisted Fate muss Vayne mit Angriffstempo buffen. Pyke idealerweise freischalten. Auch aus der Lose-Streak spielbar – in 3-5 stark mit Vayne und Zac.',
          en: '4 Juggernaut with Trickshot. Yorick usually tanks better than Zac (Pentakill active, Beach Pop not). Twisted Fate has to buff Vayne with attack speed. Ideally unlock Pyke. Also playable from a lose streak – strong at 3-5 with Vayne and Zac.'}},
      graves: {name: {de: 'Graves Renegade', en: 'Graves Renegade'}, t: 405, tag: {de: 'Solide', en: 'Solid'}, lvl: 8,
        units: ['Graves', 'Zac', 'Vi', 'Pyke', 'Rell', 'Twisted Fate'], alt: {units: ['Evelynn', 'Qiyana'], txt: {de: 'für 5 Renegade', en: 'for 5 Renegade'}},
        items: {Graves: ['Last Whisper', "Sterak's Gage", 'Deathblade']},
        txt: {de: 'Juggernaut plus Renegades, Zac tankt, Pyke ist Pflicht. Graves liebt Artefakte wie Kriegsbeil des Höllenfeuers, Titanische Hydra und Ende der Weisheit. Cap mit Pyke und Vi auf 2 Sternen. Spielt er lieber als Jhin.',
          en: 'Juggernaut plus Renegades, Zac tanks, Pyke is a must. Graves abuses artifacts like Hellfire Hatchet, Titanic Hydra and Wit\'s End. Cap with Pyke and Vi 2-star. He prefers it over Jhin.'}},
      qiyana: {name: {de: 'Qiyana Reroll', en: 'Qiyana reroll'}, t: 643, tag: {de: 'Unterschätzt', en: 'Underrated'}, lvl: 7,
        units: ['Qiyana', 'Evelynn', 'Gragas', "K'Sante", 'Kennen', 'Graves'], alt: {units: ['Samira', 'Nasus'], txt: {de: 'wenn jemand K/DA rerollt', en: 'if someone else rerolls K/DA'}},
        items: {Evelynn: ['Jeweled Gauntlet', 'Hand Of Justice'], Gragas: ['Gargoyle Stoneplate', "Warmog's Armor"]},
        txt: {de: 'Laut ihm sehr stark und unterschätzt. Gragas tankt, Qiyana und Evelynn tragen zusammen. Später Graves dazu und Kennen gegen Leona tauschen.',
          en: 'Very strong and underrated according to him. Gragas tanks, Qiyana and Evelynn carry together. Later add Graves and swap Kennen for Leona.'}},
      fast9: {name: {de: 'Fast 9 Zeri Vladimir', en: 'Fast 9 Zeri Vladimir'}, t: 690, tag: {de: 'Fast 9', en: 'Fast 9'}, lvl: 9,
        units: ['Zeri', 'Vladimir', 'Smeech', 'Swain', 'Mel', 'Lucian', 'Ezreal'], alt: {units: ['Rell', "K'Sante", 'Nasus'], txt: {de: 'ohne Thresh: Rell tankt, dazu Bodyguards – mit 2-Sterne-Thresh: Thresh tankt, dazu Nunu', en: 'without Thresh: Rell tanks plus Bodyguards – with a 2-star Thresh: Thresh tanks plus Nunu'}},
        items: {Zeri: ['Spear of Shojin', 'Infinity Edge', 'Last Whisper'], Vladimir: ['Blue Buff', "Archangel's Staff"]},
        txt: {de: 'Aus jedem Win-Streak- oder Econ-Opener. Sehr Item-hungrig, aber Zeri kann fast alles slammen. Jazz ist Pflicht. Smeech schaltest du am leichtesten mit Mel, Lucian und Ezreal frei.',
          en: 'Out of any win-streak or econ opener. Very item-hungry, but Zeri can slam almost anything. Jazz is a must. The easiest Smeech unlock is with Mel, Lucian and Ezreal.'}}
    },
    avoid: [
      {name: {de: 'K/DA-Opener', en: 'K/DA opener'}, t: 498, units: ['Neeko', 'Lillia'],
        txt: {de: 'Neeko gewinnt keine Runden. K/DA-Reroll selbst ist stark, aber nur mit Augment: Neeko 3 oder Lillia 3 auf Level 5 rollen, Ekko immer aufs Board, Evelynn trägt.',
          en: 'Neeko wins no rounds. K/DA reroll itself is strong, but only with an augment: roll for Neeko 3 or Lillia 3 at level 5, always play Ekko, Evelynn carries.'},
        augs: ["Pandora's Box", 'Prismatic Ticket', 'Trade Sector', 'Patience Is A Virtue', 'Portable Forge']},
      {name: {de: 'Beach Pop', en: 'Beach Pop'}, t: 602, units: ['Taric', 'Zoe', 'Renekton'],
        txt: {de: 'Skaliert nicht in Stage 3 – du musst fast alles auf 2 Sterne bringen, um überhaupt Runden zu gewinnen.', en: 'Does not scale into stage 3 – you need to 2-star almost everything just to win rounds.'}},
      {name: {de: 'Rock-Opener', en: 'Rock opener'}, t: 840, units: ['Varus', 'Camille'],
        txt: {de: 'Meidet er auch – Varus mag er nicht.', en: 'He avoids it as well – he does not like Varus.'}},
      {name: {de: 'Sona (Fast 10)', en: 'Sona (fast 10)'}, t: 778, units: ['Sona'],
        txt: {de: 'Zu schwer zu bekommen für das, was sie bringt – erst mit 2 Sternen übernimmt sie das Spiel. Lieber Level 8 oder Reroll spielen.', en: 'Too hard to get for what she does – she only takes over at 2-star. Rather play level 8 or reroll.'}}
    ],
    hold: [
      {unit: 'Bard', t: 618, items: ["Guinsoo's Rageblade", "Bard's Horn of the Traveler"], txt: {de: 'Mit Wutklinge und Horn farmt er 3–4 EP pro Runde.', en: 'With Rageblade and the Horn he farms 3–4 XP per round.'}},
      {unit: 'Jax', t: 846, items: ['Bloodthirster', "Titan's Resolve"], txt: {de: 'Schon mit 1 Stern stark mit BT und Titans.', en: 'Strong even at 1-star with BT and Titan\'s.'}},
      {unit: 'Viego', t: 627, txt: {de: 'Die 3-Kosten-Slayer sind stark.', en: 'The 3-cost Slayers are strong.'}},
      {unit: 'Qiyana', t: 629, txt: {de: 'Lieblings-Unit aus dem True-Damage-Opener.', en: 'Favourite unit out of the True Damage opener.'}}
    ]
  }
];
