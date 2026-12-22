// Polarisation und Differentialinterferenzkontrast: zwei Schwingungsrichtungen, ein Gangunterschied, gekreuzte Polarisatoren
import { gekreuztePolarisatoren, malus, dic, rad, fest, klemm } from '../physik.js';
import { sag } from '../sprache.js';

const LAM = 550, DN = 0.009, SCHER = 0.2; // Wellenlänge in nm, Doppelbrechung von Quarz, Scherung in µm
/* ---------- Kristalle auf dem Objektträger ---------- */
// Lage in µm, halbe Länge und Breite, Winkel der langsamen Achse gegen den großen Kristall, Dicke relativ zu ihm
const KRISTALLE = [[0, 0, 6.4, 2.5, 0, 1], [-6.2, -5.4, 2.4, 0.9, 70, 0.8], [6.6, 4.6, 2.7, 1.1, 38, 0.75], [6.2, -5.8, 1.9, 0.8, -25, 0.85], [-5.6, 6.6, 1.8, 0.8, 20, 0.7]];
/** Dicke des Kristalls an der Stelle (l längs, q quer), 0 außerhalb, 1 auf der Fläche; die Kanten sind abgeschrägt */
const kristallDicke = (l, q, L, B) => { const d = Math.min(B - Math.abs(q), (L - Math.abs(l) - Math.abs(q) * 0.6) * 0.86); return klemm(d / (B * 0.42), 0, 1); };
/* ---------- Zelle: optischer Weg in nm über dem Umfeld ---------- */
const MIN = 5.5; // µm je Einheit der Zeichnung
const HALB = [8.6, 4.3], MITTE = [0.6, 2.7], SAAT = 1;
const rand = (w) => 1 + 0.13 * Math.sin(w * 2 + SAAT) + 0.08 * Math.sin(w * 3 + SAAT * 2.7) + 0.05 * Math.sin(w * 5 + SAAT * 1.3);
const KOERNER = [[-0.45, 0.2, 0.09, 26], [-0.62, -0.12, 0.08, 22], [-0.3, -0.45, 0.08, 24], [0.62, 0.12, 0.08, 24], [0.55, -0.32, 0.07, 20], [-0.28, 0.52, 0.07, 20], [0.12, 0.03, 0.09, 30]];
/** q nach rechts, y nach oben, in µm, Probe ungedreht. Die Achse des Mikroskops trifft (0, 0), also die untere Flanke */
function weg(q, y) {
  const u = (q - MITTE[0]) / HALB[0], v = (y - MITTE[1]) / HALB[1], r = Math.hypot(u, v) / rand(Math.atan2(v, u));
  if (r > 1.2) return 0; let h = r < 1 ? 170 * (1 - r * r) ** 1.5 : 0;
  const k = Math.hypot(u - 0.12, (v) * 0.85) / 0.34; if (k < 1) h += 55 * (1 - k * k);
  for (const [a, b, g, n] of KOERNER) { const e = ((u - a) ** 2 * 4 + (v - b) ** 2) / (g * g); if (e < 6) h += n * Math.exp(-e); }
  return h;
}
const gedreht = (q, y, th) => { const c = Math.cos(th), s = Math.sin(th); return [c * q - s * y, c * y + s * q]; };
const wegGedreht = (q, y, th) => weg(...gedreht(q, y, th));
/** Unterschied der optischen Wege beider Strahlen in nm, unterer minus oberer. Die Scherrichtung zeigt nach unten: So werden obere Flanken hell,
    und das Relief wirkt wie von oben beleuchtet */
const unterschied = (q, y, th, s = SCHER) => wegGedreht(q, y - s / 2, th) - wegGedreht(q, y + s / 2, th);
const flanke = (p) => unterschied(0, 0, rad(p.theta));
const phase = (nm) => 2 * Math.PI * nm / LAM;
const hell = (p) => (p.verfahren === 'pol' ? gekreuztePolarisatoren(rad(p.theta), DN, p.gamma / DN / 1000, LAM) : dic(phase(flanke(p)), phase(p.gamma)));
/** Faktor, der den Untergrund des DIC-Bilds auf dieselbe Helligkeit bringt. Nahe 0 und 550 nm reicht das Licht dafür nicht */
const belichtung = (p) => 0.46 / Math.max(dic(0, phase(p.gamma)), 0.006);
const pz = (x, n = 0) => fest(x * 100, n);

