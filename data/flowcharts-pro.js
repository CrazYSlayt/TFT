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
  // Broseph-Coaching (Q&A), Kapitel „Early Holds“ 0:06–5:45: Holds = seine Opener-Tierlist (Tab „Opener Tier List“ bei 4:56), Comps = Tab „19.1 Comp List“ (4:50, Spalte Spot = Opener)
  {
    id: 'broseph-set19-holds', slug: 'set-19-holds-opener', set: 19, patch: '19.1b', date: '2026-12-03',
    pro: 'broseph', title: {de: 'TFT Holds und Opener für Set 19', en: 'TFT holds and openers for set 19'},
    links: [['YouTube', 'https://www.youtube.com/watch?v=gISglSMsy5E']],
    video: {id: 'gISglSMsy5E', img: 'assets/img/flowcharts/broseph-set19-holds.webp', title: 'Everything You Need to Know About Patch 19.1b'},
    sum: {
      de: ['Er spielt seine Holds eher gierig: Die Opener sind laut ihm nicht ausgeglichen – etwa 80 % deiner Tempo-Opener sollten einer der starken sein.',
        'Seine Top-Opener: Swiftstriker mit Ashe, Beach Pop, Hyperpop mit Ziggs 2 und Gnar mit Pentakill. Aus Ashe geht er oft auf Fast 9 Zeri.',
        'Hast du keinen davon: verkaufen, langsam spielen und auf etwas Gutes halten – notfalls Econ spielen und Pyke rechtzeitig freischalten.',
        'Slayer sind der nächstbeste Hold, verlieren aber gegen Swiftstriker und die vielen guten Tanks.'],
      en: ['He plays his holds rather greedy: according to him the openers are not balanced – about 80% of your tempo openers should be one of the strong ones.',
        'His top openers: Swiftstriker with Ashe, Beach Pop, Hyperpop with a 2-star Ziggs and Gnar with Pentakill. Out of Ashe he often goes fast 9 Zeri.',
        'If you have none of them: sell, play slow and hold towards something good – if needed, play econ and unlock Pyke in time.',
        'Slayers are the next best hold, but they lose to Swiftstrikers and the many good tanks.']
    },
    flows: [
      {opener: {name: {de: 'Swiftstriker mit Ashe', en: 'Swiftstriker with Ashe'}, t: 64, units: ['Ashe', 'Yunara', 'Ziggs', 'Kobuko'],
        txt: {de: 'Ashe ist für ihn die beste 2-Kosten-Unit mit 1 Stern. Frühe Kämpfe dauern lange – davon profitieren Swiftstriker und Beach Pop besonders, und darauf ist das Spiel gerade nicht ausbalanciert. Mit Ashe hat er schon mehrmals 9 Siege in Folge geholt.',
          en: 'For him Ashe is the best 1-star 2-cost unit. Early fights are slow – Swiftstriker and Beach Pop get extra value from that, and the game is not balanced around it right now. He has won 9 in a row off Ashe more than once.'}},
        into: ['fast9ad', 'fast9ap', 'vayne', 'graves', 'swgraves', 'jinx']},
      {opener: {name: {de: 'Beach Pop', en: 'Beach Pop'}, t: 95, units: ['Zoe', 'Taric', 'Ashe'],
        txt: {de: 'Ganz normale Beach-Pop-Opener wie Zoe und Taric sind stark – wenn du nutzt, was der Trait macht.', en: 'Generic Beach Pop openers like Zoe and Taric are strong – if you leverage what the trait does.'}},
        into: ['ahri', 'graves']},
      {opener: {name: {de: 'Hyperpop mit Ziggs 2', en: 'Hyperpop with 2-star Ziggs'}, t: 111, units: ['Ziggs', 'Kobuko'],
        txt: {de: 'Ziggs auf 2 Sternen mit Kobuko und etwas Frontman – für ihn ein sehr guter Opener.', en: 'A 2-star Ziggs with Kobuko and some Frontman – a very good opener for him.'}},
        into: ['sera', 'ahri', 'jinx']},
      {opener: {name: {de: 'Gnar mit Pentakill', en: 'Gnar with Pentakill'}, t: 124, units: ['Gnar', 'Olaf', 'Karthus'],
        txt: {de: 'Pentakill ist früh richtig stark. Läuft sauber in Vayne, eine der stärkeren Comps des Patches – und eigentlich in alles: AD, AP, mit oder ohne Angriffstempo, jedes Item passt.',
          en: 'Pentakill is really strong early. Plays smoothly into Vayne, one of the stronger comps of the patch – and into basically everything: AD, AP, attack speed or not, any item works.'}},
        into: ['vayne']},
      {opener: {name: {de: 'Katarina- und Renata-Tempo', en: 'Katarina and Renata tempo'}, t: 290, units: ['Katarina', 'Renata Glasc', 'Samira', 'Qiyana'],
        txt: {de: 'Steht so in seiner Comp-Liste: Katarina, Samira + Qiyana oder Renata als AD- oder AP-Tempo.', en: 'Listed like this in his comp list: Katarina, Samira + Qiyana or Renata as AD or AP tempo.'}},
        into: ['jhin', 'ahri']},
      {opener: {name: {de: 'Viego Slayer', en: 'Viego Slayer'}, t: 170, units: ['Viego', 'Katarina', 'Kayn', 'Briar'],
        txt: {de: 'Weitere Option, wenn keiner der Top-Opener kommt. Katarina ist gerade stärker als Kayn.', en: 'Another option if none of the top openers shows up. Katarina is stronger than Kayn right now.'}},
        into: ['slayer']},
      {opener: {name: {de: 'Malzahar Prodigy', en: 'Malzahar Prodigy'}, t: 176, units: ['Malzahar', 'Lux', 'Ekko', 'Amumu'],
        txt: {de: 'Lux ist besonders gut, Malzahar ordentlich, und mit Amumu kannst du vieles spielen.', en: 'Lux is especially good, Malzahar is decent, and you can play a variety of stuff with Amumu.'}},
        into: ['ahri']},
      {opener: {name: {de: "Draven oder Kai'Sa Trickshot", en: "Draven or Kai'Sa Trickshot"}, t: 296, units: ['Draven', "Kai'Sa", 'Gnar'],
        txt: {de: "Draven und Kai'Sa sind beide S in seiner Opener-Tierlist.", en: "Draven and Kai'Sa are both S in his opener tierlist."}},
        into: ['vayne', 'jinx']}
    ],
    comps: {
      ahri: {name: {de: 'Ahri Alune', en: 'Ahri Alune'}, t: 290, tag: {de: 'A-Tier', en: 'A-tier'}, units: ['Ahri', 'Alune'],
        txt: {de: 'Einstieg laut seiner Liste: Ziggs-, Katarina-, Renata- oder Zoe-Tempo mit AP-Items – auch aus Malzahar Prodigy.', en: 'Entry according to his list: Ziggs, Katarina, Renata or Zoe tempo with AP items – also out of Malzahar Prodigy.'}},
      jhin: {name: {de: 'Jazz Jhin', en: 'Jazz Jhin'}, t: 290, tag: {de: 'A-Tier', en: 'A-tier'}, units: ['Jhin'],
        txt: {de: 'Einstieg: Katarina, Samira + Qiyana oder Renata – AD- oder AP-Tempo.', en: 'Entry: Katarina, Samira + Qiyana or Renata – AD or AP tempo.'}},
      vayne: {name: {de: 'Trickshot Vayne', en: 'Trickshot Vayne'}, t: 290, tag: {de: 'A-Tier', en: 'A-tier'}, units: ['Vayne'],
        txt: {de: "Einstieg: Gnar, Yunara oder Ashe mit Wutklinge oder Kraken – auch aus Draven oder Kai'Sa Trickshot.", en: "Entry: Gnar, Yunara or Ashe with Rageblade or Kraken – also out of Draven or Kai'Sa Trickshot."}},
      graves: {name: {de: 'Beach Pop Graves', en: 'Beach Pop Graves'}, t: 290, tag: {de: 'A-Tier', en: 'A-tier'}, units: ['Graves'],
        txt: {de: 'Einstieg: Ashe oder AD-Tempo mit Schwert-Items. Laut seiner Notiz die beste Emblem-Comp im Spiel: Beach Pop, Illbeats, Frontman, Renegade, Juggernaut, Arcanist, Jazz oder Rock.',
          en: 'Entry: Ashe or AD tempo with sword items. According to his note the best emblem comp in the game: Beach Pop, Illbeats, Frontman, Renegade, Juggernaut, Arcanist, Jazz or Rock.'}},
      swgraves: {name: {de: 'Swiftstriker-Emblem Graves', en: 'Swiftstriker emblem Graves'}, t: 290, tag: {de: 'S-Tier', en: 'S-tier'}, units: ['Graves'],
        txt: {de: 'Mit Swiftstriker-Emblem – in seiner Comp-Liste S-Tier.', en: 'With a Swiftstriker emblem – S-tier in his comp list.'}},
      jinx: {name: {de: 'Jazz Jinx', en: 'Jazz Jinx'}, t: 290, tag: {de: 'A-Tier', en: 'A-tier'}, units: ['Jinx'],
        txt: {de: "Einstieg: Yunara, Ashe oder Ziggs mit Wutklinge oder Kraken – auch aus Draven oder Kai'Sa Trickshot.", en: "Entry: Yunara, Ashe or Ziggs with Rageblade or Kraken – also out of Draven or Kai'Sa Trickshot."}},
      sera: {name: {de: 'Hyperpop Seraphine', en: 'Hyperpop Seraphine'}, t: 290, tag: {de: 'S-Tier', en: 'S-tier'}, units: ['Seraphine', 'Ziggs'],
        txt: {de: 'Wenn du Ziggs auf 2-1 schon auf 2 Sternen hast.', en: 'When you already have a 2-star Ziggs at 2-1.'}},
      slayer: {name: {de: 'Viego Slayer', en: 'Viego Slayer'}, t: 290, tag: {de: 'A-Tier', en: 'A-tier'}, units: ['Viego'],
        txt: {de: 'Aus dem Viego-Slayer-Opener (3-Kosten-Comp).', en: 'Out of the Viego Slayer opener (3-cost comp).'}},
      fast9ad: {name: {de: 'Fast 9 Zeri (AD)', en: 'Fast 9 Zeri (AD)'}, t: 290, tag: {de: 'A-Tier', en: 'A-tier'}, lvl: 9, units: ['Zeri'],
        txt: {de: 'Aus dem Swiftstriker-Ashe-Opener geht er oft auf Fast 9 – AD-Variante. Laut seiner Liste mit langer Siegesserie (9+).', en: 'Out of the Swiftstriker Ashe opener he often goes fast 9 – AD version. According to his list with a long win streak (9+).'}},
      fast9ap: {name: {de: 'Fast 9 Zeri (AP)', en: 'Fast 9 Zeri (AP)'}, t: 290, tag: {de: 'A-Tier', en: 'A-tier'}, lvl: 9, units: ['Zeri'],
        txt: {de: 'Die AP-Variante von Fast 9 – ebenfalls aus dem Swiftstriker-Ashe-Opener mit langer Siegesserie (9+).', en: 'The AP version of fast 9 – also out of the Swiftstriker Ashe opener with a long win streak (9+).'}}
    },
    avoid: [
      {name: {de: 'Slayer als erste Wahl', en: 'Slayers as first pick'}, t: 229, units: ['Katarina', 'Kayn', 'Viego'],
        txt: {de: 'Slayer verlieren gegen Swiftstriker und jeden guten Tank – genau das ist gerade Meta. Er hält sie nur, wenn er kein Econ machen kann und nichts Besseres hat.',
          en: 'Slayers lose to Swiftstrikers and any good tank – exactly what is meta right now. He only holds them when he cannot make econ and has nothing better.'}},
      {name: {de: 'D-Tier-Opener', en: 'D-tier openers'}, t: 296, units: ['Kennen', 'Illaoi', 'Lucian'],
        txt: {de: 'Ganz unten in seiner Opener-Tierlist.', en: 'At the very bottom of his opener tierlist.'}}
    ],
    // Seine Opener-Tierlist: welche Units er von Stage 1 bis Stage 2 hält
    holdTL: {t: 296,
      S: ['Ziggs', 'Yunara', 'Viego', "Kai'Sa", 'Braum', 'Draven', 'Swain', 'Amumu'],
      A: ['Ekko', 'Galio', 'Briar', 'Katarina', 'Lux', 'Malzahar', 'Gnar', 'Olaf', 'Taric', 'Jax', 'Qiyana', 'Nasus', 'Renekton', 'Renata Glasc', "K'Sante"],
      B: ['Annie', 'Gragas', 'Karthus', 'Zoe', 'Syndra', 'Kayn', 'Camille', 'Varus'],
      C: ['Lillia', 'Neeko', 'Ezreal', 'Elise', 'Sett', 'Bard', 'Senna'],
      D: ['Kennen', 'Illaoi', 'Lucian']},
    hold: [
      {unit: 'Ashe', t: 64, txt: {de: 'Fehlt in seiner Liste, ist laut ihm aber „very S“ – die beste 2-Kosten-Unit mit 1 Stern.', en: 'Missing from his list, but “very S” according to him – the best 1-star 2-cost unit.'}},
      {units: ['Amumu', 'Galio', 'Swain', 'Ekko', 'Braum'], t: 243, txt: {de: 'Gute Tanks, die gerade überall stehen – gegen sie verlieren Slayer.', en: 'Good tanks that are everywhere right now – Slayers lose to them.'}},
      {units: ['Lux', 'Malzahar'], t: 184, txt: {de: 'Lux ist besonders gut, Malzahar ordentlich.', en: 'Lux is especially good, Malzahar is decent.'}},
      {unit: 'Katarina', t: 263, txt: {de: 'Stärker als Kayn – wenn Slayer das Beste ist, was du bekommst, spiel es.', en: 'Stronger than Kayn – if Slayers is the best you are given, go for it.'}}
    ]
  },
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
