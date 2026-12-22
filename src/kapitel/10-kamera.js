// Kamera: Pixel tasten das Bild ab, Photonen kommen zufällig an
import { pixelObjekt, nyquistPixel, abbeGrenze, snr, psfLateral, poisson, zufall, klemm, fest, zahl } from '../physik.js';
import { sag } from '../sprache.js';

const NM = 550, NA = 1.4, PIX = 6.5; // Pixelkante in µm, üblich bei sCMOS
const FELD = [2600, 1080], NX = 130, NY = 54, ZELLE = FELD[0] / NX; // gezeigtes Feld der Probe in nm, feines Rechengitter 20 nm
const kante = (p) => pixelObjekt(PIX, p.M), passt = (p) => kante(p) <= nyquistPixel(NM, NA);
const snrText = (p) => { const s = snr(p.n, 0, p.r); return s < 10 ? zahl(s, 2) : fest(s, 1); };
/** Lichtbild am Sensor: ein Bündel aus zwei Filamenten, das sich gabelt. Dicht gesetzte Farbstoffe, jeder ein Airy-Scheibchen. Maximum 1 */
function lichtbild() {
  const punkte = []; for (let s = -1120; s <= 1120; s += 40) { const d = s < -560 ? 0 : (s + 560) / 1680 * 330; punkte.push([s, 40 * Math.sin(s / 500) + d], [s, 40 * Math.sin(s / 500) - d]); }
  const I = new Float64Array(NX * NY); let hoch = 0;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const x = (i + 0.5) * ZELLE - FELD[0] / 2, y = (j + 0.5) * ZELLE - FELD[1] / 2; let s = 0;
    for (const [a, b] of punkte) { const dx = x - a, dy = y - b; if (dx * dx + dy * dy < 640000) s += psfLateral(Math.sqrt(dx * dx + dy * dy), NM, NA); }
    I[j * NX + i] = s; hoch = Math.max(hoch, s);
  }
  return I.map((v) => v / hoch);
}
export default {
  id: 'kamera', titel: 'Die Kamera',
  text: 'Ein Kamerachip ist ein Raster aus Eimern für Photonen. Jeder Eimer, also jedes Pixel, zählt nur, wie viel Licht in ihm landet, nicht wo. Sind die Eimer zu groß, verschwinden Details, die das Objektiv schon aufgelöst hat. Und weil Photonen einzeln und zufällig eintreffen, schwankt jede Zählung. Dieses Schrotrauschen hat auch die perfekte Kamera.',
  formel: '*SNR* = *N* / √(*N* + *σ*^2^)     *p*/*M* ≤ *d*/2',
  formelText: '*N* gezählte Photonen, *σ* Ausleserauschen, *p* Pixelkante (6,5 µm), *M* Vergrößerung, *d* = *λ*/(2 *NA*) feinste Periode',
  begriffe: [
    ['Nyquist', 'Auf die feinste Periode des Bildes müssen mindestens zwei Pixel kommen.'],
    ['*SNR*', 'Signal-Rausch-Verhältnis: Signal geteilt durch seine Schwankung von Aufnahme zu Aufnahme.'],
    ['Ausleserauschen', 'Fehler der Elektronik beim Zählen, in Elektronen. Er kommt bei jeder Aufnahme dazu.'],
  ],
  grenze: '*N* zählt nachgewiesene Photonen, das sind im besten Fall 80 bis 95 % der ankommenden. Untergrund und Dunkelstrom fehlen. Der Regler hält *N* fest: Bei gleichem Licht bekommt ein Pixel nach doppelter Vergrößerung nur ein Viertel der Photonen.',
  frage: {
    text: 'Du belichtest viermal so lange, jedes Pixel zählt viermal so viele Photonen. Was macht das *SNR*?',
    antworten: [{ t: 'Es bleibt gleich, das Rauschen wächst ja mit' }, { t: 'Es vervierfacht sich' }, { t: 'Es verdoppelt sich', richtig: true }],
    warum: '**Es verdoppelt sich.** Das Signal wächst auf das Vierfache, das Schrotrauschen aber nur mit der Wurzel, also auf das Doppelte. Wer das *SNR* verzehnfachen will, braucht hundertmal so viele Photonen. Nur bei sehr wenig Licht, wenn das Ausleserauschen überwiegt, steigt es schneller.',
  },
  abb: 'Filamentbündel bei *NA* 1,4 und 550 nm. Das hellste Pixel zählt im Mittel *N* Photonen. Säulenhöhe mit automatischem Kontrast, Photonenregen ausgedünnt.',
  regler: [
    { id: 'M', name: 'Vergrößerung *M*', min: 10, max: 100, schritt: 1, wert: 25, log: true, format: (v) => `${Math.round(v)}×` },
    { id: 'n', name: 'Photonen *N*', min: 1, max: 10000, schritt: 1, wert: 30, log: true, format: (v) => String(Math.round(v)) },
    { id: 'r', name: 'Ausleserauschen *σ*', art: 'wahl', wahl: [[0.3, '0,3 e^−^'], [1.6, '1,6 e^−^'], [6, '6 e^−^']], wert: 1.6 },
  ],
  werte: (p) => [
    { name: sag('Pixel in der Probe', 'Pixel in sample'), wert: fest(kante(p), 0), einheit: 'nm' },
    { name: sag('Pixel je Periode *d*', 'Pixels per period *d*'), wert: fest(abbeGrenze(NM, NA) / kante(p), 2), einheit: passt(p) ? sag('reicht', 'enough') : sag('zu wenig', 'too few') },
    { name: sag('*SNR* hellstes Pixel', '*SNR* brightest pixel'), wert: snrText(p) },
  ],
  rechnung: (p) => [
    `*p*/*M* = 6500 nm / ${Math.round(p.M)} = ${fest(kante(p), 1)} nm, ${sag('erlaubt sind', 'the limit is')} ${fest(nyquistPixel(NM, NA), 1)} nm`,
    `*SNR* = ${Math.round(p.n)} / √(${Math.round(p.n)} + ${fest(p.r, 1)}^2^) = ${snrText(p)}`,
  ],
  aufgabe: {
    text: 'Taste fein genug ab (mindestens 2 Pixel je Periode) und erreiche im hellsten Pixel ein *SNR* von 20.',
    geschafft: (p) => passt(p) && snr(p.n, 0, p.r) >= 19.95,
    lob: 'Geschafft. Ab etwa 67-fach ist jedes Detail abgetastet, das *NA* 1,4 liefert. Noch mehr Vergrößerung zeigt nichts Neues, sie verteilt das Licht nur auf mehr Pixel.',
  },
  demo: [
    { text: 'Große Pixel in der Probe: Die Gabel verschwindet in groben Stufen, obwohl die Optik sie auflöst.', dauer: 6, p: { M: 12, n: 300, r: 1.6 } },
    { text: 'Mehr Vergrößerung legt mehr Pixel auf dieselbe Stelle. Ab zwei Pixeln je Periode ist alles da.', dauer: 7, p: { M: 72 }, kamera: { hoehe: 40, drehung: -10 } },
    { text: 'Vier Photonen im hellsten Pixel, fast ohne Ausleserauschen. Trotzdem bestimmt der Zufall, welche Säule hoch ist.', dauer: 6, p: { n: 4, r: 0.3 }, kamera: { hoehe: 30, drehung: 14 } },
    { text: 'Hundertmal mehr Photonen, zehnmal besseres *SNR*. Das Bild wird glatt.', dauer: 6, p: { n: 400 }, kamera: { hoehe: 36, drehung: -4 } },
  ],
  kamera: { hoehe: 36, drehung: -6, breite: 19, oben: 7 },
  quellen: [
    { titel: 'Hamamatsu: Calculating SNR', url: 'https://camera.hamamatsu.com/us/en/learn/technical_information/thechnical_guide/calculating_snr.html' },
    { titel: 'Nikon MicroscopyU: Optical System and Detector Requirements', url: 'https://www.microscopyu.com/techniques/fluorescence/optical-system-and-detector-requirements' },
  ],
  en: {
    titel: 'The camera',
    text: 'A camera chip is a grid of buckets for photons. Each bucket, or pixel, counts only how much light lands in it, not where. If the buckets are too large, details vanish that the objective has already resolved. And because photons arrive one by one and at random, every count fluctuates. Even a perfect camera has this shot noise.',
    formelText: '*N* photons counted, *σ* read noise, *p* pixel size (6.5 µm), *M* magnification, *d* = *λ*/(2 *NA*) finest period',
    begriffe: [
      ['Nyquist', 'At least two pixels must fall on the finest period of the image.'],
      ['*SNR*', 'Signal-to-noise ratio: signal divided by its fluctuation from exposure to exposure.'],
      ['Read noise', 'Error of the electronics when counting, in electrons. Every exposure adds it again.'],
    ],
    grenze: '*N* counts detected photons, at best 80 to 95 % of those that arrive. Background and dark current are left out. The slider holds *N* fixed: in the same light, a pixel gets only a quarter of the photons after you double the magnification.',
    frage: {
      text: 'You expose four times as long, and each pixel counts four times as many photons. What happens to the *SNR*?',
      antworten: ['It stays the same, since the noise grows too', 'It goes up fourfold', 'It doubles'],
      warum: '**It doubles.** The signal grows fourfold, but shot noise grows only with the square root, so it doubles. To raise the *SNR* tenfold you need a hundred times as many photons. Only in very low light, when read noise dominates, does it rise faster.',
    },
    abb: 'Filament bundle at *NA* 1.4 and 550 nm. The brightest pixel counts *N* photons on average. Column height with auto contrast, photon rain thinned out.',
    regler: { M: { name: 'Magnification *M*' }, n: { name: 'Photons *N*' }, r: { name: 'Read noise *σ*', wahl: { 0.3: '0.3 e^−^', 1.6: '1.6 e^−^', 6: '6 e^−^' } } },
    aufgabe: { text: 'Sample finely enough (at least 2 pixels per period) and reach an *SNR* of 20 in the brightest pixel.', lob: 'Done. From about 67×, every detail *NA* 1.4 delivers is sampled. More magnification shows nothing new, it only spreads the light over more pixels.' },
    demo: [
      'Large pixels in the sample: the fork vanishes in coarse steps, although the optics resolve it.',
      'More magnification puts more pixels on the same spot. From two pixels per period on, everything is there.',
      'Four photons in the brightest pixel, almost no read noise. Even so, chance decides which column is tall.',
      'A hundred times more photons, ten times better *SNR*. The image becomes smooth.',
    ],
  },
  szene(k, p) {
    // Chip flach auf dem Papier, Mitte (0, YC, ZC), Kanten CB x CT. Dahinter zwei Schirme mit demselben Feld der Probe
    const { t, l, b, THREE } = k, CB = 12.2, CT = CB * FELD[1] / FELD[0], ZC = 0.1, YC = 0.5, HMAX = 2.3, F = CB / FELD[0];
    const I = lichtbild(), sum = new Float64Array((NX + 1) * (NY + 1));
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) sum[(j + 1) * (NX + 1) + i + 1] = I[j * NX + i] + sum[j * (NX + 1) + i + 1] + sum[(j + 1) * (NX + 1) + i] - sum[j * (NX + 1) + i];
    // Summe des Lichtbilds bis (x, y) in Zellen, dazwischen linear
    const S = (x, y) => { x = klemm(x, 0, NX); y = klemm(y, 0, NY); const i = Math.min(NX - 1, Math.floor(x)), j = Math.min(NY - 1, Math.floor(y)), u = x - i, v = y - j, q = NX + 1; return (sum[j * q + i] * (1 - u) + sum[j * q + i + 1] * u) * (1 - v) + (sum[(j + 1) * q + i] * (1 - u) + sum[(j + 1) * q + i + 1] * u) * v; };
    // Gehäuse des Sensors mit Anschlussbeinen
    const W = CB / 2 + 0.75, D = CT / 2 + 0.55;
    const boden = k.zeige(t.quader(2 * W, 0.3, 2 * D)); boden.position.set(0, 0.25, ZC);
    const rahmen = k.zeige(t.platte([[-W, -D], [W, -D], [W, D], [-W, D]], 0.34, { loecher: [[[-CB / 2 - 0.08, -CT / 2 - 0.08], [CB / 2 + 0.08, -CT / 2 - 0.08], [CB / 2 + 0.08, CT / 2 + 0.08], [-CB / 2 - 0.08, CT / 2 + 0.08]]] })); rahmen.rotation.x = -Math.PI / 2; rahmen.position.set(0, 0.57, ZC);
    const beine = []; for (let i = 0; i < 26; i++) { const x = -W + 0.45 + i * (2 * W - 0.9) / 25; for (const vz of [1, -1]) beine.push([[x, 0.76, ZC + vz * (D - 0.42)], [x, 0.76, ZC + vz * (D - 0.08)]], [[x, 0.3, ZC + vz * D], [x, 0.02, ZC + vz * (D + 0.22)]]); }
    k.zeige(t.striche(beine, { px: 2.2, hand: 0.3 }));
    // Säulen: alle Pixel in einer Geometrie, Oberseite und vier Seiten je Pixel. Farbe und Tuschekanten kommen vom Material des Gebirges
    const MAX = 42 * 22, pos = new Float32Array(MAX * 60), nor = new Float32Array(MAX * 60), uv = new Float32Array(MAX * 40), hell = new Float32Array(MAX * 20), idx = [];
    const seiten = [[[0, 1], [1, 1], [1, 0], [0, 0]], [[0, 1], [1, 1]], [[1, 1], [1, 0]], [[1, 0], [0, 0]], [[0, 0], [0, 1]]], richt = [[0, 1, 0], [0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
    for (let q = 0; q < MAX; q++) for (let s = 0; s < 5; s++) { const o = q * 20 + s * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3); for (let e = 0; e < 4; e++) { nor.set(richt[s], (o + e) * 3); uv.set([[0, 0], [1, 0], [1, 1], [0, 1]][e], (o + e) * 2); } }
    const geo = new THREE.BufferGeometry(); for (const [n, a, g] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['aW', hell, 1]]) geo.setAttribute(n, new THREE.BufferAttribute(a, g)); geo.setIndex(idx);
    const saeulen = k.zeige(l.gebirge(1, 1, 1, { nx: 1, nz: 1, nm: NM, linien: 1 })); saeulen.geometry.dispose(); saeulen.geometry = geo; saeulen.frustumCulled = false; saeulen.position.set(0, YC, ZC);
    // Schirme
    const SB = 7.9, SH = SB * FELD[1] / FELD[0], tafel = (x) => { const g = k.zeige(t.gruppe(t.quader(SB + 0.4, SH + 0.4, 0.14))); g.children[0].position.z = -0.09; g.position.set(x, 2.17, -4.84); g.rotation.x = -0.45; for (const s of [-1, 1]) { const f = k.zeige(b.fuss(0.68)); f.position.set(x + s * 3.2, 0, -4.25); } return g; };
    const optik = l.schirm(SB, SH, { nx: NX, ny: NY, nm: NM }), kamera = l.schirm(SB, SH, { nx: NX * 2, ny: NY * 2, nm: NM, glatt: false }), to = tafel(-4.5), tk = tafel(4.5); to.add(optik); tk.add(kamera);
    optik.male((u, v, i, j) => I[(NY - 1 - j) * NX + i], { nm: NM });
    // Pixel und Belichtung. mu: erwartete Photonen, zahlen: schon gezählt, hoehe: gezeichnet
    let nx = 1, ny = 1, x0 = 0, y0 = 0, a = 100, mu = [], zahlen = [], ziel = [], ist = [], rnd = zufall(7), uhr = 0, stufe = 0, takt = 0, voll = 1, unruhig = false; const STUFEN = 24, DAUER = 3, PAUSE = 2.5;
    const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(6.283185 * rnd());
    const lies = (q) => { ziel = zahlen.map((z) => Math.max(0, (z + q.r * gauss()) / voll)); }; // Auslesen: Elektronikfehler kommt dazu
    const saeule = (q, h) => {
      const i = q % nx, j = Math.floor(q / nx), xa = klemm(x0 + i * a, 0, FELD[0]), xb = klemm(x0 + (i + 1) * a, 0, FELD[0]), za = klemm(y0 + j * a, 0, FELD[1]), zb = klemm(y0 + (j + 1) * a, 0, FELD[1]);
      const X = [xa * F - CB / 2, xb * F - CB / 2], Z = [za * F - CT / 2, zb * F - CT / 2], H = Math.min(h, 1.3) * HMAX + 0.02;
      seiten.forEach((s, n) => { for (let e = 0; e < 4; e++) { const o = q * 20 + n * 4 + e, [c, d] = n ? s[e === 0 || e === 3 ? 0 : 1] : s[e]; pos[o * 3] = X[c]; pos[o * 3 + 1] = n && e < 2 ? 0 : H; pos[o * 3 + 2] = Z[d]; hell[o] = Math.min(1, h) * (n && e < 2 ? 0.55 : 1); } });
    };
    const zeichne = (schirm = true) => {
      for (let q = 0; q < nx * ny; q++) saeule(q, ist[q]); geo.setDrawRange(0, nx * ny * 30); geo.attributes.position.needsUpdate = geo.attributes.aW.needsUpdate = true; umrande(); if (!schirm) return;
      const tx = FELD[0] / (NX * 2); kamera.male((u, v, i, j) => ist[Math.floor(((NY * 2 - 1 - j + 0.5) * tx - y0) / a) * nx + Math.floor(((i + 0.5) * tx - x0) / a)], { nm: NM });
    };
    // Ein Pixel der vorderen Reihe ist dick umrandet, seine Kanten wachsen mit der Säule. Unter U0 läge der Umriss hinter dem Rand des Gehäuses
    const leer = [[0, 0, 0], [0, 0, 0]], umrandung = k.zeige(t.striche(Array.from({ length: 7 }, () => leer), { px: 3.2, hand: 0.3, vor: 0.12 })), massOrt = [0, 1, 0], U0 = 0.78; let muster = 0;
    const umrande = () => {
      const o = muster * 60, y = Math.max(YC + pos[o + 1] + 0.01, U0), xa = pos[o], xb = pos[o + 3], za = pos[o + 8] + ZC, zb = pos[o + 2] + ZC;
      umrandung.setze([[[xa, y, zb], [xb, y, zb]], [[xb, y, zb], [xb, y, za]], [[xb, y, za], [xa, y, za]], [[xa, y, za], [xa, y, zb]], [[xa, U0, zb], [xa, y, zb]], [[xb, U0, zb], [xb, y, zb]], [[xa, U0, zb], [xb, U0, zb]]]);
    };
    // Photonenregen: Orte nach dem Lichtbild gewürfelt
    const MP = 200, regen = k.zeige(l.photonen(MP, { nm: NM, px: 7 })), spur = k.zeige(l.strahlen(Array.from({ length: MP }, () => [[0, 0, 0], [0, 0, 0]]), { nm: NM, px: 1.4, alpha: 0.5 })), tropfen = Array.from({ length: MP }, () => ({ x: 0, z: 0, s: k.zufall() }));
    const wuerfle = (q) => { for (let v = 0; v < 60; v++) { const i = Math.floor(k.zufall() * NX), j = Math.floor(k.zufall() * NY); if (k.zufall() < I[j * NX + i]) { q.x = (i + 0.5) * ZELLE; q.z = (j + 0.5) * ZELLE; return; } } };
    tropfen.forEach(wuerfle);
    k.schild(sag('Bild der Optik', 'Optical image'), [-4.5, 0.66, -4.12], { dx: 0, dy: 13, linie: false }); k.schild(sag('Bild der Kamera', 'Camera image'), [4.5, 0.66, -4.12], { dx: 0, dy: 13, linie: false });
    const sm = k.schild('', () => massOrt, { dx: 0, dy: 29 }); k.schild(sag('Photonen', 'Photons'), [-CB / 2 + 1.35, 3.2, ZC], { dx: -112, dy: 4, handy: false });
    return {
      neu(q) {
        a = kante(q); nx = Math.ceil(FELD[0] / a - 1e-6); ny = Math.ceil(FELD[1] / a - 1e-6); x0 = (FELD[0] - nx * a) / 2; y0 = (FELD[1] - ny * a) / 2; const z = a / ZELLE;
        mu = Array.from({ length: nx * ny }, (_, i) => { const xa = Math.max(0, x0 + (i % nx) * a) / ZELLE, ya = Math.max(0, y0 + Math.floor(i / nx) * a) / ZELLE, xb = Math.min(NX, xa + z), yb = Math.min(NY, ya + z); return (S(xb, yb) - S(xa, yb) - S(xb, ya) + S(xa, ya)) / ((xb - xa) * (yb - ya)); });
        const hoch = Math.max(...mu); mu = mu.map((m) => m * q.n / hoch); // Ein Pixel mittelt über seine Fläche. N soll im hellsten wirklich ankommen
        voll = q.n + 2 * Math.sqrt(q.n + q.r * q.r); // Kontrast wie bei einer Kamera nachgestellt: N plus zwei Standardabweichungen
        rnd = zufall(7); zahlen = mu.map((m) => poisson(m, rnd)); lies(q); ist = ziel.slice(); uhr = 0; stufe = STUFEN; unruhig = false; const m = Math.floor(nx / 2); muster = (ny - 1) * nx + m; zeichne();
        massOrt[0] = (x0 + (m + 0.5) * a) * F - CB / 2; massOrt[1] = U0; massOrt[2] = ZC + CT / 2; sm.text = `${sag('ein Pixel', 'one pixel')}: ${fest(a, 0)} nm ${sag('in der Probe', 'in the sample')}`;
      },
      bild(zeit, dt, q) {
        // Ablauf: Das ausgelesene Bild steht PAUSE Sekunden, dann läuft eine neue Belichtung in STUFEN gleichen Schritten, am Ende wird ausgelesen
        uhr += dt; if (uhr >= PAUSE + DAUER) { uhr = 0; zahlen = zahlen.map((z, i) => { for (let j = stufe; j < STUFEN; j++) z += poisson(mu[i] / STUFEN, rnd); return z; }); stufe = STUFEN; lies(q); unruhig = true; }
        const st = uhr < PAUSE ? STUFEN : Math.floor((uhr - PAUSE) / DAUER * STUFEN);
        if (st < stufe) { zahlen.fill(0); stufe = 0; ziel = zahlen.slice(); unruhig = true; }
        if (uhr >= PAUSE && st > stufe) { zahlen = zahlen.map((z, i) => { for (let j = stufe; j < st; j++) z += poisson(mu[i] / STUFEN, rnd); return z; }); stufe = st; ziel = zahlen.map((z) => z / voll); unruhig = true; }
        if (unruhig && dt > 0) { const f = 1 - Math.exp(-dt * 14); let weg = 0; for (let i = 0; i < ist.length; i++) { const d = ziel[i] - ist[i]; ist[i] += d * f; weg = Math.max(weg, Math.abs(d)); } if (weg < 0.004) { ist = ziel.slice(); unruhig = false; } takt += dt; zeichne(!unruhig || takt > 0.09); if (takt > 0.09) takt = 0; }
        const anzahl = Math.round(12 + (MP - 12) * Math.log10(q.n) / 4), striche = [];
        tropfen.forEach((o, i) => {
          if (i >= anzahl) { regen.setze(i, 0, 0, 0, { a: 0 }); return; }
          o.s += dt * 0.5; if (o.s >= 1) { o.s -= 1; wuerfle(o); }
          const h = ist[Math.floor((o.z - y0) / a) * nx + Math.floor((o.x - x0) / a)], unten = YC + Math.min(h, 1.3) * HMAX, x = o.x * F - CB / 2, y = 5 - o.s * (5 - unten), z = o.z * F - CT / 2 + ZC;
          regen.setze(i, x, y, z, { a: Math.min(1, o.s * 6) }); striche.push([[x, y, z], [x, Math.min(5, y + 0.5), z]]);
        });
        spur.setze(striche);
        regen.fertig();
      },
    };
  },
};
