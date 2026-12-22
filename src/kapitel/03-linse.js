// Dünne Linse: Bildentstehung auf der optischen Bank
import { linse, fest, zahl } from '../physik.js';
import { sag } from '../sprache.js';

const H = 1.1; // Gegenstandshöhe in cm, so passt auch ein dreifach vergrößertes Bild über die Bank
export default {
  id: 'linse', titel: 'Die Linse',
  text: 'Von jedem Punkt eines Gegenstands gehen Strahlen in alle Richtungen aus. Eine Sammellinse knickt alle Strahlen, die auf sie treffen, gerade so, dass sie sich wieder in *einem* Punkt treffen. Punkt für Punkt entsteht so ein Bild. Wo es liegt und wie groß es wird, entscheiden nur zwei Längen: der Abstand *g* zum Gegenstand und die Brennweite *f*.',
  formel: '[[1|*f*]] = [[1|*g*]] + [[1|*b*]]\u00a0\u00a0 \u00a0\u00a0*V* = −[[*b*|*g*]]',
  formelText: '*f* Brennweite, *g* Gegenstandsweite, *b* Bildweite, *V* Abbildungsmaßstab (negativ: Bild steht kopf)',
  begriffe: [
    ['Brennpunkt', 'Hier treffen sich Strahlen, die parallel zur Achse einfallen.'],
    ['reelles Bild', 'Das Licht läuft wirklich dort zusammen. Man kann es auf einem Schirm auffangen.'],
    ['virtuelles Bild', 'Die Strahlen scheinen nur von dort zu kommen, wie bei der Lupe.'],
  ],
  grenze: 'Die Formel gilt für dünne Linsen und Strahlen nahe der Achse. Wie stark die Linse gewölbt ist, ist nur angedeutet. Echte Linsen haben Farb- und Öffnungsfehler, deshalb steckt in einem Objektiv nicht eine Linse, sondern oft mehr als ein Dutzend.',
  frage: {
    text: 'Du deckst die obere Hälfte der Linse mit Pappe ab. Was passiert mit dem Bild auf dem Schirm?',
    antworten: [{ t: 'Die obere Hälfte des Bildes fehlt' }, { t: 'Das Bild bleibt ganz, wird aber dunkler', richtig: true }, { t: 'Die untere Hälfte des Bildes fehlt' }],
    warum: '**Es wird dunkler, bleibt aber ganz.** Jeder Punkt des Gegenstands beleuchtet die ganze Linse. Auch die untere Hälfte allein sammelt Licht von *jedem* Punkt und lenkt es an die richtige Stelle. Es fehlen Photonen, keine Bildteile. Genau genommen sinkt auch die Auflösung, weil die Öffnung kleiner wird: Kapitel 6.',
  },
  abb: 'Optische Bank mit Pfeil, Linse und Schirm. Jeder Teilstrich ist ein Zentimeter. Zieh den Fuß des Pfeils oder die Regler.',
  regler: [
    { id: 'g', name: 'Gegenstandsweite *g*', min: 1.5, max: 8, schritt: 0.1, wert: 6, einheit: 'cm' },
    { id: 'f', name: 'Brennweite *f*', min: 1.5, max: 4, schritt: 0.1, wert: 2.4, einheit: 'cm' },
  ],
  werte: (p) => { const l = linse(p.g, p.f), fern = !Number.isFinite(l.b); return [
    { name: sag('Bildweite *b*', 'Image distance *b*'), wert: fern ? '∞' : fest(l.b, 1), einheit: fern ? '' : 'cm' },
    { name: sag('Maßstab *V*', 'Magnification *V*'), wert: fern ? '∞' : `${zahl(l.V, 2)}×` },
    { name: sag('Bild', 'Image'), wert: fern ? sag('keines', 'none') : l.b > 0 ? sag('reell', 'real') : sag('virtuell', 'virtual') },
  ]; },
  rechnung: (p) => { const l = linse(p.g, p.f); return Number.isFinite(l.b)
    ? [`*b* = 1 / (1/${fest(p.f, 1)} cm − 1/${fest(p.g, 1)} cm) = ${fest(l.b, 2)} cm`, `*V* = −(${fest(l.b, 2)} cm) / ${fest(p.g, 1)} cm = ${zahl(l.V, 2)}`]
    : [sag('*g* = *f*: Die Strahlen verlassen die Linse parallel.', '*g* = *f*: the rays leave the lens parallel.'), sag('Das Bild rückt ins Unendliche. Genau so arbeitet ein Objektiv.', 'The image moves to infinity. An objective works just like this.')]; },
  aufgabe: { text: 'Erzeuge ein reelles Bild, das genau doppelt so groß ist wie der Pfeil.', geschafft: (p) => Math.abs(linse(p.g, p.f).V + 2) < 0.06, lob: 'Doppelt so groß bei *g* = 1,5 · *f*. Je näher der Pfeil an den Brennpunkt rückt, desto größer wird das Bild.' },
  demo: [
    { text: 'Vom Pfeil gehen Strahlen aus. Die Linse führt sie hinter sich wieder zusammen.', dauer: 5, p: { g: 6, f: 2.4 } },
    { text: 'Rückt der Pfeil näher, wandert das Bild weg und wird größer.', dauer: 6, p: { g: 3.5 }, kamera: { drehung: -14, hoehe: 22 } },
    { text: 'Steht der Pfeil im Brennpunkt, laufen die Strahlen hinter der Linse parallel. Es entsteht kein Bild.', dauer: 6, p: { g: 2.4 } },
    { text: 'Noch näher: Die Strahlen laufen auseinander. Rückwärts verlängert ergeben sie das Bild, das du in einer Lupe siehst.', dauer: 7, p: { g: 1.6 }, kamera: { drehung: 10, hoehe: 26 } },
  ],
  kamera: { hoehe: 26, drehung: 0 },
  quellen: [{ titel: 'Nikon MicroscopyU: Properties of Microscope Objectives', url: 'https://www.microscopyu.com/microscopy-basics/properties-of-microscope-objectives' }],
  en: {
    titel: 'The lens',
    text: 'Rays leave every point of an object in all directions. A converging lens bends every ray that hits it by just the right amount, so that they meet again at *one* point. Point by point, an image forms. Only two lengths decide where it lies and how large it is: the distance *g* to the object and the focal length *f*.',
    formelText: '*f* focal length, *g* object distance, *b* image distance, *V* magnification (negative: the image is upside down)',
    begriffe: [
      ['Focal point', 'Rays that arrive parallel to the axis meet here.'],
      ['Real image', 'The light really does come together there. You can catch it on a screen.'],
      ['Virtual image', 'The rays only seem to come from there, as with a magnifying glass.'],
    ],
    grenze: 'The formula holds for thin lenses and rays close to the axis. How strongly the lens is curved is only hinted at. Real lenses suffer from chromatic and spherical aberration, so an objective contains not one lens but often more than a dozen.',
    frage: {
      text: 'You cover the top half of the lens with cardboard. What happens to the image on the screen?',
      antworten: ['The top half of the image is missing', 'The image stays whole but gets dimmer', 'The bottom half of the image is missing'],
      warum: '**It gets dimmer but stays whole.** Every point of the object lights up the entire lens. The bottom half alone still collects light from *every* point and sends it to the right place. Photons are missing, not parts of the image. Strictly speaking the resolution drops too, because the aperture is smaller: see chapter 6.',
    },
    abb: 'Optical bench with arrow, lens and screen. Each mark is one centimetre. Drag the foot of the arrow or the sliders.',
    regler: { g: { name: 'Object distance *g*' }, f: { name: 'Focal length *f*' } },
    aufgabe: { text: 'Make a real image that is exactly twice as large as the arrow.', lob: 'Twice as large at *g* = 1.5 · *f*. The closer the arrow gets to the focal point, the larger the image.' },
    demo: [
      'Rays leave the arrow. Behind the lens they come together again.',
      'Move the arrow closer and the image moves away and grows.',
      'With the arrow at the focal point, the rays behind the lens are parallel. No image forms.',
      'Closer still, the rays spread apart. Traced backwards they give the image you see in a magnifying glass.',
    ],
  },
  szene(k, p) {
    const { t, l, b } = k, X0 = -2, Y = 4, OBEN = 0.17, ENDE = 10.25; // Linse steht bei x = X0, Achse auf Höhe Y, Oberseite der Bank bei OBEN, letzter Platz für den Schirm
    // Bank mit einem Strich je Zentimeter, gezählt ab der Linse. Jeder fünfte ist länger
    const bank = k.zeige(t.quader(21.6, 0.16, 0.9)); bank.position.y = 0.08;
    k.zeige(t.striche(Array.from({ length: 21 }, (_, i) => { const x = i - 10; return [[x, OBEN, 0.45], [x, OBEN, (x - X0) % 5 ? 0.2 : -0.05]]; }), { px: 1.2, hand: 0.2 }));
    k.zeige(t.strich([[-10.4, Y, 0], [10.6, Y, 0]], { px: 1, strich: 0.5, alpha: 0.7 }));
    const halter = k.zeige(b.linseAufFuss({ d: 5, r1: 6, r2: 6, hoehe: Y - 0.16 })); halter.position.set(X0, Y, 0);
    // Gegenstand: Pfeil aus Tusche auf Fuß
    const pfeilKoerper = (h) => { const g = t.gruppe(), s = t.zylinder(0.09, 0.09, 1), c = t.zylinder(0.28, 0.001, 0.5); s.scale.y = h - 0.45; s.position.y = (h - 0.45) / 2; c.position.y = h - 0.25; g.add(s, c); return g; };
    const ding = k.zeige(t.gruppe(pfeilKoerper(H))); const df = b.fuss(Y - 0.16); df.position.y = -Y + 0.16; ding.add(df); ding.position.y = Y;
    // Schirm mit Bild
    const schirm = k.zeige(t.gruppe()), platte = t.quader(0.1, 6.6, 4.4), sf = b.fuss(0.5); platte.position.y = 3.6; schirm.add(platte); sf.position.y = 0.16; schirm.add(sf);
    const bild = k.zeige(l.strahl([[0, 0, 0], [0, 1, 0]], { nm: 590, px: 7 })), bildSpitze = k.zeige(l.strahlen([[[0, 0, 0], [0, 1, 0]], [[0, 0, 0], [0, 1, 0]]], { nm: 590, px: 6 }));
    const spitze = k.zeige(l.glut(0.9, { nm: 590 })), ziel = k.zeige(l.glut(0.9, { nm: 590 }));
    const ys = [2.1, 1.05, 0, -1.05, -2.1];
    const vor = k.zeige(l.strahlen(ys.map(() => [[0, 0, 0], [0, 0, 0]]), { nm: 590, px: 2.6, fluss: 5, abstand: 2.4 }));
    const nach = k.zeige(l.strahlen(ys.map(() => [[0, 0, 0], [0, 0, 0]]), { nm: 590, px: 2.6, fluss: 5, abstand: 2.4 }));
    const zurueck = k.zeige(l.strahlen(ys.map(() => [[0, 0, 0], [0, 0, 0]]), { nm: 590, px: 1.6, strich: 0.42, alpha: 0.75 }));
    const flecken = k.zeige(l.photonen(ys.length, { nm: 590, px: 11 })); // Lichtflecken, wo Strahlen auf die Bank treffen
    const f1 = k.zeige(t.striche([[[0, -0.16, 0], [0, 0.16, 0]]], { px: 2.2 })), f2 = k.zeige(t.striche([[[0, -0.16, 0], [0, 0.16, 0]]], { px: 2.2 })); f1.position.y = f2.position.y = Y;
    const s = {
      g: k.schild(sag('Gegenstand', 'Object'), () => [X0 - p.g, Y + H, 0], { dy: -36 }), b: k.schild(sag('Bild', 'Image'), () => [s.bx, s.by, 0], { dy: 40 }),
      f1: k.schild('*F*', () => [X0 - p.f, Y, 0], { dy: 24, klein: true, linie: false }), f2: k.schild('*F*′', () => [X0 + p.f, Y, 0], { dy: 24, klein: true, linie: false }),
      l: k.schild(sag('Linse', 'Lens'), [X0, Y + 2.6, 0], { dy: -30, handy: false }), bx: 0, by: 0,
    };
    k.griff('g', () => [X0 - p.g, 0.3, 0.5], { richtung: [1, 0, 0], proEinheit: -1 });
    return {
      neu(p) {
        const { b: bw, V } = linse(p.g, p.f), xg = X0 - p.g, fern = !Number.isFinite(bw), reell = !fern && bw > 0, virt = !fern && bw < 0;
        ding.position.x = xg; f1.position.x = X0 - p.f; f2.position.x = X0 + p.f; spitze.position.set(xg, Y + H, 0); halter.userData.linse.scale.y = 2.4 / p.f;
        s.f1.dx = Math.abs(p.g - p.f) < 0.75 ? (p.g < p.f ? -24 : 24) : 0; // sonst verdeckt der Halter des Pfeils das F
        const xb = fern ? 99 : X0 + bw, yb = fern ? Y : Y + V * H, rechts = xb > ENDE + 1e-6, imBuch = reell && !rechts && yb > 0.35;
        schirm.position.x = Math.min(reell ? xb : ENDE, ENDE); schirm.visible = imBuch;
        vor.setze(ys.map((y) => [[xg, Y + H, 0], [X0, Y + y, 0]]));
        // Steigung hinter der Linse: dünne Linse knickt um y/f. Ohne Schirm enden die Strahlen am Rand oder auf der Bank
        const m = ys.map((y) => (y - H) / p.g - y / p.f), x1 = ys.map((y, i) => (imBuch ? xb : Math.min(10.6, m[i] < 0 ? X0 + (Y + y - OBEN) / -m[i] : 99)));
        nach.setze(ys.map((y, i) => [[X0, Y + y, 0], [x1[i], Y + y + m[i] * (x1[i] - X0), 0]]));
        ys.forEach((y, i) => flecken.setze(i, x1[i], OBEN + 0.03, 0, { a: !imBuch && x1[i] < 10.59 ? 1 : 0 })); flecken.fertig();
        const xr = Math.max(xb, -10.3); zurueck.visible = virt; if (virt) zurueck.setze(ys.map((y, i) => [[X0, Y + y, 0], [xr, Y + y + m[i] * (xr - X0), 0]]));
        const zeigt = imBuch || (virt && xb > -10.4 && yb < 8.6), sp = 0.32 * Math.min(1.6, Math.abs(V)) * Math.sign(V);
        ziel.visible = bild.visible = bildSpitze.visible = zeigt; bild.alpha = bildSpitze.alpha = virt ? 0.45 : 1; bild.visible = bildSpitze.visible = zeigt;
        if (zeigt) { const xs = xb - (virt ? 0 : 0.09); bild.setze([[xs, Y, 0], [xs, yb, 0]]); bildSpitze.setze([[[xs, yb, 0], [xs, yb - sp, 0.26]], [[xs, yb, 0], [xs, yb - sp, -0.26]]]); ziel.position.set(xs, yb, 0); }
        // Liegt das Bild außerhalb der Zeichnung, sagt das Schild, wo
        s.b.text = zeigt ? (virt ? sag('virtuelles Bild', 'Virtual image') : sag('reelles Bild', 'Real image')) : fern ? sag('kein Bild', 'No image') : virt ? sag('virtuelles Bild weiter links', 'Virtual image further left') : rechts ? sag('reelles Bild weiter rechts', 'Real image further right') : sag('reelles Bild unterhalb der Bank', 'Real image below the bench');
        s.b.linie = zeigt; [s.bx, s.by] = zeigt ? [xb, yb] : virt ? [-7.4, Y + 3.4] : [7, Y + 1.9]; s.b.dy = !zeigt ? 0 : V < 0 ? 38 : -34;
      },
    };
  },
};
