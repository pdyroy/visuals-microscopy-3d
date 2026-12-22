// Dünne Linse: Bildentstehung auf der optischen Bank
import { linse, fest, zahl } from '../physik.js';

const H = 1.5; // Gegenstandshöhe in cm
export default {
  id: 'linse', titel: 'Die Linse',
  text: 'Von jedem Punkt eines Gegenstands gehen Strahlen in alle Richtungen aus. Eine Sammellinse knickt alle Strahlen, die sie trifft, gerade so, dass sie sich wieder in *einem* Punkt treffen. Punkt für Punkt entsteht so ein Bild. Wo es liegt und wie groß es wird, entscheiden nur zwei Längen: der Abstand *g* zum Gegenstand und die Brennweite *f*.',
  formel: '[[1|*f*]] = [[1|*g*]] + [[1|*b*]]     *V* = −[[*b*|*g*]]',
  formelText: '*f* Brennweite, *g* Gegenstandsweite, *b* Bildweite, *V* Abbildungsmaßstab (negativ: Bild steht kopf)',
  begriffe: [
    ['Brennpunkt', 'Hier treffen sich Strahlen, die parallel zur Achse einfallen.'],
    ['reelles Bild', 'Das Licht läuft wirklich dort zusammen. Man kann es auf einem Schirm auffangen.'],
    ['virtuelles Bild', 'Die Strahlen scheinen nur von dort zu kommen, wie bei der Lupe.'],
  ],
  grenze: 'Die Formel gilt für dünne Linsen und Strahlen nahe der Achse. Echte Linsen haben Farb- und Öffnungsfehler, deshalb steckt in einem Objektiv nicht eine Linse, sondern bis über ein Dutzend.',
  frage: {
    text: 'Du deckst die obere Hälfte der Linse mit Pappe ab. Was passiert mit dem Bild auf dem Schirm?',
    antworten: [{ t: 'Die obere Hälfte des Bildes fehlt' }, { t: 'Das Bild bleibt ganz, wird aber dunkler', richtig: true }, { t: 'Die untere Hälfte des Bildes fehlt' }],
    warum: '**Es wird dunkler, bleibt aber ganz.** Jeder Punkt des Gegenstands beleuchtet die ganze Linse. Auch die untere Hälfte allein sammelt Licht von *jedem* Punkt und lenkt es an die richtige Stelle. Es fehlen Photonen, keine Bildteile. Genau genommen sinkt auch die Auflösung, weil die Öffnung kleiner wird: Kapitel 6.',
  },
  abb: 'Optische Bank mit Pfeil, Linse und Schirm. Jeder Teilstrich ist ein Zentimeter. Ziehe den Pfeil oder die Regler.',
  regler: [
    { id: 'g', name: 'Gegenstandsweite *g*', min: 1.5, max: 9, schritt: 0.1, wert: 6, einheit: 'cm' },
    { id: 'f', name: 'Brennweite *f*', min: 1.5, max: 4, schritt: 0.1, wert: 2.6, einheit: 'cm' },
  ],
  werte: (p) => { const l = linse(p.g, p.f), fern = !Number.isFinite(l.b); return [
    { name: 'Bildweite *b*', wert: fern ? '∞' : fest(l.b, 1), einheit: 'cm' },
    { name: 'Maßstab *V*', wert: fern ? '∞' : `${zahl(l.V, 2)}×` },
    { name: 'Bild', wert: fern ? 'keines' : l.b > 0 ? 'reell' : 'virtuell' },
  ]; },
  rechnung: (p) => { const l = linse(p.g, p.f); return Number.isFinite(l.b)
    ? [`*b* = 1 / (1/${fest(p.f, 1)} cm − 1/${fest(p.g, 1)} cm) = ${fest(l.b, 1)} cm`, `*V* = −(${fest(l.b, 1)} cm) / ${fest(p.g, 1)} cm = ${zahl(l.V, 2)}`]
    : ['*g* = *f*: Die Strahlen verlassen die Linse parallel.', 'Das Bild rückt ins Unendliche. Genau so arbeitet ein Objektiv.']; },
  aufgabe: { text: 'Erzeuge ein reelles Bild, das genau doppelt so groß ist wie der Pfeil.', geschafft: (p) => Math.abs(linse(p.g, p.f).V + 2) < 0.06, lob: 'Doppelt so groß bei *g* = 1,5 · *f*. Je näher der Pfeil an den Brennpunkt rückt, desto größer wird das Bild.' },
  demo: [
    { text: 'Vom Pfeil gehen Strahlen aus. Die Linse führt sie hinter sich wieder zusammen.', dauer: 5, p: { g: 6, f: 2.6 } },
    { text: 'Rückt der Pfeil näher, wandert das Bild weg und wird größer.', dauer: 6, p: { g: 3.9 }, kamera: { drehung: -14, hoehe: 22 } },
    { text: 'Im Brennpunkt laufen die Strahlen parallel weiter. Kein Bild, nirgends.', dauer: 5, p: { g: 2.6 } },
    { text: 'Noch näher: Die Strahlen laufen auseinander. Verlängert man sie rückwärts, entsteht das Bild einer Lupe.', dauer: 6, p: { g: 1.7 }, kamera: { drehung: 10, hoehe: 26 } },
  ],
  kamera: { hoehe: 26, drehung: 0 },
  quellen: [{ titel: 'Nikon MicroscopyU: Properties of Microscope Objectives', url: 'https://www.microscopyu.com/microscopy-basics/properties-of-microscope-objectives' }],
  szene(k, p) {
    const { t, l, b } = k, X0 = -1, Y = 3.6; // Linse steht bei x = X0, Achse auf Höhe Y
    const bank = k.zeige(b.schiene(20.6)); bank.position.set(0, 0, 0);
    k.zeige(t.strich([[-10.2, Y, 0], [10.2, Y, 0]], { px: 1, strich: 0.5, alpha: 0.7 }));
    const halter = k.zeige(b.linseAufFuss({ d: 5, r1: 6, r2: 6, hoehe: Y - 0.16 })); halter.position.set(X0, Y, 0);
    // Gegenstand: Pfeil aus Tusche auf Fuß
    const pfeilKoerper = (h) => { const g = t.gruppe(), s = t.zylinder(0.09, 0.09, 1), c = t.zylinder(0.28, 0.001, 0.5); s.scale.y = h - 0.45; s.position.y = (h - 0.45) / 2; c.position.y = h - 0.25; g.add(s, c); return g; };
    const ding = k.zeige(t.gruppe(pfeilKoerper(H))); const df = b.fuss(Y - 0.16); df.position.y = -Y + 0.16; ding.add(df); ding.position.y = Y;
    // Schirm mit Bild
    const schirm = k.zeige(t.gruppe()), platte = t.quader(0.1, 6.6, 4.4), sf = b.fuss(0.5); platte.position.y = Y; schirm.add(platte); sf.position.y = 0.16; schirm.add(sf);
    const bild = k.zeige(l.strahl([[0, 0, 0], [0, 1, 0]], { nm: 590, px: 7 })), bildSpitze = k.zeige(l.strahlen([[[0, 0, 0], [0, 1, 0]], [[0, 0, 0], [0, 1, 0]]], { nm: 590, px: 6 }));
    const spitze = k.zeige(l.glut(0.9, { nm: 590 })), ziel = k.zeige(l.glut(0.9, { nm: 590 }));
    const ys = [2.1, 1.05, 0, -1.05, -2.1];
    const vor = k.zeige(l.strahlen(ys.map(() => [[0, 0, 0], [0, 0, 0]]), { nm: 590, px: 2.6, fluss: 5, abstand: 2.4 }));
    const nach = k.zeige(l.strahlen(ys.map(() => [[0, 0, 0], [0, 0, 0]]), { nm: 590, px: 2.6, fluss: 5, abstand: 2.4 }));
    const zurueck = k.zeige(l.strahlen(ys.map(() => [[0, 0, 0], [0, 0, 0]]), { nm: 590, px: 1.6, strich: 0.42, alpha: 0.75 }));
    const f1 = k.zeige(t.striche([[[0, -0.16, 0], [0, 0.16, 0]]], { px: 2.2 })), f2 = k.zeige(t.striche([[[0, -0.16, 0], [0, 0.16, 0]]], { px: 2.2 })); f1.position.y = f2.position.y = Y;
    const s = {
      g: k.schild('Gegenstand', () => [X0 - p.g, Y + H, 0], { dy: -36 }), b: k.schild('Bild', () => [s.bx, s.by, 0], { dy: 40 }),
      f1: k.schild('*F*', () => [X0 - p.f, Y, 0], { dy: 24, klein: true, linie: false }), f2: k.schild('*F*′', () => [X0 + p.f, Y, 0], { dy: 24, klein: true, linie: false }),
      l: k.schild('Linse', [X0, Y + 2.6, 0], { dy: -30, handy: false }), bx: 0, by: 0,
    };
    k.griff('g', () => [X0 - p.g, Y - 0.9, 0], { richtung: [1, 0, 0], proEinheit: -1 });
    return {
      neu(p) {
        const { b: bw, V } = linse(p.g, p.f), xg = X0 - p.g, reell = Number.isFinite(bw) && bw > 0, ende = 10.3;
        ding.position.x = xg; f1.position.x = X0 - p.f; f2.position.x = X0 + p.f; spitze.position.set(xg, Y + H, 0);
        const xb = Number.isFinite(bw) ? X0 + bw : 99, yb = Y + V * H, imBuch = reell && xb < ende;
        schirm.position.x = Math.min(reell ? xb : ende, ende); schirm.visible = imBuch;
        vor.setze(ys.map((y) => [[xg, Y + H, 0], [X0, Y + y, 0]]));
        // Steigung hinter der Linse: dünne Linse knickt um y/f
        nach.setze(ys.map((y) => { const m = (y - H) / p.g - y / p.f, x = imBuch ? xb : ende; return [[X0, Y + y, 0], [x, Y + y + m * (x - X0), 0]]; }));
        const virt = Number.isFinite(bw) && bw < 0, xr = Math.max(xb, -10.3);
        zurueck.visible = virt; if (virt) zurueck.setze(ys.map((y) => { const m = (y - H) / p.g - y / p.f; return [[X0, Y + y, 0], [xr, Y + y + m * (xr - X0), 0]]; }));
        const zeigt = imBuch || (virt && xb > -10.4 && yb < 12), sp = 0.32 * Math.min(1.6, Math.abs(V)) * Math.sign(V);
        bild.visible = bildSpitze.visible = ziel.visible = s.b.sichtbar = zeigt; bild.alpha = bildSpitze.alpha = virt ? 0.45 : 1; bild.visible = bildSpitze.visible = zeigt;
        const xs = xb - (virt ? 0 : 0.09); bild.setze([[xs, Y, 0], [xs, yb, 0]]); bildSpitze.setze([[[xs, yb, 0], [xs, yb - sp, 0.26]], [[xs, yb, 0], [xs, yb - sp, -0.26]]]);
        ziel.position.set(xs, yb, 0); s.bx = xb; s.by = yb; s.b.text = virt ? 'virtuelles Bild' : 'reelles Bild'; s.b.dy = V < 0 ? 38 : -34;
      },
    };
  },
};
