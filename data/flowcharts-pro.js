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
// TFTClimb Match Flowchart (/flowcharts/tft-match-flowchart): CrazYSlayts eigener Patch-Read, neuester zuerst (die Seite zeigt den neuesten).
// Aufbau (Format seit 13.12.2026): Kurzfassung → seine Holds (Value-Tierlist aus der Redaktion, HOLD_TL) → Opener → Ziel-Comps mit Cap.
// flows: Opener mit Units/Items/Augments, into = Schlüssel aus comps (Pfeil springt zur Comp-Karte). tip = Opener-Hinweis ohne eigenes Ziel.
// comps: slug = Comp aus unserer Tierlist (Tier und Link kommen von dort), units = Kern, cap = [{u: [...], s: Sterne, t: Text}], var = Variante.
window.TFT_MATCH_FC = [
  {
    id: 'crazyslayt-patch-19-2b', set: 19, patch: '19.2b', date: '2026-12-28',
    // Kernpunkte oben (keys) statt Stichpunkt-Liste; flat = Reihen in Datenreihenfolge ohne Tier-Vermerk; list = Opener mit mehreren Ziel-Comps
    flat: true, noHolds: true,
    sum: {
      de: ['In Patch 19.2b spiele ich nur Jax, Kayle, Vayne, Qiyana, Draven, Heartsteel, Vladimir F9 oder Senna – dazu Aurora Alistar aus Promised Protection. Jede andere Comp meide ich.',
        'Mein Stage-1-Plan: Kennen auf 1-4 allein aufs Board, 10 Gold machen und Lose-Streak spielen – außer ich habe 2-Sterne-Gnar oder Olaf, 2-Sterne-Ziggs oder einen Jax- oder Qiyana-Drop.',
        'Kann ich auf 2-1 ein Artefakt nehmen, nehme ich es immer – Artefakte sind gerade OP.',
        'In Prismatic Party (alle Augments prismatisch) und Scuttle Puddle spiele ich kein Vayne – die Comp cappt nicht so hoch wie die anderen Boards.'],
      en: ['In patch 19.2b I only play Jax, Kayle, Vayne, Qiyana, Draven, Heartsteel, Vladimir F9 or Senna – plus Aurora Alistar from Promised Protection. I avoid every other comp.',
        'My stage 1 plan: Kennen alone on the board at 1-4, make 10 gold and play a lose streak – unless I have a 2-star Gnar or Olaf, a 2-star Ziggs or a Jax or Qiyana drop.',
        'If I can take an artifact at 2-1, I always take it – artifacts are OP right now.',
        'In Prismatic Party (all augments prismatic) and Scuttle Puddle I do not play Vayne – the comp does not cap as high as the other boards.']
    },
    keys: [
      {go: ['jax', 'kayle', 'vayne', 'vaynegraves', 'qiyana', 'draven', 'heartsteel', 'vlad', 'senna', 'aurora'], t: {de: 'In Patch 19.2b spiele ich nur Jax, Kayle, Vayne, Qiyana, Draven, Heartsteel, Vladimir F9 oder Senna – dazu Aurora Alistar aus Promised Protection. Jede andere Comp meide ich.', en: 'In patch 19.2b I only play Jax, Kayle, Vayne, Qiyana, Draven, Heartsteel, Vladimir F9 or Senna – plus Aurora Alistar from Promised Protection. I avoid every other comp.'}},
      {u: ['Kennen'], t: {de: 'Mein Stage-1-Plan: Kennen auf 1-4 allein aufs Board, 10 Gold machen und Lose-Streak spielen – außer ich habe 2-Sterne-Gnar oder Olaf, 2-Sterne-Ziggs oder einen Jax- oder Qiyana-Drop.', en: 'My stage 1 plan: Kennen alone on the board at 1-4, make 10 gold and play a lose streak – unless I have a 2-star Gnar or Olaf, a 2-star Ziggs or a Jax or Qiyana drop.'}},
      {its: ['Titanic Hydra', "Gambler's Blade", 'Lightshield Crest'], aug: ['Portable Forge'], go: ['vaynegraves', 'draven', 'aurora'], t: {de: 'Kann ich auf 2-1 ein Artefakt nehmen – zum Beispiel über Portable Forge –, nehme ich es immer. Artefakte sind gerade OP. Danach suche ich die Unit, auf der es stark ist: Kayle, Jax, Qiyana, Lightshield Crest oder ein Item für Graves – auch Aurora oder Kai’Sa Draven gehen.', en: 'If I can take an artifact at 2-1 – for example through Portable Forge – I always take it. Artifacts are OP right now. Then I look for the unit it is strong on: Kayle, Jax, Qiyana, Lightshield Crest or an item for Graves – Aurora or Kai\'Sa Draven work too.'}},
      {u: ['Vayne'], go: ['kayle', 'draven', 'jax'], t: {de: 'In Prismatic Party (alle Augments prismatisch) und Scuttle Puddle spiele ich kein Vayne – die Comp cappt nicht so hoch wie die anderen Boards. Dann lieber Kayle, Draven oder Jax.', en: 'In Prismatic Party (all augments prismatic) and Scuttle Puddle I do not play Vayne – the comp does not cap as high as the other boards. Then rather Kayle, Draven or Jax.'}}
    ],
    holds: {de: 'Das ist eine Value-Tierlist, keine Power-Tierlist: Sie zeigt, was dir ein Hold für das ganze Match bringt – nicht, wer die meisten Runden gewinnt. S- und A-Units halte ich fast immer, C- und D-Units fast nie.',
      en: 'This is a value tierlist, not a power tierlist: it shows what a hold gives you for the whole match – not who wins the most rounds. I almost always hold S and A units and almost never C and D units.'},
    unless: {de: 'Das ist mein Stage-1-Gameplan – es sei denn, ich habe 2-Sterne-Gnar oder Olaf, 2-Sterne-Ziggs oder einen Jax- oder Qiyana-Drop:', en: 'That is my stage 1 gameplan – unless I have a 2-star Gnar or Olaf, a 2-star Ziggs or a Jax or Qiyana drop:'},
    flows: [
      {s1: true, name: {de: 'Lose-Streak mit Kennen', en: 'Lose streak with Kennen'}, units: ['Kennen'], txt: {de: 'Kennen auf 1-4 allein aufs Board stellen, die Creep-Runde mit Kennen allein machen und 10 Gold machen – wahrscheinlich geht es dann in die Lose-Streak. Daraus kannst du alles spielen.', en: 'Put Kennen alone on the board at 1-4, play the creep round with Kennen alone and make 10 gold – you will probably go into a lose streak. You can play anything from there.'},
        list: ['jax', 'kayle', 'vayne', 'vaynegraves', 'qiyana', 'draven'], note: {de: 'Je nach Komponenten eine 2-Cost-Reroll, eine 3-Cost-Reroll oder eine starke 4-Cost-Comp.', en: 'Depending on your components a 2-cost reroll, a 3-cost reroll or a strong 4-cost comp.'}},
      {name: {de: 'Jax-Drop', en: 'Jax drop'}, units: ['Jax'], txt: {de: 'Droppt mir Jax, spiele ich Jax Sera – aber nur mit einem Artefakt oder einem Reroll-Augment. Eins von beiden muss gegeben sein, sonst ist die Comp sehr schwer zu spielen und sehr schwer zu top-4en. Aus schlechten Spots geht Jax mittlerweile sehr oft Bot 4.', en: 'If Jax drops, I play Jax Sera – but only with an artifact or a reroll augment. One of the two has to be there, otherwise the comp is very hard to play and very hard to top 4 with. From bad spots Jax now very often goes bot 4.'}, list: ['jax'], note: {de: 'Jax Sera ist eine 2-Cost-Reroll. Artefakte wie Dawncore, Lich Bane, Lightshield Crest oder Blighting Jewel für Seraphine passen perfekt dazu.', en: 'Jax Sera is a 2-cost reroll. Artifacts like Dawncore, Lich Bane, Lightshield Crest or Blighting Jewel for Seraphine fit it perfectly.'}},
      {name: {de: '2-Sterne-Ziggs', en: '2-star Ziggs'}, units: ['Ziggs'], txt: {de: 'Aus 2-Sterne-Ziggs spiele ich lieber Kayle, weil ich Ziggs dort über Mel spielen kann. Vayne geht auch.', en: 'From a 2-star Ziggs I prefer Kayle because I can play Ziggs there through Mel. Vayne works too.'},
        list: [{k: 'kayle', top: true}, 'vayne', 'vaynegraves'], note: {de: 'Mel ist meistens zu teuer in der Comp, und du musst die anderen Sachen hitten.', en: 'Mel is usually too expensive in the comp, and you have to hit the other pieces.'}},
      {name: {de: '2-Sterne-Gnar + Olaf', en: '2-star Gnar + Olaf'}, units: ['Gnar', 'Olaf'], txt: {de: 'Ich spiele um 2-Sterne-Gnar, Olaf oder beide. Theoretisch geht Kayle oder Vayne – lieber Vayne.', en: 'I play around a 2-star Gnar, Olaf or both. In theory Kayle or Vayne work – I prefer Vayne.'},
        list: [{k: 'vayne', top: true}, {k: 'vaynegraves', top: true}, 'kayle'], note: {de: 'Ohne Graves-Items spiele ich Vayne Juggs, mit Graves-Items oder einem Graves-Artefakt Graves Vayne. Kayle geht theoretisch auch.', en: 'Without Graves items I play Vayne Juggs, with Graves items or a Graves artifact Graves Vayne. Kayle works in theory too.'}},
      {name: {de: 'Keine Graves-Items', en: 'No Graves items'}, units: ['Vayne'], its: ["Guinsoo's Rageblade", "Kraken's Fury", 'Last Whisper'], txt: {de: 'Habe ich Wutklinge, Kraken oder Letzter Atemzug statt Graves-Items, spiele ich kein Graves, sondern 4 Juggernaut und 4 Trickshot.', en: 'If I have Rageblade, Kraken or Last Whisper instead of Graves items, I do not play Graves but 4 Juggernaut and 4 Trickshot.'},
        list: ['vayne'], cap: [{u: ['Vi', 'Pyke', 'Twisted Fate'], t: {de: 'Aus dem Board auf Level 9 gehen und auscappen', en: 'Go level 9 from this board and cap out'}}], note: {de: 'Pyke versuche ich trotzdem für das Late Game freizuschalten.', en: 'I still try to unlock Pyke for the late game.'}},
      {name: {de: 'Artefakt für Graves', en: 'Artifact for Graves'}, units: ['Graves'], its: ['Hellfire Hatchet', 'Titanic Hydra'], txt: {de: 'Ein Artefakt für Graves wie Hellfire Hatchet oder Titanische Hydra geht gut in Graves Vayne.', en: 'An artifact for Graves like Hellfire Hatchet or Titanic Hydra goes well into Graves Vayne.'},
        list: ['vaynegraves'], note: {de: 'Wenn ich bei Vayne von Artefakten spreche, meine ich meistens diese Comp mit Graves.', en: 'When I talk about artifacts in Vayne, I mostly mean this comp with Graves.'}},
      {name: {de: 'Qiyana-Drop', en: 'Qiyana drop'}, units: ['Qiyana'], its: ['Hand Of Justice'], txt: {de: 'Aus einem Qiyana-Drop spiele ich eventuell Qiyana – aber nur mit einem Artefakt oder einem Reroll-Augment. Eins von beiden muss gegeben sein, sonst ist die Comp sehr schwer zu spielen und sehr schwer zu top-4en.', en: 'From a Qiyana drop I might play Qiyana – but only with an artifact or a reroll augment. One of the two has to be there, otherwise the comp is very hard to play and very hard to top 4 with.'},
        list: ['qiyana'], note: {de: 'Dazu Crit und True Damage online oder zwei Qiyanas mit einer Hand der Gerechtigkeit.', en: 'On top of that crit and True Damage online, or two Qiyanas with a Hand of Justice.'}},
      {name: {de: "Gambler's Blade auf Kai'Sa", en: "Gambler's Blade on Kai'Sa"}, units: ["Kai'Sa"], its: ["Guinsoo's Rageblade", "Gambler's Blade", 'Titanic Hydra'], txt: {de: "Draven bleibt für mich eine Artefakt-Comp. Wutklinge plus Gambler's Blade auf Kai'Sa ist giga busted. Aus Gambler's Blade oder Titanischer Hydra spiele ich gern Kai'Sa Draven.", en: "Draven stays an artifact comp for me. Rageblade plus Gambler's Blade on Kai'Sa is giga busted. From Gambler's Blade or Titanic Hydra I like to play Kai'Sa Draven."}, list: ['draven'], note: {de: 'Gambler’s Blade gehört auf Kai’Sa, so gut es geht. Auch Titanische Hydra auf Kai’Sa oder Silvermere Dawn auf Draven passen hier.', en: 'Gambler\'s Blade goes on Kai\'Sa whenever you can. Titanic Hydra on Kai\'Sa or Silvermere Dawn on Draven fit here too.'}},
      {name: {de: 'Slayer-Start mit Kayn und K’Sante', en: 'Slayer start with Kayn and K\'Sante'}, units: ['Kayn', "K'Sante"], txt: {de: 'Aus einem Slayer-Start mit Kayn und K’Sante kann man gut Heartsteel spielen – am besten mit Tempo, weil man Level 9 gehen muss.', en: 'From a Slayer start with Kayn and K\'Sante you can play Heartsteel well – ideally with tempo, because you have to go level 9.'},
        list: ['heartsteel'], note: {de: 'Auf Level 8 Yone auf 2 Sterne hitten – er hält dann die Aphelios-Items.', en: 'Hit a 2-star Yone on level 8 – he then holds the Aphelios items.'}},
      {name: {de: 'Tempo-Start mit Shojin', en: 'Tempo start with Shojin'}, units: ['Vladimir', 'Nasus'], its: ['Spear of Shojin'], txt: {de: 'Vladimir F9 spiele ich einfach aus einem Tempo-Start mit Shojin – das geht aber auch aus Slayer oder Ähnlichem.', en: 'I simply play Vladimir F9 from a tempo start with Shojin – but it also works from Slayer or similar.'},
        list: ['vlad'], note: {de: 'Wichtig ist nur, dass du irgendwann Thresh freischaltest. Das schaffst du auch, wenn du auf Stage 4 Vladimir freischaltest, mit Nasus spielst und negative Statuseffekte auf die Gegner machst – Vladimir trifft das ganze Board, deshalb geht das relativ schnell.', en: 'The only important thing is that you unlock Thresh at some point. You also manage that if you unlock Vladimir on stage 4, play with Nasus and put negative status effects on the enemies – Vladimir hits the whole board, so it goes fairly fast.'}},
      {name: 'Senna Reroll', units: ['Senna', 'Akali (True Damage)'], its: ['Silvermere Dawn'], txt: {de: 'Die Senna-Reroll spiele ich aus True Damage, einem Senna-Drop oder am besten aus einem Artefakt-Drop.', en: 'I play Senna reroll from True Damage, a Senna drop or ideally from an artifact drop.'},
        list: ['senna'], note: {de: 'Dafür gibt es eigentlich nur ein richtig gutes Artefakt, und das ist richtig OP: Silvermere Dawn.', en: 'There is really only one great artifact for it, and it is really OP: Silvermere Dawn.'}},
      {name: 'Promised Protection', units: ['Aurora', 'Alistar'], its: ["Protector's Vow", "Protector's Vow"], txt: {de: 'Aus Promised Protection, dem Vow-Augment, spiele ich Aurora Alistar. Kann ich zwei Protector’s Vow slammen, force ich die Comp wahrscheinlich.', en: 'From Promised Protection, the Vow augment, I play Aurora Alistar. If I can slam two Protector\'s Vows, I will probably force the comp.'},
        list: ['aurora'], note: {de: 'Entweder ich spiele Lose-Streak – dann darf aber kein Jax-Spieler in der Lobby sein – oder ich habe schon früh etwas Win-Streak, zum Beispiel mit Promised Protection.', en: 'Either I play a lose streak – but then there must be no Jax player in the lobby – or I already have a bit of a win streak early, for example with Promised Protection.'}},
      {name: {de: 'Viele AP- und AD-Items (selten)', en: 'Lots of AP and AD items (rare)'}, units: ['Jinx', 'Yuumi'], txt: {de: 'Ganz selten: Droppen mir im Game viele AP- und AD-Items, also beides, gibt es kaum eine Comp, die das gut verwertet. Dann kann Jinx mit Yuumi Sinn machen.', en: 'Very rare: if I get lots of AP and AD items during the game, so both, there is hardly a comp that uses them well. Then Jinx with Yuumi can make sense.'},
        list: ['jinx'], note: {de: 'Mit der Comp brauchst du echt Tempo.', en: 'You really need tempo with this comp.'}}
    ],
    avoid: [
      {name: {de: 'Jede andere Comp', en: 'Every other comp'}, units: [], txt: {de: 'Außer Jax, Kayle, Vayne, Qiyana, Draven, Heartsteel, Vladimir F9, Senna und Aurora Alistar meide ich in Patch 19.2b jede Comp.', en: 'Apart from Jax, Kayle, Vayne, Qiyana, Draven, Heartsteel, Vladimir F9, Senna and Aurora Alistar I avoid every comp in patch 19.2b.'}},
      {name: {de: 'Ahri und Jinx', en: 'Ahri and Jinx'}, units: ['Ahri', 'Jinx'], txt: {de: 'Beide Comps brauchen vorher Tempo und sind gerade einfach nicht gut genug. Jinx spiele ich nur im seltenen Fall mit vielen AP- und AD-Items.', en: 'Both comps need tempo beforehand and are simply not good enough right now. I only play Jinx in the rare case with lots of AP and AD items.'}},
      {name: {de: 'Vayne in Prismatic Party und Scuttle Puddle', en: 'Vayne in Prismatic Party and Scuttle Puddle'}, units: ['Vayne'], txt: {de: 'In diesen Lobbys spiele ich kein Vayne, weil die Comp nicht so hoch cappt wie die anderen Boards. Dann lieber Kayle, Draven oder Jax.', en: 'In these lobbies I do not play Vayne because the comp does not cap as high as the other boards. Then rather Kayle, Draven or Jax.'}}
    ],
    comps: {
      jax: {slug: 'set-19-jaxdd'},
      kayle: {slug: 'tftf-mxg6q7rf'},
      vayne: {slug: 'set-19-ad-juggs-vayne'},
      vaynegraves: {slug: 'tftf-mx9infwj'},
      qiyana: {slug: 'tftf-mx933hae'},
      draven: {slug: 'set-19-draven-kai-sa'},
      aurora: {slug: 'set-19-backstage-access'},
      jinx: {slug: 'set-19-jazz-jinx'},
      heartsteel: {slug: 'set-19-heartsteel'},
      vlad: {slug: 'tftf-my7yigs9'},
      senna: {slug: 'set-19-senna-steel'}
    }
  },
  {
    id: 'crazyslayt-patch-19-1c', set: 19, patch: '19.1c', date: '2026-12-13',
    sum: {
      de: ['S- und A-Holds halte ich fast immer, C- und D-Holds fast nie. Die Hold-Tierlist ist eine Value-Tierlist, keine Power-Tierlist.',
        'Der Opener entscheidet die Richtung: Ziggs in Hyperpop, Jax in Jax Sera, Gnar mit Wutklinge in Vayne, Prodigy in Ahri, K/DA in K/DA-Reroll, Qiyana in Renegades.',
        'Lose-Streak spiele ich gern in Aurora. Mit Bogen und Swiftstriker geht es Richtung Kayle.',
        'Jede Comp hat ein klares Cap – vor allem bei Ahri: Rakan bewusst freischalten und auf Level 9 durchgewinnen.'],
      en: ['I almost always hold S and A units and almost never C and D units. The hold tierlist is a value tierlist, not a power tierlist.',
        'The opener sets the direction: Ziggs into Hyperpop, Jax into Jax Sera, Gnar with Rageblade into Vayne, Prodigy into Ahri, K/DA into K/DA reroll, Qiyana into Renegades.',
        'I like to play a lose streak into Aurora. With a Bow and Swiftstrikers I go towards Kayle.',
        'Every comp has a clear cap – above all Ahri: unlock Rakan on purpose and win out on level 9.']
    },
    holds: {de: 'Das ist eine Value-Tierlist, keine Power-Tierlist: Sie zeigt, was dir ein Hold für das ganze Match bringt – nicht, wer die meisten Runden gewinnt. True Damage zum Beispiel ist kein Power-Trade, sondern ein Econ-Trade: Du sammelst über die Niederlagen Gold. S- und A-Units halte ich fast immer, C- und D-Units fast nie.',
      en: 'This is a value tierlist, not a power tierlist: it shows what a hold gives you for the whole match – not who wins the most rounds. True Damage, for example, is not a power trade but an econ trade: you collect gold through the losses. I almost always hold S and A units and almost never C and D units.'},
    // Reihen des Flowcharts: Opener (Units + Items) → Comp (Board aus der Tierlist) → Cap mit Anmerkungen
    flows: [
      {name: {de: 'Beach-Pop-Opener (AD/AP)', en: 'Beach Pop opener (AD/AP)'}, units: ['Ziggs', 'Renekton', 'Swain', 'Ashe', 'Zoe'], txt: {de: 'Mein Lieblingsopener: Ziggs, Renekton, Swain, Ashe und Zoe – ein perfektes 5-Unit-Board. Renekton ist stark und hat ein eigenes Hero-Augment. Ashe hält die AD-Items, Zoe die AP-Items – je nachdem, in welche Richtung ich gehe. Daraus kannst du in Vayne gehen, aber genauso in Kayle oder Aurora.', en: 'My favourite opener: Ziggs, Renekton, Swain, Ashe and Zoe – a perfect 5-unit board. Renekton is strong and has his own hero augment. Ashe holds the AD items, Zoe the AP items – depending on which direction I go. From here you can go Vayne, but just as well Kayle or Aurora.'}, comp: 'vayne', also: ['kayle', 'aurora']},
      {name: {de: 'Ziggs-Opener', en: 'Ziggs opener'}, units: ['Ziggs', 'Kobuko'], its: ['Morellonomicon', 'Void Staff'], txt: {de: 'Ziggs bis 1-3 auf 2 Sterne, dazu Morello und Leerenstab – dann geht es in Hyperpop.', en: '2-star Ziggs by 1-3 with Morello and Void Staff – then it goes into Hyperpop.'}, comp: 'hyperpop'},
      {name: {de: 'Jax-Drop', en: 'Jax drop'}, units: ['Jax'], its: ['Spear of Shojin'], txt: {de: 'Droppt mir Jax, will ich Jax spielen – am besten mit Shojin im Opener, erst recht mit einem Reroll-Augment.', en: 'If Jax drops, I want to play Jax – ideally with Shojin in the opener, even more so with a reroll augment.'}, comp: 'jax'},
      {name: {de: 'Gnar mit Wutklinge', en: 'Gnar with Rageblade'}, units: ['Gnar', 'Draven'], its: ["Guinsoo's Rageblade"], txt: {de: 'Gnar mit Wutklinge und Trickshot – das geht in Vayne. Mit Pentakill geht Gnar genauso in Kayle.', en: 'Gnar with Rageblade and Trickshot – that goes into Vayne. With Pentakill, Gnar goes into Kayle just as well.'}, comp: 'vayne', also: ['kayle']},
      {name: {de: 'Prodigy-Opener', en: 'Prodigy opener'}, units: ['Malzahar', 'Lux'], its: ['Tear Of The Goddess', 'Needlessly Large Rod'], txt: {de: 'Malzahar oder Lux mit Prodigy, dazu Träne und Rod – von dort in die Ahri-Comp.', en: 'Malzahar or Lux with Prodigy, plus Tear and Rod – from there into the Ahri comp.'}, comp: 'ahri'},
      {name: 'K/DA', units: ['Neeko', 'Gragas', 'Lillia'], its: ['Morellonomicon', 'Void Staff'], txt: {de: 'Einfach K/DA-Units, dazu Morello und Leerenstab – das geht in K/DA-Reroll.', en: 'Just K/DA units with Morello and Void Staff – that goes into K/DA reroll.'}, comp: 'kda'},
      {name: {de: 'Qiyana-Drop', en: 'Qiyana drop'}, units: ['Qiyana'], its: ['Sparring Gloves', 'Hand Of Justice'], txt: {de: 'Qiyana-Drop mit Handschuhen, eventuell Hand der Gerechtigkeit, plus ein Highroll-Augment – das ergibt Renegades.', en: 'A Qiyana drop with Gloves, maybe Hand of Justice, plus a high-roll augment – that means Renegades.'}, comp: 'renegade'},
      {name: {de: 'Classical-Opener', en: 'Classical opener'}, units: ['Nasus', 'Samira', 'Gnar', 'Kennen'], txt: {de: 'Nasus plus ein Classical, am liebsten Samira, dazu Gnar – die Items sind hier egal. Achte darauf, dass du zum Nasus einen Kennen hast, am besten mit 2 Sternen: Er ist eine der tankigsten Units im Early Game.', en: 'Nasus plus a Classical, ideally Samira, plus Gnar – the items do not matter here. Make sure you have a Kennen next to Nasus, ideally 2-star: he is one of the tankiest units in the early game.'}, comp: 'jhin'},
      {name: {de: 'Lose-Streak', en: 'Lose streak'}, units: ['Aurora'], its: ['Tear Of The Goddess', 'Tear Of The Goddess'], txt: {de: 'Eine Lose-Streak mit Tränen spiele ich gern in Aurora.', en: 'I like to play a lose streak with Tears into Aurora.'}, comp: 'aurora'},
      {name: {de: 'Swiftstriker mit Bogen', en: 'Swiftstriker with Bow'}, units: ['Gnar', 'Olaf', 'Karthus', 'Annie'], its: ['Recurve Bow', 'Red Buff'], txt: {de: 'Pentakill mit Gnar, Olaf und Karthus plus ein Juggernaut wie Annie, dazu ein Bogen: im Karussell noch einen Bogen holen, Rotes Buff slammen und Richtung Kayle spielen.', en: 'Pentakill with Gnar, Olaf and Karthus plus a Juggernaut like Annie, and a Bow: take another Bow on the carousel, slam Red Buff and play towards Kayle.'}, comp: 'kayle'}
    ],
    tip: {units: ['Ashe'], txt: {de: 'Mit einem AD-Opener lohnt es sich oft, Ashe über Beach Pop freizuschalten (ein Beach-Pop-Champion mit 2 Items) und sie als Item-Holder zu spielen – sie ist generell sehr stark.', en: 'With an AD opener it often pays off to unlock Ashe through Beach Pop (a Beach Pop champion with 2 items) and play her as your item holder – she is very strong in general.'}},
    avoid: [
      {name: {de: 'Frontman-Opener', en: 'Frontman opener'}, units: ['Sett', 'Elise', 'Illaoi'], txt: {de: 'Meide ich meistens.', en: 'I usually avoid it.'}},
      {name: {de: 'Slayer-Opener', en: 'Slayer opener'}, units: ['Katarina', 'Kayn', 'Camille', 'Viego'], txt: {de: 'Meide ich meistens.', en: 'I usually avoid it.'}},
      {name: {de: 'D-Units', en: 'D units'}, units: ['Varus', 'Lucian', 'Renata Glasc', 'Ezreal'], txt: {de: 'Die D-Units aus der Hold-Tierlist halte ich allgemein nicht.', en: 'In general I do not hold the D units from the hold tierlist.'}}
    ],
    // Reiter „Pro-Vergleich“: ich bin der Bezugspunkt. src = Pro-Flowcharts (ids aus TFT_PRO_FC), rows = Entscheidungen,
    // je Pro: u = Units, t = was er sagt, v = ok (sehe ich genauso) / part (teils) / no (sehe ich anders) / none (keine Aussage); take = meine Meinung.
    // Unten auf der Seite: die Comps, die ich spiele = S- und A-Tier unserer Tierlist (kommt live aus der Redaktion)
    vs: {
      src: ['broseph-patch-19-1c', 'sologesang-patch-19-1c-gameplan', 'wasianiverson-set19-flowchart'],
      txt: {de: 'Drei Pros, drei Patch-Reads – und meine Meinung dazu. Ich bin hier mein eigener Bezugspunkt: Die Markierung zeigt, ob ich die Aussage des Pros genauso sehe. Wasianiverson hat zu 19.1c nichts gemacht – bei ihm steht bewusst sein Read zu 19.1, der gerade nicht aktuell ist.',
        en: 'Three pros, three patch reads – and my take on them. I am my own reference point here: the mark shows whether I see the pro\'s call the same way. Wasianiverson has not done a 19.1c read – his 19.1 read is shown on purpose and is not current right now.'},
      rows: [
        {q: {de: 'Welche TFT Comp aus der Lose-Streak?', en: 'Which TFT comp from a lose streak?'},
          me: {u: ['Aurora'], t: {de: 'Aurora – mit Tränen die Items dafür sammeln.', en: 'Aurora – collect the items for it with Tears.'}},
          pros: {
            broseph: {u: ['Aurora'], t: {de: 'Aurora im A-Tier, erstes Karussell Träne – eine eigene Lose-Streak-Wahl nennt seine Tabelle nicht.', en: 'Aurora in A-tier, first carousel Tear – his table names no separate lose-streak pick.'}, v: 'none'},
            sologesang: {u: ['Vayne', 'Ahri'], t: {de: 'AD: Vayne. AP: Ahri.', en: 'AD: Vayne. AP: Ahri.'}, v: 'part'},
            wasianiverson: {u: ['Ahri'], t: {de: 'Ahri mit Alune als erste Wahl – in 19.1. Seitdem wurde Ahri generft.', en: 'Ahri with Alune as first pick – in 19.1. Ahri has been nerfed since.'}, v: 'no'}},
          take: {de: 'Für mich ist Aurora die beste Comp im Spiel, wahrscheinlich zusammen mit Vayne. Aus der Lose-Streak spiele ich deshalb lieber Aurora als Ahri und sammle die Items dafür.',
            en: 'For me Aurora is the best comp in the game, probably together with Vayne. That is why I would rather play Aurora than Ahri from a lose streak and collect the items for it.'}},
        {q: {de: 'Welche TFT Comps sind gerade am stärksten?', en: 'Which TFT comps are the strongest right now?'},
          me: {u: ['Aurora', 'Vayne'], t: {de: 'Aurora und Vayne, dazu alles aus Brosephs A-Tier.', en: 'Aurora and Vayne, plus everything in Broseph\'s A-tier.'}},
          pros: {
            broseph: {u: ['Vayne', 'Kayle', 'Aurora', 'Ahri', 'Jhin', 'Seraphine', 'Jax'], t: {de: '8 Comps im A-Tier: fünf 4-Cost-Comps, Hyperpop, K/DA und Jax.', en: '8 comps in A-tier: five 4-cost comps, Hyperpop, K/DA and Jax.'}, v: 'ok'},
            sologesang: {u: ['Vayne', 'Jax', 'Kayle', 'Ahri', 'Qiyana'], t: {de: 'Ohne Richtung: Vayne, Jax 3, Kayle, Ahri, Qiyana 3. Aurora ist bei ihm die letzte AP-Wahl.', en: 'Without direction: Vayne, Jax 3, Kayle, Ahri, Qiyana 3. Aurora is his last AP pick.'}, v: 'part'},
            wasianiverson: {u: ['Ahri', 'Jinx', 'Vayne', 'Graves'], t: {de: 'In 19.1: Ahri am stärksten, Jinx, Vayne und Graves sichere Top 4. In 19.1c ist Ahri generft und nicht mehr die stärkste Comp.', en: 'In 19.1: Ahri strongest, Jinx, Vayne and Graves safe top 4. In 19.1c Ahri is nerfed and no longer the strongest comp.'}, v: 'part'}},
          take: {de: 'Mit Brosephs Tabelle stimme ich so weit wie möglich überein. Aurora sehe ich höher als Sologesang.',
            en: 'I agree with Broseph\'s table as far as possible. I rate Aurora higher than Sologesang does.'}},
        {q: {de: 'Wie gut sind die Amumu-Comps in TFT?', en: 'How good are the Amumu comps in TFT?'},
          me: {u: ['Viego', 'Amumu'], t: {de: 'Viego-Amumu B, die anderen drei Amumu-Comps C.', en: 'Viego Amumu B, the other three Amumu comps C.'}},
          pros: {
            broseph: {u: ['Malzahar', 'Amumu', 'Viego', 'Senna'], t: {de: 'Malzahar- und Trickshot-Amumu B, Slayer- und Senna-Amumu C.', en: 'Malzahar and Trickshot Amumu B, Slayer and Senna Amumu C.'}, v: 'no'},
            sologesang: {u: ['Malzahar', 'Amumu'], t: {de: 'Mit Prodigy-Emblem: Malzahar und Amumu auf 3 Sterne.', en: 'With a Prodigy emblem: 3-star Malzahar and Amumu.'}, v: 'part'},
            wasianiverson: {u: [], t: {de: 'Spielt keine Amumu-Comp.', en: 'Plays no Amumu comp.'}, v: 'none'}},
          take: {de: 'Viego ist für mich eine der besseren 3-Cost-Reroll-Comps – die sehe ich eher im B-Tier als die anderen drei. Malzahar- und Trickshot-Amumu würde ich auf C einordnen, auch weil mir die Spielweise nicht so liegt.',
            en: 'For me Viego is one of the better 3-cost reroll comps – I see it in B-tier rather than the other three. I would put Malzahar and Trickshot Amumu on C, also because the playstyle does not suit me that much.'}},
        {q: {de: 'Was entscheidet in TFT, welche Comp du spielst?', en: 'What decides which comp you play in TFT?'},
          me: {u: ['Ziggs', 'Jax', 'Gnar', 'Lux'], t: {de: 'Der Opener: Ziggs → Hyperpop, Jax → Jax, Gnar mit Wutklinge → Vayne, Prodigy → Ahri.', en: 'The opener: Ziggs → Hyperpop, Jax → Jax, Gnar with Rageblade → Vayne, Prodigy → Ahri.'}},
          pros: {
            broseph: {u: ['Ziggs', 'Jax', 'Draven', 'Lux'], t: {de: 'Der Spot: Ziggs 2 → Hyperpop, Jax → Jax, Trickshot → Vayne, Lux-Tempo → Ahri.', en: 'The spot: Ziggs 2 → Hyperpop, Jax → Jax, Trickshot → Vayne, Lux tempo → Ahri.'}, v: 'ok'},
            sologesang: {u: [], t: {de: 'Zuerst Item-Komponenten, dann Units, Augment, Contest, Encounter.', en: 'First item components, then units, augment, contest, encounter.'}, v: 'part'},
            wasianiverson: {u: ['Ziggs', 'Gnar', 'Yunara'], t: {de: 'Der Opener: Ziggs-Tempo → Ahri, Wutklinge-Gnar → Vayne.', en: 'The opener: Ziggs tempo → Ahri, Rageblade Gnar → Vayne.'}, v: 'ok'}}},
        {q: {de: 'Wann lohnt sich in TFT eine Reroll-Comp?', en: 'When is a reroll comp worth it in TFT?'},
          me: {u: ['Ziggs', 'Jax', 'Neeko', 'Qiyana'], t: {de: 'Hyperpop, Jax, K/DA und Qiyana – je nach Opener.', en: 'Hyperpop, Jax, K/DA and Qiyana – depending on the opener.'}},
          pros: {
            broseph: {u: ['Ziggs', 'Neeko', 'Jax', 'Qiyana'], t: {de: 'Hyperpop, K/DA und Jax im A-Tier, Qiyana im B-Tier.', en: 'Hyperpop, K/DA and Jax in A-tier, Qiyana in B-tier.'}, v: 'ok'},
            sologesang: {u: ['Neeko', 'Ziggs', 'Jax', 'Qiyana'], t: {de: 'Nur mit vielen Kopien, Reroll-Augment oder Encounter.', en: 'Only with lots of copies, a reroll augment or an encounter.'}, v: 'ok'},
            wasianiverson: {u: ['Qiyana', 'Neeko'], t: {de: 'Qiyana unterschätzt, K/DA nur mit Augment.', en: 'Qiyana underrated, K/DA only with an augment.'}, v: 'part'}}}
      ]
    },
    // Comps: slug = Comp aus unserer Tierlist (Name, Tier, Board und Link kommen von dort), txt = Anmerkungen, var = Variante, cap = [{u, s, t}]
    comps: {
      hyperpop: {slug: 'set-19-hyperpop', units: ['Teemo'], items: {Teemo: ['Spear of Shojin', 'Jeweled Gauntlet', "Striker's Flail"]},
        txt: {de: 'Keine Wutklinge bauen. Zuerst die Utility-Items und Steinplatte, danach Shojin, JG und Striker’s für Teemo. Bis Teemo kommt, tragen sie Seraphine oder Lulu mit 3 Sternen – sobald Teemo mit 1 Stern da ist, bekommt er die Items. Eine Backline-Assassinate-Comp: Du willst die gegnerische Backline so schnell wie möglich töten.',
          en: 'Do not build Rageblade. First the utility items and Stoneplate, then Shojin, JG and Striker\'s for Teemo. Until Teemo shows up, Seraphine or a 3-star Lulu carries them – as soon as you have a 1-star Teemo, he gets the items. A backline assassinate comp: you want to kill the enemy backline as fast as possible.'},
        cap: [{u: ['Nunu & Willump', 'Zeri', 'Miss Fortune', 'Nidalee'], s: 2, t: {de: 'Level 9: was die Backline tötet – je nachdem, was du mit 2 Sternen findest', en: 'Level 9: whatever kills the backline – depending on what you find at 2 stars'}}]},
      jax: {slug: 'set-19-jaxdd',
        txt: {de: 'Klarer Plan: 6 Bodyguard plus Seraphine. Da musst du aber erst einmal hinkommen.', en: 'Clear plan: 6 Bodyguard plus Seraphine. But you have to get there first.'},
        cap: [{u: ['Vi'], t: {de: 'Am Ende', en: 'At the end'}}]},
      vayne: {slug: 'set-19-ad-juggs-vayne',
        txt: {de: '4 Trickshot (Vayne, Twisted Fate, Gnar, Draven) und 4 Juggernaut, dazu Pyke für 3 Rock – so wie die Comp oben in der Tierlist steht.', en: '4 Trickshot (Vayne, Twisted Fate, Gnar, Draven) and 4 Juggernaut, plus Pyke for 3 Rock – the way the comp sits at the top of the tierlist.'},
        var: {slug: 'tftf-mx9infwj', units: ['Graves'], items: {Graves: ['Deathblade', 'Giant Slayer', "Sterak's Gage", 'Hand Of Justice']},
          txt: {de: 'Mit Graves-Items wie Todesklinge, Riesentöter, Sterak oder Hand der Gerechtigkeit früh slammen für Tempo – Cap ist dasselbe.', en: 'Slam Graves items like Deathblade, Giant Slayer, Sterak\'s or Hand of Justice early for tempo – the cap is the same.'}},
        cap: [{u: ['Vi'], t: {de: 'Statt Braum im Late Game', en: 'Instead of Braum in the late game'}}, {u: ['Samira'], t: {de: 'Statt Draven für Renegade', en: 'Instead of Draven for Renegade'}}]},
      aurora: {slug: 'set-19-backstage-access',
        txt: {de: 'Hier geht es darum, die Backline so schnell wie möglich zu assassinieren. Mit 2 Auroras greifen beide die Backline an. Nunu funktioniert genauso: Er rollt in die Backline und macht Schaden, damit Pyke am Ende finishen kann. Die stärkere Aurora – die mit 2 Sternen – bekommt immer die Schadens-Items, die andere die Utility-Items. Haben beide 2 Sterne, ist es egal.', en: 'This comp is about assassinating the backline as fast as possible. With 2 Auroras both go for the backline. Nunu works the same way: he rolls into the backline and deals damage so Pyke can finish them off. The stronger Aurora – the 2-star one – always gets the damage items, the other one the utility items. If both are 2-star, it does not matter.'},
        cap: [{u: ['Aurora'], t: {de: 'Zweite Aurora mit einem Mana- und 2 Schadens-Items: Shojin, JG, Striker’s – oder Shojin, Rabadon, JG bzw. Striker’s', en: 'Second Aurora with one mana and 2 damage items: Shojin, JG, Striker\'s – or Shojin, Rabadon, JG or Striker\'s'}}, {u: ['Nunu & Willump'], s: 2}]},
      kayle: {slug: 'tftf-mxg6q7rf',
        txt: {de: 'Welches Cap, hängt davon ab, was du zuerst findest und welche Items du hast.', en: 'Which cap depends on what you find first and which items you have.'},
        cap: [{u: ['Nunu & Willump', 'Rell', 'Smeech'], s: 2, t: {de: 'Eine davon', en: 'One of them'}}]},
      kda: {slug: 'set-19-k-da-seraphine',
        txt: {de: 'Ziel ist, so schnell wie möglich 15 K/DA zu haben und von dort das Spiel zu gewinnen. Akali würde ich Ahri vorziehen – sie ist stark und greift die Backline an.', en: 'The goal is to reach 15 K/DA as fast as possible and win the game from there. I would pick Akali over Ahri – she is strong and attacks the backline.'},
        cap: [{u: ['Akali (K/DA)', 'Nidalee'], t: {de: 'Akali oder Nidalee', en: 'Akali or Nidalee'}}]},
      ahri: {slug: 'tftf-mx7ju0jh',
        txt: {de: 'Auf Level 8 Mundo plus Nidalee, wenn ich sie finde, statt Viego und Yone. Rakan ist im aktuellen Patch wahrscheinlich die stärkste Unit und kann mit 2 Sternen das Match tragen. Für ihn brauchst du 4 Siege in Folge und 3 Niederlagen in Folge – das klappt eigentlich nur, wenn du Stage 4 durchgewinnst und von 5-1 bis 5-3 dreimal verlierst. Dann Level 9 und durchgewinnen. Schaffst du das nicht, ist es schwer, um Rakan zu spielen und das Spiel zu gewinnen.',
          en: 'On level 8 Mundo plus Nidalee if I find them, instead of Viego and Yone. Rakan is probably the strongest unit this patch and can carry the match at 2 stars. For him you need 4 wins in a row and 3 losses in a row – that really only works if you win out stage 4 and lose three times from 5-1 to 5-3. Then level 9 and win out. If you cannot manage that, it is hard to play for Rakan and win the game.'},
        cap: [{u: ['Dr. Mundo', 'Nidalee'], t: {de: 'Volles Cap auf Level 9', en: 'Full cap on level 9'}}, {u: ['Rakan'], s: 2, t: {de: 'Höchstes Cap', en: 'Highest cap'}}]},
      renegade: {slug: 'tftf-mx933hae',
        txt: {de: 'Hier habe ich weniger Erfahrung. Kern sind Qiyana, Evelynn und Gragas mit 3 Sternen – statt Gragas geht auch Nasus mit 3 Sternen. Normalerweise spielst du K’Sante, mit Leona auf 2 Sternen kommst du theoretisch noch auf 7 K/DA.', en: 'I have less experience here. The core is 3-star Qiyana, Evelynn and Gragas – a 3-star Nasus works instead of Gragas. Normally you play K\'Sante – with a 2-star Leona you can theoretically reach 7 K/DA.'},
        cap: [{u: ['Qiyana', 'Evelynn', 'Gragas'], s: 3, t: {de: 'Oder Nasus statt Gragas', en: 'Or Nasus instead of Gragas'}}, {u: ['Aurora'], t: {de: 'Am Ende', en: 'At the end'}}, {u: ['Leona'], s: 2, t: {de: 'Statt K’Sante für 7 K/DA', en: 'Instead of K\'Sante for 7 K/DA'}}]},
      jhin: {slug: 'set-19-jazz-jhin-flex',
        txt: {de: 'Das Cap ist Smeech mit 2 Sternen.', en: 'The cap is a 2-star Smeech.'},
        cap: [{u: ['Smeech'], s: 2}]}
    }
  }
];// Flowcharts der Pros: pro = Slug aus TFT_PROS, slug = Adresse unter dem Profil (/flowcharts/tft-pro-flowchart/<pro>/<slug>)
// kind: 'patch' (Standard: ganzer Patch – Opener, Holds, Pivots) oder 'comp' (eine Comp im Detail) → eigene Spalte im Profil
window.TFT_PRO_FC = [
  // Sologesangs Gameplan 19.1c (dasselbe Google Doc, von ihm aktualisiert) – ohne eigene Comp-Tierlist: Opener-Ziele als {n, slug, u} auf unsere Tierlist.
  {
    id: 'sologesang-patch-19-1c-gameplan', slug: 'patch-19-1c-gameplan', set: 19, patch: '19.1c', date: '2026-12-13',
    pro: 'sologesang', title: {de: 'TFT Gameplan für Patch 19.1c', en: 'TFT game plan for patch 19.1c'},
    lead: {de: 'Sologesangs TFT Gameplan für Patch 19.1c: wie er bis 2-1 seine Comp wählt, seine besten Opener, Embleme und Reroll-Comps.',
      en: 'Sologesang\'s TFT game plan for patch 19.1c: how he picks his comp until 2-1, his best openers, emblems and reroll comps.'},
    links: [['Google Docs', 'https://docs.google.com/document/d/1qr_6y5-GVQy36byBJdOaTibH_gdS7luE7H4zVPMfirQ/edit']],
    img: 'assets/img/flowcharts/sologesang-patch-19-1c-gameplan.webp',
    stand: {de: '10. bei den Worlds in Set 14, regelmäßig Rang 1 in EUW', en: '10th at Worlds in set 14, regularly rank 1 in EUW'},
    sum: {
      de: ['Bis 2-1 entscheidet er weiter in dieser Reihenfolge: Item-Komponenten, Units, Augment, ob du contested bist, Encounter.',
        'Ohne klare Richtung spielt er jetzt Vayne, Jax 3, Kayle, Ahri oder Qiyana 3 – auch für alle, die eine Comp forcen wollen.',
        'Neu seit 19.1b: Kayle rückt nach oben (erste AP-Wahl auf Level 8 aus der Win-Streak), Jhin steht vor Jinx, das Pentakill-Emblem geht in 7 Pentakill mit Kayle.',
        'Reroll nur mit vielen Kopien, Reroll-Augments oder passendem Encounter: Neeko, Ziggs, Jax, Qiyana, neu Ashe oder Viego mit Briar.'],
      en: ['Until 2-1 he still decides in this order: item components, units, augment, whether you are contested, encounter.',
        'Without a clear direction he now plays Vayne, Jax 3, Kayle, Ahri or Qiyana 3 – also for everyone who wants to force one comp.',
        'New since 19.1b: Kayle moves up (first AP pick at level 8 from a win streak), Jhin is ahead of Jinx, the Pentakill emblem goes into 7 Pentakill with Kayle.',
        'Reroll only with lots of copies, reroll augments or a fitting encounter: Neeko, Ziggs, Jax, Qiyana, new Ashe, or Viego with Briar.']
    },
    plan: {h: {de: 'So wählt Sologesang seine TFT Comp bis 2-1', en: 'How Sologesang picks his TFT comp until 2-1'}, steps: [
      {stage: {de: 'Item-Komponenten', en: 'Item components'}, txt: {de: 'Offensive Komponenten zeigen dir, welche Comps du ansteuern kannst. Tank-Items passen in jede Comp.', en: 'Offensive components show you which comps you can angle. Tank items fit any comp.'}},
      {stage: {de: 'Units', en: 'Units'}, txt: {de: 'Halte Paare und bleib ausgeglichen: ein paar Schadensdealer, ein paar Tanks.', en: 'Hold pairs and keep it balanced: some damage dealers, some tanks.'}},
      {stage: {de: 'Augment', en: 'Augment'}, txt: {de: 'Lose-Streak: Econ- oder skalierendes Combat-Augment. Win-Streak: Item- oder Econ-Augment – in Stage 2 kein Combat-Augment.', en: 'Lose streak: economy or scaling combat augment. Win streak: item or economy augment – no combat augment in stage 2.'}},
      {stage: {de: 'Contested?', en: 'Contested?'}, txt: {de: 'Reroll-Comp contested: nimm lieber eine andere offene Linie. 4-Cost-Carry auf Level 8 contested: kein Problem – außer zu dritt. Dann entweder ein weiteres Econ-Augment und früher all-in als die anderen beiden oder ein volles Combat-Augment, um mit 1-Sterne-Kopien stabil zu sein.',
        en: 'Reroll comp contested: rather go another open line. 4-cost carry level 8 comp contested: fine – unless three-way contested. Then either pick another economy augment to go all-in earlier than the other two or a full combat augment to be stable on 1-star copies.'}},
      {stage: {de: 'Encounter', en: 'Encounter'}, txt: {de: 'Komponenten-Ambosse machen Reroll-Comps leichter, viel Gold macht Fast 9 mit Legendaries leichter.', en: 'Component anvils make reroll comps easier, lots of gold makes fast 9 legendaries easier.'}}
    ]},
    flows: [
      {opener: {name: {de: 'Pestjuwel', en: 'Blighting Jewel'}, units: ['Seraphine'], items: {Seraphine: ['Blighting Jewel']},
        txt: {de: 'Sein stärkster Opener: Seraphine auf 3 Sterne in der Neeko-3- oder Ziggs-3-Comp.', en: 'His strongest opener: 3-star Seraphine in the Neeko 3 or Ziggs 3 comp.'}},
        into: [{n: {de: 'Neeko 3 Sterne', en: '3-star Neeko'}, slug: 'set-19-k-da', u: 'Neeko'}, {n: {de: 'Ziggs 3 Sterne', en: '3-star Ziggs'}, slug: 'set-19-hyperpop', u: 'Ziggs'}]},
      {opener: {name: {de: 'Dämmerkern', en: 'Dawncore'}, units: ['Jax', 'Ahri'], items: {Jax: ['Dawncore']},
        txt: {de: 'Mit Dämmerkern geht er auf Jax 3 Sterne oder in die Ahri-Comp.', en: 'With Dawncore he goes 3-star Jax or the Ahri comp.'}},
        into: [{n: {de: 'Jax 3 Sterne', en: '3-star Jax'}, slug: 'set-19-jaxdd', u: 'Jax'}, {n: 'Ahri', slug: 'tftf-mx7ju0jh', u: 'Ahri'}]},
      {opener: {name: {de: 'Dämmerung von Silbersee', en: 'Silvermere Dawn'}, units: ['Senna'], items: {Senna: ['Silvermere Dawn']},
        txt: {de: 'Mit Silbersee spielt er Senna auf 3 Sterne.', en: 'With Silvermere he plays 3-star Senna.'}}, into: [{n: {de: 'Senna 3 Sterne', en: '3-star Senna'}, slug: 'set-19-senna-steel', u: 'Senna'}]},
      {opener: {name: {de: 'Win-Streak AD', en: 'Win streak AD'}, units: ['Zeri', 'Vayne', 'Jhin', 'Jinx'],
        txt: {de: 'Level 9: Zeri. Level 8: Vayne vor Jhin vor Jinx – für Jhin brauchst du einen Classical-Start, um Thresh freizuschalten.', en: 'Level 9: Zeri. Level 8: Vayne > Jhin > Jinx – Jhin needs a Classical start to unlock Thresh.'}},
        into: [{n: {de: 'Zeri (Level 9)', en: 'Zeri (level 9)'}, slug: 'tftf-mwp4v57s', u: 'Zeri'}, {n: 'Vayne', slug: 'set-19-ad-juggs-vayne', u: 'Vayne'}, {n: 'Jhin Classical', slug: 'set-19-jazz-jhin-flex', u: 'Jhin'}, {n: 'Jinx', slug: 'set-19-jazz-jinx', u: 'Jinx'}]},
      {opener: {name: {de: 'Win-Streak AP', en: 'Win streak AP'}, units: ['Vladimir', 'Kayle', 'Ahri', 'Yuumi', 'Aurora'],
        txt: {de: 'Level 9: Vladimir. Level 8: Kayle vor Ahri vor Yuumi vor Aurora.', en: 'Level 9: Vladimir. Level 8: Kayle > Ahri > Yuumi > Aurora.'}},
        into: [{n: {de: 'Vladimir (Level 9)', en: 'Vladimir (level 9)'}, slug: 'set-19-vlad-romance', u: 'Vladimir'}, {n: 'Kayle', slug: 'set-19-pentakill', u: 'Kayle'}, {n: 'Ahri', slug: 'tftf-mx7ju0jh', u: 'Ahri'}, {n: 'Yuumi', slug: 'set-19-jazz-jinx', u: 'Yuumi'}, {n: 'Aurora', slug: 'set-19-backstage-access', u: 'Aurora'}]},
      {opener: {name: {de: 'Lose-Streak', en: 'Lose streak'}, units: ['Vayne', 'Ahri'],
        txt: {de: 'AD: Vayne. AP: Ahri.', en: 'AD: Vayne. AP: Ahri.'}}, into: [{n: 'Vayne', slug: 'set-19-ad-juggs-vayne', u: 'Vayne'}, {n: 'Ahri', slug: 'tftf-mx7ju0jh', u: 'Ahri'}]},
      {opener: {name: {de: 'Pentakill-Emblem', en: 'Pentakill Emblem'}, units: ['Kayle'], items: {Kayle: ['Pentakill Emblem']},
        txt: {de: 'Neu: Das Emblem geht in 7 Pentakill mit Kayle.', en: 'New: the emblem goes into 7 Pentakill with Kayle.'}}, into: [{n: {de: '7 Pentakill mit Kayle', en: '7 Pentakill with Kayle'}, slug: 'set-19-pentakill', u: 'Kayle'}]},
      {opener: {name: {de: 'Schnellschläger-Emblem', en: 'Swiftstriker Emblem'}, units: ['Graves', 'Kayle'], items: {Graves: ['Swiftstriker Emblem']},
        txt: {de: 'Das Emblem geht in Graves mit Kayle.', en: 'The emblem goes into Graves with Kayle.'}}, into: [{n: 'Graves', slug: 'tftf-mx5saobl', u: 'Graves'}]},
      {opener: {name: {de: 'Wunderkind-Emblem', en: 'Prodigy Emblem'}, units: ['Malzahar', 'Amumu'], items: {Malzahar: ['Prodigy Emblem']},
        txt: {de: 'Malzahar und Amumu auf 3 Sterne.', en: '3-star Malzahar and Amumu.'}}, into: [{n: 'Malzahar', slug: 'set-19-malzahar-prodigy', u: 'Malzahar'}]},
      {opener: {name: {de: 'Beach-Pop-Emblem', en: 'Beach Pop Emblem'}, units: ['Vladimir'], items: {Vladimir: ['Beach Pop Emblem']},
        txt: {de: '7 Beach Pop mit Vladimir.', en: '7 Beach Pop with Vladimir.'}}, into: [{n: {de: '7 Beach Pop mit Vladimir', en: '7 Beach Pop with Vladimir'}, slug: 'set-19-beach-pop', u: 'Vladimir'}]},
      {opener: {name: {de: 'Prismatisches Ticket oder Pandoras Bank', en: "Prismatic Ticket or Pandora's Bench"}, augs: ['Prismatic Ticket', "Pandora's Bench"],
        txt: {de: 'Neeko 3 vor Ziggs 3.', en: 'Neeko 3 > Ziggs 3.'}}, into: [{n: {de: 'Neeko 3 Sterne', en: '3-star Neeko'}, slug: 'set-19-k-da', u: 'Neeko'}, {n: {de: 'Ziggs 3 Sterne', en: '3-star Ziggs'}, slug: 'set-19-hyperpop', u: 'Ziggs'}]},
      {opener: {name: {de: 'Star-Macht', en: 'Star Power'}, augs: ['Star Power'], txt: {de: 'Ab in die Neeko-3-Comp.', en: 'Straight into the Neeko 3 comp.'}}, into: [{n: {de: 'Neeko 3 Sterne', en: '3-star Neeko'}, slug: 'set-19-k-da', u: 'Neeko'}]},
      {opener: {name: {de: 'Hyperroll.exe', en: 'Hyperroll.exe'}, augs: ['Hyperroll.exe'], txt: {de: 'Ziggs auf 3 Sterne.', en: '3-star Ziggs.'}}, into: [{n: {de: 'Ziggs 3 Sterne', en: '3-star Ziggs'}, slug: 'set-19-hyperpop', u: 'Ziggs'}]},
      {opener: {name: {de: 'Versprochener Schutz', en: 'Promised Protection'}, augs: ['Promised Protection'], txt: {de: 'Spielt er mit Aurora.', en: 'He plays it with Aurora.'}}, into: [{n: 'Aurora', slug: 'set-19-backstage-access', u: 'Aurora'}]}
    ],
    picks: [
      {h: {de: 'Sologesangs Standard-Comps, wenn du keine Richtung hast', en: 'Sologesang\'s default comps when you have no direction'},
        steps: [{u: ['Vayne']}, {u: ['Jax'], s: 3}, {u: ['Kayle']}, {u: ['Ahri']}, {u: ['Qiyana'], s: 3}],
        txt: {de: 'Auch für alle, die eine Comp forcen wollen.', en: 'Also for everyone who wants to force one comp.'}},
      {h: {de: 'Wann Sologesang in TFT rerollt', en: 'When Sologesang rerolls in TFT'},
        steps: [{u: ['Neeko'], s: 3}, {u: ['Ziggs'], s: 3}, {u: ['Jax'], s: 3}, {u: ['Qiyana'], s: 3}, {u: ['Ashe'], s: 3}, {u: ['Viego', 'Briar'], s: 3}],
        txt: {de: 'Nur wenn du viele Kopien, Reroll-Augments oder den passenden Encounter hast. Und ab und zu darf es auch mal ein Spaß-Augment oder etwas Neues sein.', en: 'Only with lots of copies, reroll augments or the fitting encounter. And from time to time it\'s fine to pick a fun augment or try something new.'}}
    ]
  },
  // Brosephs Vegas-Open-Coaching (19.1c): seine Tabelle (Tier | Klasse | Comp | Spot | erstes Karussell) – Spot = Opener, aus dem er die Comp spielt.
  // t = Kapitel im Video. Nur Tabelle + Kapitel übernommen.
  {
    id: 'broseph-patch-19-1c', slug: 'patch-19-1c-vegas-comps', set: 19, patch: '19.1c', date: '2026-12-10',
    pro: 'broseph', title: {de: 'TFT Comps für Patch 19.1c (Vegas Open)', en: 'TFT comps for patch 19.1c (Vegas Open)'},
    links: [['YouTube', 'https://www.youtube.com/watch?v=Q33nxhqOZyw']],
    video: {id: 'Q33nxhqOZyw', img: 'assets/img/flowcharts/broseph-patch-19-1c.webp', title: 'The Comps Everyone Will Be Playing at Vegas'},
    sum: {
      de: ['So ist er die Vegas Open angegangen: 8 Comps im A-Tier – fünf 4-Cost-Comps, zwei Seraphine-Comps und Bodyguard Jax.',
        '4-Cost-Carrys: Vayne mit Trickshots oder Graves, Kayle, Aurora, Ahri mit Alune und Jhin.',
        'Erstes Karussell: Bogen für Vayne und Kayle, Träne für Aurora, Hyperpop und K/DA, Shojin für Jax.',
        'Qiyana und die Amumu-Comps stehen bei ihm in B und C – Malzahar- und Trickshot-Amumu in B, Slayer- und Senna-Amumu in C.'],
      en: ['This is how he approached the Vegas Open: 8 comps in A-tier – five 4-cost comps, two Seraphine comps and Bodyguard Jax.',
        '4-cost carries: Vayne with Trickshots or Graves, Kayle, Aurora, Ahri with Alune and Jhin.',
        'First carousel: Bow for Vayne and Kayle, Tear for Aurora, Hyperpop and K/DA, Shojin for Jax.',
        'Qiyana and the Amumu comps sit in B and C for him – Malzahar and Trickshot Amumu in B, Slayer and Senna Amumu in C.']
    },
    flows: [
      {opener: {name: {de: 'Trickshot-Opener', en: 'Trickshot opener'}, t: 40, units: ['Draven', 'Gnar', "Kai'Sa"], items: {Gnar: ['Recurve Bow']},
        txt: {de: 'Erstes Karussell: Bogen. Geht in Vayne mit Trickshots oder Graves.', en: 'First carousel: Bow. Goes into Vayne with Trickshots or Graves.'}}, into: ['vayne']},
      {opener: {name: {de: 'Swiftstriker oder Pentakill', en: 'Swiftstriker or Pentakill'}, t: 364, units: ['Ziggs', 'Gnar', 'Olaf'], items: {Ziggs: ['Recurve Bow']},
        txt: {de: 'Erstes Karussell: Bogen. Geht in Kayle mit Locke.', en: 'First carousel: Bow. Goes into Kayle with Locke.'}}, into: ['kayle']},
      {opener: {name: {de: 'AP-Caster-Items', en: 'AP caster items'}, t: 658, units: ['Lux', 'Evelynn'], items: {Lux: ['Tear Of The Goddess']},
        txt: {de: 'AP-Caster-Items auf Swiftstriker, Lux oder Evelynn. Erstes Karussell: Träne. Geht in Aurora mit Locke.', en: 'AP caster items on Swiftstriker, Lux or Evelynn. First carousel: Tear. Goes into Aurora with Locke.'}}, into: ['aurora']},
      {opener: {name: {de: 'Tempo mit AP-Caster', en: 'Tempo with an AP caster'}, t: 1455, units: ['Lux', 'Ziggs'],
        txt: {de: 'Tempo mit einem AP-Caster wie Lux oder Swiftstriker – geht in Ahri mit Alune.', en: 'Tempo with an AP caster like Lux or Swiftstriker – goes into Ahri with Alune.'}}, into: ['ahri']},
      {opener: {name: {de: 'Nasus und Trickshot', en: 'Nasus and Trickshot'}, t: 1668, units: ['Nasus', 'Draven', 'Gnar'],
        txt: {de: 'Nasus plus Trickshot – geht in Jhin.', en: 'Nasus plus Trickshot – goes into Jhin.'}}, into: ['jhin']},
      {opener: {name: {de: 'Ziggs 2 Sterne auf 2-1', en: '2-star Ziggs at 2-1'}, t: 2046, units: ['Ziggs', 'Kobuko'], items: {Ziggs: ['Tear Of The Goddess']},
        txt: {de: 'Erstes Karussell: Träne. Geht in Hyperpop-Seraphine.', en: 'First carousel: Tear. Goes into Hyperpop Seraphine.'}}, into: ['sera']},
      {opener: {name: {de: 'K/DA-Kopien und Econ-Augment', en: 'K/DA copies and an econ augment'}, t: 2360, units: ['Neeko', 'Lillia', 'Gragas'], items: {Neeko: ['Tear Of The Goddess']},
        txt: {de: 'K/DA-Kopien plus Econ-Augment. Erstes Karussell: Träne. Geht in K/DA-Seraphine.', en: 'K/DA copies plus an econ augment. First carousel: Tear. Goes into K/DA Seraphine.'}}, into: ['kda']},
      {opener: {name: {de: 'Jax mit Komponenten', en: 'Jax with components'}, t: 1906, units: ['Jax'], items: {Jax: ['Spear of Shojin']},
        txt: {de: 'Jax plus Komponenten oder eine geplante Lose-Streak. Erstes Karussell: Shojin. Geht in Bodyguard Jax.', en: 'Jax plus components or a calculated lose streak. First carousel: Shojin. Goes into Bodyguard Jax.'}}, into: ['jax']},
      {opener: {name: {de: 'Qiyana-Kopie oder 3 True Damage', en: 'Qiyana copy or 3 True Damage'}, t: 2750, units: ['Qiyana', 'Kennen', 'Senna'],
        txt: {de: 'Eine Qiyana-Kopie plus Komponenten oder 3 True Damage – geht in Qiyana mit Gragas.', en: 'A Qiyana copy plus components or 3 True Damage – goes into Qiyana with Gragas.'}}, into: ['qiyana']},
      {opener: {name: {de: 'Amumu-Boxen', en: 'Amumu boxes'}, t: 3008, units: ['Amumu', 'Malzahar', 'Viego', 'Senna'],
        txt: {de: 'Malzahar-Box mit AP, Trickshot-Box mit Slam, Viego-Box mit Slam oder 3 True Damage mit Senna-Box – je nachdem, welche Amumu-Comp es wird.', en: 'Malzahar box with AP, Trickshot box with slams, Viego box with slams or 3 True Damage with a Senna box – depending on which Amumu comp it becomes.'}},
        into: ['malzamumu', 'tsamumu', 'slayeramumu', 'sennaamumu']}
    ],
    compTL: {
      txt: {de: 'Seine Tabelle aus dem Video. Ein Klick öffnet die Comp bei uns.', en: 'His table from the video. One click opens the comp on our site.'},
      A: [{k: 'vayne', n: {de: 'Vayne Trickshots / Graves', en: 'Vayne Trickshots / Graves'}, u: 'Vayne', slug: 'set-19-ad-juggs-vayne', how: '4-Cost'},
        {k: 'kayle', n: 'Kayle Locke', u: 'Kayle', slug: 'tftf-mxg6q7rf', how: '4-Cost'},
        {k: 'aurora', n: 'Aurora Locke', u: 'Aurora', slug: 'set-19-backstage-access', how: '4-Cost'},
        {k: 'ahri', n: 'Ahri Alune', u: 'Ahri', slug: 'tftf-mx7ju0jh', how: '4-Cost'},
        {k: 'jhin', n: 'Jhin', u: 'Jhin', slug: 'set-19-jazz-jhin-flex', how: '4-Cost'},
        {k: 'sera', n: 'Hyperpop Seraphine', u: 'Seraphine', slug: 'set-19-hyperpop', how: 'Hybrid'},
        {k: 'kda', n: 'K/DA Seraphine', u: 'Seraphine', slug: 'set-19-k-da-seraphine', how: 'Hybrid'},
        {k: 'jax', n: 'Bodyguard Jax', u: 'Jax', slug: 'set-19-jaxdd', how: '2-Cost'}],
      B: [{k: 'qiyana', n: 'Qiyana Gragas', u: 'Qiyana', slug: 'tftf-mx933hae', how: '2-Cost'},
        {k: 'malzamumu', n: {de: 'Malzahar-Amumu', en: 'Malzahar Amumu'}, u: 'Amumu', slug: 'set-19-malzahar-prodigy', how: '3-Cost'},
        {k: 'tsamumu', n: {de: 'Trickshot-Amumu', en: 'Trickshot Amumu'}, u: 'Amumu', how: '3-Cost'}],
      C: [{k: 'slayeramumu', n: {de: 'Slayer-Amumu', en: 'Slayer Amumu'}, u: 'Amumu', slug: 'set-19-slayer-viego', how: '3-Cost'},
        {k: 'sennaamumu', n: {de: 'Senna-Amumu', en: 'Senna Amumu'}, u: 'Amumu', slug: 'set-19-senna-steel', how: '3-Cost'}]
    }
  },
  // Sologesangs Gameplan 19.1b (Google Doc) + seine Comp-Tierlist (MetaTFT Pro-Comps) – kein Video: img = Vorschaubild, keine Zeitmarken.
  // compTL: k = Schlüssel (Opener-Pfeile „into“), slug = Comp aus unserer Tierlist, u = Champion fürs Bild, how = Level-Plan, diff = easy/medium/hard
  // picks: Blöcke mit Units und Sternen ohne Reihenfolge-Pfeile. into darf auch {n, slug, u} sein (Ziel ohne Tierlist-Eintrag des Pros).
  {
    id: 'sologesang-set19-gameplan', slug: 'set-19-gameplan', set: 19, patch: '19.1b', date: '2026-12-07',
    pro: 'sologesang', title: {de: 'TFT Gameplan für Patch 19.1b', en: 'TFT game plan for patch 19.1b'},
    lead: {de: 'Sologesangs TFT Gameplan für Patch 19.1b: wie er bis 2-1 seine Comp wählt, seine besten Opener und seine Comp-Tierlist.',
      en: 'Sologesang\'s TFT game plan for patch 19.1b: how he picks his comp until 2-1, his best openers and his comp tierlist.'},
    links: [['Google Docs', 'https://docs.google.com/document/d/1qr_6y5-GVQy36byBJdOaTibH_gdS7luE7H4zVPMfirQ/edit'], ['MetaTFT', 'https://www.metatft.com/pro-comps']],
    img: 'assets/img/flowcharts/sologesang-set19-gameplan.webp',
    stand: {de: '10. bei den Worlds in Set 14, regelmäßig Rang 1 in EUW', en: '10th at Worlds in set 14, regularly rank 1 in EUW'},
    sum: {
      de: ['Bis 2-1 entscheidet er in dieser Reihenfolge: Item-Komponenten, Units, Augment, ob du contested bist, Encounter.',
        'Ohne klare Richtung spielt er Ahri, Vayne, Jinx bzw. Yuumi oder Neeko 3 – auch für alle, die eine Comp forcen wollen.',
        'S-Tier sind für ihn Ahri, Vayne, Neeko-Reroll und die beiden Fast-9-Comps mit Zeri.',
        'Reroll nur mit vielen Kopien, Reroll-Augments oder passendem Encounter: Neeko, Ziggs, Qiyana, Jax oder Viego mit Briar.'],
      en: ['Until 2-1 he decides in this order: item components, units, augment, whether you are contested, encounter.',
        'Without a clear direction he plays Ahri, Vayne, Jinx or Yuumi, or Neeko 3 – also for everyone who wants to force one comp.',
        'S-tier for him: Ahri, Vayne, Neeko reroll and both fast 9 comps with Zeri.',
        'Reroll only with lots of copies, reroll augments or a fitting encounter: Neeko, Ziggs, Qiyana, Jax or Viego with Briar.']
    },
    plan: {h: {de: 'So wählt Sologesang seine TFT Comp bis 2-1', en: 'How Sologesang picks his TFT comp until 2-1'}, steps: [
      {stage: {de: 'Item-Komponenten', en: 'Item components'}, txt: {de: 'Offensive Komponenten zeigen dir, welche Comps du ansteuern kannst. Tank-Items passen in jede Comp.', en: 'Offensive components show you which comps you can angle. Tank items fit any comp.'}},
      {stage: {de: 'Units', en: 'Units'}, txt: {de: 'Halte Paare und bleib ausgeglichen: ein paar Schadensdealer, ein paar Tanks.', en: 'Hold pairs and keep it balanced: some damage dealers, some tanks.'}},
      {stage: {de: 'Augment', en: 'Augment'}, txt: {de: 'Lose-Streak: Econ- oder skalierendes Combat-Augment. Win-Streak: Item- oder Econ-Augment – in Stage 2 kein Combat-Augment.', en: 'Lose streak: economy or scaling combat augment. Win streak: item or economy augment – no combat augment in stage 2.'}},
      {stage: {de: 'Contested?', en: 'Contested?'}, txt: {de: 'Reroll-Comp contested: nimm lieber eine andere offene Linie. 4-Cost-Carry auf Level 8 contested: kein Problem – außer zu dritt. Dann entweder ein weiteres Econ-Augment und früher all-in als die anderen beiden oder ein volles Combat-Augment, um mit 1-Sterne-Kopien stabil zu sein.',
        en: 'Reroll comp contested: rather go another open line. 4-cost carry level 8 comp contested: fine – unless three-way contested. Then either pick another economy augment to go all-in earlier than the other two or a full combat augment to be stable on 1-star copies.'}},
      {stage: {de: 'Encounter', en: 'Encounter'}, txt: {de: 'Komponenten-Ambosse machen Reroll-Comps leichter, viel Gold macht Fast 9 mit Legendaries leichter.', en: 'Component anvils make reroll comps easier, lots of gold makes fast 9 legendaries easier.'}}
    ]},
    flows: [
      {opener: {name: {de: 'Pestjuwel', en: 'Blighting Jewel'}, units: ['Seraphine'], items: {Seraphine: ['Blighting Jewel']},
        txt: {de: 'Sein stärkster Opener: Seraphine auf 3 Sterne in der Neeko-3- oder Ziggs-3-Comp.', en: 'His strongest opener: 3-star Seraphine in the Neeko 3 or Ziggs 3 comp.'}}, into: ['neeko', 'ziggs']},
      {opener: {name: {de: 'Dämmerkern', en: 'Dawncore'}, units: ['Jax', 'Ahri'], items: {Jax: ['Dawncore']},
        txt: {de: 'Mit Dämmerkern geht er auf Jax 3 Sterne oder in die Ahri-Comp.', en: 'With Dawncore he goes 3-star Jax or the Ahri comp.'}}, into: ['jax', 'ahri']},
      {opener: {name: {de: 'Dämmerung von Silbersee', en: 'Silvermere Dawn'}, units: ['Senna'], items: {Senna: ['Silvermere Dawn']},
        txt: {de: 'Mit Silbersee spielt er Senna auf 3 Sterne.', en: 'With Silvermere he plays 3-star Senna.'}}, into: [{n: {de: 'Senna 3 Sterne', en: '3-star Senna'}, slug: 'set-19-senna-steel', u: 'Senna'}]},
      {opener: {name: {de: 'Win-Streak AD', en: 'Win streak AD'}, units: ['Zeri', 'Vayne', 'Jinx', 'Jhin'],
        txt: {de: 'Level 9: Zeri. Level 8: Vayne vor Jinx vor Jhin – für Jhin brauchst du einen Classical-Start, um Thresh freizuschalten.', en: 'Level 9: Zeri. Level 8: Vayne > Jinx > Jhin – Jhin needs a Classical start to unlock Thresh.'}}, into: ['zerimundo', 'vayne', 'jinx', 'jhin']},
      {opener: {name: {de: 'Win-Streak AP', en: 'Win streak AP'}, units: ['Vladimir', 'Ahri', 'Yuumi', 'Kayle', 'Aurora'],
        txt: {de: 'Level 9: Vladimir. Level 8: Ahri vor Yuumi vor Kayle vor Aurora.', en: 'Level 9: Vladimir. Level 8: Ahri > Yuumi > Kayle > Aurora.'}}, into: ['zerivlad', 'ahri', 'jinx', 'kayle', 'aurora']},
      {opener: {name: {de: 'Lose-Streak', en: 'Lose streak'}, units: ['Vayne', 'Ahri'],
        txt: {de: 'AD: Vayne. AP: Ahri.', en: 'AD: Vayne. AP: Ahri.'}}, into: ['vayne', 'ahri']},
      {opener: {name: {de: 'Schnellschläger-Emblem', en: 'Swiftstriker Emblem'}, units: ['Graves', 'Kayle'], items: {Graves: ['Swiftstriker Emblem']},
        txt: {de: 'Das Emblem geht in Graves mit Kayle.', en: 'The emblem goes into Graves with Kayle.'}}, into: ['graves']},
      {opener: {name: {de: 'Wunderkind-Emblem', en: 'Prodigy Emblem'}, units: ['Malzahar', 'Amumu'], items: {Malzahar: ['Prodigy Emblem']},
        txt: {de: 'Malzahar und Amumu auf 3 Sterne.', en: '3-star Malzahar and Amumu.'}}, into: ['malzahar']},
      {opener: {name: {de: 'Beach-Pop-Emblem', en: 'Beach Pop Emblem'}, units: ['Vladimir'], items: {Vladimir: ['Beach Pop Emblem']},
        txt: {de: '7 Beach Pop mit Vladimir.', en: '7 Beach Pop with Vladimir.'}}, into: [{n: {de: '7 Beach Pop mit Vladimir', en: '7 Beach Pop with Vladimir'}, slug: 'set-19-beach-pop', u: 'Vladimir'}]},
      {opener: {name: {de: 'Prismatisches Ticket oder Pandoras Bank', en: "Prismatic Ticket or Pandora's Bench"}, augs: ['Prismatic Ticket', "Pandora's Bench"],
        txt: {de: 'Neeko 3 vor Ziggs 3.', en: 'Neeko 3 > Ziggs 3.'}}, into: ['neeko', 'ziggs']},
      {opener: {name: {de: 'Star-Macht', en: 'Star Power'}, augs: ['Star Power'], txt: {de: 'Ab in die Neeko-3-Comp.', en: 'Straight into the Neeko 3 comp.'}}, into: ['neeko']},
      {opener: {name: {de: 'Hyperroll.exe', en: 'Hyperroll.exe'}, augs: ['Hyperroll.exe'], txt: {de: 'Ziggs auf 3 Sterne.', en: '3-star Ziggs.'}}, into: ['ziggs']},
      {opener: {name: {de: 'Versprochener Schutz', en: 'Promised Protection'}, augs: ['Promised Protection'], txt: {de: 'Spielt er mit Aurora.', en: 'He plays it with Aurora.'}}, into: ['aurora']}
    ],
    compTL: {
      txt: {de: 'Dieselben Comps wie in unserer Tierlist, nur von Sologesang bewertet. Ein Klick öffnet die Comp bei uns.', en: 'The same comps as in our tierlist, rated by Sologesang. One click opens the comp on our site.'},
      S: [{k: 'ahri', n: 'Ahri', u: 'Ahri', slug: 'tftf-mx7ju0jh', how: 'Fast 8', diff: 'easy'},
        {k: 'vayne', n: 'Vayne', u: 'Vayne', slug: 'set-19-ad-juggs-vayne', how: 'Fast 8', diff: 'easy'},
        {k: 'neeko', n: 'Neeko K/DA', u: 'Neeko', slug: 'set-19-k-da', how: {de: 'Reroll Level 5 & 6', en: 'Reroll level 5 & 6'}, diff: 'easy'},
        {k: 'zerivlad', n: 'Vladimir & Zeri', u: 'Zeri', slug: 'set-19-vlad-romance', how: 'Fast 9', diff: 'hard'},
        {k: 'zerimundo', n: 'Zeri & Mundo', u: 'Dr. Mundo', slug: 'tftf-mwp4v57s', how: 'Fast 9', diff: 'hard'}],
      A: [{k: 'aurora', n: 'Aurora', u: 'Aurora', slug: 'set-19-backstage-access', how: 'Fast 8', diff: 'medium'},
        {k: 'kayle', n: 'Kayle', u: 'Kayle', slug: 'set-19-pentakill', how: 'Fast 8', diff: 'easy'},
        {k: 'graves', n: 'Graves', u: 'Graves', slug: 'tftf-mx5saobl', how: 'Fast 8', diff: 'hard'},
        {k: 'jhin', n: 'Jhin Classical', u: 'Jhin', slug: 'set-19-jazz-jhin-flex', how: 'Fast 8', diff: 'easy'},
        {k: 'jinx', n: {de: 'Jinx oder Yuumi (Jazz)', en: 'Jinx or Yuumi (Jazz)'}, u: 'Jinx', slug: 'set-19-jazz-jinx', how: 'Fast 8', diff: 'easy'},
        {k: 'ziggs', n: 'Ziggs Hyperpop', u: 'Ziggs', slug: 'set-19-hyperpop', how: {de: 'Reroll Level 5 & 6', en: 'Reroll level 5 & 6'}, diff: 'easy'},
        {k: 'renekton', n: 'Renekton Lifeguard on Duty', u: 'Renekton', slug: 'set-19-lifeguard-on-duty-renekton', how: {de: 'Reroll Level 6', en: 'Reroll level 6'}, diff: 'easy'}],
      B: [{k: 'qiyana', n: 'Qiyana', u: 'Qiyana', slug: 'set-19-samira-qiyana', how: {de: 'Reroll Level 6', en: 'Reroll level 6'}, diff: 'easy'},
        {k: 'jax', n: 'Jax Bodyguards', u: 'Jax', slug: 'set-19-jaxdd', how: {de: 'Reroll Level 6', en: 'Reroll level 6'}, diff: 'easy'},
        {k: 'malzahar', n: 'Malzahar', u: 'Malzahar', slug: 'set-19-malzahar-prodigy', how: {de: 'Reroll Level 7 oder Level 9 für Baron', en: 'Reroll level 7 or level 9 for Baron'}, diff: 'medium'},
        {k: 'jinxis', n: 'Jinx Ionic Spark', u: 'Jinx', slug: 'set-19-ionic-spark', how: 'Fast 8', diff: 'easy'},
        {k: 'viego', n: 'Viego', u: 'Viego', slug: 'set-19-slayer-viego', how: {de: 'Reroll Level 7', en: 'Reroll level 7'}, diff: 'medium'},
        {k: 'ashe', n: 'Ashe', u: 'Ashe', how: {de: 'Reroll Level 6', en: 'Reroll level 6'}, diff: 'medium'},
        {k: 'diego', n: 'Draven & Viego', u: 'Draven', slug: 'set-19-diego', how: {de: 'Reroll Level 7', en: 'Reroll level 7'}, diff: 'medium'},
        {k: 'xayah', n: 'Xayah Gu Feng', u: 'Xayah', slug: 'set-19-gu-feng', how: 'Fast 8', diff: 'medium'},
        {k: 'sett', n: 'Sett Punch Line', u: 'Sett', slug: 'set-19-punch-line-sett', how: {de: 'Reroll Level 5', en: 'Reroll level 5'}, diff: 'easy'}],
      C: [{k: 'kaisa', n: "Kai'Sa K/DA", u: "Kai'Sa", slug: 'set-19-k-da-eve-kai-sa', how: {de: 'Reroll Level 7', en: 'Reroll level 7'}, diff: 'easy'},
        {k: 'bard', n: 'Bard', u: 'Bard', slug: 'set-19-sad-sax', how: {de: 'Reroll Level 7', en: 'Reroll level 7'}, diff: 'medium'},
        {k: 'ezreal', n: 'Ezreal Encore', u: 'Ezreal', slug: 'set-19-encore-ezreal', how: {de: 'Reroll Level 6', en: 'Reroll level 6'}, diff: 'easy'},
        {k: 'aphelios', n: 'Aphelios Heartsteel', u: 'Aphelios', slug: 'set-19-heartsteel', how: 'Level 9', diff: 'medium'},
        {k: 'olaf', n: 'Olaf Axe Crescendo', u: 'Olaf', slug: 'set-19-axe-crescendo-olaf', how: {de: 'Reroll Level 5', en: 'Reroll level 5'}, diff: 'easy'}],
      D: [{k: 'kayn', n: 'Kayn Early Learnings', u: 'Kayn', slug: 'set-19-kaynarina', how: {de: 'Reroll Level 5', en: 'Reroll level 5'}, diff: 'easy'},
        {k: 'gnar', n: 'Gnar Juggernaut', u: 'Gnar', how: {de: 'Reroll Level 5', en: 'Reroll level 5'}, diff: 'easy'}]
    },
    picks: [
      {h: {de: 'Sologesangs Standard-Comps, wenn du keine Richtung hast', en: 'Sologesang\'s default comps when you have no direction'},
        steps: [{u: ['Ahri']}, {u: ['Vayne']}, {u: ['Jinx', 'Yuumi']}, {u: ['Neeko'], s: 3}],
        txt: {de: 'Auch für alle, die eine Comp forcen wollen. Jinx oder Yuumi als Carry ist dieselbe Comp.', en: 'Also for everyone who wants to force one comp. Jinx or Yuumi as carry is the same comp.'}},
      {h: {de: 'Wann Sologesang in TFT rerollt', en: 'When Sologesang rerolls in TFT'},
        steps: [{u: ['Neeko'], s: 3}, {u: ['Ziggs'], s: 3}, {u: ['Qiyana'], s: 3}, {u: ['Jax'], s: 3}, {u: ['Viego', 'Briar'], s: 3}],
        txt: {de: 'Nur wenn du viele Kopien, Reroll-Augments oder den passenden Encounter hast. Und ab und zu darf es auch mal ein Spaß-Augment oder etwas Neues sein.', en: 'Only with lots of copies, reroll augments or the fitting encounter. And from time to time it\'s fine to pick a fun augment or try something new.'}}
    ]
  },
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

// TFTClimb Artifact Flowchart (/flowcharts/tft-artifact-flowchart): CrazYSlayts Artefakte je Patch, neuester zuerst. Vorschau unter dem Item-Holder Flowchart.
// rows: it = Artefakt (englischer Name), u = Träger (optional), list = Comp-Slugs aus unserer Tierlist oder {s, top} (top = Marke, z. B. „Am besten“), txt = kurze Erklärung
window.TFT_ARTIFACT_FC = [
  {
    id: 'crazyslayt-artifacts-19-2b', set: 19, patch: '19.2b', date: '2026-12-28',
    txt: {de: 'Artefakte sind gerade OP: Kann ich auf 2-1 eines nehmen, nehme ich es immer. Hier steht, in welche Comp ich mit welchem Artefakt gehe.', en: 'Artifacts are OP right now: if I can take one at 2-1, I always take it. Here is which comp I go into with which artifact.'},
    rows: [
      {it: 'Statikk Shiv', u: ['Kayle'], list: [{s: 'tftf-mxg6q7rf', top: {de: 'Am besten', en: 'Best'}}], txt: {de: 'Das beste Artefakt für Kayle.', en: 'The best artifact for Kayle.'}},
      {it: "Wit's End", u: ['Kayle'], list: ['tftf-mxg6q7rf'], txt: {de: 'Gut in Kayle.', en: 'Good in Kayle.'}},
      {it: 'Flickerblades', u: ['Kayle'], list: ['tftf-mxg6q7rf'], txt: {de: 'Okay für Kayle – Statikk Shiv ist besser.', en: 'Okay for Kayle – Statikk Shiv is better.'}},
      {it: 'Blighting Jewel', u: ['Seraphine'], list: ['set-19-jaxdd'], txt: {de: 'Gut für Seraphine – deshalb spiele ich damit Jax Sera.', en: 'Good for Seraphine – that is why I play Jax Sera with it.'}},
      {it: 'Dawncore', list: ['set-19-jaxdd'], txt: {de: 'Damit spiele ich Jax.', en: 'With this I play Jax.'}},
      {it: 'Lich Bane', list: ['set-19-jaxdd'], txt: {de: 'Damit spiele ich Jax.', en: 'With this I play Jax.'}},
      {it: 'Lightshield Crest', list: ['set-19-jaxdd'], txt: {de: 'Damit spiele ich Jax.', en: 'With this I play Jax.'}},
      {it: 'Mittens', u: ['Qiyana'], list: ['tftf-mx933hae'], txt: {de: 'Mittens geht in Qiyana.', en: 'Mittens goes into Qiyana.'}},
      {it: "Gambler's Blade", u: ["Kai'Sa"], list: ['set-19-draven-kai-sa'], txt: {de: "Auf Kai'Sa, so gut es geht.", en: "On Kai'Sa whenever you can."}},
      {it: 'Titanic Hydra', u: ["Kai'Sa", 'Graves'], list: ['set-19-draven-kai-sa', 'tftf-mx9infwj'], txt: {de: "Gut auf Kai'Sa oder Graves.", en: "Good on Kai'Sa or Graves."}},
      {it: 'Hellfire Hatchet', u: ['Graves'], list: ['tftf-mx9infwj'], txt: {de: 'Gehört auf Graves.', en: 'Goes on Graves.'}},
      {it: 'Silvermere Dawn', u: ['Senna', 'Draven', 'Graves'], list: [{s: 'set-19-senna-steel', top: {de: 'Sehr stark', en: 'Very strong'}}, {s: 'set-19-draven-kai-sa', top: {de: 'Auf Draven', en: 'On Draven'}}, {s: 'tftf-mx9infwj', top: {de: 'Okay auf Graves', en: 'Okay on Graves'}}], txt: {de: 'Sehr stark in Senna-Reroll. Sonst auf Draven in Draven Kai’Sa, auf Graves ist es okay.', en: 'Very strong in Senna reroll. Otherwise on Draven in Draven Kai\'Sa – on Graves it is okay.'}},
      {it: 'Gold Collector', list: ['tftf-mx933hae', 'set-19-jazz-jinx', 'set-19-ad-juggs-vayne', 'tftf-mx9infwj'], txt: {de: 'Qiyana mag Gold Collector. Mit direktem IE-Slam geht es außerdem in Jinx oder Vayne.', en: 'Qiyana likes Gold Collector. With a direct IE slam it also goes into Jinx or Vayne.'}},
      {it: 'Horizon Focus', list: ['set-19-backstage-access'], txt: {de: 'Damit spiele ich die Aurora-Comp.', en: 'With this I play the Aurora comp.'}}
    ]
  }
];