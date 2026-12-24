// Schärfentiefe: die Punktbildfunktion längs der optischen Achse, die Sanduhr aus Licht
import { besselJ, axialNullstelle, klemm, fest } from '../physik.js';
import { sag } from '../sprache.js';

const NM = 520, N = { luft: 1.0, wasser: 1.333, oel: 1.518 }, MAX = { luft: 0.95, wasser: 1.25, oel: 1.4 };
const na = (p) => Math.min(p.na, MAX[p.medium]);
const laengs = (p) => axialNullstelle(NM, na(p), N[p.medium]) / 1000, quer = (p) => 0.61 * NM / na(p) / 1000; // µm
const SCHRIFT = '"STIX Buch", "Times New Roman", serif';

/* Punktbildfunktion einmal in optischen Einheiten u (Tiefe) und v (seitlich) tabelliert, danach nur noch skaliert.
   Dasselbe Integral wie psf3d in physik.js, als Matrixprodukt über den Pupillenradius q. Gespeichert ist die Amplitude ohne
   den Phasenfaktor der Mitte, sie ändert sich langsam und lässt sich genau interpolieren */
const DU = 1.5, NU = 60, DV = 0.4, NV = 124, NQ = 120;
let tafel = null;
function rechneTafel() {
  const dx = 0.1, j0 = Float64Array.from({ length: Math.ceil(NV * DV / dx) + 2 }, (_, i) => besselJ(0, i * dx)), J = (x) => { const f = x / dx, i = Math.floor(f); return j0[i] + (j0[i + 1] - j0[i]) * (f - i); };
  const A = new Float64Array((NV + 1) * (NQ + 1)), c = new Float64Array(NQ + 1), s = new Float64Array(NQ + 1), aus = new Float64Array((NU + 1) * (NV + 1) * 2);
  for (let j = 0, o = 0; j <= NV; j++) for (let k = 0; k <= NQ; k++) { const q = k / NQ; A[o++] = (k === 0 || k === NQ ? 1 : k % 2 ? 4 : 2) * J(j * DV * q) * q * 2 / (3 * NQ); }
  for (let i = 0, z = 0; i <= NU; i++) {
    for (let k = 0; k <= NQ; k++) { const w = i * DU * ((k / NQ) ** 2 / 2 - 0.25); c[k] = Math.cos(w); s[k] = Math.sin(w); }
    for (let j = 0, o = 0; j <= NV; j++) { let re = 0, im = 0; for (let k = 0; k <= NQ; k++, o++) { re += A[o] * c[k]; im += A[o] * s[k]; } aus[z++] = re; aus[z++] = im; }
  }
  tafel = aus;
}
/** Helligkeit bei u und v, im Fokus 1 */
function psf(u, v) {
  if (!tafel) rechneTafel();
  const a = Math.min(Math.abs(u) / DU, NU - 0.001), b = Math.min(Math.abs(v) / DV, NV - 0.001), i = Math.floor(a), j = Math.floor(b), fa = a - i, fb = b - j, o = (i * (NV + 1) + j) * 2, n = o + (NV + 1) * 2, T = tafel;
  const p = (1 - fa) * (1 - fb), q = (1 - fa) * fb, r = fa * (1 - fb), s = fa * fb, re = T[o] * p + T[o + 2] * q + T[n] * r + T[n + 2] * s, im = T[o + 1] * p + T[o + 3] * q + T[n + 1] * r + T[n + 3] * s;
  return re * re + im * im;
}
/** Faktoren von µm nach u und v */
const masse = (p) => ({ u: 2 * Math.PI * na(p) ** 2 * 1000 / (N[p.medium] * NM), v: 2 * Math.PI * na(p) * 1000 / NM });

