// Konfokales Laser-Scanning: Punkt für Punkt beleuchten, fremde Ebenen an der Lochblende abfangen
import { besselJ, airyEinheit, konfokalSchnitt, poisson, zufall, klemm, mische, fest, farbe } from '../physik.js';
import { sag } from '../sprache.js';

const EX = 488, EM = 520, NA = 1.4, N = 1.518; // Laser, Leuchten, Ölobjektiv
const EBENEN = [-1.5, 0, 1.5];                 // Tiefe der drei leuchtenden Ebenen in µm
const AE = airyEinheit(EM, NA) / 1000;         // Durchmesser von 1 Airy-Einheit in der Probe, µm

/* ---------- Skalare Wellenrechnung ---------- */
const NF = 48, NZ = 89, DZ = 0.05, FM = 2 * NA / EM * 1000; // Ortsfrequenzen bis zur Grenze, Tiefen 0 bis 4,4 µm
const F = Array.from({ length: NF }, (_, j) => FM * ((j + 0.5) / NF) ** 2), DF = F.map((_, j) => FM * 2 * (j + 0.5) / NF / NF);
/** Übertragungsfunktion einer Ebene in Tiefe z: Autokorrelation der Pupille mit Defokusphase k z cos(theta), aplanatisch */
function uebertragung(nm) {
  const k = 2 * Math.PI * N / nm * 1000, si = NA / N, c = (q) => Math.sqrt(Math.max(1 - q * si * si, 1e-9)), norm = Math.PI / 2 * (1 - c(1)) / (si * si), NX = 34, NY = 18;
  return F.map((f) => {
    const s = f * nm / 1000 / NA, aus = new Float64Array(NZ); if (s >= 2) return aus;
    const ym = Math.sqrt(1 - s * s / 4);
    for (let i = 0; i < NY; i++) {
      const w = (i + 0.5) / NY * Math.PI / 2, y = ym * Math.sin(w), dx = (Math.sqrt(1 - y * y) - s / 2) / NX, dy = ym * Math.cos(w) * Math.PI / 2 / NY;
      for (let j = 0; j < NX; j++) {
        const x = (j + 0.5) * dx, a = c((x + s / 2) ** 2 + y * y), b = c((x - s / 2) ** 2 + y * y), g = dx * dy / Math.sqrt(a * b) / norm, h = 2 * Math.cos(k * (a - b) * DZ);
        for (let q = 0, u = 1, v = h / 2; q < NZ; q++) { aus[q] += g * u; [u, v] = [v, h * v - u]; }
      }
    }
    return aus;
  });
}
let OTF = null; const merke = new Map();
/** Anteil des gesammelten Lichts einer dünnen leuchtenden Ebene, der durch ein Loch von ae Airy-Einheiten kommt, für Tiefen q · DZ */
function durchlass(ae) {
  const key = Math.round(ae * 100); if (merke.has(key)) return merke.get(key);
  OTF ||= [uebertragung(EX), uebertragung(EM)];
  const a = ae * AE / 2, g = F.map((f, j) => 2 * Math.PI * a * besselJ(1, 2 * Math.PI * f * a) * DF[j]);
  const s = Float64Array.from({ length: NZ }, (_, q) => Math.max(0, F.reduce((m, _, j) => m + OTF[0][j][q] * OTF[1][j][q] * g[j], 0)));
  if (merke.size > 900) merke.clear(); merke.set(key, s); return s;
}
/* Bild einer leuchtenden Ebene am Loch, über dem Abstand von der Achse: Anregungsfleck gefaltet mit dem Fleck des Leuchtens */
const NR = 72, RMAX = 9 * AE; let J0 = null;
const radius = (i) => RMAX * (i / (NR - 1)) ** 2;
/** Helligkeit am Ort des Lochs für eine Ebene dz µm neben dem Fokus, bezogen auf die Mitte im Fokus. Liefert eine Funktion des Abstands r in µm */
function lochbild(dz) {
  OTF ||= [uebertragung(EX), uebertragung(EM)];
  J0 ||= Array.from({ length: NR }, (_, i) => Float64Array.from(F, (f, j) => besselJ(0, 2 * Math.PI * f * radius(i)) * f * DF[j]));
  const q = Math.min(Math.abs(dz) / DZ, NZ - 1.001), a = Math.floor(q), voll = F.map((_, j) => mische(OTF[0][j][a] * OTF[1][j][a], OTF[0][j][a + 1] * OTF[1][j][a + 1], q - a));
  const eins = J0[0].reduce((m, v, j) => m + v * OTF[0][j][0] * OTF[1][j][0], 0), w = J0.map((z) => Math.max(0, z.reduce((m, v, j) => m + v * voll[j], 0) / eins));
  return (r) => { const x = Math.min(Math.sqrt(r / RMAX) * (NR - 1), NR - 1.001), i = Math.floor(x); return mische(w[i], w[i + 1], x - i); };
}
const bei = (s, dz) => { const f = Math.min(Math.abs(dz) / DZ, NZ - 1.001), i = Math.floor(f); return mische(s[i], s[i + 1], f - i); };
/** Dicke des optischen Schnitts: Halbwertsbreite des Durchlasses über der Tiefe, µm */
function schnitt(ae) { const s = durchlass(ae); let i = 1; while (i < NZ - 1 && s[i] > s[0] / 2) i++; return 2 * DZ * (i - 1 + (s[i - 1] - s[0] / 2) / (s[i - 1] - s[i])); }
function anteile(p) {
  const s = durchlass(p.ae), e = EBENEN.map((z) => bei(s, z - p.z)), i = EBENEN.reduce((m, z, k) => (Math.abs(z - p.z) < Math.abs(EBENEN[m] - p.z) ? k : m), 0), summe = e[0] + e[1] + e[2];
  // Liegt keine Ebene im Schnitt, ist alles gezählte Licht Untergrund
  return { fokus: s[0], fremd: Math.abs(EBENEN[i] - p.z) <= schnitt(p.ae) / 2 ? 1 - e[i] / summe : 1 };
}

