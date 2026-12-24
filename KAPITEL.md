# Ein Kapitel schreiben

Jedes Kapitel ist ein Modul `src/kapitel/NN-id.js` mit `export default {...}`. Vorbilder: `03-linse.js` und `05-apertur.js`.
Kapitel importieren nur aus `../physik.js`, `../sprache.js` und `../satz.js`, nie aus three.js: Node lädt sie im Test ohne Browser.
Alles aus der 3D-Welt kommt über das Argument `k` von `szene(k, p)`.

## Leitgedanke

- **Dinge sind Tusche, nur Licht hat Farbe.** Keine farbigen Körper. Farbe kommt immer aus einer Wellenlänge `nm`.
- **Die Zeichnung rechnet.** Jede Länge, Helligkeit und Kurve folgt aus `physik.js` und den Reglern. Wird etwas zur Anschauung verzerrt (Maßstab, Zeitlupe, Größe), steht das in `abb` oder `grenze`.
- **Man sieht den Mechanismus**, nicht eine Dekoration daneben. Ein Regler ändert sofort etwas Großes in der Zeichnung.
- Erkennbare, sorgfältig gezeichnete Geräte und Proben. Lieber wenige große Formen als viele kleine.

## Felder

| Feld | Inhalt | Grenze |
|---|---|---|
| `id` | wie in `index.js` | |
| `titel` | Überschrift | 26 Zeichen |
| `text` | Grundidee, für Studienanfänger verständlich, für Fachleute richtig | 260 bis 400 Zeichen |
| `ohneSchild` | nur bei Bedarf: Schilder, die im Text nicht markiert werden, weil das Wort dort etwas anderes meint | |
| `formel`, `formelText` | Kernformel; Bedeutung aller Zeichen | 60 / 150 |
| `begriffe` | genau drei Paare `[wort, erklärung]` | je 95 |
| `grenze` | wo das Modell aufhört, ehrlich und konkret | 130 bis 260 |
| `frage` | `{text, antworten: [3 x {t, richtig?}], warum}`; genau eine richtig, die falschen sind echte verbreitete Irrtümer, Stelle der richtigen wechselt | 125 / je 60 / 220 bis 360 |
| `abb` | Bildunterschrift: was man sieht, was man tun kann | 150 |
| `regler` | 1 bis 3 | Name 20 Zeichen |
| `werte(p, szene)` | 2 bis 3 Messwerte `{name, wert, einheit}` | Name 18 Zeichen |
| `rechnung(p, szene)` | 1 bis 2 Zeilen: die Formel mit eingesetzten Zahlen | je 60 |
| `aufgabe` | `{text, geschafft(p, szene), lob}`; mit den Startwerten nicht gelöst, mit den Reglern lösbar | 110 / – / 170 |
| `demo` | 3 bis 5 Schritte `{text, dauer, p: {regler: ziel}, kamera?}`, je 5 bis 7 s | Text 125 |
| `kamera` | Figurenansicht: `{hoehe, drehung, breite, oben, mitte, zoom}` | |
| `raum` | `'dunkel'`, wenn das Kapitel vom Leuchten lebt | |
| `quellen` | 1 bis 3 `{titel, url}`, nur geprüfte Adressen | |
| `szene(k, p)` | baut die Zeichnung, gibt `{neu(p, id), bild(t, dt, p), laufend?}` zurück | |

Regler: `{id, name, min, max, schritt, wert, einheit, stellen?, log?, art: 'spektrum'?, format?(v)}` oder `{id, name, art: 'wahl', wahl: [[wert, text], ...], wert}`.
Auswahl mit höchstens vier kurzen Texten.

