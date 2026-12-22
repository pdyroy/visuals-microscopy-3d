// Köhlersche Beleuchtung: zwei verflochtene Strahlengänge, zwei Blenden mit getrennten Aufgaben
import { abbeKondensor, fest, klemm } from '../physik.js';
import { sag } from '../sprache.js';
import { zeile } from '../satz.js';

const NM = 550, NA_O = 0.65, UM = 24; // Wellenlänge, Objektiv 40x/0,65, Durchmesser des gezeigten Sehfelds in µm
const sigma = (p) => p.apertur / NA_O, VERHAELTNIS = () => sag('*NA*_Kond_ / *NA*_Obj_', '*NA*_cond_ / *NA*_obj_');
/** Schnittfläche zweier Kreise mit Radius r und 1 im Abstand d */
const linse = (r, d) => {
  if (d >= r + 1) return 0; if (d <= Math.abs(1 - r)) return Math.PI * Math.min(r, 1) ** 2;
  const a = Math.acos((d * d + r * r - 1) / (2 * d * r)), b = Math.acos((d * d + 1 - r * r) / (2 * d));
  return r * r * a + b - 0.5 * Math.sqrt((-d + r + 1) * (d + r - 1) * (d - r + 1) * (d + r + 1));
};
/** Übertragung eines schwachen Amplitudenobjekts bei teilkohärentem Licht. s Kohärenzparameter, periode in µm */
const kontrast = (s, periode) => { const r = klemm(s, 0.001, 1); return linse(r, NM / 1000 / (NA_O * periode)) / (Math.PI * r * r); };

/* Optische Bank in cm. Alle Lagen folgen aus der Linsengleichung */
const F_C = 1.5, F_O = 1.6, F_T = 2.7, WENDEL = -9, KOLL = -6.4, FELD = -5.6, APER = -1.8, KOND = APER + F_C;
const PROBE = KOND + 1 / (1 / F_C - 1 / (KOND - FELD)), OBJ = PROBE + F_O, PUPILLE = OBJ + F_O, TUBUS = PUPILLE + 1.4, KAMERA = TUBUS + F_T;
const M_FELD = (PROBE - KOND) / (KOND - FELD), M_WENDEL = (APER - KOLL) / (KOLL - WENDEL), SEHFELD = 0.34, R_PUPILLE = NA_O * F_O;
const rFeld = (p) => p.feld / 100 * SEHFELD / M_FELD, rAper = (p) => p.apertur * F_C;
/** Ein Strahl ist durch seine Höhen in der Leuchtfeldblende und in der Aperturblende festgelegt. Gibt die Höhen an allen Ebenen */
function strahl(yF, yA) {
  const m0 = (yA - yF) / (APER - FELD), yC = yA + m0 * F_C, m1 = m0 - yC / F_C, yP = yC + m1 * (PROBE - KOND), yO = yP + m1 * F_O;
  const m2 = m1 - yO / F_O, yB = yO + m2 * F_O, yT = yB + m2 * (TUBUS - PUPILLE), m3 = m2 - yT / F_T;
  return [[WENDEL, -yA / M_WENDEL], [KOLL, yF + m0 * (KOLL - FELD)], [FELD, yF], [APER, yA], [KOND, yC], [PROBE, yP], [OBJ, yO], [PUPILLE, yB], [PUPILLE + 0.001, yB], [TUBUS, yT], [KAMERA, yT + m3 * F_T]];
}