/* ---------- Bild: drei Ebenen mit verschiedenen Strukturen ---------- */
const PX = 44, FELD = 8; // Bildpunkte je Seite, Feldbreite in µm
const MUSTER = (() => {
  const r = zufall(5), punkte = Array.from({ length: 13 }, () => [r() * 7.4 - 3.7, r() * 7.4 - 3.7, 0.2 + r() * 0.16]), g = (d, s) => Math.exp(-d * d / (2 * s * s));
  const fasern = (x, y) => { let m = 0; for (let i = -3; i <= 3; i++) m = Math.max(m, g((x * 0.9 + y * 0.44) - i * 1.25 - 0.18 * Math.sin(y * 0.9 + i), 0.15)); return m; };
  const kern = (x, y) => { const q = Math.hypot((x - 0.2) / 1.15, y + 0.1), w = Math.atan2(y + 0.1, x - 0.2); return Math.max(g(q - 2.1 - 0.12 * Math.sin(3 * w), 0.17), g(Math.hypot(x - 0.9, y - 0.5), 0.42) * 0.9, g(Math.hypot(x + 0.8, y + 0.6), 0.3) * 0.8, q > 2.6 ? g(Math.sin(w * 7 + q * 1.4), 0.4) * g(q - 3.3, 0.25) * 0.7 : 0); };
  const blaeschen = (x, y) => punkte.reduce((m, [a, b, s]) => Math.max(m, g(Math.hypot(x - a, y - b), s)), 0);
  return [fasern, kern, blaeschen].map((f) => Float64Array.from({ length: PX * PX }, (_, i) => f(((i % PX) + 0.5) / PX * FELD - FELD / 2, (Math.floor(i / PX) + 0.5) / PX * FELD - FELD / 2)));
})();
function weich(b, sigma) { // Gauß-Unschärfe, sigma in Bildpunkten, Rand gespiegelt
  if (sigma < 0.25) return b;
  const n = Math.min(PX - 1, Math.ceil(sigma * 2.5)), k = Array.from({ length: n + 1 }, (_, i) => Math.exp(-i * i / (2 * sigma * sigma))), s = k.reduce((m, v, i) => m + (i ? 2 * v : v), 0), m = (i) => (i < 0 ? -1 - i : i >= PX ? 2 * PX - 1 - i : i);
  let q = b; for (const quer of [1, 0]) { const z = new Float64Array(PX * PX); for (let y = 0; y < PX; y++) for (let x = 0; x < PX; x++) { let w = 0; for (let i = -n; i <= n; i++) w += k[Math.abs(i)] * q[quer ? y * PX + m(x + i) : m(y + i) * PX + x]; z[y * PX + x] = w / s; } q = z; }
  return q;
}
const KEGEL = Math.sqrt(2 * (1 - Math.sqrt(1 - (NA / N) ** 2))); // wirksamer Radius des Lichtkegels je µm Defokus
/** Mittlere Photonenzahl je Bildpunkt. ae = Infinity: ohne Blende */
function aufnahme(p, ae) {
  const s = ae === Infinity ? null : durchlass(ae), aus = new Float64Array(PX * PX);
  EBENEN.forEach((z, i) => {
    const d = Math.abs(z - p.z), ex = (0.2166 * EX / 1000 / NA) ** 2 + (KEGEL * d) ** 2 / 2, em = (0.2166 * EM / 1000 / NA) ** 2 + (KEGEL * d) ** 2 / 2 + (ae * AE / 2) ** 2 / 4;
    const b = weich(MUSTER[i], Math.sqrt(s ? 1 / (1 / ex + 1 / em) : ex) / FELD * PX), g = s ? bei(s, d) : 1;
    for (let j = 0; j < aus.length; j++) aus[j] += b[j] * g;
  });
  return aus;
}