export default {
  id: 'polarisation', titel: 'Polarisation und DIC',
  text: 'Ein Polarisator lässt nur Licht durch, das in einer Richtung schwingt. Ein zweiter, um 90° gedreht, sperrt es ganz. Ein Kristall dazwischen zerlegt die Welle in zwei Anteile und bremst einen stärker: Er erscheint hell. Differentialinterferenzkontrast (DIC) nutzt das für Zellen: Das Bild zeigt, wie verschieden zwei eng benachbarte Strahlen gebremst werden.',
  formel: '*I* = *I*_0_ · sin²(2*θ*) · sin²(π · *Γ* / *λ*)',
  formelText: '*θ* Winkel zwischen Kristallachse und Polarisator, *Γ* = Δ*n* · *d* Gangunterschied: So weit liegt der langsame Anteil zurück. *I*_0_ Licht hinter dem Polarisator',
  begriffe: [
    ['Doppelbrechung', 'Zwei Schwingungsrichtungen, zwei Brechzahlen. Ihr Unterschied Δ*n* ist bei Quarz 0,009.'],
    ['Nomarski-Prisma', 'Teilt einen Strahl in zwei, versetzt entlang der Scherrichtung. Ein zweites vereint sie.'],
    ['Bias', 'Gangunterschied, den man bei DIC zugibt, indem man das zweite Prisma verschiebt.'],
  ],
  grenze: 'Gerechnet mit 550 nm und idealen Polarisatoren. Weißes Licht gäbe Farben. Die Maßstäbe sind gemischt: Im Kristall liegen bis zu 170 Wellenlängen, die DIC-Strahlen trennen nur 0,2 µm. Das DIC-Bild ist auf gleichen Untergrund belichtet, sein Kontrast verstärkt.',
  frage: {
    text: 'Im DIC-Bild wirkt der Zellkern wie ein Hügel, den Licht von einer Seite trifft. Was zeigt der Schatten?',
    antworten: [{ t: 'Wie hoch der Kern aus der Zelle ragt' }, { t: 'Wo der optische Weg steigt oder fällt', richtig: true }, { t: 'Schräges Licht, das der Kern abschattet' }],
    warum: '**Die Steigung des optischen Wegs.** Wo Dicke oder Brechzahl entlang der Scherrichtung zunehmen, wird es hell, auf der Gegenseite dunkel. Auch ein flacher Kern mit höherer Brechzahl sieht aus wie ein Hügel. Stelle *Γ* bei DIC von 50 auf 500 nm, das wirkt bei 550 nm Licht wie −50 nm: Aus dem Hügel wird eine Mulde, obwohl die Zelle gleich bleibt.',
  },
  abb: 'Die Welle läuft durch gekreuzte Polarisatoren zur Kamera. Drehe die Probe und ändere *Γ*. Bei DIC ist *Γ* der Bias am zweiten Prisma.',
  regler: [
    { id: 'verfahren', name: 'Verfahren', art: 'wahl', wahl: [['pol', 'Polarisation'], ['dic', 'DIC']], wert: 'pol' },
    { id: 'theta', name: 'Drehung der Probe *θ*', min: 0, max: 180, schritt: 1, wert: 30, einheit: '°' },
    { id: 'gamma', name: 'Verzögerung *Γ*', min: 0, max: 550, schritt: 5, wert: 140, einheit: 'nm' },
  ],
  werte: (p) => (p.verfahren === 'pol' ? [
    { name: sag('Helligkeit *I*/*I*_0_', 'Brightness *I*/*I*_0_'), wert: pz(hell(p)), einheit: '%' },
    { name: sag('*Γ* im Kristall', '*Γ* in the crystal'), wert: fest(p.gamma, 0), einheit: 'nm' },
    { name: sag('langsamer Anteil', 'Slow component'), wert: pz(malus(rad(p.theta))), einheit: '%' },
  ] : [
    { name: sag('Helligkeit Mitte', 'Centre brightness'), wert: pz(hell(p), 1), einheit: '%' },
    { name: sag('*Γ* durch die Zelle', '*Γ* from the cell'), wert: fest(flanke(p), 1), einheit: 'nm' },
    { name: sag('Untergrund', 'Background'), wert: pz(dic(0, phase(p.gamma)), 1), einheit: '%' },
  ]),
  rechnung: (p) => { const s = flanke(p); return p.verfahren === 'pol'
    ? [`*Γ* = Δ*n* · *d* = ${fest(DN, 3)} · ${fest(p.gamma / DN / 1000, 1)} µm = ${p.gamma.toFixed(0)} nm`,
      `*I*/*I*_0_ = sin²(${fest(2 * p.theta, 0)}°) · sin²(180° · ${p.gamma.toFixed(0)}/550) = ${pz(hell(p))} %`]
    : [`${sag('*Γ*_Zelle_ = Steigung · Versatz', '*Γ*_cell_ = slope · shear')} = ${fest(s / SCHER, 1)} nm/µm · ${fest(SCHER, 1)} µm = ${fest(s, 1)} nm`,
      `*I*/*I*_0_ = sin²(180° · (${p.gamma.toFixed(0)} ${s < -0.05 ? '−' : '+'} ${fest(Math.abs(s), 1)})/550) = ${pz(hell(p), 1)} %`]; },
  aufgabe: { text: 'Polarisation: Bringe mehr als 99 % des Lichts durch den gekreuzten Analysator.', geschafft: (p) => p.verfahren === 'pol' && hell(p) > 0.99, lob: 'Geschafft: *Γ* ist eine halbe Wellenlänge, die Achse liegt 45° schräg zum Polarisator. So eine Platte dreht die Schwingung um 90°, genau in die Richtung des Analysators.' },
  demo: [
    { text: 'Liegt die Kristallachse genau in Richtung des Polarisators, bleibt die Welle, wie sie ist. Der Analysator sperrt sie.', dauer: 6, p: { verfahren: 'pol', theta: 0, gamma: 275 } },
    { text: 'Gedreht zerlegt der Kristall die Welle in zwei Anteile. Einer bleibt zurück, und hinter dem Analysator wird es hell.', dauer: 7, p: { theta: 45 }, kamera: { drehung: 2, hoehe: 34 } },
    { text: 'Bei einer ganzen Wellenlänge passt alles wieder zusammen. Der große Kristall wird dunkel, nur sein dünner Rand leuchtet.', dauer: 6, p: { gamma: 550 } },
    { text: 'DIC: Ein Prisma macht aus einem Strahl zwei. Die Zelle bremst den einen stärker, das Bild zeigt den Unterschied.', dauer: 7, p: { verfahren: 'dic', theta: 0, gamma: 50 }, kamera: { drehung: 12, hoehe: 28 } },
    { text: '500 nm wirken bei 550 nm Licht wie −50 nm: Aus Hügeln werden Mulden. Das Relief zeigt Steigungen, keine Höhen.', dauer: 7, p: { gamma: 500 } },
  ],
  kamera: { hoehe: 30, drehung: 9, breite: 21, oben: 7 },
  quellen: [
    { titel: 'Nikon MicroscopyU: Principles of Birefringence', url: 'https://www.microscopyu.com/techniques/polarized-light/principles-of-birefringence' },
    { titel: 'Evident: Fundamental Concepts in DIC Microscopy', url: 'https://evidentscientific.com/en/microscope-resource/knowledge-hub/techniques/dic/dicintro' },
    { titel: 'Optical Microscopy of Soft Matter Systems (arXiv 1108.3287)', url: 'https://arxiv.org/pdf/1108.3287' },
  ],
  en: {
    titel: 'Polarisation and DIC',
    text: 'A polariser lets through only light that vibrates in one direction. A second one, turned by 90°, blocks it completely. A crystal in between splits the wave into two components and slows one of them more: the crystal looks bright. Differential interference contrast (DIC) uses this for cells: the image shows how differently two closely spaced rays are slowed.',
    formelText: '*θ* angle between crystal axis and polariser, *Γ* = Δ*n* · *d* retardance: how far the slow component lags behind. *I*_0_ light behind the polariser',
    begriffe: [
      ['Birefringence', 'Two directions of vibration, two refractive indices. In quartz they differ by Δ*n* = 0.009.'],
      ['Nomarski prism', 'Splits a ray into two, offset along the shear direction. A second prism recombines them.'],
      ['Bias', 'Retardance that you add in DIC by shifting the second prism.'],
    ],
    grenze: 'Calculated for 550 nm and ideal polarisers. White light would give colours. The scales are mixed: up to 170 wavelengths fit into the crystal, the DIC rays are only 0.2 µm apart. The DIC image is exposed for a constant background, its contrast is enhanced.',
    frage: {
      text: 'In the DIC image the nucleus looks like a hill lit from one side. What does the shadow show?',
      antworten: ['How far the nucleus rises out of the cell', 'Where the optical path length rises or falls', 'Oblique light that the nucleus blocks'],
      warum: '**The slope of the optical path length.** Where thickness or refractive index increases along the shear direction, the image is bright, on the opposite side dark. A flat nucleus with a higher refractive index also looks like a hill. In DIC, raise *Γ* from 50 to 500 nm, which acts like −50 nm for 550 nm light: the hill becomes a hollow, although the cell stays the same.',
    },
    abb: 'The wave runs through crossed polarisers to the camera. Rotate the sample and change *Γ*. In DIC, *Γ* is the bias at the second prism.',
    regler: { verfahren: { name: 'Method', wahl: { pol: 'Polarisation', dic: 'DIC' } }, theta: { name: 'Sample rotation *θ*' }, gamma: { name: 'Retardance *Γ*' } },
    aufgabe: { text: 'Polarisation: get more than 99 % of the light through the crossed analyser.', lob: 'Done: *Γ* is half a wavelength, and the axis lies at 45° to the polariser. Such a plate turns the vibration by 90°, exactly into the direction of the analyser.' },
    demo: [
      'If the crystal axis lies exactly along the polariser, the wave stays as it is. The analyser blocks it.',
      'Once rotated, the crystal splits the wave into two components. One lags behind, and light gets past the analyser.',
      'At one full wavelength everything fits together again. The large crystal goes dark, only its thin edge glows.',
      'DIC: a prism turns one ray into two. The cell slows one of them more, and the image shows the difference.',
      'For 550 nm light, 500 nm acts like −50 nm: hills become hollows. The relief shows slopes, not heights.',
    ],
  },
  szene(k, p) {
    // Die Achse läuft schräg über die Seite, damit man auf die Scheiben schauen kann. In der Gruppe g:
    // s entlang der Achse, y nach oben, q quer (zum Betrachter). Schwingungsrichtung w: Grad von y nach hinten gekippt.
    const { t, l, b } = k, nm = LAM, Y = 3.2, SCHRAEG = rad(24), Z0 = -1.1, L = 2.2, A = 1.45;
    const ST = { pol: -6.5, p1: -4.7, l1: -2.9, probe: -0.9, l2: 1.2, p2: 3, ana: 5, kam: 7.7 };
    const g = k.zeige(t.gruppe()); g.rotation.y = -SCHRAEG; g.position.z = Z0;
    const ort = (s, y, q) => [s * Math.cos(SCHRAEG) - q * Math.sin(SCHRAEG), y, Z0 + s * Math.sin(SCHRAEG) + q * Math.cos(SCHRAEG)];
    const richt = (w) => [Math.cos(rad(w)), -Math.sin(rad(w))]; // [y, q]
    const an = (s, w, r) => { const [y, q] = richt(w); return [s, Y + y * r, q * r]; };
    const rein = (o, s = 0, y = 0, q = 0) => { o.position.set(s, y, q); g.add(o); return o; };
    const stange = (s, h, ziel = g) => { const o = t.zylinder(0.11, 0.11, h, { kante: 0 }); o.position.set(s, 0.16 + h / 2, 0); ziel.add(o); return o; };

    /* ---- feste Geräte ---- */
    rein(b.schiene(20)); rein(t.strich([[-8.6, Y, 0], [ST.kam, Y, 0]], { px: 1, strich: 0.5, alpha: 0.6 }));
    rein(b.lampe({ laenge: 1.7, r: 1 }), -8.5, Y); stange(-9.4, Y - 1.1);
    rein(b.kamera({ b: 1.8, tiefe: 1.5 }), ST.kam, Y); stange(ST.kam + 1.1, Y - 1);
    const scheibe = (s, w, dreh = 0) => {
      const o = t.gruppe(b.filter({ achse: 'x', r: 1.9 })), li = [];
      for (let i = -5; i <= 5; i++) { const q = i * 0.33, h = Math.sqrt(1.86 ** 2 - q * q); li.push([[0.06, -h, q], [0.06, h, q]]); }
      o.add(t.striche(li, { px: 1.3 }), t.pfeil([0.09, -1.7, 0], [0.09, 1.7, 0], { px: 3, doppelt: true, spitze: 0.55 }));
      o.rotation.set(-rad(w), -rad(dreh), 0, 'YXZ'); stange(s, Y - 2.1); return rein(o, s, Y);
    };
    scheibe(ST.pol, 45); scheibe(ST.ana, -45, 24); // etwas um die Hochachse gedreht, sonst steht der Analysator in der Buchansicht auf Kante

    /* ---- Drehtisch mit beiden Proben ---- */
    const tisch = rein(t.gruppe(), ST.probe, Y); stange(ST.probe, Y - 2.4);
    tisch.add(t.drehkoerper([[2, -0.12], [2.42, -0.12], [2.42, 0.12], [2, 0.12], [2, -0.12]], { achse: 'x' }), t.zylinder(2, 2, 0.06, { achse: 'x', glas: true, px: 1, alpha: 0.2 }));
    tisch.add(t.striche(Array.from({ length: 24 }, (_, i) => { const w = i / 24 * 6.2832, r = i % 6 ? 2.24 : 2.08; return [[0.13, Math.cos(w) * r, Math.sin(w) * r], [0.13, Math.cos(w) * 2.4, Math.sin(w) * 2.4]]; }), { px: 1.2 }));
    rein(t.striche([[[0, 2.5, 0], [0, 2.85, 0.12]], [[0, 2.5, 0], [0, 2.85, -0.12]], [[0, 2.85, 0.12], [0, 2.85, -0.12]]], { px: 2 }), ST.probe + 0.13, Y);
    const steine = t.gruppe(), scheiben = []; tisch.add(steine);
    for (const [q, y, len, br, w, d] of KRISTALLE) {
      const a = len / MIN, c = br / MIN, o = t.platte([[-a, 0], [-a + c * 0.6, c], [a - c * 0.6, c], [a, 0], [a - c * 0.6, -c], [-a + c * 0.6, -c]], 1, { glas: true, px: len > 4 ? 2 : 1.2, alpha: 0.42 });
      o.rotation.set(0, Math.PI / 2, Math.PI / 2); const h = t.gruppe(o); h.rotation.x = -rad(45 - w); h.position.set(0, y / MIN, q / MIN); steine.add(h); scheiben.push([o, h, d]);
    }
    const achse = t.striche([[[0, -1.6, 0], [0, 1.6, 0]]], { px: 2, strich: 0.32 }); achse.rotation.x = -rad(45); steine.add(achse);
    const zelle = b.zelle({ r: 1, hoehe: 0.62, saat: SAAT }); zelle.scale.set(HALB[0] / MIN, 1, HALB[1] / MIN / 0.85); zelle.rotation.set(-Math.PI / 2, 0, -Math.PI / 2);
    zelle.position.set(0.03, MITTE[1] / MIN, MITTE[0] / MIN); const flach = t.gruppe(zelle), h = 0.52; tisch.add(flach);
    const umriss = (n, f) => Array.from({ length: n }, (_, i) => { const w = i / n * 6.2832, [u, v] = f(w); return [h, (MITTE[1] + v * HALB[1]) / MIN, (MITTE[0] + u * HALB[0]) / MIN]; });
    flach.add(t.strich(umriss(44, (w) => [Math.cos(w) * rand(w) * 0.97, Math.sin(w) * rand(w) * 0.97]), { geschlossen: true, px: 2 }), t.strich(umriss(28, (w) => [0.12 + 0.34 * Math.cos(w), 0.4 * Math.sin(w)]), { geschlossen: true, px: 1.7 }));
    flach.add(t.striche(KOERNER.flatMap(([a, c]) => { const q = umriss(8, (w) => [a + 0.035 * Math.cos(w), c + 0.07 * Math.sin(w)]); return q.map((e, i) => [e, q[(i + 1) % 8]]); }), { px: 1.6 }));

    /* ---- Teile für DIC ---- */
    const dicTeile = rein(t.gruppe());
    const prisma = (s, vz) => {
      const o = t.gruppe(), h = 1.5, c = 0.42; o.add(t.platte([[-c, -h * vz], [c, h * vz], [-c, h * vz]], 2.6, { glas: true, px: 1.7, alpha: 0.4 }), t.platte([[-c, -h * vz], [c, -h * vz], [c, h * vz]], 2.6, { glas: true, px: 1.7, alpha: 0.4 }));
      o.position.set(s, Y, 0); dicTeile.add(o); return o;
    };
    prisma(ST.p1, 1); const prisma2 = prisma(ST.p2, -1), fuss2 = stange(ST.p2, 1, dicTeile); stange(ST.p1, Y - 1.6, dicTeile);
    for (const s of [ST.l1, ST.l2]) { const o = t.linse(3, 3.2, 3.2, { achse: 'x', px: 1.6 }); o.position.set(s, Y, 0); const r = t.ring(1.56, 0.08, { achse: 'x', px: 1.3 }); r.position.set(s, Y, 0); dicTeile.add(o, r); stange(s, Y - 1.7, dicTeile); }

    /* ---- Licht ---- */
    const NK = 64, NS = 34;
    const welle = (px = 3.4) => { const o = { k: l.strahl(Array.from({ length: NK + 1 }, () => [0, 0, 0]), { nm, px }), f: l.strahlen(Array.from({ length: NS }, () => [[0, 0, 0], [0, 0, 0]]), { nm, px: 1.5, alpha: 0.5 }) }; g.add(o.k, o.f); return o; };
    /** Welle von s0 bis s1, Schwingungsrichtung w, Amplitude a (mit Vorzeichen), Phase ph(s), Mittellinie um hoch(s) versetzt */
    const lege = (o, s0, s1, w, a, ph, hoch = null) => {
      const [y, q] = richt(w), pt = (s) => { const e = a * Math.cos(ph(s)), h = Y + (hoch ? hoch(s) : 0); return [s, h + y * e, q * e]; };
      o.k.visible = o.f.visible = Math.abs(a) > 0.012; if (!o.k.visible) return;
      o.k.setze(Array.from({ length: NK + 1 }, (_, i) => pt(s0 + (s1 - s0) * i / NK)));
      o.f.setze(Array.from({ length: NS }, (_, i) => { const s = s0 + (s1 - s0) * (i + 0.5) / NS; return [[s, Y + (hoch ? hoch(s) : 0), 0], pt(s)]; }));
    };
    const w0 = welle(3.8), w1 = welle(), w2 = welle(), w3 = welle(3.8), b1 = welle(2.8), b2 = welle(2.8);
    g.add(l.strahlen([0, 45, 90, 135].map((w) => [an(-7.6, w, 0.95), an(-7.6, w, -0.95)]), { nm, px: 2.4 }));
    rein(l.buendel([[0, 0.55], [2, 0.55]], { nm, alpha: 0.4 }), -8.5, Y); const aus = rein(l.buendel([[0, 0.5], [ST.kam - ST.ana, 0.5]], { nm, alpha: 0.5 }), ST.ana, Y);

    /* ---- Bild und Diagramm ---- */
    const bild = k.zeige(t.gruppe()); bild.position.set(7.1, 2.55, -4.3); bild.rotation.x = -0.35; bild.add(t.quader(4.9, 4.9, 0.12)); bild.children[0].position.z = -0.08;
    const NB = 108, schirm = l.schirm(4.55, 4.55, { nx: NB, ny: NB, nm }); schirm.position.z = 0.02; bild.add(schirm);
    const karte = l.karte(6.6, 3.9, (c, B, H, stil) => maleKarte(c, B, H, stil, p)); const tafel = k.zeige(t.gruppe(t.quader(6.7, 4, 0.1), karte)); tafel.children[0].position.z = -0.08; tafel.position.set(-6, 1.5, 1.6); tafel.rotation.x = -0.75;

    /* ---- Schilder ---- */
    const s = {
      p: k.schild(sag('Polarisator', 'Polariser'), ort(ST.pol, Y + 2.1, 0), { dx: -10, dy: -26 }), pr: k.schild(sag('Prisma 1, teilt', 'Prism 1, splits'), ort(ST.p1, Y + 1.5, 0), { dx: 0, dy: -44, handy: false }),
      pv: k.schild(sag('Prisma 2, vereint', 'Prism 2, recombines'), () => ort(ST.p2, prisma2.position.y + 1.5, 0), { dx: -26, dy: -32, handy: false }),
      o: k.schild(sag('Kristall', 'Crystal'), ort(ST.probe, Y + 1.72, 1.72), { dx: -44, dy: -52 }), m: k.schild('', () => mass.ort, { dx: 0, dy: 42 }),
      a: k.schild(sag('Analysator, gekreuzt', 'Analyser, crossed'), ort(ST.ana, Y - 2, 0), { dx: -86, dy: 60 }), b: k.schild(sag('Kamerabild', 'Camera image'), [7.1, 4.95, -5.2], { dx: 0, dy: -14, linie: false }),
    };
    const mass = { ort: ort(2, Y - 1.7, 0), pfeil: rein(t.pfeil([0, 0, 0], [1, 0, 0], { px: 1.8, doppelt: true, spitze: 0.2 })), lote: rein(t.striche([[[0, 0, 0], [0, 1, 0]], [[0, 0, 0], [0, 1, 0]]], { px: 1, strich: 0.16 })) };
    k.griff('theta', () => { const w = rad(p.theta) + 0.5; return ort(ST.probe, Y + Math.cos(w) * 2.5, Math.sin(w) * 2.5); }, { richtung: [0, -1, 0], proEinheit: 28 });
    let uhr = 0;
    return {
      neu(p, id) {
        if (id === 'verfahren') { const start = p.verfahren === 'pol' ? 140 : 50; if (p.gamma !== start) return k.setze('gamma', start); } // jedes Verfahren beginnt mit einem Wert, der etwas zeigt
        const pol = p.verfahren === 'pol', th = rad(p.theta), kb = phase(p.gamma);
        tisch.rotation.x = th; steine.visible = pol; flach.visible = dicTeile.visible = !pol; const hub = 0.8 * p.gamma / LAM; prisma2.position.y = Y + hub; fuss2.scale.y = Y - 1.66 + hub; fuss2.position.y = 0.16 + fuss2.scale.y / 2; // mittig ist der Bias null
        for (const [o, h, d] of scheiben) { const e = Math.max(0.05, 1.25 * p.gamma / LAM * d); o.scale.z = e; h.position.x = 0.04 + e / 2; }
        achse.position.x = 0.1 + 1.25 * p.gamma / LAM;
        s.pr.sichtbar = s.pv.sichtbar = !pol; s.o.text = pol ? sag('Kristall', 'Crystal') : sag('Zelle', 'Cell'); aus.alpha = 0.85 * Math.sqrt(hell(p));
        const u = 11, faden = (q, y) => (Math.min(Math.abs(q + y), Math.abs(q - y)) < 0.09 && Math.hypot(q, y) > 1.1 ? 0.1 : 0);
        if (pol) {
          const alle = KRISTALLE.map(([q0, y0, len, br, w, d]) => ({ q0, y0, len, br, d, dy: Math.cos(rad(45 - w)), dq: -Math.sin(rad(45 - w)), hell: Math.sin(2 * (th + rad(w))) ** 2 }));
          schirm.male((a, c) => {
            const [q, y] = gedreht(a * u, c * u, th); let I = 0;
            for (const o of alle) { const e = (y - o.y0) * o.dy + (q - o.q0) * o.dq, f = (q - o.q0) * o.dy - (y - o.y0) * o.dq; if (Math.abs(e) < o.len && Math.abs(f) < o.br) I = o.hell * Math.sin(Math.PI * p.gamma * o.d * kristallDicke(e, f, o.len, o.br) / LAM) ** 2; }
            return I + faden(a * u, c * u);
          });
        } else {
          // Belichtet auf gleichen Untergrund, wie es eine Kamera tut; hoch 2,2 gleicht die Tonkurve von male() aus
          const ziel = belichtung(p);
          schirm.male((a, c) => (dic(phase(unterschied(a * u, c * u, th)), kb) * ziel) ** 2.2 + faden(a * u, c * u) * 0.4);
        }
        karte.neu();
      },
      bild(t, dt, p) {
        uhr += dt; const pol = p.verfahren === 'pol', th = rad(p.theta), kw = 2 * Math.PI / L, z = -kw * 0.9 * uhr, d = phase(p.gamma);
        const grund = (q) => (x) => kw * (x - ST.pol) + z + q;
        if (pol) {
          const s0 = ST.probe, dick = Math.max(0.05, 1.25 * p.gamma / LAM), rampe = (x) => klemm((x - s0) / dick, 0, 1);
          lege(w0, ST.pol, s0, 45, A, grund(0));
          lege(w1, s0, ST.ana, 45 - p.theta, A * Math.cos(th), (x) => grund(0)(x) + d * rampe(x));
          lege(w2, s0, ST.ana, 135 - p.theta, A * Math.sin(th), grund(0));
          // Hinter dem Analysator bleibt die Summe beider Anteile in dessen Richtung, das Vorzeichen folgt aus sin 2θ
          lege(w3, ST.ana, ST.kam, -45, A * Math.sin(2 * th) * Math.sin(d / 2), grund(d / 2 + Math.PI / 2));
          b1.k.visible = b1.f.visible = b2.k.visible = b2.f.visible = false;
        } else {
          // Anteil 1 schwingt in y (Scherrichtung) und läuft oben, Anteil 2 schwingt quer, läuft unten und bekommt den Bias.
          // Gezeichnet liegen sie weit auseinander, ihr Wegunterschied ist trotzdem der echte
          const vs = 0.5, fl = flanke(p), mitte = wegGedreht(0, 0, th), h1 = mitte - fl / 2, h2 = mitte + fl / 2, a = A * Math.SQRT1_2, zu = (x) => vs * klemm((x - ST.p1) / (ST.l1 - ST.p1), 0, 1) * klemm((ST.p2 - x) / (ST.p2 - ST.l2), 0, 1);
          const durch = (h) => (x) => grund(0)(x) + phase(h) * klemm((x - ST.probe) / 0.7, 0, 1);
          lege(w0, ST.pol, ST.p1, 45, A, grund(0)); lege(b1, ST.p1, ST.p2, 0, 0.42, durch(h1), zu); lege(b2, ST.p1, ST.p2, 90, 0.42, durch(h2), (x) => -zu(x));
          lege(w1, ST.p2, ST.ana, 0, a, grund(phase(h1))); lege(w2, ST.p2, ST.ana, 90, a, grund(phase(h2) + d));
          lege(w3, ST.ana, ST.kam, -45, A * Math.sin((phase(fl) + d) / 2), grund(phase(mitte) + d / 2 - Math.PI / 2));
        }
        // Maßpfeil zwischen zwei Wellenbergen: der langsame Anteil liegt um Γ zurück
        const zeig = pol && p.gamma > 40 && Math.abs(Math.sin(2 * th)) > 0.05; mass.pfeil.visible = mass.lote.visible = s.m.sichtbar = zeig;
        if (zeig) {
          let berg = ((-z / kw + ST.pol - 1.9) % L + L) % L + 1.9; const lang = berg - p.gamma / LAM * L, y0 = Y - 1.75;
          mass.pfeil.setze([lang, y0, 0], [berg, y0, 0]); mass.lote.setze([[[lang, Y, 0], [lang, y0, 0]], [[berg, Y, 0], [berg, y0, 0]]]); mass.ort = ort((lang + berg) / 2, y0, 0); s.m.text = '*Γ*';
        }
      },
    };
  },
};

