// Zusammengesetztes Mikroskop mit Unendlichoptik: Objektiv, Tubuslinse, Zwischenbild, Okular, Auge
import { objektivBrennweite, sehfeld, abbeGrenze, fest, zahl, grad, klemm } from '../physik.js';
import { sag } from '../sprache.js';
import { zeile } from '../satz.js';

const F_TUBUS = 200, SFZ = 22, NM = 550; // mm, mm, nm
const OBJ = { x4: { M: 4, NA: 0.1 }, x10: { M: 10, NA: 0.25 }, x40: { M: 40, NA: 0.65 }, x100: { M: 100, NA: 1.25 } };
const gesamt = (p) => OBJ[p.objektiv].M * p.okular;
const urteil = (p) => { const q = gesamt(p) / OBJ[p.objektiv].NA; return q > 1000.5 ? sag('leer', 'empty') : q < 499.5 ? sag('zu schwach', 'too weak') : sag('förderlich', 'useful'); };
/** Kontrast, den ein beugungsbegrenztes Objektiv bei inkohärentem Licht überträgt. s = Ortsfrequenz / Grenzfrequenz */
const uebertragung = (s) => (s >= 1 ? 0 : 2 / Math.PI * (Math.acos(s) - s * Math.sqrt(1 - s * s)));

/* Die Kieselalge: 180 µm lang, 44 µm breit, Randrippen alle 8 µm, Porenreihen alle 0,7 µm */
const ALGE = { l: 180, b: 44, rippe: 8, pore: 0.7 };
const halbbreite = (x, l = ALGE.l, b = ALGE.b) => b / 2 * Math.max(0, 1 - (2 * x / l) ** 2) ** 0.72;

