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

## Dank und Lizenzen

Das Format (3D-Buch mit Klappe, Vorhersagefrage und Vorführung) ist angeregt durch
[Every Joule](https://iamtechartist.com/every-joule/) von Techartist. Code, Texte und Zeichnungen hier sind neu
und unabhängig entstanden, es besteht keine Verbindung zum Autor.

- three.js: MIT, siehe `vendor/LICENSE-three.txt`
- STIX Two und Old Standard TT: SIL Open Font License 1.1, siehe `fonts/`