/** Karte: bei Polarisation Helligkeit über dem Drehwinkel, bei DIC ein Schnitt durch die Zelle entlang der Scherrichtung */
function maleKarte(c, B, H, stil, p) {
  const px = B / 17, x0 = B * 0.06, x1 = B * 0.95, text = (s, x, y, a = 'left') => { c.fillStyle = stil.tusche; c.textAlign = a; c.fillText(s, x, y); };
  c.font = `${px}px "STIX Buch", serif`; const linie = (f, n = 120) => { c.beginPath(); for (let i = 0; i <= n; i++) { const q = i / n; c[i ? 'lineTo' : 'moveTo'](x0 + (x1 - x0) * q, f(q)); } };
  if (p.verfahren === 'pol') {
    const y0 = H * 0.82, y1 = H * 0.26, X = (g) => x0 + (x1 - x0) * g / 180, I = (g) => gekreuztePolarisatoren(rad(g), DN, p.gamma / DN / 1000, LAM);
    text(sag('Helligkeit beim Drehen', 'Brightness as you rotate'), x0, px * 1.35); c.strokeStyle = stil.blass; c.lineWidth = 2; for (const g of [0, 45, 90, 135, 180]) { c.beginPath(); c.moveTo(X(g), y1); c.lineTo(X(g), y0); c.stroke(); text(g + '°', X(g), H * 0.82 + px * 1.1, g === 0 ? 'left' : g === 180 ? 'right' : 'center'); }
    c.strokeStyle = stil.tusche; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.stroke();
    c.strokeStyle = stil.blass; c.lineWidth = 2; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(x0, y1); c.lineTo(x1, y1); c.stroke(); c.setLineDash([]); text('100 %', x1, y1 - px * 0.3, 'right');
    linie((q) => y0 - (y0 - y1) * I(q * 180)); c.lineTo(x1, y0); c.lineTo(x0, y0); c.globalAlpha = 0.22; c.fillStyle = stil.licht(LAM); c.fill(); c.globalAlpha = 1;
    linie((q) => y0 - (y0 - y1) * I(q * 180)); c.strokeStyle = stil.licht(LAM); c.lineWidth = 6; c.stroke();
    c.beginPath(); c.arc(X(p.theta), y0 - (y0 - y1) * I(p.theta), px * 0.42, 0, 7); c.fillStyle = stil.tusche; c.fill();
  } else {
    const u = 11, th = rad(p.theta), y0 = H * 0.47, y2 = H * 0.95, hoch = H * 0.24, hI = H * 0.27, I = (q) => dic(phase(unterschied(0, (q * 2 - 1) * u, th)), phase(p.gamma));
    const f = (q) => y0 - hoch * wegGedreht(0, (q * 2 - 1) * u, th) / 200;
    linie(f); c.lineTo(x1, y0); c.lineTo(x0, y0); c.closePath(); c.globalAlpha = 0.18; c.fillStyle = stil.tusche; c.fill(); c.globalAlpha = 1; c.strokeStyle = stil.tusche; c.lineWidth = 3.5; c.stroke();
    text(sag('optischer Weg', 'Optical path'), x0, px * 1.3); text(sag('Mitte', 'Centre'), (x0 + x1) / 2 + px * 0.25, px * 1.3); const ziel = belichtung(p), J = (q) => y2 - hI * klemm(I(q) * ziel, 0, 1); // Maßstab wie im Kamerabild, gestrichelt der Untergrund
    c.strokeStyle = stil.blass; c.lineWidth = 2; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(x0, J(0)); c.lineTo(x1, J(0)); c.moveTo((x0 + x1) / 2, H * 0.06); c.lineTo((x0 + x1) / 2, y2); c.stroke(); c.setLineDash([]);
    linie(J); c.strokeStyle = stil.licht(LAM); c.lineWidth = 6; c.stroke(); text(sag('Helligkeit', 'Brightness'), x0, y0 + px * 1.15);
  }
}
