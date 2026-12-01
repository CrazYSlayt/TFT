// TFTClimb – eigene Kommentare zu Patches (von Hand gepflegt, das Update-Skript überschreibt diese Datei NICHT)
// Pro Patch ein Eintrag: Patch-Nummer → Text. Leerzeilen trennen Absätze.
// Beispiel:
//   '18.5': 'Die Tierlist verschiebt sich Richtung Fae.\n\nMeine Top 3 Comps für den Patch: …',
window.TFT_PATCH_NOTES = {
};

// Feste Patch-Termine, wenn Riot sie bekannt gibt (deutsche Zeit). Ohne Eintrag schätzt die Seite:
// Mittwoch, 4:30 Uhr, zwei Wochen nach dem letzten Patch. Vergangene Termine werden ignoriert.
// Beispiel:  '18.5': '2026-10-21 04:30',  oder mit Zeitfenster  '19.1': '2026-12-02 07:00-09:00'  (der Countdown läuft bis zum Anfang)
window.TFT_PATCH_SCHEDULE = {
  '19.1': '2026-12-02 07:00-09:00',   // Ansage 1.12.: Set 19 geht zwischen 7 und 9 Uhr live
};

// Bildausschnitt im Patch-Banner: Wo sitzt das Wichtigste (meist das Gesicht)? 'links% oben%' im Originalbild.
// 0% 0% = ganz oben links, 50% 50% = Mitte. Ohne Eintrag gilt '50% 30%'. Neue Patches einfach ergänzen.
window.TFT_PATCH_FOCUS = {
  '18.5': '42% 14%',   // Azir
  '18.4': '52% 0%',    // Kayle
  '18.3': '60% 12%',   // Akali
  '18.2': '66% 20%',
  '18.1': '50% 25%',
  '17.9': '65% 30%',
  '17.8': '75% 25%',
  '17.7': '68% 22%',
  '17.6': '60% 45%',
  '17.5': '72% 35%',
  '17.4': '60% 22%',
  '17.3': '68% 32%',
  '17.2': '62% 33%',
  '17.1': '50% 40%'
};