export default {
  id: 'mikroskop', titel: 'Das Mikroskop',
  text: 'Die Probe liegt genau in der Brennebene des Objektivs. Von jedem ihrer Punkte kommt deshalb ein *paralleles* Bündel heraus. Erst die Tubuslinse sammelt jedes Bündel in einem Punkt: Es entsteht das Zwischenbild, und das Okular zeigt es wie eine Lupe. Zwischen Objektiv und Tubuslinse ist Platz für Filter und Spiegel, denn die Länge dieser Strecke ändert am Bild nichts.',
  formel: '*M* = *f*_Tubus_ / *f*_Obj_ · *M*_Ok_',
  formelText: '*f*_Tubus_ Brennweite der Tubuslinse, hier 200 mm; *f*_Obj_ Brennweite des Objektivs; *M*_Ok_ Vergrößerung des Okulars',
  begriffe: [
    ['Unendlichraum', 'Strecke zwischen Objektiv und Tubuslinse. Hier ist jedes Bündel in sich parallel.'],
    ['Sehfeldzahl', 'Durchmesser der Blende im Zwischenbild, hier 22\u00a0mm. Geteilt durch 40 bleiben 0,55\u00a0mm Probe.'],
    ['förderliche Vergrößerung', '500 bis 1000 · *NA*. Darunter gehen Details verloren, darüber ist sie leer: nur größer.'],
  ],
  grenze: 'Längs im Maßstab 1 : 3, quer viermal so stark gestreckt, sonst sähe man die Winkel kaum. Das Auge ist nicht im Maßstab. In einem zu langen Unendlichraum gehen schräge Bündel am Rand verloren. Echte Okulare mit 20× haben eine kleinere Sehfeldzahl als 22.',
  frage: {
    text: 'Dein Objektiv 40×/0,65 zeigt zwei Punkte als einen Fleck. Du wechselst von Okular 10× auf 20×. Was siehst du?',
    antworten: [{ t: 'Einen doppelt so großen Fleck', richtig: true }, { t: 'Zwei getrennte Punkte' }, { t: 'Zwei Punkte, aber nur bei hellerem Licht' }],
    warum: '**Nur einen größeren Fleck.** Was das Objektiv nicht trennt, fehlt schon im Zwischenbild, und das Okular kann nur vergrößern, was dort liegt. Die Grenze setzen *NA* und Wellenlänge. Mit 40 · 20 = 800 liegst du hier über 1000 · 0,65 = 650. Das ist leere Vergrößerung.',
  },
  abb: 'Im Schnitt: orange die Feldmitte, blau ein Punkt nahe dem Rand. Dahinter der Blick ins Okular und ein Stück Netzhaut, je Punkt eine Bogenminute.',
  regler: [
    { id: 'objektiv', name: 'Objektiv', art: 'wahl', wahl: [['x4', '4×'], ['x10', '10×'], ['x40', '40×'], ['x100', '100×']], wert: 'x40' },
    { id: 'okular', name: 'Okular', min: 5, max: 20, schritt: 0.5, wert: 10, stellen: 1, format: (v) => `${zahl(v)}×` },
    { id: 'raum', name: 'Unendlichraum', min: 40, max: 160, schritt: 1, wert: 120, einheit: 'mm' },
  ],
  werte: (p) => [
    { name: sag('Vergrößerung', 'Magnification'), wert: `${zahl(gesamt(p))}×` },
    { name: sag('Sehfeld', 'Field of view'), wert: fest(sehfeld(SFZ, OBJ[p.objektiv].M) * 1000, 0), einheit: 'µm' },
    { name: sag('Urteil', 'Verdict'), wert: urteil(p) },
  ],
  rechnung: (p) => { const o = OBJ[p.objektiv]; return [
    `*M* = 200 mm / ${zahl(objektivBrennweite(F_TUBUS, o.M))} mm · ${zahl(p.okular)} = ${o.M} · ${zahl(p.okular)} = ${zahl(gesamt(p), 4)}`,
    `${sag('förderlich', 'useful')}: 500 · ${zahl(o.NA)} ${sag('bis', 'to')} 1000 · ${zahl(o.NA)} = ${zahl(500 * o.NA)} ${sag('bis', 'to')} ${zahl(1000 * o.NA, 4)}`,
  ]; },
  aufgabe: { text: 'Finde die stärkste Vergrößerung, die gerade noch nicht leer ist.', geschafft: (p) => Math.abs(gesamt(p) - 1250) < 1, lob: 'Mehr als 1000 · 1,25 = 1250× lohnt mit dieser *NA* nicht. Höher kommst du nur mit größerer *NA*, und die endet in normalem Öl bei 1,5.' },
  demo: [
    { text: 'Hinter dem Objektiv ist jedes Bündel parallel. Das blaue von nahe dem Rand läuft schräg, das orange geradeaus.', dauer: 6, p: { objektiv: 'x10', okular: 10, raum: 70 } },
    { text: 'Zieht man den Tubus aus, bleibt das Bild gleich. Nur das schräge Bündel trifft die Tubuslinse weiter außen.', dauer: 6, p: { raum: 160 }, kamera: { drehung: -26, hoehe: 26 } },
    { text: 'Vierfach stärkeres Objektiv, gleich großes Zwischenbild: Es zeigt von der Probe nur noch ein Viertel des Durchmessers.', dauer: 6, p: { objektiv: 'x40', raum: 120 }, kamera: { drehung: -8, hoehe: 40 } },
    { text: 'Ein stärkeres Okular macht aus denselben Poren nur größere, flaue Flecken. Diese Vergrößerung ist leer.', dauer: 7, p: { okular: 20 }, kamera: { drehung: 0, hoehe: 44 } },
  ],
  kamera: { hoehe: 40, drehung: -10, oben: 9 },
  quellen: [
    { titel: 'Evident: Infinity Optical Systems', url: 'https://evidentscientific.com/en/microscope-resource/knowledge-hub/anatomy/infinityintro' },
    { titel: 'Zeiss: Basic Principle of Infinity Optical Systems', url: 'https://www.zeiss.com/microscopy/en/resources/insights-hub/foundational-knowledge/basic-principles-of-infinity-optical-systems.html' },
    { titel: 'Leica: What is Empty Magnification', url: 'https://www.leica-microsystems.com/science-lab/microscopy-basics/what-is-empty-magnification/' },
  ],
  en: {
    titel: 'The microscope',
    text: 'The sample lies exactly in the focal plane of the objective. Light from each of its points therefore comes out as a *parallel* beam. Only the tube lens brings each beam to a point: the intermediate image forms, and the eyepiece shows it like a magnifying glass. There is room for filters and mirrors between objective and tube lens, because this distance does not affect the image.',
    formel: '*M* = *f*_tube_ / *f*_obj_ · *M*_eye_',
    formelText: '*f*_tube_ focal length of the tube lens, here 200 mm; *f*_obj_ focal length of the objective; *M*_eye_ magnification of the eyepiece',
    begriffe: [
      ['Infinity space', 'The stretch between objective and tube lens. Here the rays of each beam are parallel.'],
      ['Field number', 'Diameter of the stop at the intermediate image, here 22\u00a0mm. Divided by 40: 0.55\u00a0mm of sample.'],
      ['Useful magnification', '500 to 1000\u00a0·\u00a0*NA*. Below that, details are lost. Above, it is empty: only larger.'],
    ],
    grenze: 'Drawn at 1 : 3 lengthways and stretched four times as much across, or you would hardly see the angles. The eye is not to scale. If the infinity space is too long, slanted beams are lost at the edge. Real 20× eyepieces have a field number smaller than 22.',
    frage: {
      text: 'Your 40×/0.65 objective shows two points as one spot. You switch from a 10× to a 20× eyepiece. What do you see?',
      antworten: ['One spot, twice as large', 'Two separate points', 'Two points, but only in brighter light'],
      warum: '**Just a larger spot.** What the objective does not separate is already missing from the intermediate image, and the eyepiece can only magnify what is there. *NA* and wavelength set the limit. With 40 · 20 = 800 you are above 1000 · 0.65 = 650 here. This is empty magnification.',
    },
    abb: 'In section: orange is the centre of the field, blue a point near the edge. Behind, the eyepiece view and a patch of retina, one arcminute per dot.',
    regler: { objektiv: { name: 'Objective' }, okular: { name: 'Eyepiece' }, raum: { name: 'Infinity space' } },
    aufgabe: { text: 'Find the highest magnification that is not yet empty.', lob: 'With this *NA*, going beyond 1000 · 1.25 = 1250× gains nothing. To get higher you need a larger *NA*, and in ordinary oil that ends at 1.5.' },
    demo: [
      'Behind the objective every beam is parallel. The blue one from near the edge runs at an angle, the orange one straight on.',
      'Pull the tube out and the image stays the same. Only the slanted beam hits the tube lens further out.',
      'Objective four times stronger, intermediate image the same size: the patch of sample it shows is only a quarter as wide.',
      'A stronger eyepiece only turns the same pores into larger, washed-out blobs. This magnification is empty.',
    ],
  },
  szene(k, p) {
    // Achse entlang x auf Höhe Y, etwas vor der Mitte. SX, SY: Bühnen-cm je mm, längs und quer
    const { t, l, b } = k, Y = 2.85, Z0 = 1.25, SX = 1 / 30, SY = 4 / 30, XP = -9.5, FT = F_TUBUS * SX, SCHULTER = 60 * SX, BLENDE = SFZ / 2 * SY;
    const BLAU = 475, ORANGE = 600, U = [1, 0, -1], offen = -50;
    const g = k.zeige(t.gruppe()); g.position.set(0, Y, Z0);
    const schiene = k.zeige(b.schiene(20.8)); schiene.position.set(0.2, 0, Z0);
    g.add(t.strich([[XP - 0.7, 0, 0], [10.4, 0, 0]], { px: 1, strich: 0.5, alpha: 0.7 }));

    /* Probe: Objektträger mit Streupräparat */
    const traeger = t.quader(0.14, 3.6, 4.4, { glas: true, px: 1.6 }); traeger.position.x = XP - 0.08; g.add(traeger);
    const halter = k.zeige(b.fuss(Y - 1.7)); halter.position.set(XP - 0.08, 0, Z0);
    const koerner = Array.from({ length: 46 }, () => { const w = k.zufall() * 6.283, r = 0.07 + Math.sqrt(k.zufall()) * 0.95, a = k.zufall() * 3; return [[XP, Math.sin(w) * r, Math.cos(w) * r], [XP, Math.sin(w) * r + Math.sin(a) * 0.05, Math.cos(w) * r + Math.cos(a) * 0.05]]; });
    g.add(t.striche(koerner, { px: 1.6 }));

    /* Vier Objektive, aufgeschnitten. Ihre Linsengruppen stehen dort, wo die Strahlen knicken: Hauptebenen H und H' */
    const wand = 0.13, schnitt = { bogen: 205, offen, achse: 'x' };
    const bau = (vorn, spitze, r1, kegel, linsen) => {
      const L = SCHULTER - vorn, o = t.gruppe(), R = 1.22, w = wand;
      const m = t.drehkoerper([[spitze, 0], [r1, 0.06], [R, kegel], [R, L - 0.02], [0.98, L], [0.98 - w, L], [0.98 - w, L - w], [R - w, L - w - 0.02], [R - w, kegel + 0.06], [r1 - w, 0.14], [spitze - 0.03, 0.05], [spitze, 0]], schnitt);
      m.position.x = XP + vorn; o.add(m);
      for (const [x, d, a, c, rand] of linsen) { const q = t.linse(d, a, c, { randdicke: rand, px: 1.4 }); q.position.x = XP + x; o.add(q); }
      g.add(o); return o;
    };
    const objektive = {
      x4: bau(1.0, 1.05, 1.1, 0.16, [[1.667, 2.05, 2.6, 2.6, 0.1]]),
      x10: bau(0.26, 0.86, 0.95, 0.5, [[0.667, 1.7, 3, 1.5, 0.08], [1.333, 1.95, 2.4, 3.2, 0.08]]),
      x40: bau(0.05, 0.56, 0.62, 0.9, [[0.15, 1.02, Infinity, 0.62, 0.08], [1.72, 1.6, 2.4, 2.4, 0.08]]),
      x100: bau(0.03, 0.42, 0.48, 1.15, [[0.075, 0.78, Infinity, 0.45, 0.05], [1.78, 1.5, 2.4, 2.4, 0.08]]),
    };

    /* Tubus: der Unendlichraum lässt sich ausziehen, der hintere Teil trägt Tubuslinse, Blende und Okular */
    const rohr = (ra, ri, len, o = schnitt) => t.drehkoerper([[ra, 0], [ra, len], [ri, len], [ri, 0], [ra, 0]], o);
    const platte = rohr(1.9, 0.86, 0.16); platte.position.x = XP + SCHULTER; g.add(platte);
    const auszug = rohr(1.86, 1.76, 1); auszug.position.x = XP + SCHULTER + 0.16; g.add(auszug);
    const tubus = t.gruppe(); g.add(tubus);
    const huelle = rohr(1.98, 1.87, FT + 0.35); huelle.position.x = -0.3; tubus.add(huelle);
    const tl = t.linse(3.5, 7, 7, { px: 1.8 }); tubus.add(tl, t.ring(1.78, 0.07, { achse: 'x' }));
    const blende = t.drehkoerper([[BLENDE, -0.05], [1.88, -0.05], [1.88, 0.05], [BLENDE, 0.05], [BLENDE, -0.05]], { achse: 'x' }); blende.position.x = FT; tubus.add(blende);
    const okular = t.gruppe(), okLinse = t.linse(3.1, 9, 9, { px: 1.6, randdicke: 0.06 }), okRohr = rohr(1.72, 1.6, 1); okular.add(okLinse, t.ring(1.62, 0.07, { achse: 'x' })); tubus.add(okular, okRohr); okRohr.position.x = FT + 0.05;
    const fuss = b.fuss(Y - 2.06); fuss.position.set(FT * 0.5, -Y, 0); tubus.add(fuss);
    const KLEIN = 0.62, AUGE = 0.98 * KLEIN, auge = b.auge({ achse: 'x', r: 0.98 }); auge.scale.setScalar(KLEIN); g.add(auge); // klein genug, dass es auch bei 20× hinter das Okular passt

    /* Licht: je Bildpunkt ein durchgehender Körper und drei Strahlen */
    const N = 8, leer = Array.from({ length: N }, (_, i) => [i, 0]), linie = U.map(() => Array.from({ length: N }, (_, i) => [i, 0, 0]));
    const punkte = [{ h: 0, nm: ORANGE }, { h: 0.8, nm: BLAU }].map((q) => {
      const vol = l.buendel(leer, { nm: q.nm, alpha: 0.42 }), st = l.strahlen(linie, { nm: q.nm, px: 2.3, fluss: 4, abstand: 1.7 }), a = l.glut(0.7, { nm: q.nm }), z = l.glut(0.75, { nm: q.nm }), n = l.glut(0.55, { nm: q.nm });
      g.add(vol, st, a, z, n); return { ...q, vol, st, a, z, n };
    });
    const umriss = t.strich(Array.from({ length: 33 }, () => [0, 0, 0]), { px: 1.8, hand: 0.4 }); g.add(umriss);
    /** Bündel mit versetzter Achse: Drehkörper entlang x, jede Stelle um y0 gehoben */
    const lege = (vol, pr) => { vol.setze(pr.map((q) => [q[0], q[2]])); const a = vol.geometry.attributes.position, m = a.count / pr.length; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) - pr[Math.floor(i / m)][1]); a.needsUpdate = true; };

    /* Tafel: Blick ins Okular und Ausschnitt der Netzhaut */
    const alle = [[0, 0, 0.42, ALGE.l, 0], [-215, 60, 1.2, 74, 1], [150, 176, 0, 92, 2], [205, -96, 2.2, 120, 0], [-120, -205, 0, 52, 1], [20, 300, 1.9, 150, 0], [-330, -120, 0.3, 110, 2]];
    while (alle.length < 95) { const w = k.zufall() * 6.283, r = 330 + Math.sqrt(k.zufall()) * 2450; const x = Math.cos(w) * r, y = Math.sin(w) * r; if (alle.every((a) => Math.hypot(a[0] - x, a[1] - y) > 215)) alle.push([x, y, k.zufall() * 3.14, 60 + k.zufall() * 130, Math.floor(k.zufall() * 3)]); }
    const HELL = '#fffdf6', DUNKEL = '#14161d', WMAX = 2 * Math.atan(SFZ / 2 * 20 / 250), ZELLEN = 44;
    const winkel = (ok) => 2 * Math.atan(SFZ / 2 * ok / 250); // scheinbares Sehfeld, voller Winkel
    const zellen = []; for (let j = -26; j <= 26; j++) for (let i = -23; i <= 23; i++) { const x = i + (j & 1) / 2, y = j * 0.866; if (Math.hypot(x, y) < ZELLEN / 2 - 0.4) zellen.push([x, y]); }
    const alge = (c, q, len, art) => { // q: Pixel je µm, Ursprung in der Mitte
      const s = len * q; c.lineWidth = Math.max(0.9, Math.min(2.6, 0.9 * q + 0.7)); c.fillStyle = 'rgba(20,22,29,.13)'; c.strokeStyle = DUNKEL; c.beginPath();
      if (art === 0) {
        const br = len * ALGE.b / ALGE.l, n = 28; for (let i = 0; i <= n; i++) { const x = -len / 2 + len * i / n; c.lineTo(x * q, halbbreite(x, len, br) * q); } for (let i = n; i >= 0; i--) { const x = -len / 2 + len * i / n; c.lineTo(x * q, -halbbreite(x, len, br) * q); } c.closePath(); c.fill(); c.stroke(); if (s < 26) return;
        c.beginPath(); c.moveTo(-s * 0.46, 0); c.lineTo(-s * 0.03, 0); c.moveTo(s * 0.03, 0); c.lineTo(s * 0.46, 0); c.stroke(); c.beginPath(); c.arc(0, 0, s * 0.012 + 0.6, 0, 7); c.stroke();
        if (ALGE.rippe * q > 3.2) { c.lineWidth *= 0.7; c.beginPath(); for (let x = -80; x <= 80; x += ALGE.rippe) { const w = halbbreite(x, len, br); for (const v of [1, -1]) { c.moveTo(x * q, v * w * q); c.lineTo(x * q, v * w * 0.62 * q); } } c.stroke(); }
      } else if (art === 1) { c.arc(0, 0, s / 2, 0, 7); c.fill(); c.stroke(); if (s < 22) return; c.beginPath(); for (let i = 0; i < 18; i++) { const w = i / 18 * 6.283; c.moveTo(Math.cos(w) * s * 0.18, Math.sin(w) * s * 0.18); c.lineTo(Math.cos(w) * s * 0.44, Math.sin(w) * s * 0.44); } c.stroke(); }
      else { for (const f of s < 22 ? [1] : [1, 0.62]) { c.beginPath(); for (let i = 0; i <= 36; i++) { const w = i / 36 * 6.283, r = s / 2 * f * (0.8 + 0.2 * Math.cos(3 * w)); c.lineTo(Math.cos(w) * r, Math.sin(w) * r); } c.closePath(); if (f === 1) c.fill(); c.stroke(); } }
    };
    /** Helligkeit der Mitte der Alge (0..1), unscharf durch das Objektiv. x, y in µm; d Abbe-Grenze, c Zellabstand in µm */
    const probe = (x, y, d, c, kPore) => {
      const s2 = (0.42 * d) ** 2 + c * c / 12, linieT = (ab, w) => { const b2 = w * w / 6; return Math.sqrt(b2 / (b2 + s2)) * Math.exp(-ab * ab / (2 * (b2 + s2))); };
      const w = halbbreite(x), rand = w - Math.abs(y), innen = klemm(0.5 + rand / (2.5 * Math.sqrt(s2) + 0.05), 0, 1);
      let I = 1 - 0.2 * innen - 0.75 * linieT(rand, 1.6) - 0.6 * linieT(y, 1.2) * (Math.abs(x) > 3 ? 1 : 0.3);
      if (kPore > 0.002 && innen > 0.5) { const q = 2 * Math.PI / ALGE.pore; I += 0.42 * kPore * ((Math.cos(q * y) + Math.cos(q * (0.866 * x + y / 2)) + Math.cos(q * (0.866 * x - y / 2))) / 1.5 - 0.5) * innen; }
      if (rand > 0 && rand < w * 0.42) I -= 0.4 * linieT(x - Math.round(x / ALGE.rippe) * ALGE.rippe, 1.1);
      return klemm(I, 0.06, 1);
    };
    const KB = 10, KH = 4.9, tafel = k.zeige(l.karte(KB, KH, (c, B, H, stil) => {
      const u = B / KB, o = OBJ[p.objektiv], cx = 2.35 * u, cy = 2.8 * u, R0 = 1.92 * u, r = R0 * winkel(p.okular) / WMAX, nx = 7.6 * u, nr = 1.72 * u;
      c.fillStyle = '#0b0c11'; for (const [x, rr] of [[cx, R0 + 0.06 * u], [nx, nr + 0.06 * u]]) { c.beginPath(); c.arc(x, cy, rr, 0, 7); c.fill(); }
      c.lineWidth = 0.035 * u; c.strokeStyle = stil.tusche; for (const [x, rr] of [[cx, R0 + 0.06 * u], [nx, nr + 0.06 * u]]) { c.beginPath(); c.arc(x, cy, rr, 0, 7); c.stroke(); }
      // Blick ins Okular
      const feld = sehfeld(SFZ, o.M) * 1000, q = r / (feld / 2);
      c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fillStyle = HELL; c.fill(); c.clip();
      for (const [x, y, w, len, art] of alle) { if (Math.hypot(x, y) > feld / 2 + len / 2) continue; c.save(); c.translate(cx + x * q, cy - y * q); c.rotate(-w); alge(c, q, len, art); c.restore(); }
      c.restore();
      // Ausschnitt von 44 Bogenminuten auf der Netzhaut, ein Zapfen je Bogenminute
      const M = gesamt(p), bm = 250000 / M * Math.PI / 180 / 60, d = abbeGrenze(NM, o.NA) / 1000, kPore = uebertragung(d / ALGE.pore) * uebertragung(2 * bm / ALGE.pore), sp = 2 * nr / ZELLEN, w = 0.42, mx = 14, my = 9;
      for (const [i, j] of zellen) { const a = i * bm, e = j * bm, I = probe(mx + a * Math.cos(w) + e * Math.sin(w), my - a * Math.sin(w) + e * Math.cos(w), d, bm, kPore), v = I ** (1 / 1.5); c.fillStyle = `rgb(${20 + 235 * v | 0},${22 + 231 * v | 0},${29 + 217 * v | 0})`; c.beginPath(); c.arc(nx + i * sp, cy - j * sp, sp * 0.52, 0, 7); c.fill(); }
      // Lupenlinien vom Ausschnitt zur Netzhaut
      const ax = cx + (mx * Math.cos(w) - my * Math.sin(w)) * q, ay = cy - (mx * Math.sin(w) + my * Math.cos(w)) * q, ar = Math.max(3.5, 22 * bm * q);
      c.lineWidth = 0.03 * u; c.strokeStyle = stil.licht(ORANGE); c.beginPath(); c.arc(ax, ay, ar, 0, 7); c.stroke();
      c.beginPath(); c.moveTo(ax + ar * 0.3, ay - ar * 0.95); c.lineTo(nx - nr * 0.33, cy - nr * 0.98); c.moveTo(ax + ar * 0.3, ay + ar * 0.95); c.lineTo(nx - nr * 0.33, cy + nr * 0.98); c.stroke();
      c.fillStyle = c.strokeStyle = stil.tusche;
      zeile(c, `${sag('Blick ins Okular', 'Eyepiece view')}, ${fest(grad(winkel(p.okular)), 0)}° ${sag('breit', 'wide')}`, 0.3 * u, 0.6 * u, 0.43 * u);
      zeile(c, sag('Bild auf der Netzhaut', 'Image on the retina'), nx, 0.6 * u, 0.43 * u, { ausrichtung: 'mitte' });
    }, { dichte: 76 }));
    tafel.position.set(-0.4, 4.45, -3.55); tafel.rotation.x = -0.62;
    for (const x of [-4.3, 3.5]) { const s = k.zeige(t.zylinder(0.12, 0.12, 3)); s.position.set(x, 1.5, -3); }

    const ort = { xT: 0, xO: 0, xA: 0 };
    k.schild(sag('Probe', 'Sample'), [XP - 0.08, Y + 1.8, Z0 - 1.4], { dx: -4, dy: -26 });
    const so = k.schild(sag('Objektiv', 'Objective'), [XP + 1.6, Y + 1.15, Z0 - 0.3], { dx: 4, dy: -42 });
    k.schild(sag('Unendlichraum', 'Infinity space'), () => [(XP + SCHULTER + ort.xT) / 2, Y - 1.4, Z0 + 0.6], { dx: 0, dy: 48 });
    k.schild(sag('Tubuslinse', 'Tube lens'), () => [ort.xT, Y - 1.5, Z0 + 0.6], { dx: 30, dy: 48, handy: false });
    k.schild(sag('Zwischenbild', 'Intermediate image'), () => [ort.xT + FT, Y - 1.3, Z0], { dx: -30, dy: 44 });
    k.schild(sag('Okular', 'Eyepiece'), () => [ort.xO, Y - 1.35, Z0], { dx: 40, dy: 44, handy: false });
    k.griff('raum', () => [ort.xT, Y - 0.2, Z0 + 1.9], { richtung: [1, 0, 0], proEinheit: 1 / SX });

    return {
      neu(p, id) {
        const o = OBJ[p.objektiv], f = objektivBrennweite(F_TUBUS, o.M) * SX, xH = XP + f, xB = XP + Math.max(2 * f, SCHULTER), xH2 = xB - f, fO = 250 / p.okular * SX;
        const xT = ort.xT = XP + SCHULTER + p.raum * SX, xZ = xT + FT, xO = ort.xO = xZ + fO;
        for (const [n, q] of Object.entries(objektive)) q.visible = n === p.objektiv;
        so.text = `${sag('Objektiv', 'Objective')}${k.handy ? '' : ` ${o.M}×/${zahl(o.NA)}`}`;
        auszug.scale.y = Math.max(0.1, xT - 0.05 - auszug.position.x); tubus.position.x = xT; okular.position.x = FT + fO; okLinse.children[0].scale.y = Math.sqrt(p.okular / 10); okRohr.scale.y = fO + 0.16;
        // Austrittspupille: Bild der hinteren Brennebene durch Tubuslinse und Okular. Dort sitzt die Iris des Auges
        const D = xT - xB, xE = xO + fO + (fO / FT) ** 2 * (FT - D), xA = ort.xA = xE - 0.42 * AUGE; auge.position.x = xA;
        for (const q of punkte) {
          const h = q.h * SFZ / 2 / o.M * SY, R = o.NA * objektivBrennweite(F_TUBUS, o.M) * SY, m = -h / f;
          const spur = (u) => { // ein Strahl als Liste von [x, y]; u von -1 bis 1 über die Öffnung
            const yH = h + u * R, yT = yH + m * (xT - xH2), m2 = m - yT / FT, yZ = yT + m2 * FT, yO = yZ + m2 * fO, m3 = m2 - yO / fO;
            return { p: [[XP, h], [xH, yH], [xH2, yH], [xT, yT], [xZ, yZ], [xO, yO], [xE, yO + m3 * (xE - xO)]], m3 };
          };
          // Netzhaut: der Hauptstrahl durch die Mitte der Iris trifft die Kugelwand, die Augenlinse lenkt alle dorthin
          const mitte = spur(0), xc = xA + AUGE + 0.12 * KLEIN, dx = xE - xc, a = 1 + mitte.m3 ** 2, s = (-dx + Math.sqrt(dx * dx - a * (dx * dx - AUGE * AUGE))) / a, ziel = [xE + s, mitte.m3 * s];
          const sp = U.map((u) => [...spur(u).p, ziel]);
          q.st.setze(sp.map((w) => w.map(([x, y]) => [x, y, 0])));
          lege(q.vol, sp[1].map(([x, y], i) => [x, y, Math.max(0.012, Math.abs(sp[0][i][1] - y))]));
          q.a.position.set(XP, h, 0); q.z.position.set(xZ, mitte.p[4][1], 0); q.n.position.set(ziel[0], ziel[1], 0);
        }
        // Zwischenbild der Alge in wahrer Größe relativ zur Blende
        const e = o.M / 1000 * SY, wa = 0.42; umriss.setze(Array.from({ length: 33 }, (_, i) => { const w = i / 32 * 2 * Math.PI, x = -Math.cos(w) * ALGE.l / 2, y = Math.sign(Math.sin(w)) * halbbreite(x); return [xZ, -(x * Math.sin(wa) + y * Math.cos(wa)) * e, (x * Math.cos(wa) - y * Math.sin(wa)) * e]; }));
        if (id !== 'raum') tafel.neu();
      },
    };
  },
};
