// Schlusskapitel: Photonenbilanz vom Farbstoff bis zum Detektor, Vergleich der Verfahren
import { sammelanteil, halbwertsbreite, zweiPhotonenVolumen, poisson, zufall, klemm, fest, zahl } from '../physik.js';
import { sag } from '../sprache.js';

const NM = 520, NP = 1.333; // Fluoreszenz in nm, Brechzahl um den Farbstoff (Wasser), nicht die des Immersionsmediums
// Halbwertsbreite des Flecks in nm: Mit Kamera zählt das Leuchten, beim Abtasten der Laserfleck (konfokal bei 1 AE 488 nm, Zwei Photonen 920 nm)
const weit = (NA) => halbwertsbreite(NM, NA), punktweise = (NA) => halbwertsbreite(488, NA), zweifach = (NA) => 2 * Math.sqrt(Math.LN2) * zweiPhotonenVolumen(920, NA, NP).wxy;
// Typische Durchlässe: Optik, Strahlteiler mit Sperrfilter (ohne Strahlteiler beim Lichtblatt), Lochblende bei 1 AE (Energie im ersten dunklen Ring), Quanteneffizienz
// Faustwerte 0 bis 4 für die Karte: optischer Schnitt, Tiefe, Schonung der Probe, Tempo
const VERFAHREN = [
  { name: ['Weitfeld', 'Widefield'], nr: 14, fleck: weit, filter: 0.68, blende: 1, qe: 0.82, faust: [0, 1, 2, 4] },
  { name: ['Konfokal', 'Confocal'], nr: 15, fleck: punktweise, filter: 0.68, blende: 0.84, qe: 0.45, faust: [3, 2, 1, 2] },
  { name: ['Zwei Photonen', 'Two-photon'], nr: 16, fleck: zweifach, filter: 0.68, blende: 1, qe: 0.45, faust: [3, 4, 2, 2] },
  { name: ['Lichtblatt', 'Light sheet'], nr: 17, fleck: weit, filter: 0.8, blende: 1, qe: 0.82, faust: [3, 2, 4, 4] },
  { name: ['FLIM', 'FLIM'], nr: 18, fleck: punktweise, filter: 0.68, blende: 0.84, qe: 0.45, faust: [3, 2, 1, 1] },
];
const OPTIK = 0.85, art = (p) => Math.round(p.verfahren); // die Vorführung fährt auch durch Zwischenwerte
/** Anteile nach jeder Station: ausgesandt, gesammelt, Optik, Filter, Blende, erkannt */
const stufen = (p) => { const k = VERFAHREN[art(p)], a = [1]; for (const t of [sammelanteil(p.NA, NP), OPTIK, k.filter, k.blende, k.qe]) a.push(a[a.length - 1] * t); return a; };
const eta = (p) => stufen(p)[5], erkannt = (p) => p.N0 * eta(p), sigma = (p) => VERFAHREN[art(p)].fleck(p.NA) / 2.3548, genau = (p) => sigma(p) / Math.sqrt(erkannt(p));
const rund = (x, n = 3) => zahl(Number(x.toPrecision(n)), n), prozent = (a) => `${fest(a * 100, a < 0.0995 ? 1 : 0)} %`;
export default {
  id: 'bilanz', titel: 'Die Photonenbilanz', raum: 'dunkel',
  text: 'Von hundert Photonen, die ein Farbstoff aussendet, zählt der Detektor am Ende nur wenige. Die meisten fliegen am Objektiv vorbei (Kapitel 5), andere bleiben in Glas, Filter, Lochblende (Kapitel 15) oder Detektor (Kapitel 10) hängen. Weil jedes Molekül irgendwann ausbleicht, ist sein Vorrat endlich. Jedes Verfahren ist eine andere Art, ihn auszugeben.',
  formel: '*N* = *N*_0_ · *η*     *η* = *η*_NA_ · *T* · *QE*',
  formelText: '*N*_0_ ausgesandte Photonen, *η*_NA_ Sammelanteil des Objektivs, *T* Durchlass von Optik, Filter und Blende, *QE* Quanteneffizienz',
  begriffe: [
    ['Vorrat', 'Photonen, die ein Molekül im Mittel aussendet, bis es ausbleicht. Typisch 10^4^ bis 10^6^.'],
    ['Quanteneffizienz', 'Anteil der eintreffenden Photonen, den der Detektor wirklich zählt.'],
    ['Ortsgenauigkeit', 'Standardabweichung *σ* des Flecks (Halbwertsbreite / 2,35) geteilt durch √*N*.'],
  ],
  grenze: 'Typische Werte: Optik 85 %, Filter 68 % (Lichtblatt 80 %), Kamera 82 %, Photomultiplier 45 %, Blende 84 % (1 AE, ein Punkt im Fokus; Kapitel 15 rechnet mit einer Ebene). Beim Abtasten bestimmt der Laserfleck *σ*. FLIM ist konfokal gerechnet. Untergrund fehlt.',
  frage: {
    text: 'Dein Bild rauscht. Du verdoppelst die Laserleistung. Wie viele Photonen liefert ein Molekül, bis es ausbleicht?',
    antworten: [{ t: 'Doppelt so viele' }, { t: 'Gleich viele oder weniger', richtig: true }, { t: 'Mehr, bis der Detektor gesättigt ist' }],
    warum: '**Gleich viele oder weniger.** Mehr Leistung gibt den Vorrat nur schneller aus, bei hoher Intensität bleichen viele Farbstoffe sogar früher. Das einzelne Bild wird heller, der Film dafür kürzer. Mehr holst du mit höherer *NA*, besseren Filtern und Detektoren und einem Verfahren, das nur beleuchtet, was du ansiehst.',
  },
  abb: 'Die Breite des Stroms ist die Menge des Lichts, nicht seine Richtung: links alles, rechts, was der Detektor zählt. Punkte auf der Karte: Faustwerte.',
  regler: [
    { id: 'NA', name: 'Apertur *NA*', min: 0.2, max: 1.2, schritt: 0.01, wert: 0.8, format: (v) => `${fest(v, 2)} ${v <= 0.95 ? sag('Luft', 'Air') : sag('Wasser', 'Water')}` },
    { id: 'N0', name: 'Vorrat *N*_0_', min: 1e4, max: 1e7, schritt: 1000, wert: 1e5, log: true, format: (v) => rund(v, 2) },
    { id: 'verfahren', name: 'Verfahren', min: 0, max: 4, schritt: 1, wert: 0, format: (v) => sag(...VERFAHREN[Math.round(v)].name) },
  ],
  werte: (p) => [
    { name: sag('erkannt', 'Detected'), wert: fest(eta(p) * 100, 1), einheit: '%' },
    { name: sag('Photonen *N*', 'Photons *N*'), wert: rund(erkannt(p)) },
    { name: sag('Ortsgenauigkeit', 'Precision'), wert: rund(genau(p), 2), einheit: 'nm' },
  ],
  rechnung: (p) => { const k = VERFAHREN[art(p)], T = [OPTIK, k.filter, ...(k.blende < 1 ? [k.blende] : []), k.qe].map((x) => fest(x, 2)).join(' · '); return [
    `*η* = ${fest(sammelanteil(p.NA, NP) * 100, 1)} % · ${T} = ${fest(eta(p) * 100, 1)} %`,
    `*σ* / √*N* = ${fest(sigma(p), 0)} nm / √(${rund(erkannt(p))}) = ${rund(genau(p), 2)} nm`,
  ]; },
  aufgabe: { text: 'Finde die Mitte eines Moleküls auf 1 nm genau, mit einem Vorrat von höchstens 100\u202f000 Photonen.', geschafft: (p) => p.N0 <= 1e5 && genau(p) <= 1, lob: 'Geschafft. Hohe *NA* zählt doppelt: Sie sammelt mehr Photonen und macht den Fleck kleiner. Und die Kamera zählt mehr davon als ein Photomultiplier.' },
  demo: [
    { text: 'Von hundert Photonen fliegen neunzig am Objektiv vorbei. Von den übrigen zehn zählt die Kamera fünf.', dauer: 6, p: { NA: 0.8, N0: 1e5, verfahren: 0 } },
    { text: 'Höhere *NA*: Der Strom wird breiter, und der Fleck rechts wird kleiner.', dauer: 6, p: { NA: 1.2 }, kamera: { hoehe: 34, drehung: -12 } },
    { text: 'Konfokal: Die Lochblende bringt den optischen Schnitt und kostet Licht. Der Photomultiplier zählt kaum jedes zweite.', dauer: 6, p: { verfahren: 1 }, kamera: { hoehe: 30, drehung: 8 } },
    { text: 'Bleicht der Farbstoff früh, bleibt ein körniger Fleck. Mehr Laserleistung leert den Vorrat nur schneller.', dauer: 6, p: { N0: 1e4 }, kamera: { hoehe: 30, drehung: 8 } },
    { text: 'Kein Verfahren kann alles. Wähle nach Schnitt, Tiefe, Schonung und Tempo, und geh sparsam mit jedem Photon um.', dauer: 7, p: { verfahren: 3, N0: 1e5 }, kamera: { hoehe: 34, drehung: 0 } },
  ],
  kamera: { hoehe: 32, drehung: -6 },
  quellen: [
    { titel: 'Nikon MicroscopyU: Introduction to Fluorescence Microscopy', url: 'https://www.microscopyu.com/techniques/fluorescence/introduction-to-fluorescence-microscopy' },
    { titel: 'Spring: Fluorescence Microscopy, Nikon MicroscopyU', url: 'https://www.microscopyu.com/pdfs/Spring_Fluorescence_Microscopy.pdf' },
    { titel: 'Fluorescence microscopy of single autofluorescent proteins, arXiv 0704.3853', url: 'https://arxiv.org/pdf/0704.3853' },
  ],
  en: {
    titel: 'The photon budget',
    text: 'Of every hundred photons a dye emits, the detector ends up counting only a few. Most fly past the objective (chapter 5), others are lost in the glass, the filters, the pinhole (chapter 15) or the detector (chapter 10). Because every molecule bleaches sooner or later, its photon budget is finite. Each method is a different way of spending it.',
    formelText: '*N*_0_ emitted photons, *η*_NA_ collection efficiency of the objective, *T* transmission of optics, filters and pinhole, *QE* quantum efficiency',
    begriffe: [
      ['Photon budget', 'Photons a molecule emits on average before it bleaches. Typically 10^4^ to 10^6^.'],
      ['Quantum efficiency', 'Fraction of the arriving photons that the detector really counts.'],
      ['Localisation precision', 'Standard deviation *σ* of the spot (full width at half maximum / 2.35) divided by √*N*.'],
    ],
    grenze: 'Typical values: optics 85 %, filters 68 % (light sheet 80 %), camera 82 %, photomultiplier 45 %, pinhole 84 % (1 AU, a point in focus; chapter 15 uses a plane). In scanning, the laser spot sets *σ*. FLIM is calculated as confocal. Background is left out.',
    frage: {
      text: 'Your image is noisy. You double the laser power. How many photons does a molecule deliver before it bleaches?',
      antworten: ['Twice as many', 'The same number or fewer', 'More, until the detector saturates'],
      warum: '**The same number or fewer.** More power only spends the budget faster, and at high intensity many dyes even bleach earlier. Each image gets brighter, but the movie gets shorter. You gain more from a higher *NA*, better filters and detectors, and a method that illuminates only what you are looking at.',
    },
    abb: 'Stream width is the amount of light, not its direction: on the left all of it, on the right what the detector counts. Dots on the card: rough ratings.',
    regler: { NA: { name: 'Aperture *NA*' }, N0: { name: 'Photon budget *N*_0_' }, verfahren: { name: 'Method' } },
    aufgabe: { text: 'Find the centre of a molecule to within 1 nm, with a budget of at most 100,000 photons.', lob: 'Done. A high *NA* counts twice: it collects more photons and makes the spot smaller. And the camera counts more of them than a photomultiplier does.' },
    demo: [
      'Of a hundred photons, ninety fly past the objective. Of the remaining ten, the camera counts five.',
      'Higher *NA*: the stream gets wider, and the spot on the right gets smaller.',
      'Confocal: the pinhole provides optical sectioning but costs light. The photomultiplier counts barely one photon in two.',
      'If the dye bleaches early, a grainy spot remains. More laser power only uses up the budget faster.',
      'No method can do everything. Choose by sectioning, depth, gentleness and speed, and spend every photon with care.',
    ],
  },
  szene(k, p) {
    // Der Strom liegt in einer nach hinten gekippten Ebene um die Achse y = Y, z = 0 und läuft nach +x.
    const { t, l, b, THREE } = k, Y = 3.2, W = 7, XQ = -9.1, ST = [-6.5, -1.5, 0.6, 2.2, 3.9], LEN = [2.6, 1.7, 1.7, 1.5, 1.5], WEIT = [1.1, 1.7, 1.7, 1.5, 1.7];
    const strom = k.zeige(t.gruppe()); strom.position.set(0, Y, 0); strom.rotation.x = -0.6;

    /* ---------- Bänder aus Licht: Fläche aus l.blatt, Deckung je Ecke in der Texturkoordinate ---------- */
    const deckung = (d) => 0.04 * (0.5 - Math.sin(Math.asin(1 - 2 * klemm(d, 0.001, 0.999)) / 3)); // Umkehrung von smoothstep
    const baender = (n, m, alpha) => { // n Bänder mit je m Stützstellen [x, unten, oben, Deckung]
      const g = new THREE.BufferGeometry(), pos = new Float32Array(n * m * 6), uv = new Float32Array(n * m * 4).fill(0.5), idx = [];
      for (let q = 0; q < n; q++) for (let i = 0; i < m - 1; i++) { const a = (q * m + i) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
      const f = l.blatt(1, 1, 1, { nm: NM, alpha }); f.geometry.dispose(); f.geometry = g; f.frustumCulled = false; strom.add(f);
      f.setze = (liste) => { let o = 0; for (const s of liste) for (const [x, u, v, d] of s) for (const y of [u, v]) { pos[o * 3] = x; pos[o * 3 + 1] = y; uv[o * 2] = deckung(d); o++; } g.attributes.position.needsUpdate = g.attributes.uv.needsUpdate = true; };
      return f;
    };
    const auf = (x) => { const s = klemm((x - XQ) / 1.9, 0, 1); return Math.sin(s * Math.PI / 2) ** 0.8; }; // Öffnung vom Molekül auf die volle Breite
    const MH = 24, MV = 14, haupt = baender(6, MH, 1.7), verlust = baender(10, MV, 1);
    const rand = l.strahlen(Array.from({ length: 12 }, () => Array.from({ length: MH }, () => [0, 0, 0])), { nm: NM, px: 1.6, alpha: 0.9 }); strom.add(rand);

    /* ---------- Stationen ---------- */
    const ring = (x) => Array.from({ length: 7 }, (_, i) => { const w = i / 6 * Math.PI * 2 + Math.PI / 6; return [x + Math.cos(w) * 0.42, Math.sin(w) * 0.42, 0]; }), dx = 0.42 * Math.sqrt(3);
    const molekuel = t.gruppe(t.strich(ring(-dx), { px: 2.4 }), t.strich(ring(0), { px: 2.4 }), t.strich(ring(dx), { px: 2.4 }), t.striche([[[-dx * 1.5, 0.21, 0], [-dx * 2, 0.5, 0]], [[dx * 1.5, 0.21, 0], [dx * 2, 0.5, 0]], [[0, -0.42, 0], [0, -0.85, 0]]], { px: 2.2 })); // Dreiringgerüst wie bei Fluorescein
    molekuel.position.set(XQ, 0, 0.05); molekuel.rotation.z = Math.PI / 2; molekuel.scale.setScalar(0.85); strom.add(molekuel);
    const glut = l.glut(2.6, { nm: NM }); glut.position.set(XQ, 0, 0); strom.add(glut);
    const steht = (o, x, h) => { const g = k.zeige(t.gruppe(o)), f = b.fuss(h); o.position.y = Y; g.position.x = x; g.add(f); return g; };
    steht(b.objektiv({ achse: 'x', r: 1.75, laenge: 3.4, spitze: 1.15, schnitt: true, offen: -40 }), -5, Y - 1.6).children[1].position.x = 2.2;
    const teiler = b.strahlteiler(2, 2, 0.09); teiler.rotation.y = Math.PI / 4; const st = steht(teiler, -0.25, Y - 1);
    steht(b.filter({ achse: 'x', r: 0.95 }), 0.6, Y - 1.1);
    const blende = steht(b.lochblende({ achse: 'x', b: 2.1, r: 0.22 }), 2.2, Y - 1.2);
    const roehre = steht(b.detektor({ achse: 'x', r: 0.95, laenge: 2.1 }), 3.9, Y - 0.9), kamera = steht(b.kamera({ achse: 'x', b: 2.1, tiefe: 1.7 }), 3.9, Y - 1.05); for (const g of [roehre, kamera]) g.children[1].position.x = 1.2;
    const blitz = k.zeige(l.glut(1.8, { nm: NM, alpha: 0 })); blitz.position.set(3.75, Y, 0);

    /* ---------- Der Fleck aus den erkannten Photonen ---------- */
    const NB = 23, PX = 62, SB = 3.5, schirm = l.schirm(SB, SB, { nx: NB, ny: NB, glatt: false }), tafel = k.zeige(t.gruppe(t.quader(SB + 0.34, SB + 0.34, 0.14), schirm)); schirm.position.z = 0.08; tafel.rotation.x = -0.4; tafel.position.set(8.35, 2.7, 0.1);
    const tf = k.zeige(b.fuss(1.4)); tf.position.set(8.35, 0, 0.3); k.zeige(t.strich([[5.95, Y, 0], [6.3, Y - 0.15, 0], [6.3, Y - 0.7, 0], [6.62, Y - 0.9, 0.1]], { px: 2 }));
    const male = () => { // Poisson-verteilte Zählung je Bildpunkt um das gaußförmige Mittel, immer mit denselben Zufallszahlen
      const r = zufall(7), s = sigma(p), N = erkannt(p), c = (NB - 1) / 2, f = PX * PX / (2 * Math.PI * s * s), spitze = Math.max(N * f, 1) * 1.02;
      schirm.male((u, v, i, j) => poisson(N * f * Math.exp(-((i - c) ** 2 + (j - c) ** 2) * PX * PX / (2 * s * s)), r) / spitze, { nm: NM });
    };

    /* ---------- Vergleichskarte ---------- */
    const karte = k.zeige(l.karte(11.4, 4, (g, B, H, stil) => {
      const px = H / 8.2, zh = H / 6.35, sp = [0.48, 0.628, 0.782, 0.93].map((q) => q * B); g.textBaseline = 'middle';
      g.font = `italic ${px}px "STIX Buch", serif`; g.textAlign = 'left'; g.fillText(sag('Verfahren', 'Method'), B * 0.03, zh * 0.62); g.textAlign = 'center'; g.font = `italic ${px * 0.92}px "STIX Buch", serif`; [['Schnitt', 'Sectioning'], ['Tiefe', 'Depth'], ['Schonung', 'Gentleness'], ['Tempo', 'Speed']].forEach((s, i) => g.fillText(sag(...s), sp[i], zh * 0.62)); g.fillRect(B * 0.02, zh * 1.1, B * 0.96, 2);
      VERFAHREN.forEach(({ name, nr, faust }, z) => {
        const y = zh * (1.72 + z * 0.96), an = z === art(p); if (an) { g.fillStyle = stil.tusche; g.fillRect(B * 0.012, y - zh * 0.46, B * 0.976, zh * 0.92); }
        g.fillStyle = an ? stil.papier : stil.tusche; g.strokeStyle = g.fillStyle; g.lineWidth = 2; g.textAlign = 'right'; g.font = `${px}px "STIX Buch", serif`; g.fillText(String(nr), B * 0.075, y); g.textAlign = 'left'; g.font = `${an ? 650 : 400} ${px * 1.08}px "STIX Buch", serif`; g.fillText(sag(...name), B * 0.1, y);
        faust.forEach((n, i) => { for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(sp[i] + (q - 1.5) * zh * 0.4, y, zh * 0.145, 0, 7); if (q < n) g.fill(); else { g.globalAlpha = 0.45; g.stroke(); g.globalAlpha = 1; } } });
      });
    })); karte.material.fog = schirm.material.fog = false; karte.rotation.x = -0.4; karte.position.set(1.8, 5, -4);
    for (const x of [-3, 6.6]) { const s = k.zeige(t.zylinder(0.09, 0.09, 3.2)); s.position.set(x, 1.6, -3.35); }

    /* ---------- Photonen: eine Zufallszahl u legt die Spur im Strom fest und damit das Schicksal ---------- */
    const M = 340, wolke = l.photonen(M, { nm: NM, px: 8 }); strom.add(wolke);
    const teil = Array.from({ length: M }, () => ({ u: k.zufall() - 0.5, x: -99 })); let a = stufen(p), zahlen = [0, 0], blinkt = 0, takt = 0, gezeigt = VERFAHREN[art(p)];
    const lage = (q) => { const m = Math.abs(q.u) * 2; let i = 0; while (i < 5 && m < a[i + 1]) i++; return i; }; // Station des Verlusts, 5 = erkannt
    const ende = (q) => { const n = lage(q); return n < 5 ? ST[n] + LEN[n] : ST[4]; };

    /* ---------- Beschriftung ---------- */
    const kipp = (x, y) => [x, Y + y * Math.cos(0.6), -y * Math.sin(0.6)];
    k.schild(sag('ausgesandt: 100 %', 'Emitted: 100 %'), () => kipp(-7.6, 3.5), { dx: 0, dy: -18, linie: false });
    const s1 = k.schild(sag('gesammelt', 'Collected'), [-3.6, Y - 1.6, 0.6], { dx: 0, dy: 40 }), s2 = k.schild(sag('nach den Filtern', 'After the filters'), [0.6, Y - 1.1, 0.3], { dx: 10, dy: 62, handy: false }), s3 = k.schild(sag('nach der Blende', 'After the pinhole'), [2.2, Y - 1.1, 0.3], { dx: -14, dy: 74, handy: false }), s4 = k.schild(sag('erkannt', 'Detected'), [4.4, Y - 1.05, 0.7], { dx: 16, dy: 64 });
    const s5 = k.schild(sag('Fleck', 'Spot'), [8.35, 0.1, 1], { dy: 22, linie: false });

    k.griff('NA', () => kipp(-5.75, a[1] * W / 2), { richtung: [0, Math.cos(0.6), -Math.sin(0.6)], proEinheit: 1 });

    return {
      neu(p, id) {
        a = stufen(p); const h = a.map((q) => q * W / 2), v = VERFAHREN[art(p)], konf = v.blende < 1, cam = v.qe > 0.5;
        const xs = [XQ, ...ST], strecke = (i, n) => Array.from({ length: n }, (_, j) => xs[i] + (xs[i + 1] - xs[i]) * j / (n - 1));
        haupt.setze([0, 1, 2, 3, 4, 5].map((i) => strecke(i % 5, MH).map((x) => { const w = h[i === 5 ? 1 : i] * (i % 5 ? 1 : auf(x)); return [x, -w, w, [0.4, 1, 1, 1, 1, 0.25 + 0.37 * (x - XQ) / (ST[0] - XQ)][i]]; }))); // das sechste Band ist der Teil, den das Objektiv fangen wird
        const zweig = (i, v) => Array.from({ length: MV }, (_, j) => { const s = j / (MV - 1), x = ST[i] + s * LEN[i], y = v * WEIT[i] * s * s; return [x, v * h[i + 1] + y, v * h[i] + y, (i ? 0.8 : 0.62) * (1 - s) ** 1.3]; });
        verlust.setze([0, 1, 2, 3, 4].flatMap((i) => [zweig(i, 1), zweig(i, -1)]));
        rand.setze([0, 1, 2, 3, 4].flatMap((i) => [1, -1].map((v) => strecke(i, i ? 2 : MH).map((x) => [x, v * h[i] * (i ? 1 : auf(x)), 0]))));
        blende.visible = s3.sichtbar = konf; blende.children[0].setze(h[4]); kamera.visible = cam; roehre.visible = !cam; st.visible = v !== VERFAHREN[3];
        s1.text = `${sag('gesammelt', 'Collected')}: ${prozent(a[1])}`; s2.text = `${sag('nach den Filtern', 'After the filters')}: ${prozent(a[3])}`; s3.text = `${sag('nach der Blende', 'After the pinhole')}: ${prozent(a[4])}`; s5.text = `${k.handy ? sag('Mitte', 'Centre') : `${sag('Fleck', 'Spot')} *σ* ${fest(sigma(p), 0)} nm, ${sag('Mitte', 'centre')}`} ± ${rund(genau(p), 2)} nm`;
        male(); if (v !== gezeigt) { gezeigt = v; karte.neu(); } if (id !== 'N0') zahlen = [0, 0]; s4.text = `${sag('erkannt', 'Detected')}: ${prozent(a[5])}`;
      },
      bild(zeit, dt) {
        teil.forEach((q, i) => {
          if (q.x < -50) { while (k.zufall() * 13 > ende(q) - XQ) q.u = k.zufall() - 0.5; q.x = XQ + k.zufall() * (ende(q) - XQ); } // Anfang wie im laufenden Strom: lange Wege sind häufiger
          const n = lage(q), xe = ende(q); q.x += dt * 3.2;
          if (q.x >= xe) { zahlen[0]++; if (n === 5) { zahlen[1]++; blinkt = 1; } q.u = k.zufall() - 0.5; q.x = XQ + (q.x - xe) % 0.5; return wolke.setze(i, XQ, 0, 0, { a: 0 }); }
          const s = n < 5 ? klemm((q.x - ST[n]) / LEN[n], 0, 1) : 0, y = q.u * W * auf(q.x) + Math.sign(q.u) * (n < 5 ? WEIT[n] : 0) * s * s;
          wolke.setze(i, q.x, y, 0.06, { a: s > 0 ? 0.7 * (1 - s) : n ? 1 : 0.75, gr: n ? 10 : 7 });
        });
        wolke.fertig(); blinkt = Math.max(0, blinkt - dt * 3); blitz.alpha = 0.25 + 0.75 * blinkt; takt += dt;
        if (takt > 0.5 && zahlen[0] > 0 && !k.handy) { takt = 0; s4.text = `${sag('erkannt', 'Detected')}: ${prozent(a[5])}, ${sag('hier', 'here')} ${zahlen[1]} ${sag('von', 'of')} ${zahl(zahlen[0], 4)}`; }
      },
    };
  },
};
