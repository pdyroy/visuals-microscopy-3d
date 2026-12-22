# Jedes Photon

Ein 3D-Buch über das Licht im Mikroskop, auf Deutsch. 19 Kapitel von der Linse über Köhler, Abbe und Phasenkontrast
bis zu Konfokal, Zwei Photonen, Lichtblatt und Fluoreszenzlebensdauer. Dinge sind Tusche, nur Licht hat Farbe,
und jede Zeichnung wird aus der Physik in `src/physik.js` berechnet.

## Starten

Kein Bauschritt, keine Installation. ES-Module brauchen aber einen Webserver:

```
python3 -m http.server 8080
```

Dann http://localhost:8080 öffnen. Der Ordner lässt sich unverändert auf jeden statischen Webspace legen, auch auf GitHub Pages.

## Aufbau

- `src/physik.js` Formeln, ohne Browser testbar
- `src/tusche.js`, `src/licht.js`, `src/bauteile.js` Zeichenwerkzeuge
- `src/buch.js`, `src/seite.js`, `src/satz.js`, `src/ui.js`, `src/main.js` Buch, Druckbild, Bedienung
- `src/kapitel/` ein Modul je Kapitel, Anleitung in `KAPITEL.md`
- `tests/` Tests mit `npm test`, Bildschirmfotos mit `node tests/bild.mjs`

## Vorbild

Idee und Format (3D-Buch mit Klappe, Vorhersagefrage und Vorführung) stammen von
[**Every Joule**](https://iamtechartist.com/every-joule/) von **Techartist**. Danke dafür.

Code, Texte und Zeichnungen hier sind neu geschrieben, nichts davon ist aus Every Joule übernommen. Es besteht keine
Verbindung zum Autor, und er hat dieses Projekt nicht geprüft oder empfohlen. Every Joule selbst ist © 2026 Techartist.
Die MIT-Lizenz auf [seiner Lizenzseite](https://iamtechartist.com/license/) gilt für die Downloads unter „Assets“. Every Joule steht
dort nicht (Stand 22. Dezember 2026) und trägt auch in seinem Repository keine offene Lizenz. Die Lizenzen unten gelten nur für dieses Projekt und geben keine Rechte an Every Joule.

## Lizenzen

| Was | Lizenz |
|---|---|
| Programmcode (`src/`, `css/`, `tests/`, `index.html`) | [MIT](LICENSE) |
| Texte, Aufgaben und Zeichnungen des Buchs, auch wo sie in `src/kapitel/` im Code stehen, dazu `KAPITEL.md` und Bilder aus dem Buch | [CC BY 4.0](LICENSE-CONTENT.txt) |
| three.js in `vendor/` | MIT, © three.js authors, siehe `vendor/LICENSE-three.txt` |
| STIX Two und Old Standard TT in `fonts/` | SIL Open Font License 1.1, siehe `fonts/` |

Nennung bei Weiterverwendung der Inhalte, zum Beispiel: „Jedes Photon“ von pdyroy, CC BY 4.0, mit Link auf dieses Repository.