export default {
  id: 'tiefe', ohneSchild: ['Focus'], titel: 'Schärfe in der Tiefe',
  text: 'Ein Objektiv bündelt Licht nicht in einem Punkt. Das Licht läuft wie eine Sanduhr zusammen und wieder auseinander, und ihre Taille ist viel länger als breit. Verschiebst du die Schärfeebene, zeigt die Kamera den Querschnitt an dieser Stelle. Unscharfes Licht verschwindet dabei nicht, es verteilt sich nur auf größere Ringe.',
  formel: 'Δ*z* = 2 *n* *λ* / *NA*^2^     Δ*r* = 0,61 *λ* / *NA*',
  formelText: 'Δ*z*, Δ*r* Abstand von der Mitte zur ersten dunklen Stelle, längs und quer; *n* Brechzahl, *NA* numerische Apertur, *λ* = 520 nm Wellenlänge im Vakuum',
  begriffe: [
    ['Punktbildfunktion', 'Das Bild eines einzelnen Punkts in allen drei Richtungen, kurz PSF.'],
    ['axial, lateral', 'Axial heißt längs der optischen Achse, also in die Tiefe. Lateral heißt seitlich.'],
    ['Schärfentiefe', 'So dick ist die Schicht, die scharf wirkt: etwa *n* *λ* / *NA*^2^, halb so viel wie Δ*z*.'],
  ],
  grenze: 'Gerechnet ist für Strahlen nahe der Achse. Bei hoher *NA* wird der Kegel auf der Tafel dadurch zu schlank und Δ*z* zu groß: In Öl bei *NA* 1,4 wären es genauer 0,56 statt 0,81 µm. Helligkeiten sind als Wurzel gezeigt, das Objektiv vorn ist nicht maßstäblich.',
  frage: {
    text: 'Du wechselst von *NA* 0,4 auf *NA* 0,8, beide in Luft. Was wird aus der Länge der Taille?',
    antworten: [{ t: 'Sie bleibt gleich, nur die Breite schrumpft' }, { t: 'Sie halbiert sich, genau wie die Breite' }, { t: 'Sie schrumpft auf ein Viertel', richtig: true }],
    warum: '**Auf ein Viertel.** In der Tiefe steht die *NA* im Quadrat, seitlich nur einfach. Aus Δ*z* = 6,5 µm werden 1,6 µm, aus Δ*r* = 0,79 µm werden 0,40 µm. Ohne die Näherung kleiner Winkel ist es sogar rund ein Fünftel. Trotzdem trennt jedes Objektiv seitlich feiner als in der Tiefe. Die Laserkapitel ab 15 setzen genau hier an.',
  },
  abb: 'Vorn bündelt ein Objektiv Licht, hinten ist der Fokus 15 000-fach vergrößert. Verschiebe die Schärfeebene und sieh auf das Kamerabild.',
  regler: [
    { id: 'z', name: 'Schärfeebene *z*', min: -4, max: 4, schritt: 0.05, wert: 2.1, einheit: 'µm', stellen: 2 },
    { id: 'medium', name: 'Medium', art: 'wahl', wahl: [['luft', 'Luft'], ['wasser', 'Wasser'], ['oel', 'Öl']], wert: 'wasser' },
    { id: 'na', name: 'Apertur *NA*', min: 0.3, max: 1.4, schritt: 0.01, wert: 1, stellen: 2 },
  ],
  werte: (p) => [
    { name: sag('axial Δ*z*', 'Axial Δ*z*'), wert: fest(laengs(p), 2), einheit: 'µm' },
    { name: sag('lateral Δ*r*', 'Lateral Δ*r*'), wert: fest(quer(p), 2), einheit: 'µm' },
    { name: sag('Länge zu Breite', 'Length to width'), wert: `${fest(laengs(p) / quer(p), 1)} : 1` },
  ],
  rechnung: (p) => [
    `Δ*z* = 2 · ${fest(N[p.medium], 3)} · ${sag('0,52', '0.52')} µm / ${fest(na(p), 2)}^2^ = ${fest(laengs(p), 2)} µm`,
    `Δ*r* = ${sag('0,61 · 0,52', '0.61 · 0.52')} µm / ${fest(na(p), 2)} = ${fest(quer(p), 2)} µm`,
  ],
  aufgabe: { text: 'Verschiebe die Schärfeebene, bis die Mitte im Kamerabild zum ersten Mal dunkel wird.', geschafft: (p) => Math.abs(Math.abs(p.z) / laengs(p) - 1) < 0.05, lob: 'Das ist Δ*z*. Hier löschen sich auf der Achse die Wellen aus der inneren und der äußeren Hälfte der Öffnung gegenseitig aus.' },
  demo: [
    { text: 'Bei *NA* 0,6 ist die Taille ein langer Faden: Δ*r* ist 0,5 µm, Δ*z* fast 4 µm.', dauer: 6, p: { medium: 'wasser', na: 0.6, z: 0 } },
    { text: 'Doppelte *NA*: Die Breite halbiert sich, die Länge schrumpft auf ein Viertel.', dauer: 7, p: { na: 1.2 } },
    { text: 'Die Schärfeebene verlässt den Fokus. Das Licht verteilt sich auf Ringe, verloren geht es nicht.', dauer: 6, p: { z: 2.4 }, kamera: { hoehe: 28, drehung: -20 } },
    { text: 'Beim Abstand Δ*z* wird die Mitte dunkel. Hier löschen sich die Wellen auf der Achse aus.', dauer: 6, p: { z: 0.96 }, kamera: { hoehe: 30, drehung: 10 } },
    { text: 'Mit Öl und *NA* 1,4 ist der Fleck am kleinsten. Länger als breit bleibt er immer.', dauer: 6, p: { medium: 'oel', na: 1.4, z: 0 }, kamera: { hoehe: 34, drehung: 0 } },
  ],
  kamera: { hoehe: 34, drehung: -9, breite: 20.6, oben: 8.3 },
  quellen: [
    { titel: 'Nikon MicroscopyU: Depth of Field and Depth of Focus', url: 'https://www.microscopyu.com/microscopy-basics/depth-of-field-and-depth-of-focus' },
    { titel: 'Nikon: Microscopy Resolution Calculator', url: 'https://www.microscope.healthcare.nikon.com/microtools/resolution-calculator/' },
    { titel: 'Fluorescence Microscopy: a statistics-optics perspective, arXiv 2304.01456', url: 'https://arxiv.org/pdf/2304.01456' },
  ],
  en: {
    titel: 'Depth of field',
    text: 'An objective does not focus light to a single point. The light narrows and widens again like an hourglass, and its waist is much longer than it is wide. If you shift the plane of focus, the camera shows the cross-section at that position. Out-of-focus light does not disappear, it only spreads over larger rings.',
    formel: 'Δ*z* = 2 *n* *λ* / *NA*^2^     Δ*r* = 0.61 *λ* / *NA*',
    formelText: 'Δ*z*, Δ*r* distance from the centre to the first dark spot, along and across the axis; *n* refractive index, *NA* numerical aperture, *λ* = 520 nm vacuum wavelength',
    begriffe: [
      ['Point spread function', 'The image of a single point in all three dimensions, PSF for short.'],
      ['Axial, lateral', 'Axial means along the optical axis, that is, in depth. Lateral means sideways.'],
      ['Depth of field', 'Thickness of the layer that looks sharp: about *n* *λ* / *NA*^2^, half as much as Δ*z*.'],
    ],
    grenze: 'This is calculated for rays close to the axis. At high *NA* this makes the cone on the board too slim and Δ*z* too large: in oil at *NA* 1.4 a more exact value is 0.56, not 0.81 µm. Brightness is shown as its square root, the objective in front is not to scale.',
    frage: {
      text: 'You switch from *NA* 0.4 to *NA* 0.8, both in air. What happens to the length of the waist?',
      antworten: ['It stays the same, only the width shrinks', 'It halves, just like the width', 'It shrinks to a quarter'],
      warum: '**To a quarter.** In depth the *NA* enters squared, sideways only to the first power. Δ*z* goes from 6.5 µm to 1.6 µm, Δ*r* from 0.79 µm to 0.40 µm. Without the small-angle approximation it shrinks even further, to about a fifth. Still, every objective resolves finer detail sideways than in depth. The laser chapters from 15 on tackle exactly this.',
    },
    abb: 'In front an objective focuses light, behind it the focus is magnified 15,000×. Shift the plane of focus and watch the camera image.',
    regler: { z: { name: 'Plane of focus *z*' }, medium: { name: 'Medium', wahl: { luft: 'Air', wasser: 'Water', oel: 'Oil' } }, na: { name: 'Aperture *NA*' } },
    aufgabe: { text: 'Shift the plane of focus until the centre of the camera image turns dark for the first time.', lob: 'That is Δ*z*. Here, on the axis, the waves from the inner and the outer half of the aperture cancel each other out.' },
    demo: [
      'At *NA* 0.6 the waist is a long thread: Δ*r* is 0.5 µm, Δ*z* almost 4 µm.',
      'Twice the *NA*: the width halves, the length shrinks to a quarter.',
      'The plane of focus leaves the waist. The light spreads over rings, but none of it is lost.',
      'At the distance Δ*z* the centre turns dark. Here the waves on the axis cancel out.',
      'With oil and *NA* 1.4 the spot is at its smallest. It always stays longer than it is wide.',
    ],
  },
  szene(k, p) {
    const { t, l, b } = k, S = 1.5, ZF = 4, RF = 1.5; // Längsschnitt: 1,5 cm je µm, ±4 µm längs, ±1,5 µm quer
    const B = 2 * ZF * S, H = 2 * RF * S, L = 1.3, R = 1.3, U = 0.95, O = 0.95, BK = B + L + R, HK = H + U + O, X = -9.95 + BK / 2, XM = 9.8 - H / 2, Y0 = 0.8, Z0 = -1.5, NEIG = -0.35, mitte = X + (L - R) / 2;
    // Gestell: Rahmen auf zwei Beinen, nach hinten gekippt. Ursprung = Mitte der Unterkante
    const gestell = (br, h, x, y = 0) => {
      const g = t.gruppe(), r = t.quader(br + 0.22, h + 0.22, 0.16); r.position.set(0, y + h / 2, -0.1); g.add(r); g.position.set(x, Y0, Z0); g.rotation.x = NEIG;
      for (const v of [-1, 1]) { const l = Y0 + y - 0.02, q = k.zeige(t.quader(0.2, l, 0.2)); q.position.set(x + v * br * 0.38, l / 2, Z0 - 0.46 - y * 0.35); }
      return k.zeige(g);
    };
    const auf = (x, y, z = 0) => [x, Y0 + y * Math.cos(NEIG) - z * Math.sin(NEIG), Z0 + y * Math.sin(NEIG) + z * Math.cos(NEIG)]; // Punkt auf dem gekippten Gestell
    const wand = gestell(BK, HK, X), schirm = gestell(H, H, XM, U), YA = U + H / 2; // Höhe der optischen Achse auf der Wand
    let seite = p.z >= 0 ? -1 : 1; // Maßlinie auf der Seite, auf der die Schärfeebene nicht steht
    const karte = l.karte(BK, HK, (c, W, h, st) => {
      const e = W / BK, x0 = (L + B / 2) * e, y0 = h - YA * e, T = e * 0.56; c.font = `${T}px ${SCHRIFT}`; c.lineWidth = e * 0.05; c.textAlign = 'center';
      c.beginPath(); for (let i = -4; i <= 4; i++) { const x = x0 + i * S * e, y = h - U * e; c.moveTo(x, y); c.lineTo(x, y + e * 0.16); } for (let i = -1; i <= 1; i++) { const y = y0 - i * S * e; c.moveTo(L * e, y); c.lineTo((L - 0.4) * e, y); } c.stroke();
      for (let i = -3; i <= 3; i++) c.fillText(String(i).replace('-', '−'), x0 + i * S * e, h - 0.26 * e); c.fillText('µm', x0 + 3.75 * S * e, h - 0.26 * e);
      c.textAlign = 'right'; for (const i of [-1, 0, 1]) c.fillText(String(i).replace('-', '−'), (L - 0.5) * e, y0 - i * S * e + T * 0.34);
      // Maßlinien oben (Tiefe) und rechts (seitlich), von der Mitte zur ersten dunklen Stelle
      const dz = laengs(p) * S * e * seite, dr = quer(p) * S * e, innen = laengs(p) <= ZF, xe = innen ? x0 + dz : x0 + seite * B / 2 * e, yo = (O - 0.2) * e, xr = (L + B + 0.55) * e, s = 0.13 * e; c.lineWidth = e * 0.075;
      c.beginPath(); c.moveTo(x0, yo - s); c.lineTo(x0, yo + s); c.moveTo(x0, yo); c.lineTo(xe, yo); if (innen) { c.moveTo(xe, yo - s); c.lineTo(xe, yo + s); } else { c.moveTo(xe - seite * 1.7 * s, yo - 1.1 * s); c.lineTo(xe, yo); c.lineTo(xe - seite * 1.7 * s, yo + 1.1 * s); } // Pfeil: geht über den Rand hinaus
      c.moveTo(xr - s, y0); c.lineTo(xr + s, y0); c.moveTo(xr, y0); c.lineTo(xr, y0 - dr); c.moveTo(xr - s, y0 - dr); c.lineTo(xr + s, y0 - dr); c.stroke();
      c.textAlign = seite < 0 ? 'right' : 'left'; c.fillText(`Δz = ${fest(laengs(p), 2)} µm`, x0 + seite * 0.15 * e, yo - e * 0.25); c.textAlign = 'left'; c.fillText('Δr', xr - s, y0 + T * 1.05);
    }, { dichte: 78 });
    karte.position.set(0, HK / 2, 0); wand.add(karte);
    const schnitt = l.schirm(B, H, { nx: 360, ny: 130, nm: NM }), bild = l.schirm(H, H, { nx: 120, ny: 120, nm: NM });
    schnitt.position.set((L - R) / 2, YA, 0.02); wand.add(schnitt); bild.position.set(0, YA, 0); schirm.add(bild);
    for (const m of [karte, schnitt, bild]) m.material.fog = false; // auch von weit weg (Handy) satte Farben
    // Randstrahlen der Strahlenoptik: Ohne Beugung liefe alles Licht zwischen ihnen durch einen einzigen Punkt
    const rand = l.strahlen(Array.from({ length: 4 }, () => [[0, 0, 0], [0, 0, 0]]), { nm: NM, px: 1.8, strich: 0.3, alpha: 0.85 }); rand.position.set((L - R) / 2, YA, 0.04); wand.add(rand);
    // Schärfeebene: Glasscheibe quer zur Achse
    const ebene = t.gruppe(t.quader(0.05, H + 0.2, 0.9, { glas: true, px: 1.6, alpha: 0.4 })); ebene.children[0].position.z = 0.5; ebene.add(t.strich([[0, H / 2 + 0.1, 0.06], [0, H / 2 + O + 0.05, 0.06]], { px: 1.3, hand: 0.4 })); wand.add(ebene);

    // Vorn: Objektiv bündelt paralleles Licht, von der winzigen Taille gehen Lupenlinien zur Wand
    const Y = 1.62, Z = 2.1, F = 3, RL = 1.05, ENDE = 9; // Achse auf Höhe Y und Tiefe Z, Fokus bei x = F
    const obj = k.zeige(t.gruppe(b.objektiv({ r: 1.5, laenge: 4.6, spitze: RL, schnitt: true, achse: 'x', offen: 220 }))); obj.rotation.y = Math.PI;
    for (const x of [1.1, 3.4]) { const q = t.quader(0.4, 0.16, 2.3); q.position.set(x, 0.08 - Y, 0); obj.add(q); }
    const hinein = k.zeige(l.buendel([[0, 1], [1, 1]], { nm: NM, alpha: 0.5 })), uhr = k.zeige(l.buendel([[0, 1], [1, 0.02], [2, 1]], { nm: NM, alpha: 0.9 })); hinein.position.set(-10, Y, Z); uhr.position.set(F, Y, Z);
    const fleck = k.zeige(l.glut(0.7, { nm: NM })); fleck.position.set(F, Y, Z); k.zeige(t.strich([[-10, Y, Z], [ENDE + 0.4, Y, Z]], { px: 1, strich: 0.5, alpha: 0.7 }));
    const lupe = k.zeige(t.kreis(0.34, { achse: 'z', px: 1.6 })); lupe.position.set(F, Y, Z); lupe.rotation.x -= 0.6;
    k.zeige(t.striche([[[F - 0.3, Y + 0.16, Z], auf(X - BK / 2, 0)], [[F + 0.3, Y + 0.16, Z], auf(X + BK / 2, 0)]], { px: 1, strich: 0.3, alpha: 0.6 }));
    const M = k.handy ? 40 : 70, ph = k.zeige(l.photonen(M, { nm: NM, px: 7 })), teil = Array.from({ length: M }, (_, i) => ({ s: i / M, r: Math.sqrt(k.zufall()), w: k.zufall() * 6.283 }));
    let w = 2, tan = 0.5, rw = 1, xe = 3;

    k.schild(sag('Schärfeebene', 'Plane of focus'), () => auf(mitte + p.z * S, HK + 0.1), { dx: 0, dy: -16, linie: false }); k.schild(sag('Kamerabild', 'Camera image'), auf(XM, U + H + 0.1), { dx: 0, dy: -20, linie: false });
    k.schild(sag('Objektiv', 'Objective'), () => [F - w - 2.6, Y - 1.2, Z + 0.6], { dx: -90, dy: 26, handy: false }); k.schild(sag('Fokus', 'Focus'), [F, Y - 0.3, Z], { dx: 30, dy: 52 });
    k.griff('z', () => auf(mitte + p.z * S, -0.4, 0.35), { richtung: [1, 0, 0], proEinheit: 1 / S });
    /** Malt die Wurzel der Helligkeit. Beide Bilder sind spiegelgleich, darum wird nur ein Viertel gerechnet. x und y von 0 bis 1 */
    const male = (ziel, nx, ny, fn) => {
      const a = nx / 2, c = ny / 2, feld = new Float32Array(a * c); for (let j = 0; j < c; j++) for (let i = 0; i < a; i++) feld[j * a + i] = Math.sqrt(fn((i + 0.5) / a, (j + 0.5) / c));
      ziel.male((x, y, i, j) => feld[(j < c ? c - 1 - j : j - c) * a + (i < a ? a - 1 - i : i - a)], { nm: NM });
    };
    return {
      neu(p, id) {
        if (p.na > MAX[p.medium]) return k.setze('na', MAX[p.medium]); // Trocken ist bei 0,95 Schluss; ruft neu() erneut auf
        const m = masse(p), alt = seite; seite = p.z >= 0 ? -1 : 1; ebene.position.set((L - R) / 2 + p.z * S, YA, 0);
        male(bild, 120, 120, (x, y) => psf(p.z * m.u, Math.hypot(x, y) * RF * m.v)); if (id !== 'z' || seite !== alt) karte.neu(); if (id === 'z') return;
        male(schnitt, 360, 130, (x, y) => psf(x * ZF * m.u, y * RF * m.v));
        const st = na(p) / N[p.medium], xr = Math.min(ZF, RF / st) * S; rand.setze([[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([i, j]) => [[i * 0.55, j * 0.55 * st, 0], [i * xr, j * xr * st, 0]]));
        const a = Math.asin(na(p) / N[p.medium]); tan = Math.tan(a); w = klemm(RL * 0.94 / tan, 0.3, 3.8); rw = w * tan; xe = Math.min(ENDE - F, 1.7 / tan);
        obj.position.set(F - w, Y, Z); hinein.setze([[0, rw * 1.05], [10 + F - w, rw * 1.05]]); uhr.setze([[-w, rw], [0, 0.02], [xe, xe * tan, 0.35]]);
      },
      bild(zeit, dt) {
        const x0 = -10, x1 = F + xe;
        teil.forEach((q, i) => {
          q.s += dt * 0.16; if (q.s >= 1) { q.s -= 1; q.r = Math.sqrt(k.zufall()); q.w = k.zufall() * 6.283; }
          const x = x0 + (x1 - x0) * q.s, r = q.r * (x < F - w ? rw * 1.02 : (x - F) * -tan);
          ph.setze(i, x, Y + Math.cos(q.w) * r, Z + Math.sin(q.w) * r, { a: Math.min(1, (1 - q.s) * 6, q.s * 10) });
        });
        ph.fertig();
      },
    };
  },
};
