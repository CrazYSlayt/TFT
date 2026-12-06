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
// kind: 'patch' (Standard: ganzer Patch – Opener, Holds, Pivots) oder 'comp' (eine Comp im Detail) → eigene Spalte im Profil
window.TFT_PRO_FC = [
  // Broseph-Coaching „Mastering Roll Timings & Item Priority“, Teil Hyperpop-Reroll 0:44–19:50 (danach Slayer-VOD, hier nicht drin).
  // Comp-Guide statt Opener-Flowchart: order (Carry-Reihenfolge), itemPrio, plan (Roll-Timings) – flows sind optional.
  {
    id: 'broseph-set19-hyperpop', slug: 'tft-hyperpop-reroll-guide', set: 19, patch: '19.1', date: '2026-12-04', kind: 'comp',
    pro: 'broseph', title: {de: 'TFT Hyperpop Reroll Guide für Set 19', en: 'TFT Hyperpop reroll guide for set 19'},
    lead: {de: 'Broseph erklärt TFT Hyperpop Reroll: wer trägt, welche Items zuerst, wann du rollst und warum Hyperpop-Stacks mehr wert sind als Gold.',
      en: 'Broseph explains TFT Hyperpop reroll: who carries, which items first, when to roll and why Hyperpop stacks are worth more than gold.'},
    links: [['YouTube', 'https://www.youtube.com/watch?v=-B5Gafm_hkE']],
    video: {id: '-B5Gafm_hkE', img: 'assets/img/flowcharts/broseph-set19-hyperpop.webp', title: 'Mastering Roll Timings & Item Priority'},
    sum: {
      de: ['Seraphine trägt fast das ganze Spiel, nicht Ziggs – ihre Items haben Vorrang: Leerenstab, Morello und JG oder ein Mana-Item.',
        'Wutklinge ist eine Falle: Nur mit Item-Augment, wenn du auf den Sieg spielst. Sonst kostet sie dich halben Morello und halben Leerenstab.',
        'Hyperpop-Stacks sind Econ: 4 Hyperpop spielt er immer, sogar statt Seraphine – Teemo eine Runde früher macht einen großen Unterschied.',
        'Ziel sind 4 Units mit 3 Sternen: Kobuko und Ziggs bis 3-3, Seraphine und Lulu oft auf 4-2. Danach Level aggressiv pushen.'],
      en: ['Seraphine carries for most of the game, not Ziggs – her items come first: Void Staff, Morello and JG or a mana item.',
        'Rageblade is a trap: only with an item augment when you play for the win. Otherwise it costs you half a Morello and half a Void Staff.',
        'Hyperpop stacks are econ: he always plays 4 Hyperpop, even over Seraphine – Teemo one turn earlier makes a big difference.',
        'The goal is four 3-star units: Kobuko and Ziggs by 3-3, Seraphine and Lulu often at 4-2. Then push levels aggressively.']
    },
    order: {t: 104, h: {de: 'TFT Hyperpop Carry: Wer laut Broseph trägt', en: 'TFT Hyperpop carry: who carries according to Broseph'},
      steps: [{u: ['Teemo'], s: 2}, {u: ['Seraphine'], s: 3}, {u: ['Zeri', 'Nidalee'], s: 2}, {u: ['Teemo'], s: 1}, {u: ['Ziggs']}],
      txt: {de: 'Teemo mit 2 Sternen vor Seraphine mit 3, dann 5-Kosten mit 2 Sternen wie Zeri oder Nidalee, dann Teemo mit 1 Stern – Ziggs kommt erst danach. Deshalb liegen die Items fast das ganze Spiel auf Seraphine.',
        en: 'A 2-star Teemo above a 3-star Seraphine, then 2-star 5-costs like Zeri or Nidalee, then a 1-star Teemo – Ziggs only comes after. That is why the items sit on Seraphine for most of the game.'}},
    itemPrio: {h: {de: 'TFT Hyperpop Items: Brosephs Priorität', en: 'TFT Hyperpop items: Broseph\'s priority'},
      list: [
        {name: {de: 'Zuerst auf Seraphine', en: 'First on Seraphine'}, t: 220, unit: 'Seraphine', items: ['Void Staff', 'Morellonomicon', 'Jeweled Gauntlet', "Rabadon's Deathcap"],
          txt: {de: 'Leerenstab und Morello so schnell wie möglich. Ein Mana-Item braucht sie nicht zwingend – Leerenstab, Morello plus JG oder Rabadon reicht. Den JG gibst du später an Teemo weiter.',
            en: 'Void Staff and Morello as fast as possible. She does not strictly need a mana item – Void Staff, Morello plus JG or Rabadon is enough. The JG can move to Teemo later.'}},
        {name: {de: 'Danach Tank und Mana', en: 'Then tank and mana'}, t: 274, items: ['Gargoyle Stoneplate', 'Spirit Visage', 'Tear Of The Goddess'],
          txt: {de: 'Als Nächstes Steinplatte und eine zweite Träne. Für den Tank Steinplatte oder Visage – am besten eine zweite Steinplatte.',
            en: 'Next a Stoneplate and a second Tear. For the tank Stoneplate or Visage – best is a second Stoneplate.'}},
        {name: {de: 'Karussell: Träne', en: 'Carousel: Tear'}, t: 337, items: ['Tear Of The Goddess'],
          txt: {de: 'Vom Karussell nimmt er die Träne – für den Leerenstab und weitere Mana-Items. Davon kann die Comp nie genug haben.',
            en: 'He takes Tear off the carousel – for Void Staff and more mana items. The comp always appreciates another one.'}},
        {name: {de: 'Handschuhe', en: 'Gloves'}, t: 243, items: ['Jeweled Gauntlet', "Thief's Gloves"],
          txt: {de: 'Handschuhe sind nur okay für Diebeshandschuhe. Lieber früh JG slammen und Runden gewinnen. Bis 3-1 warten ist okay – Diebeshandschuhe sind gut auf Lulu, Tristana oder Ziggs mit 3 Sternen.',
            en: 'Gloves are only okay for Thief\'s Gloves. Rather slam JG early and win rounds. Waiting until 3-1 is acceptable – Thief\'s Gloves are good on a 3-star Lulu, Tristana or Ziggs.'}}
      ]},
    plan: {h: {de: 'TFT Hyperpop Roll-Timings von Broseph', en: 'Broseph\'s TFT Hyperpop roll timings'},
      steps: [
        {stage: {de: '2-3', en: '2-3'}, t: 153, txt: {de: 'Advanced Loan ist hier gut: Du willst früh rollen, und mit wenig Gold bringt dir das Gold-Polster deutlich mehr Zinsen.', en: 'Advanced Loan is good here: you want to roll early, and with little gold the gold padding gives you a lot more interest.'}},
        {stage: {de: 'Level 4', en: 'Level 4'}, t: 441, txt: {de: 'Auf Level 4 rollt er nicht unter 40–50 Gold. Du brauchst viele 2-Kosten, und durch die zusätzlichen Duplikate triffst du die 1-Kosten leichter als sonst.', en: 'On level 4 he does not roll below 40–50 gold. You need a lot of 2-costs, and the extra dupes make the 1-costs easier to hit than usual.'}},
        {stage: {de: '3-1', en: '3-1'}, t: 620, txt: {de: 'Nicht leveln, sondern auf Level 4 bis 50 Gold rollen. 3-Kosten-Chancen willst du nicht – so triffst du Kobuko und Ziggs mit 3 Sternen meist bis 3-3.', en: 'Do not level – roll to 50 gold on level 4. You do not want 3-cost odds – this way you usually hit 3-star Kobuko and Ziggs by 3-3.'}},
        {stage: {de: '3-3', en: '3-3'}, t: 789, txt: {de: 'Mit 200 Hyperpop-Stacks für Ziggs und Kobuko rollen – auch auf 0 Gold, wenn du 3-2 gewonnen hast und danach weiter gewinnst.', en: 'At 200 Hyperpop stacks roll for Ziggs and Kobuko – even down to 0 gold if you won 3-2 and keep winning afterwards.'}},
        {stage: {de: '4-2', en: '4-2'}, t: 697, txt: {de: 'Seraphine und Lulu mit 3 Sternen kommen oft hier. Bei 600 Stacks gibt es ein Duplikat, mit dem du für Lulu rollen kannst.', en: 'Seraphine and Lulu 3-star often come here. At 600 stacks you get a dupe that lets you roll for Lulu.'}},
        {stage: {de: 'Danach', en: 'After'}, t: 1079, txt: {de: 'Sobald Tristana oder Lulu als Erste 3 Sterne hat: Level aggressiv pushen.', en: 'As soon as Tristana or Lulu hits 3-star first: push levels aggressively.'}}
      ]},
    compsH: {de: 'TFT Hyperpop Reroll Comp von Broseph', en: 'Broseph\'s TFT Hyperpop reroll comp'},
    comps: {
      hyperpop: {name: {de: 'Hyperpop Reroll', en: 'Hyperpop reroll'}, t: 1175, tag: {de: '4 × 3 Sterne', en: '4 × 3-star'}, units: ['Seraphine', 'Ziggs', 'Kobuko', 'Lulu', 'Tristana', 'Teemo'],
        items: {Seraphine: ['Void Staff', 'Morellonomicon', 'Jeweled Gauntlet']},
        txt: {de: 'Hyperpop- und K/DA-Reroll spielen sich laut ihm sehr ähnlich. Eine Team-Comp, in der Seraphine die schwere Arbeit macht. Landet oft auf einem sicheren 2. Platz – wenn du so snowballst, wie er es erklärt, gewinnst du deutlich mehr Kämpfe.',
          en: 'Hyperpop and K/DA reroll play very similarly according to him. A team effort comp where Seraphine does the heavy lifting. Often converts to a comfortable second – if you snowball the way he explains, you win a lot more fights.'}}
    },
    avoid: [
      {name: {de: 'Wutklinge', en: 'Rageblade'}, t: 404, units: ['Ziggs'], items: {Ziggs: ["Guinsoo's Rageblade"]},
        txt: {de: 'Für ihn eine große Falle, in die viele tappen: Nur mit Item-Augment bauen, wenn du gewinnen willst. Sonst nimmt sie dir halben Morello und halben Leerenstab weg.',
          en: 'A huge trap many fall into: only build it with an item augment when you play for the win. Otherwise it takes away half a Morello and half a Void Staff.'}},
      {name: {de: 'Seraphine statt 4 Hyperpop', en: 'Seraphine over 4 Hyperpop'}, t: 535, units: ['Seraphine'],
        txt: {de: 'Früh bringt dir Seraphine praktisch nur 1 Gold. Hast du 4 Hyperpop, spiel 4 Hyperpop – die Stacks sind mehr wert.', en: 'Early on Seraphine practically only gives you 1 gold. If you have 4 Hyperpop, play 4 Hyperpop – the stacks are worth more.'}},
      {name: {de: 'Gold und HP zu wichtig nehmen', en: 'Valuing gold and HP too much'}, t: 1014, units: ['Kobuko', 'Ziggs'],
        txt: {de: 'Der Fehler im Coaching: Gold und Leben zu hoch, Hyperpop-Stacks zu niedrig priorisiert. Ohne 4 Hyperpop fehlt dir genau an der Schwelle das Gold, um Ziggs und Kobuko auf 3 Sterne zu bringen.',
          en: 'The mistake in the coaching: gold and health prioritized too high, Hyperpop stacks too low. Without 4 Hyperpop you miss exactly the breakpoint to 3-star Ziggs and Kobuko.'}}
    ],
    hold: [
      {units: ['Tristana', 'Lulu'], t: 1085, txt: {de: 'Halte beide, bis klar ist, welche du zuerst auf 3 Sterne bekommst – erst dann den anderen verkaufen. Sonst verschenkst du die Chance zu highrollen, laut ihm 12–15 Gold.',
        en: 'Hold both until you know which one you will 3-star first – only then sell the other. Otherwise you throw away the chance to high roll, about 12–15 gold according to him.'}},
      {unit: 'Kobuko', t: 849, txt: {de: 'Lieber Kobuko-Duplikate kaufen, um Platz auf der Bank zu schaffen, und Tristana mitnehmen.', en: 'Rather buy Kobuko dupes to clear bench space and pick up the Tristana.'}}
    ]
  },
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