Auszeichnung in allen Texten: `*kursiv*` für Formelzeichen, `**fett**`, `tief_gestellt_`, `hoch^gestellt^`, Brüche `[[a|b]]`. Zeichen wie `*` oder `_` sonst mit `\` schützen.

**Sprache:** Deutsch, du-Form, kurze Sätze, aktive Verben, Dezimalkomma (nutze `fest()` und `zahl()`), Leerzeichen vor Einheiten und %.
Keine Gedankenstriche (weder – noch —), Bereiche mit "bis". Minuszeichen ist `−` (U+2212), Malzeichen `·` und `×`.
Keine Ausrufezeichen, keine Werbesprache, keine rhetorischen Fragen im Fließtext.

## Zwei Sprachen

Deutsch ist die Urfassung. Jeder feste Text steht ein zweites Mal im Block `en: {...}` desselben Kapitels, direkt vor `szene`:
`{ titel, text, formel?, formelText, begriffe, grenze, frage: { text, antworten: [3 Texte], warum }, abb, regler: { id: { name, einheit?, wahl?: { wert: text } } }, aufgabe: { text, lob }, demo: [Text je Schritt], quellen?: [Titel] }`.
Alles, was berechnet oder in der Szene gezeichnet wird (`werte`, `rechnung`, `format`, `k.schild`, `fillText` auf Karten), ruft `sag('deutsch', 'english')` aus `../sprache.js` auf.
`sag` nie beim Laden des Moduls aufrufen, nur in Funktionen, sonst bleibt die Sprache stehen. Konstante Tabellen halten Paare: `['Luft', 'Air']`, gelesen mit `sag(...NAME[x])`.
Zahlen immer mit `fest()` und `zahl()`: sie schreiben 1,5 oder 1.5. In Zeichenketten mit fest eingetragener Dezimalzahl auch `sag`.
Für Englisch gelten dieselben Längen. Britische Schreibweise (colour, centre, fibre), Anrede "you", kurze Sätze, keine Gedankenstriche, Dezimalpunkt, "20×" statt "20-fach".
Fachwörter wie in Lehrbüchern: numerical aperture, back focal plane, cover glass, tube lens, condenser, working distance, optical sectioning, light sheet, fluorescence lifetime.
`node tests/sprache.mjs [id ...]` sammelt im Browser alle Schilder und Kartentexte der englischen Fassung und meldet deutsche Reste.

## Bühne

1 Einheit = 1 cm im Buch. x nach rechts, y nach oben, z zum Betrachter. Papier ist y = 0.
Nutzbar: **x von −10 bis 10, z von −6 bis 3,5, y von 0 bis 8,5**. Vor z = 4 steht die Bildunterschrift, nichts darf darüber liegen.
Der Betrachter schaut in der Buchansicht **steil von oben (53°)**, in der Figurenansicht flacher (15 bis 35°). Beides muss funktionieren:
optische Achsen deshalb **waagerecht entlang x** auf y = 3 bis 3,6 legen, nichts Wichtiges hinter hohen Körpern verstecken, Diagrammkarten und Schirme nach hinten (z < −1) stellen
und leicht nach hinten kippen (`rotation.x = -0.35`), damit man sie auch von oben lesen kann. Fülle die Breite, eine kleine Figur in der Mitte wirkt verloren.

## Werkzeuge

`k.zeige(obj)` stellt ein Objekt auf die Bühne und gibt es zurück. `k.t` Tusche, `k.l` Licht, `k.b` Bauteile, `k.P` Physik, `k.zufall()` Zufallszahl 0..1, `k.handy`.
Lies `src/tusche.js`, `src/licht.js` und `src/bauteile.js`; über jeder Methode steht, was sie tut, wo der Ursprung liegt und wohin die Achse zeigt.

- `k.t`: `quader, zylinder, kugel, ring, drehkoerper` (mit `bogen`/`offen` aufgeschnitten), `platte, linse, strich, striche, kreis, pfeil, gruppe, koerper`. Optionen `glas: true` (durchsichtig), `ton: 0..1` (dunkler), `px`.
- `k.l`: `strahl, strahlen, buendel, blatt, glut, photonen, schirm, gebirge, karte`. Alle außer `schirm`/`karte` haben `.nm` und `.alpha` zum Ändern, `.setze(...)` für neue Lage.
- `k.b`: `objektiv, laser, lampe, kamera, detektor, spiegel, strahlteiler, filter, iris, lochblende, objekttraeger, zelle, kuevette, fuss, linseAufFuss, schiene, auge, fischlarve, mikroskop`.
- `k.schild(text, ort, {dx, dy, klein, linie, handy})`: Beschriftung mit Bezugslinie. `ort` ist `[x,y,z]`, ein Objekt oder eine Funktion. Höchstens 6, auf dem Handy höchstens 4 (`handy: false` für den Rest). Rückgabe hat `.text` und `.sichtbar`.
- `k.griff(reglerId, ort, {richtung, proEinheit})`: Ziehgriff in der Zeichnung für einen Regler; `richtung` in Bühnenkoordinaten.
- `karte` zeichnet mit Canvas 2D in Pixeln; `stil.tusche/papier/blass` und `stil.licht(nm)` benutzen, Schrift mindestens `B / 22` Pixel, damit man sie in der Buchansicht lesen kann. `neu()` nach Änderungen rufen, nicht jedes Bild.

Durchsichtiges zeichnet in dieser Reihenfolge: Licht (10 bis 16), dann Glas (20 bis 23). Licht in Glas ist also sichtbar.

`neu(p, id)` läuft bei jeder Regleränderung (id = null beim Aufbau) und soll unter 10 ms bleiben. `bild(t, dt, p)` läuft jedes Bild und bewegt nur; es muss auch mit `dt = 0` ein sinnvolles Bild ergeben.
Bei reduzierter Bewegung ruft das Buch `bild` sechs Sekunden in Schritten von 0,1 s vor und hält dann an: Auch dieses Standbild muss die Aussage zeigen.
`laufend: true` lässt Messwerte jedes Bild neu lesen (für Zähler). `werte`, `rechnung` und `geschafft` müssen auch ohne `szene` funktionieren.
Höchstens etwa 160 Zeichenaufrufe (`draws` in der Ausgabe von `tests/bild.mjs`).

## Prüfen

```
node --test "tests/*.test.mjs"
node tests/bild.mjs <id> <zielordner> [--handy|--mittel] [--en] [--dunkel] [--modus=figur] [--setze=regler:wert,regler:wert] [--demo=sekunden] [--klappe] [--text]
```
Das Bild wirklich ansehen: Buchansicht, `--modus=figur`, `--dunkel`, `--handy`, dazu beide Enden der Regler.