export default {
  id: 'konfokal', titel: 'Konfokales Scanning', raum: 'dunkel',
  text: 'Ein Laserpunkt tastet die Probe Zeile für Zeile ab. Im Lichtkegel davor und dahinter leuchtet sie aber auch. Vor dem Detektor sitzt deshalb eine Lochblende, genau dort, wo das Licht aus dem Fokus wieder zusammenläuft. Licht aus anderen Ebenen trifft daneben. Übrig bleibt ein *optischer Schnitt*, oft dünner als ein Mikrometer.',
  formel: '1 AE = 1,22 · *λ* / *NA*',
  formelText: 'AE Airy-Einheit: Durchmesser des Airy-Scheibchens in der Probe. *λ* Wellenlänge des Leuchtens',
  begriffe: [
    ['konfokal', 'Fokus und Lochblende werden aufeinander abgebildet. Beide sehen denselben Punkt.'],
    ['Scanspiegel', 'Er kippt den Strahl und führt den Fokus durch die Probe. Auf dem Rückweg hebt er das auf.'],
    ['optischer Schnitt', 'Tiefenbereich, aus dem Licht zum Detektor kommt, als Halbwertsbreite.'],
  ],
  grenze: 'Tiefe, Kegel und Loch sind verschieden stark vergrößert, schwaches Licht ist aufgehellt. Fokuslicht meint eine leuchtende Ebene, ein einzelner Punkt käme bei 1 AE zu höchstens 84 % durch. Scan- und Tubuslinse fehlen, ein Spiegel kippt in beide Richtungen.',
  frage: {
    text: 'Die Lochblende hält Licht aus fremden Ebenen fern. Wird die Probe dort auch vor dem Laser geschützt?',
    antworten: [{ t: 'Ja, dorthin kommt kein Laserlicht mehr' }, { t: 'Ja, aber nur bei fast geschlossener Blende' }, { t: 'Nein, sie leuchtet und bleicht in der ganzen Tiefe', richtig: true }],
    warum: '**Nein.** Die Blende sitzt vor dem Detektor, der Laser weiß nichts von ihr. Jede Ebene im Kegel bekommt gleich viele Laserphotonen, nur verschieden verteilt. Für einen Stapel aus 30 Schnitten wird jede Ebene also 30-mal belichtet. Zwei Photonen (Kapitel 16) und das Lichtblatt (Kapitel 17) umgehen genau das.',
  },
  abb: 'Blau hin, grün zurück, in Zeitlupe. Nur Licht aus dem Fokus trifft das Loch (gestrichelt: tiefere Ebene, dünn: nähere). Das Bild entsteht zeilenweise.',
  regler: [
    { id: 'ae', name: 'Lochblende', min: 0.3, max: 8, schritt: 0.05, wert: 1, einheit: 'AE', stellen: 2, log: true },
    { id: 'z', name: 'Fokusebene *z*', min: -2, max: 2, schritt: 0.05, wert: 0, einheit: 'µm', stellen: 2 },
  ],
  werte: (p) => { const a = anteile(p); return [
    { name: sag('optischer Schnitt', 'Optical section'), wert: fest(schnitt(p.ae), 2), einheit: 'µm' },
    { name: sag('Fokuslicht im Loch', 'In-focus light kept'), wert: fest(a.fokus * 100, 0), einheit: '%' },
    { name: sag('Untergrund', 'Background'), wert: fest(a.fremd * 100, a.fremd < 0.095 ? 1 : 0), einheit: '%' },
  ]; },
  rechnung: (p) => {
    const b = 0.88 * EM / (N - Math.sqrt(N * N - NA * NA)) / 1000, g = Math.SQRT2 * N * p.ae * AE / NA;
    return [`${sag(`1 AE = 1,22 · ${EM} nm / 1,4`, `1 AU = 1.22 · ${EM} nm / 1.4`)} = ${fest(AE * 1000, 0)} nm, ${sag('Loch', 'pinhole')}: ${fest(p.ae * AE, 2)} µm`,
      p.ae >= 1 ? `${sag('Faustformel, zu hoch', 'Estimate, too high')}: *d* ≈ √(${fest(b, 2)}² + ${fest(g, 2)}²) µm = ${fest(konfokalSchnitt(EX, EM, NA, N, p.ae) / 1000, 2)} µm` : `${sag('Die Beugung bremst', 'Diffraction-limited')}: *d* = ${fest(schnitt(p.ae), 2)} µm, ${sag('nie unter', 'never below')} ${fest(schnitt(0.05), 2)} µm.`];
  },
  aufgabe: { text: 'Hole mindestens 60 % des Fokuslichts durch das Loch und halte den Schnitt unter 0,60 µm.', geschafft: (p) => anteile(p).fokus >= 0.6 && schnitt(p.ae) < 0.6, lob: 'Knapp über 1 AE liegt der beste Kompromiss. Weiter zu kostet viel Licht für wenig Schnitt, weiter auf bringt vor allem fremdes Licht.' },
  demo: [
    { text: 'Der Laser beleuchtet einen Punkt. In den Ebenen davor und dahinter leuchtet es ebenfalls, nur breiter verteilt.', dauer: 6, p: { ae: 1, z: 0 }, kamera: { hoehe: 32, drehung: -16, breite: 17, mitte: -1.5 } },
    { text: 'Zurück im Gerät: Nur das Licht aus dem Fokus läuft im Loch zusammen. Der Rest trifft die Platte.', dauer: 6, kamera: { hoehe: 34, drehung: -18, breite: 15.5, mitte: 2.5 } },
    { text: 'Ist das Loch weit offen, kommt fremdes Licht durch. Das Bild wird flau.', dauer: 6, p: { ae: 8 }, kamera: { hoehe: 34, drehung: -8 } },
    { text: 'Verschiebt man die Probe, liegt die nächste Ebene im Fokus. So entsteht Schnitt für Schnitt ein Volumen.', dauer: 7, p: { ae: 1, z: 1.5 }, kamera: { hoehe: 34, drehung: -4 } },
  ],
  kamera: { hoehe: 30, drehung: -8, breite: 20.6, oben: 10.6 },
  quellen: [
    { titel: 'Zeiss (Wilhelm et al.): Confocal Laser Scanning Microscopy', url: 'https://www.biozentrum.unibas.ch/fileadmin/redaktion/05_Facilities/01_Technology_Platforms/IMCF/ZeissConfocalPrinciples.pdf' },
    { titel: 'Leica Science Lab: Pinhole Effect in Confocal Microscopes', url: 'https://www.leica-microsystems.com/science-lab/pinhole-effect-in-confocal-microscopes/' },
    { titel: 'UNLV Microscopy: Confocal Pinhole Size in Airy Units', url: 'https://microscopy.sites.unlv.edu/learn/advanced/pinhole/' },
  ],
  en: {
    titel: 'Confocal scanning',
    text: 'A laser spot scans the sample line by line. But the sample also glows in the cone of light in front of the focus and behind it. That is why a pinhole sits in front of the detector, exactly where light from the focus comes together again. Light from other planes misses it. What remains is an *optical section*, often thinner than one micrometre.',
    formel: '1 AU = 1.22 · *λ* / *NA*',
    formelText: 'AU Airy unit: diameter of the Airy disk in the sample. *λ* emission wavelength',
    begriffe: [
      ['Confocal', 'Focus and pinhole are imaged onto each other. Both see the same point.'],
      ['Scan mirror', 'It tilts the beam and moves the focus through the sample. On the way back it undoes the tilt.'],
      ['Optical section', 'The range of depth that sends light to the detector, as full width at half maximum.'],
    ],
    grenze: 'Depth, cone and pinhole are magnified by different amounts, faint light is brightened. In-focus light means a glowing plane; from a single point at most 84 % would get through at 1 AU. Scan lens and tube lens are left out, and one mirror tilts in both directions.',
    frage: {
      text: 'The pinhole keeps out light from other planes. Does it also protect the sample there from the laser?',
      antworten: ['Yes, no laser light gets there any more', 'Yes, but only with the pinhole almost closed', 'No, it glows and bleaches throughout its depth'],
      warum: '**No.** The pinhole sits in front of the detector, and the laser knows nothing about it. Every plane in the cone receives the same number of laser photons, just spread out differently. For a stack of 30 sections, every plane is therefore exposed 30 times. Two photons (chapter 16) and the light sheet (chapter 17) avoid exactly this.',
    },
    abb: 'Blue in, green back, in slow motion. Only light from the focus hits the pinhole (dashed: deeper plane, thin: nearer). The image builds up line by line.',
    regler: { ae: { name: 'Pinhole', einheit: 'AU' }, z: { name: 'Focal plane *z*' } },
    aufgabe: { text: 'Get at least 60 % of the in-focus light through the pinhole and keep the section below 0.60 µm.', lob: 'The best compromise lies just above 1 AU. Closing further costs a lot of light for little gain in sectioning, opening further mostly lets in light from other planes.' },
    demo: [
      'The laser lights up one point. The planes in front of it and behind it glow as well, only more spread out.',
      'Back in the instrument, only light from the focus comes together in the pinhole. The rest hits the plate.',
      'With the pinhole wide open, light from other planes gets through. The image looks washed out.',
      'Move the sample and the next plane comes into focus. Section by section, this builds up a volume.',
    ],
  },
  szene(k, p) {
    // U-förmiger Aufbau. Vorn: Scanspiegel, Objektiv, Probe. Hinten: Teiler, Linse, Lochblende, Detektor. Der Fokus der Linse liegt im Loch.
    const { t, l, b, THREE } = k, V = (x, y, z) => new THREE.Vector3(x, y, z);
    const YV = 2.3, ZV = 1.7, YH = 3.5, ZH = -1.2, XS = -8.4, XT = -5.7, XL = -2.2, XP = 4, XD = 7, R = 0.8; // vorn, hinten, Spiegel, Teiler, Linse, Loch, Detektor, Strahlradius
    const FD = XL - XS, XO = -2, WA = 3, XF = XO + WA, RO = 1.35, TIEFE = 0.7, STEIL = R / FD; // Brennweite, Frontlinse, Arbeitsabstand, Fokus, Einheiten je µm
    const UNSCHARF = 0.32 / 1.5, HUB = 0.5; // Zeichnungsradius auf der Platte je µm; Weg des Fokus beim Abtasten
    const S1 = V(XS, YV, ZV), S2 = V(XS, YH, ZH), zwischen = S1.clone().sub(S2).normalize(), nZ = V(0, 0, 1), nY = V(0, 1, 0);
    const stativ = (x, h, z, r = 0.42) => { const s = k.zeige(t.drehkoerper([[0, 0], [r, 0], [r, 0.12], [0.2, 0.2], [0.13, 0.3], [0.13, h], [0, h]], { teile: 20 })); s.position.set(x, 0, z); return s; };
    // Geräte
    const laser = k.zeige(b.laser({ achse: 'z', laenge: 1.5, r: 0.52 })); laser.scale.setScalar(1.9); laser.position.set(XT, YH, ZH - 1.7);
    const teiler = k.zeige(b.strahlteiler(2.5, 2.1)); teiler.position.set(XT, YH, ZH); teiler.rotation.y = Math.PI / 4;
    const s2 = k.zeige(b.spiegel(2.3, 2.1)); s2.position.copy(S2).addScaledVector(V(1, zwischen.y, zwischen.z).normalize(), -0.1); s2.quaternion.setFromUnitVectors(nZ, V(1, zwischen.y, zwischen.z).normalize());
    const s1 = k.zeige(b.spiegel(2.3, 2.1)); s1.position.copy(S1);
    const obj = k.zeige(b.objektiv({ achse: 'y', r: 1.75, laenge: 4.4, spitze: 1.5, schnitt: true, offen: 40 })); obj.rotation.z = Math.PI / 2; obj.position.set(XO, YV, ZV);
    const linse = k.zeige(t.linse(2.7, 2.6, 2.6)); linse.position.set(XL, YH, ZH);
    const loch = k.zeige(b.lochblende({ achse: 'x', b: 2.5, r: 0.1 })); loch.position.set(XP, YH, ZH);
    const det = k.zeige(b.detektor({ achse: 'x', r: 0.85, laenge: 2.4 })); det.position.set(XD, YH, ZH);
    stativ(XT, YH - 1, ZH); stativ(XS, YH - 1, ZH); stativ(XS, YV - 1, ZV); stativ(-4.6, YV - 1.6, ZV, 0.8); stativ(XL, YH - 1.35, ZH); stativ(XP, YH - 1.4, ZH); stativ(XD + 1.2, YH - 0.8, ZH, 0.6); stativ(XT, YH - 0.9, ZH - 3.4, 0.6);
    // Probe: Block mit drei Ebenen, verschiebbar
    const probe = k.zeige(t.gruppe()), block = t.quader(3 * TIEFE + 0.3, 2.7, 2.7, { glas: true, px: 1.5, alpha: 0.2 }); probe.add(block); probe.position.set(XF, YV, ZV);
    const h = 1.25, blatt = []; for (const z of EBENEN) { const x = z * TIEFE; blatt.push([[x, -h, -h], [x, h, -h]], [[x, h, -h], [x, h, h]], [[x, h, h], [x, -h, h]], [[x, -h, h], [x, -h, -h]]); }
    probe.add(t.striche(blatt, { px: 1.4, hand: 0.6 }));
    const halt = stativ(0, YV - 1.35, 0, 0.6); probe.add(halt); halt.position.set(0, -YV, 0);
    // Licht: Hinweg blau
    const zyl = (o) => k.zeige(l.buendel([[0, R], [1, R]], { achse: 'y', ...o })), lege = (m, a, c, r1 = R, r2 = R) => { const d = c.clone().sub(a), L = d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(nY, d.divideScalar(L)); m.setze([[0, r1], [L, r2]]); };
    lege(zyl({ nm: EX, alpha: 0.6 }), V(XT, YH, ZH - 1.7), V(XT, YH, ZH)); lege(zyl({ nm: EX, alpha: 0.42 }), V(XT, YH, ZH), S2); lege(zyl({ nm: EX, alpha: 0.42 }), S2, S1);
    const hin = zyl({ nm: EX, alpha: 0.42 }), innen = zyl({ nm: EX, alpha: 0.36 }), kegel = k.zeige(l.buendel([[0, RO], [WA, 0.03], [WA + 3.2, RO, 0.25]], { nm: EX, alpha: 0.6, achse: 'y' }));
    // Leuchtende Scheibe quer zur Achse: mehrere Lagen, damit sie auch schräg gesehen deckt
    const scheibe = () => { const m = k.zeige(l.buendel(Array.from({ length: 6 }, (_, i) => [i * 0.004, i % 2]), { nm: EM, achse: 'x' })); m.gross = (r) => m.setze(Array.from({ length: 6 }, (_, i) => [i * 0.004, i % 2 ? r : 0])); return m; };
    // Leuchten: Fleck je Ebene, Randstrahlen je Ebene, Volumen für den Fokus
    const fleck = EBENEN.map(scheibe), punkt = k.zeige(l.glut(1.1, { nm: EM }));
    const strahl = EBENEN.map(() => k.zeige(l.strahlen(Array.from({ length: 4 }, () => [[0, 0, 0], [0, 0, 0]]), { nm: EM, px: 2 }))), auf = EBENEN.map(scheibe);
    const zurueck = k.zeige(l.buendel([[0, R], [1, R], [2, 0]], { nm: EM, alpha: 0.7 })), durch = k.zeige(l.buendel([[0, 0.02], [XD - XP, 0.3]], { nm: EM, alpha: 0.8 })); durch.position.set(XP, YH, ZH);
    zurueck.position.set(XS, YH, ZH); zurueck.setze([[0, R], [FD, R], [2 * FD, 0.02]]);
    const M = 120, ph = k.zeige(l.photonen(M, { nm: EM, px: 9 })), teil = Array.from({ length: M }, (_, i) => ({ s: i / M, w: null }));
    // Tafeln
    const tafel = (b2, h2, x, y, z, kipp, fn) => { const m = k.zeige(l.karte(b2, h2, fn)); m.position.set(x, y, z); m.rotation.x = kipp; return m; };
    const kopf = (g, B, text) => { g.font = `${B / 10}px "STIX Buch"`; g.textAlign = 'center'; g.fillText(text, B / 2, B / 8.4); };
    const BB = 4.1, HB = 4.7, YB = 5.85, ZB = -4.7, KIPP = -0.35, bild = [], X = [-1.1, 3.25, 7.6];
    [sag('mit Lochblende', 'With pinhole'), sag('ohne Blende', 'Without pinhole')].forEach((name, i) => { const m = tafel(BB, HB, X[i], YB, ZB, KIPP, (g, B) => kopf(g, B, name)), s = l.schirm(BB - 0.4, BB - 0.4, { nx: PX, ny: PX, nm: EM, glatt: false }); s.position.set(0, -0.28, 0.02); m.add(s); bild.push(s); });
    k.zeige(t.striche(X.flatMap((x) => [-1, 1].map((v) => [[x + v * 1.6, YB - 2.2, ZB + 0.75], [x + v * 1.6, 0, ZB + 0.75]])), { px: 2.2 }));
    let s = durchlass(p.ae);
    const kurve = tafel(BB, HB, X[2], YB, ZB, KIPP, (g, B, H, st) => {
      const x = (z) => B * (0.5 + z / 7.2), y = (v) => H * (0.84 - 0.62 * v); kopf(g, B, sag('Durchlass je Ebene', 'Throughput per plane'));
      g.fillStyle = st.licht(EM); g.globalAlpha = 0.35; g.beginPath(); g.moveTo(x(-3.3), y(0)); for (let i = 0; i <= 120; i++) { const z = -3.3 + 6.6 * i / 120; g.lineTo(x(z), y(bei(s, z - p.z))); } g.lineTo(x(3.3), y(0)); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = st.licht(EM); g.lineWidth = B / 60; for (const z of EBENEN) { const v = bei(s, z - p.z); g.beginPath(); g.moveTo(x(z), y(0)); g.lineTo(x(z), y(v)); g.stroke(); g.fillStyle = st.licht(EM); g.beginPath(); g.arc(x(z), y(v), B / 38, 0, 7); g.fill(); }
      g.strokeStyle = g.fillStyle = st.tusche; g.lineWidth = B / 130; g.beginPath(); g.moveTo(x(-3.3), y(0)); g.lineTo(x(3.3), y(0)); g.stroke(); g.setLineDash([B / 50, B / 50]); g.beginPath(); g.moveTo(x(-3.3), y(1)); g.lineTo(x(3.3), y(1)); g.stroke(); g.setLineDash([]);
      g.font = `${B / 14}px "STIX Buch"`; g.textAlign = 'center'; for (const z of EBENEN) g.fillText(fest(z, 1), x(z), y(0) + B / 12); g.textAlign = 'left'; g.fillText('100 %', x(-3.3), y(1) - B / 40); g.textAlign = 'right'; g.fillText('µm', x(3.4), y(0) + B / 12);
    });
    // Blick auf die Lochblende, von vorn gesehen und vergrößert
    const eins = (ae) => 1.45 / (1.6 + 0.36 * ae); // Zeichnungseinheiten je Airy-Einheit: zoomt mit, damit Loch und Fleck groß bleiben
    const lupe = tafel(5, 3.9, 7.2, 1.55, 2.1, -0.85, (g, B, H, st) => {
      const e = B / 5, y = H - 0.13 * e; g.font = `${B / 13}px "STIX Buch"`; g.textAlign = 'center'; g.fillText(sag('Blick auf das Loch', 'View of the pinhole'), B / 2, B / 11.5);
      g.font = `${B / 15.5}px "STIX Buch"`; g.textAlign = 'left'; g.fillText(sag('Kreis: Lochrand', 'Circle: pinhole'), 0.22 * e, y); g.textAlign = 'right'; const l = eins(p.ae) * e; g.fillText(sag('1 AE', '1 AU'), 4.68 * e - l, y);
      g.strokeStyle = st.tusche; g.lineWidth = B / 100; g.beginPath(); g.moveTo(4.78 * e - l, y - 0.1 * e); g.lineTo(4.78 * e, y - 0.1 * e); g.stroke();
    }), sicht = l.schirm(4.6, 2.9, { nx: 138, ny: 87, nm: EM }); sicht.position.set(0, -0.08, 0.02); lupe.add(sicht);
    const rand = t.kreis(1, { achse: 'z', px: 2.2, hand: 0.3 }), GRUEN = farbe(EM); rand.position.set(0, -0.08, 0.06); lupe.add(rand);
    k.schild('Laser', [XT, YH + 0.9, ZH - 3.4], { dx: -44, dy: -26 }); k.schild(sag('Scanspiegel', 'Scan mirror'), () => [XS, YV - 0.9, ZV + 0.5], { dx: 10, dy: 40 });
    k.schild(sag('drei Ebenen', 'Three planes'), () => [probe.position.x, YV - 1.35, ZV + 1.35], { dx: 0, dy: 18 }); k.schild(sag('Strahlteiler', 'Beam splitter'), [XT - 0.85, YH + 1, ZH + 0.85], { dx: -62, dy: -52, handy: false }); k.schild(sag('Lochblende', 'Pinhole'), [XP, YH + 1.3, ZH], { dx: -50, dy: -8 });
    k.schild(sag('Detektor', 'Detector'), [XD + 1.5, YH + 0.8, ZH], { dx: 34, dy: -22, handy: false });
    k.griff('z', () => [probe.position.x, YV + 1.35, ZV], { richtung: [1, 0, 0], proEinheit: -1 / TIEFE });
    let bilder = [], dz = [0, 0, 0], fokus = V(XF, YV, ZV); const T = 13, ZEILEN = PX;
    /** Weg eines Leuchtphotons aus Ebene i; q: Lage in der Pupille 0..1, w: Winkel um die Achse. Liefert Punkte und ob es durch das Loch kommt */
    function weg(i, q, w) {
      const cy = Math.cos(w), cz = Math.sin(w), d = dz[i], xe = XF + d * TIEFE, rl = STEIL * (FD - d * SCHUB), rp = -UNSCHARF * d, aus = [];
      const e = Math.abs(d) * TIEFE * RO / WA * Math.sqrt(k.zufall()), v = k.zufall() * 6.283, u = (xe - XO) / WA;
      aus.push(V(xe, YV + (fokus.y - YV) * u + e * Math.cos(v), ZV + (fokus.z - ZV) * u + e * Math.sin(v)), V(XO, YV + RO * q * cy, ZV + RO * q * cz), V(XO - 4.4, YV + R * q * cy, ZV + R * q * cz));
      const n1 = V(1, 0, 0).sub(zwischen), n2 = V(1, zwischen.y, zwischen.z), a = V(XS, YV + R * q * cy, ZV + R * q * cz); a.x -= (a.clone().sub(S1).dot(n1)) / n1.x; aus.push(a);
      const c = a.clone().addScaledVector(zwischen, -(a.clone().sub(S2).dot(n2)) / zwischen.dot(n2)); aus.push(c);
      const oy = c.y - YH, oz = c.z - ZH, r = Math.hypot(oy, oz) || 1, ey = oy / r, ez = oz / r; aus.push(V(XL, YH + rl * q * ey, ZH + rl * q * ez));
      const frei = Math.abs(d) < 0.12 ? k.zufall() < bei(s, d) : Math.abs(rp) * q < lochR(p.ae); aus.push(V(XP, YH + rp * q * ey, ZH + rp * q * ez));
      if (frei) { const m = (rp - rl) / FD; aus.push(V(XD, YH + (rp + m * (XD - XP)) * q * ey, ZH + (rp + m * (XD - XP)) * q * ez)); }
      const l2 = [0]; for (let j = 1; j < aus.length; j++) l2.push(l2[j - 1] + aus[j].distanceTo(aus[j - 1])); return { aus, l2, frei };
    }
    // Loch und unscharfer Fleck im selben Maßstab: Randstrahlen einer Ebene d µm neben dem Fokus treffen d · tan(alpha) neben die Achse
    const SCHUB = UNSCHARF / STEIL, lochR = (ae) => Math.max(0.028, UNSCHARF / Math.tan(Math.asin(NA / N)) * ae * AE / 2), tMax = Math.cos(Math.asin(NA / N));
    return {
      neu(p, id) {
        s = durchlass(p.ae); probe.position.x = XF - p.z * TIEFE; loch.setze(lochR(p.ae)); dz = EBENEN.map((z) => z - p.z);
        dz.forEach((d, i) => {
          // Tiefere Ebene (d > 0, gestrichelt): Brennpunkt vor dem Loch. Ebene näher am Objektiv: Brennpunkt dahinter
          const a = Math.abs(d), nah = klemm(1 - a / 0.4, 0, 1), rl = STEIL * (FD - d * SCHUB), rp = -UNSCHARF * d;
          const linie = (vz) => { const y = (r) => YH + vz * r; return [[[XS, y(R), ZH], [XL, y(rl), ZH]], [[XL, y(rl), ZH], [XP, y(rp), ZH]]]; };
          strahl[i].setze([...linie(1), ...linie(-1)]); strahl[i].alpha = mische(0.7, 1, nah); strahl[i].material.uniforms.uPx.value = mische(1.5, 2.6, nah); strahl[i].material.uniforms.uStrich.value = d > 0.12 ? 0.42 : 0;
          fleck[i].gross(Math.max(0.05, a * TIEFE * RO / WA)); fleck[i].alpha = a < 0.05 ? 0 : klemm(1 / (a + 0.3), 0.3, 0.9);
          auf[i].position.set(XP - 0.2, YH, ZH); auf[i].gross(Math.max(0.02, Math.abs(rp))); auf[i].alpha = Math.abs(rp) < lochR(p.ae) ? 0 : 0.6;
        });
        zurueck.alpha = 0.7 * Math.max(...dz.map((d) => klemm(1 - Math.abs(d) / 0.35, 0.12, 1))); durch.alpha = klemm(bei(s, 0) * zurueck.alpha * 1.3, 0.06, 1);
        punkt.alpha = Math.max(...dz.map((d) => klemm(1 - Math.abs(d) / 0.3, 0.05, 1)));
        const r = zufall(9), hell = 46; bilder = [p.ae, Infinity].map((ae) => { const m = aufnahme(p, ae); return [0, 1].map(() => Float64Array.from(m, (v) => poisson(v * hell + 0.3, r) / hell)); }); // zwei Durchgänge mit verschiedenem Rauschen
        // Blick auf das Loch: gerechnete Bilder der drei Ebenen. Innen dunkel mit Lichtfleck, außen die schraffierte Platte, auf der das fremde Licht landet
        const e1 = eins(p.ae), loch2 = p.ae / 2, flecke = dz.map(lochbild), fein = 60, ton = Array.from({ length: 170 }, (_, i) => { const I = flecke.reduce((m, f) => m + f(i / fein / e1 * AE), 0), h = Math.min(1, I) ** 0.3, k = Math.max(0, I - 0.6); return GRUEN.map((c) => (c + (1 - c) * k) * h); });
        sicht.maleRGB((u, v, i, j) => { const q = Math.hypot(u * 2.3, v * 1.45), [r, g, b] = ton[Math.round(q * fein)]; if (q / e1 < loch2) return [r, g, b]; const w = (i + j) % 8 < 2 ? 0.27 : 0.17; return [w + r * 0.42, w + g * 0.42, w + b * 0.42]; });
        rand.scale.setScalar(loch2 * e1); if (id !== 'z') lupe.neu(); kurve.neu();
      },
      bild(zeit, dt, p) {
        const f = (zeit % T) / T * ZEILEN, zeile = Math.floor(f), vor = zeile % 2 === 0, sp = vor ? f - zeile : 1 - (f - zeile), v = 1 - 2 * (zeile + 0.5) / ZEILEN, u = 2 * sp - 1;
        // Scanspiegel: Der Strahl kippt um den doppelten Spiegelwinkel und zeigt dann auf den gesuchten Punkt
        fokus.set(XF, YV + v * HUB, ZV + u * HUB); const mitte = V(XO, YV, ZV), rick = V(1, v * HUB / WA, u * HUB / WA).normalize(), n = rick.clone().sub(zwischen).normalize();
        s1.quaternion.setFromUnitVectors(nZ, n); s1.position.copy(S1).addScaledVector(n, -0.1);
        lege(hin, S1, S1.clone().addScaledVector(rick, XO - 4.4 - XS)); lege(innen, S1.clone().addScaledVector(rick, XO - 4.4 - XS), mitte, R, RO);
        kegel.position.copy(mitte); kegel.quaternion.setFromUnitVectors(nY, fokus.clone().sub(mitte).normalize()); punkt.position.copy(fokus);
        dz.forEach((d, i) => { const q = 1 + d * TIEFE / WA; fleck[i].position.set(XF + d * TIEFE, YV + (fokus.y - YV) * q, ZV + (fokus.z - ZV) * q); });
        // Wie am Gerät: Die laufende Zeile überschreibt das Bild des letzten Durchgangs
        const j = Math.min(PX - 1, Math.floor(sp * PX)), oben = PX - 1 - zeile, lauf = Math.floor(zeit / T) % 2;
        bild.forEach((m, i) => m.male((_, __, x, y) => { const neu = y > oben || (y === oben && (vor ? x <= j : x >= j)), h = bilder[i][neu ? lauf : 1 - lauf][y * PX + x] * 0.8; return y === oben ? (x === j ? 1 : Math.max(h, 0.3)) : h; }));
        teil.forEach((q, i) => {
          if (!q.w || (q.s += dt * 9 / q.w.l2.at(-1)) >= 1) { if (q.w) q.s = 0; const e = i % 3; q.w = weg(e, Math.min(1, Math.sqrt(Math.max(0, 1 / mische(1, tMax, k.zufall()) ** 2 - 1)) / Math.tan(Math.acos(tMax))), k.zufall() * 6.283); }
          const { aus, l2 } = q.w, L = q.s * l2.at(-1); let a = 1; while (a < l2.length - 1 && l2[a] < L) a++; const x = aus[a - 1].clone().lerp(aus[a], (L - l2[a - 1]) / Math.max(l2[a] - l2[a - 1], 1e-6));
          ph.setze(i, x.x, x.y, x.z, { gr: Math.abs(dz[i % 3]) < 0.12 ? 9 : 6, a: Math.abs(dz[i % 3]) < 0.12 ? 1 : 0.6 });
        }); ph.fertig();
      },
    };
  },
};