export default {
  id: 'koehler', titel: 'Köhlersche Beleuchtung',
  text: 'Die Lampe soll die Probe gleichmäßig beleuchten, ohne dass ihre Wendel im Bild erscheint. August Köhlers Trick von 1893: Die Wendel wird nicht in die Probe abgebildet, sondern in die Aperturblende des Kondensors. So bekommt jede Blende genau eine Aufgabe. Die Leuchtfeldblende bestimmt, *wo* Licht ankommt. Die Aperturblende bestimmt, aus welchen *Winkeln*.',
  formel: '*d* = *λ* / (*NA*_Obj_ + *NA*_Kond_)',
  formelText: '*d* kleinste Gitterperiode, die noch erscheint (zwei Punkte: Kapitel 6), *λ* hier 550 nm. Gilt, solange *NA*_Kond_ höchstens *NA*_Obj_ ist',
  begriffe: [
    ['konjugierte Ebenen', 'Sie werden scharf aufeinander abgebildet. Hier gibt es zwei Sätze davon.'],
    ['Leuchtfeldblende', 'Ihr Bild liegt in der Probe. Sie begrenzt den Lichtfleck und damit das Streulicht.'],
    ['Aperturblende', 'Sie sitzt in der vorderen Brennebene des Kondensors und stellt *NA*_Kond_ ein.'],
  ],
  grenze: 'Die Bank ist nicht im Maßstab, und das Feld ist auf 24 µm verkleinert, damit du die Rippen siehst. Echt sind es bei 40× rund 550 µm. „70 bis 80 %“ ist eine Faustregel für den Durchmesser in der Brennebene. Kontrast 100 % heißt: so viel, wie die Probe hat.',
  frage: {
    text: 'Das Bild ist dir zu hell. Du schließt die Aperturblende am Kondensor, bis es angenehm ist. Was passiert noch?',
    antworten: [{ t: 'Das beleuchtete Feld wird kleiner' }, { t: 'Feine Details verschwinden', richtig: true }, { t: 'Nichts, dafür ist die Blende da' }],
    warum: '**Feine Details verschwinden.** Die Aperturblende nimmt schräge Strahlen weg, *NA*_Kond_ sinkt und *d* wächst. Tückisch: Der Kontrast steigt, und um jede Kante liegen Beugungssäume. Das Bild wirkt knackig, zeigt aber weniger. Die Helligkeit stellst du an der Lampe ein oder mit einem Graufilter.',
  },
  abb: 'Warme Strahlen bilden die Lampe ab, kalte das Feld. Wo die einen sich treffen, sind die anderen breit. Dahinter das Bild und die hintere Brennebene.',
  regler: [
    { id: 'feld', name: 'Leuchtfeld / Sehfeld', min: 20, max: 150, schritt: 1, wert: 66, einheit: '%' },
    { id: 'apertur', name: 'Aperturblende *NA*', min: 0.05, max: 0.9, schritt: 0.01, wert: 0.3, stellen: 2 },
    { id: 'ansicht', name: 'Strahlengang', art: 'wahl', wahl: [['beide', 'beide'], ['lampe', 'Lampe'], ['feld', 'Feld']], wert: 'beide' },
  ],
  werte: (p) => [
    { name: VERHAELTNIS(), wert: fest(sigma(p) * 100, 0), einheit: '%' },
    { name: sag('Auflösung *d*', 'Resolution *d*'), wert: fest(abbeKondensor(NM, NA_O, p.apertur), 0), einheit: 'nm' },
    { name: sag('Kontrast bei 1 µm', 'Contrast at 1 µm'), wert: fest(kontrast(sigma(p), 1) * 100, 0), einheit: '%' },
  ],
  rechnung: (p) => [
    `${VERHAELTNIS()} = ${fest(p.apertur, 2)} / ${fest(NA_O, 2)} = ${fest(sigma(p) * 100, 0)} %`,
    `*d* = 550 nm / (${fest(NA_O, 2)} + ${fest(Math.min(p.apertur, NA_O), 2)}) = ${fest(abbeKondensor(NM, NA_O, p.apertur), 0)} nm`,
  ],
  aufgabe: { text: 'Öffne die Aperturblende auf 70 bis 80 % (gestrichelte Kreise) und das Leuchtfeld knapp über das Sehfeld.', geschafft: (p) => sigma(p) >= 0.695 && sigma(p) <= 0.805 && p.feld >= 102 && p.feld <= 120, lob: 'So ist ein Mikroskop nach Köhler eingestellt. Nach jedem Objektivwechsel stellst du beide Blenden neu ein, denn *NA*_Obj_ und Sehfeld ändern sich.' },
  demo: [
    { text: 'Warm: Jeder Punkt der Wendel wird in die Aperturblende abgebildet und noch einmal hinter dem Objektiv.', dauer: 6, p: { ansicht: 'lampe', feld: 100, apertur: 0.5 } },
    { text: 'Kalt: Die Leuchtfeldblende erscheint scharf in der Probe und auf der Kamera. Die Wendel ist dort völlig verwischt.', dauer: 6, p: { ansicht: 'feld' }, kamera: { drehung: -24, hoehe: 32 } },
    { text: 'Leuchtfeldblende zu: Der Fleck in der Probe schrumpft. Winkel und Auflösung bleiben, wie sie sind.', dauer: 6, p: { ansicht: 'beide', feld: 30 }, kamera: { drehung: -6, hoehe: 42 } },
    { text: 'Aperturblende zu: Das Feld bleibt, aber die feinen Rippen in der Mitte verschwinden. Am Rand erscheinen Säume.', dauer: 7, p: { feld: 110, apertur: 0.08 }, kamera: { drehung: -6, hoehe: 42 } },
    { text: 'Richtig eingestellt: Kondensor bei drei Vierteln der Objektivapertur, Leuchtfeld knapp größer als das Sehfeld.', dauer: 6, p: { apertur: 0.49 } },
  ],
  kamera: { hoehe: 40, drehung: -10, oben: 9.7 },
  quellen: [
    { titel: 'Evident: Köhler Illumination', url: 'https://evidentscientific.com/en/microscope-resource/knowledge-hub/anatomy/kohler' },
    { titel: 'Nikon MicroscopyU: Conjugate Planes in Optical Microscopy', url: 'https://www.microscopyu.com/microscopy-basics/conjugate-planes-in-optical-microscopy' },
    { titel: 'ZEISS: Conjugate Planes in Microscopy', url: 'https://www.zeiss.com/microscopy/en/resources/insights-hub/foundational-knowledge/conjugate-planes-in-microscopy.html' },
  ],
  en: {
    titel: 'Köhler illumination',
    text: 'The lamp should light the sample evenly, without its filament showing up in the image. August Köhler found the trick in 1893: the filament is not imaged onto the sample but onto the aperture diaphragm of the condenser. This gives each diaphragm exactly one job. The field diaphragm sets *where* light arrives. The aperture diaphragm sets from which *angles*.',
    formel: '*d* = *λ* / (*NA*_obj_ + *NA*_cond_)',
    formelText: '*d* smallest grating period that still shows (two points: chapter 6), *λ* here 550 nm. Valid as long as *NA*_cond_ is at most *NA*_obj_',
    begriffe: [
      ['Conjugate planes', 'They are imaged sharply onto one another. There are two sets of them here.'],
      ['Field diaphragm', 'Its image lies in the sample. It limits the spot of light and with it the stray light.'],
      ['Aperture diaphragm', 'It sits in the front focal plane of the condenser and sets *NA*_cond_.'],
    ],
    grenze: 'The bench is not to scale, and the field of view (FOV) is shrunk to 24 µm so that you can see the ribs. In reality it is about 550 µm at 40×. “70 to 80 %” is a rule of thumb for the diameter in the focal plane. A contrast of 100 % means as much as the sample has.',
    frage: {
      text: 'The image is too bright for you. You close the condenser aperture diaphragm until it is comfortable. What else happens?',
      antworten: ['The lit field gets smaller', 'Fine details disappear', 'Nothing, that is what the diaphragm is for'],
      warum: '**Fine details disappear.** The aperture diaphragm takes away oblique rays, *NA*_cond_ drops and *d* grows. The treacherous part: contrast rises, and diffraction fringes surround every edge. The image looks crisp but shows less. Set the brightness at the lamp or with a neutral density filter.',
    },
    abb: 'Warm rays image the lamp, cool rays the field. Where one kind converges, the other is wide. Behind them, the image and the back focal plane.',
    regler: { feld: { name: 'Lit field / FOV' }, apertur: { name: 'Aperture *NA*_cond_' }, ansicht: { name: 'Light path', wahl: { beide: 'Both', lampe: 'Lamp', feld: 'Field' } } },
    aufgabe: { text: 'Open the aperture diaphragm to 70 to 80 % (dashed circles) and the lit field just beyond the field of view.', lob: 'This is a microscope set up for Köhler illumination. After every change of objective you reset both diaphragms, because *NA*_obj_ and the field of view change.' },
    demo: [
      'Warm: every point of the filament is imaged onto the aperture diaphragm and once more behind the objective.',
      'Cool: the field diaphragm appears sharp in the sample and on the camera. The filament is completely blurred there.',
      'Field diaphragm closed down: the spot in the sample shrinks. Angles and resolution stay as they are.',
      'Aperture diaphragm closed down: the field stays, but the fine ribs in the middle vanish. Fringes appear at the edge.',
      'Set correctly: condenser at three quarters of the objective aperture, lit field just larger than the field of view.',
    ],
  },
  szene(k, p) {
    const { t, l, b, THREE } = k, Y = 2.82, Z0 = 1.35, offen = -50, schnitt = { bogen: 200, offen, achse: 'x' };
    const g = k.zeige(t.gruppe()); g.position.set(0, Y, Z0);
    const bank = k.zeige(b.schiene(21.2)); bank.position.set(0.1, 0, Z0);
    g.add(t.strich([[-10.4, 0, 0], [KAMERA, 0, 0]], { px: 1, strich: 0.5, alpha: 0.7 }));
    const dazu = (o, x) => { o.position.x = x; g.add(o); return o; };

    /* Stangen und Reiter in einem einzigen Körper */
    const teile = []; const saeule = (x, r) => { const h = Y - r - 0.16; if (h > 0.05) { const s = new THREE.CylinderGeometry(0.12, 0.12, h, 14); s.translate(x, h / 2 + 0.16, 0); teile.push(s); } const f = new THREE.BoxGeometry(0.62, 0.2, 1.1); f.translate(x, 0.26, 0); teile.push(f); };
    [[KOLL, 2.12], [FELD, 1.72], [KOND - 0.8, 1.95], [PROBE, 1.9], [OBJ + 0.7, 1.7], [TUBUS, 1.62], [KAMERA + 0.9, 1.1]].forEach(([x, r]) => saeule(x, r)); saeule(-10.1, 0.5);
    const flach = teile.map((q) => q.toNonIndexed()), alle = new THREE.BufferGeometry();
    for (const n of ['position', 'normal']) alle.setAttribute(n, new THREE.Float32BufferAttribute(flach.flatMap((q) => Array.from(q.attributes[n].array)), 3));
    const stuetzen = k.zeige(t.koerper(alle, { px: 1.5 })); stuetzen.position.z = Z0;

    /* Lampe: Glaskolben, Sockel, Wendel in der yz-Ebene */
    dazu(t.kugel(1.12, { glas: true, px: 1.6 }), WENDEL);
    dazu(t.drehkoerper([[0, -0.75], [0.4, -0.75], [0.5, -0.6], [0.5, 0.25], [0.62, 0.35], [0, 0.35]], { achse: 'x' }), WENDEL - 1.3);
    const wendel = []; for (let i = 0; i <= 14; i++) wendel.push([i % 2 ? 0.52 : -0.52, -0.6 + 1.2 * i / 14]);
    const wickle = (x, f, rmax) => wendel.map(([y, z]) => { const r = Math.hypot(y, z) * f, q = r > rmax ? f * rmax / r : f; return [x, -y * q, -z * q]; });
    g.add(t.striche([[[WENDEL - 1, -0.2, 0.3], [WENDEL, -0.52, 0.6]], [[WENDEL - 1, -0.2, -0.3], [WENDEL, -0.52, -0.6]]], { px: 1.4 }));

    /* Kollektor, Blenden, Kondensor, Probe, Objektiv, Tubuslinse, Kamera */
    dazu(t.linse(4.1, 6.5, 6.5), KOLL); dazu(t.ring(2.08, 0.08, { achse: 'x' }), KOLL);
    const iF = dazu(b.iris({ achse: 'x', aussen: 1.52, r: 1 }), FELD), iA = dazu(b.iris({ achse: 'x', aussen: 1.52, r: 1 }), APER);
    dazu(t.drehkoerper([[1.72, 0], [1.9, 0.1], [2.62, 1.0], [2.62, 1.95], [2.5, 1.95], [2.5, 1.05], [1.8, 0.2], [1.72, 0.2], [1.72, 0]], schnitt), APER - 0.12); dazu(t.linse(4.98, 7, 5.5, { randdicke: 0.16 }), KOND);
    dazu(t.quader(0.12, 3.4, 3.9, { glas: true, px: 1.6 }), PROBE - 0.07);
    dazu(t.drehkoerper([[1.02, 0], [1.12, 0], [1.6, 0.7], [1.6, F_O + 1.36], [1.47, F_O + 1.36], [1.47, 0.76], [1.02, 0.08], [1.02, 0]], schnitt), PROBE + 0.3); dazu(t.linse(2.86, 4, 3.4, { px: 1.5 }), OBJ);
    dazu(t.drehkoerper([[R_PUPILLE, -0.05], [1.58, -0.05], [1.58, 0.05], [R_PUPILLE, 0.05], [R_PUPILLE, -0.05]], { achse: 'x', ton: 0.12 }), PUPILLE);
    dazu(t.linse(3, 6, 6, { px: 1.6 }), TUBUS); dazu(t.ring(1.54, 0.08, { achse: 'x' }), TUBUS);
    dazu(b.kamera({ achse: 'x', b: 2.4, tiefe: 0.9 }), KAMERA - 0.3);

    /* Licht. Warm: von einem Punkt der Wendel. Kalt: von einem Punkt der Leuchtfeldblende */
    const N = 11, leer = Array.from({ length: N }, (_, i) => [i, 0]), drei = [0, 1, 2].map(() => Array.from({ length: N }, (_, i) => [i, 0, 0]));
    const buendel = [['lampe', 0, 600], ['lampe', 1, 582], ['feld', 0, 478], ['feld', 1, 505]].map(([art, rand, nm]) => {
      const vol = l.buendel(leer, { nm, alpha: 0.4 }), st = l.strahlen(drei, { nm, px: 2.2, fluss: 4, abstand: 1.8 }); g.add(vol, st); return { art, rand, vol, st };
    });
    const lege = (vol, pr) => { vol.setze(pr.map((q) => [q[0], q[2]])); const a = vol.geometry.attributes.position, m = a.count / pr.length; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) - pr[Math.floor(i / m)][1]); a.needsUpdate = true; };
    // Scharfe Bilder in den konjugierten Ebenen: dreimal die Wendel, dreimal der Rand der Leuchtfeldblende
    const bilder = [WENDEL, APER, PUPILLE].map((x) => { const s = l.strahl(wickle(x, 1, 9), { nm: 600, px: 2.4 }); g.add(s); return s; });
    const rund = (x, r) => Array.from({ length: 49 }, (_, i) => { const w = i / 48 * 2 * Math.PI; return [x, Math.cos(w) * r, Math.sin(w) * r]; });
    const raender = [FELD, PROBE, KAMERA - 0.02].map((x) => { const s = l.strahl(rund(x, 1), { nm: 478, px: 2.6 }); g.add(s); return s; });
    const glut = l.glut(3.4, { nm: 600, alpha: 0.75 }); dazu(glut, WENDEL);

    /* Tafel: Blick auf die Probe und auf die hintere Brennebene */
    const KB = 9.4, KH = 4.72, DICHTE = 80, R = 1.84, HELL = [255, 253, 246], n = Math.round(2 * R * DICHTE), RIPPEN = 48, SCHALE = 9, INNEN = 1.5;
    const cv = document.createElement('canvas'); cv.width = cv.height = n; const cg = cv.getContext('2d'), bild = cg.createImageData(n, n);
    const rad = new Float32Array(n * n), rip = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = (i + 0.5) / n * 2 - 1, y = (j + 0.5) / n * 2 - 1; rad[j * n + i] = Math.hypot(x, y) * UM / 2; rip[j * n + i] = Math.cos(RIPPEN * Math.atan2(y, x)); }
    const TAB = 400, tabR = new Float32Array(TAB + 1), tabS = new Float32Array(TAB + 1);
    const stufe = Array.from({ length: 257 }, (_, i) => 0.04 + 0.96 * (i / 256) ** 0.8);
    /** Kieselalge mit 48 radialen Rippen: Rand und Rippen werden mit der teilkohärenten Übertragung gefiltert, deshalb laufen die Rippen innen zusammen */
    const maleProbe = (id) => {
      const s = klemm(sigma(p), 0.001, 1), grenz = NA_O / (NM / 1000), m = 48, du = (1 + s) * grenz / m, br = 0.25;
      // Je Ortsfrequenz: Kreisfrequenz, Beitrag eines dunklen Strichs der Breite br, Beitrag einer Kante
      const T = Array.from({ length: m }, (_, i) => { const nu = (i + 0.5) * du, u = linse(s, nu / grenz) / (Math.PI * s * s) * du; return [2 * Math.PI * nu, u * Math.exp(-((Math.PI * br * nu) ** 2) / 4) * br * Math.sqrt(Math.PI), u / (Math.PI * nu)]; });
      if (id !== 'feld') for (let q = 0; q <= TAB; q++) {
        const r = Math.max(q / TAB * UM / 2, 0.05); tabS[q] = r < SCHALE && r > INNEN ? 0.26 * kontrast(s, 2 * Math.PI * r / RIPPEN) : 0;
        let I = 0, K = 0.5; for (const [w, a, e] of T) { I += a * (Math.cos(w * (r - SCHALE)) + 0.7 * Math.cos(w * (r - INNEN))); K += e * Math.sin(w * (SCHALE - r)); } tabR[q] = 1 - 0.3 * K - 1.2 * I;
      }
      const lit = p.feld / 100 * UM / 2, d = bild.data;
      for (let i = 0; i < n * n; i++) {
        const r = rad[i], q = Math.min(TAB, r / (UM / 2) * TAB | 0), I = klemm((tabR[q] - tabS[q] * rip[i]) * 0.86, 0, 1) * klemm((lit - r) * 5 + 0.5, 0, 1), v = stufe[I * 256 | 0];
        d[i * 4] = HELL[0] * v; d[i * 4 + 1] = HELL[1] * v; d[i * 4 + 2] = HELL[2] * v; d[i * 4 + 3] = 255;
      }
      cg.putImageData(bild, 0, 0);
    };
    const tafel = k.zeige(l.karte(KB, KH, (c, B, H, stil) => {
      const u = B / KB, y = 2.73 * u, x1 = 2.38 * u, x2 = 6.98 * u, r = R * u, rp = 1.55 * u, s = sigma(p);
      const scheibe = (x, q, f) => { c.beginPath(); c.arc(x, y, q, 0, 7); if (f) { c.fillStyle = f; c.fill(); } };
      scheibe(x1, r + 0.05 * u, '#0b0c11'); c.save(); scheibe(x1, r); c.clip(); c.drawImage(cv, x1 - r, y - r, 2 * r, 2 * r); c.restore();
      scheibe(x2, r + 0.05 * u, '#0b0c11');
      c.save(); scheibe(x2, rp); c.clip(); c.save(); scheibe(x2, rp * s, '#b0aa9b'); c.clip();
      // Bild der Wendel, wie es in der Pupille liegt
      const f = M_WENDEL * F_O / F_C / R_PUPILLE * rp; c.strokeStyle = '#fffdf6'; c.lineWidth = 0.09 * u; c.beginPath(); wendel.forEach(([a, z], i) => c[i ? 'lineTo' : 'moveTo'](x2 + z * f, y - a * f)); c.stroke(); c.restore(); c.restore();
      c.strokeStyle = '#fffdf6'; c.lineWidth = 0.045 * u; scheibe(x2, rp); c.stroke();
      c.setLineDash([0.12 * u, 0.12 * u]); c.lineWidth = 0.035 * u; c.strokeStyle = s > 0.8 ? '#14161d' : '#fffdf6'; scheibe(x2, rp * 0.7); c.stroke(); scheibe(x2, rp * 0.8); c.stroke(); c.setLineDash([]);
      c.strokeStyle = stil.tusche; c.lineWidth = 0.035 * u; for (const x of [x1, x2]) { scheibe(x, r + 0.05 * u); c.stroke(); }
      c.fillStyle = stil.tusche;
      zeile(c, sag('Blick auf die Probe', 'View of the sample'), x1, 0.58 * u, 0.42 * u, { ausrichtung: 'mitte' });
      zeile(c, `${sag('hintere Brennebene', 'Back focal plane')}: **${s > 1 ? sag('voll', 'full') : `${fest(s * 100, 0)} %`}**`, 9.2 * u, 0.58 * u, 0.42 * u, { ausrichtung: 'rechts' });
    }, { dichte: DICHTE }));
    tafel.position.set(-1.6, 4.55, -3.6); tafel.rotation.x = -0.62;
    for (const x of [-5.4, 2.2]) { const s = k.zeige(t.zylinder(0.12, 0.12, 3.1)); s.position.set(x, 1.55, -3); }

    k.schild(k.handy ? sag('Lampe', 'Lamp') : sag('Lampenwendel', 'Lamp filament'), [WENDEL, Y + 0.7, Z0], { dx: 6, dy: -58 });
    k.schild(sag('Leuchtfeldblende', 'Field diaphragm'), [FELD, Y - 1.6, Z0 + 0.4], { dx: -14, dy: 52 });
    k.schild(sag('Aperturblende', 'Aperture diaphragm'), [APER, Y - 1.75, Z0 + 0.4], { dx: 0, dy: 50 });
    k.schild(sag('Kondensor', 'Condenser'), [KOND + 0.2, Y - 2.3, Z0 + 0.4], { dx: 44, dy: 34, handy: false });
    k.schild(sag('Probe', 'Sample'), [PROBE, Y + 1.4, Z0 - 1.6], { dx: 62, dy: -42, handy: false });
    k.schild(sag('hintere Brennebene', 'Back focal plane'), [PUPILLE, Y + 1.5, Z0], { dx: 34, dy: -56 });
    // Beide Blenden haben oben einen Hebel, damit die Griffe nicht auf den Öffnungen liegen. HUB: Weg des Griffs von ganz zu bis ganz offen
    const HUB = 1.4, hebel = [['feld', FELD, 20, 130], ['apertur', APER, 0.05, 0.85]].map(([id, x, min, breit]) => {
      const st = dazu(t.zylinder(0.07, 0.07, 1), x), hoch = () => 1.95 + (p[id] - min) / breit * HUB;
      k.griff(id, () => [x, Y + hoch(), Z0], { richtung: [0, 1, 0], proEinheit: breit / HUB }); return () => { const h = hoch() - 1.45; st.scale.y = h; st.position.y = 1.45 + h / 2; };
    });

    return {
      neu(p, id) {
        const rF = rFeld(p), rA = rAper(p), zu = R_PUPILLE / (F_O / F_C); // zu: größte Höhe in der Aperturblende, die noch durch die Pupille passt
        iF.setze(rF); iA.setze(rA); for (const h of hebel) h();
        for (const q of buendel) {
          const an = p.ansicht === q.art || (p.ansicht === 'beide' && !q.rand); q.vol.visible = q.st.visible = an; if (!an) continue;
          const lampe = q.art === 'lampe', f = (e) => (lampe ? strahl(e * rF, q.rand * rA) : strahl(q.rand * rF, e * rA));
          const mitte = f(0), oben = f(1);
          // Hinter der Pupille geht nur weiter, was durch ihre Öffnung passt
          const kante = lampe ? 1 : Math.min(1, zu / rA), dunkel = lampe && q.rand && rA > zu + 1e-6, ab = 8, hinten = dunkel ? null : f(kante), von = lampe ? 0 : 2;
          const kurz = (w) => w.map((s, i) => (i < von ? w[von] : i >= ab && dunkel ? w[ab - 1] : s));
          const m = kurz(mitte), o = kurz(oben), h = hinten ? kurz(hinten) : o;
          lege(q.vol, m.map(([x, y], i) => [x, y, Math.max(0.01, Math.abs((i >= ab ? h[i][1] : o[i][1]) - y))]));
          q.st.setze([-1, 0, 1].map((e) => { const s = kurz(f(e)), tot = !lampe && e && rA > zu + 1e-6; return s.map(([x, y], i) => (tot && i >= ab ? [s[ab - 1][0], s[ab - 1][1], 0] : [x, y, 0])); }));
        }
        const warm = p.ansicht !== 'feld', kalt = p.ansicht !== 'lampe';
        bilder[0].setze(wickle(WENDEL, 1, 9)); bilder[1].setze(wickle(APER, -M_WENDEL, rA)); bilder[2].setze(wickle(PUPILLE, M_WENDEL * F_O / F_C, Math.min(rA * F_O / F_C, R_PUPILLE)));
        bilder[1].visible = bilder[2].visible = warm; bilder[0].alpha = warm ? 1 : 0.5; glut.alpha = warm ? 0.75 : 0.35;
        raender[0].setze(rund(FELD, rF)); raender[1].setze(rund(PROBE, rF * M_FELD)); raender[2].setze(rund(KAMERA - 0.02, rF * M_FELD * F_T / F_O)); for (const r of raender) r.visible = kalt;
        if (id !== 'ansicht') { maleProbe(id); tafel.neu(); }
      },
    };
  },
};
