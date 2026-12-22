// Lichtblatt: von der Seite beleuchten, nur die scharfe Ebene leuchtet
import { rayleighLaenge, strahlradius, klemm, fest, zahl } from '../physik.js';
import { sag } from '../sprache.js';

const NM = 473, EM = 530, N = 1.333, DICK = 500; // Anregung und Fluoreszenz in nm, Brechzahl von Wasser, Fischdicke in µm
const feld = (w0) => 2 * rayleighLaenge(w0, NM, N), dicke = (p) => 2 * p.w0, blatt = (p) => p.verfahren === 'blatt';
export default {
  id: 'lichtblatt', titel: 'Lichtblattmikroskopie', raum: 'dunkel',
  text: 'Die meisten Mikroskope durchstrahlen die ganze Probe, obwohl nur eine Ebene scharf ist. Ein Lichtblatt kommt von der Seite und trifft genau diese Ebene. Ein zweites Objektiv schaut senkrecht darauf, und eine Kamera nimmt den ganzen Schnitt auf einmal auf. Der Rest der Probe, hier einer Fischlarve, bleibt dunkel und bleicht nicht aus.',
  formel: '*z*_R_ = π · *n* · *w*_0_^2^ / *λ*     *d* = 2 *w*_0_',
  formelText: 'Gauß-Strahl: *w*_0_ Radius der Taille (1/e^2^ der Intensität), *d* Blattdicke, *z*_R_ Rayleighlänge, *n* Brechzahl, *λ* Wellenlänge im Vakuum. Feld: 2 *z*_R_',
  begriffe: [
    ['Taille', 'Dünnste Stelle, dort ist der Radius *w*_0_ und die Dicke 2 *w*_0_ (Halbwertsbreite 1,18 *w*_0_).'],
    ['Rayleighlänge', 'Abstand von der Taille, bei dem das Blatt √2-mal so dick ist.'],
    ['Lichtdosis', 'Konfokal wird für jede Ebene der ganze Fisch durchstrahlt, mit dem Blatt nur die Dicke *d*.'],
  ],
  grenze: 'Das Blatt ist längs 10-fach, in der Dicke 20-fach größer gezeichnet als der Fisch (3,3 mm lang), auch im Kamerabild. Die Schärfentiefe der Detektion fehlt. Echtes Gewebe streut: Das Blatt wird nach hinten dicker, und dichte Stellen werfen Schattenstreifen.',
  frage: {
    text: 'Du machst das Blatt in der Taille halb so dick. Wie lang ist dann der Bereich, in dem es dünn bleibt?',
    antworten: [{ t: 'Ein Viertel so lang', richtig: true }, { t: 'Halb so lang' }, { t: 'Genauso lang, nur die Dicke ändert sich' }],
    warum: '**Ein Viertel.** Die Rayleighlänge wächst mit dem *Quadrat* der Taille. Ein dünneres Blatt braucht einen steileren Lichtkegel, und der läuft hinter der Taille schneller auseinander. Darum macht man das Blatt nicht so dünn wie möglich, sondern nur so dünn, wie es das gewünschte Bildfeld erlaubt.',
  },
  abb: 'Schiebe den Fisch durch das blaue Blatt: Nur im Schnitt leuchtet er. Hinten links das Kamerabild, gestrichelt die Grenzen des Felds 2 *z*_R_.',
  regler: [
    { id: 'w0', name: 'Taille *w*_0_', min: 1, max: 10, schritt: 0.1, wert: 2.5, einheit: 'µm' },
    { id: 'z', name: 'Probenlage *z*', min: -240, max: 240, schritt: 10, wert: 0, einheit: 'µm' },
    { id: 'verfahren', name: 'Verfahren', art: 'wahl', wahl: [['blatt', 'Lichtblatt'], ['konfokal', 'Konfokal']], wert: 'blatt' },
  ],
  werte: (p) => (blatt(p) ? [
    { name: sag('Blattdicke *d*', 'Sheet thickness *d*'), wert: fest(dicke(p), 1), einheit: 'µm' },
    { name: sag('Feld 2 *z*_R_', 'Field 2 *z*_R_'), wert: zahl(feld(p.w0), 3), einheit: 'µm' },
    { name: sag('Dosis / Konfokal', 'Dose / confocal'), wert: fest(dicke(p) / DICK * 100, 1), einheit: '%' },
  ] : [
    { name: sag('bestrahlt je Ebene', 'lit per plane'), wert: fest(DICK, 0), einheit: 'µm' },
    { name: sag('Dosis / Lichtblatt', 'Dose / light sheet'), wert: fest(DICK / dicke(p), 0), einheit: '×' },
  ]),
  rechnung: (p) => (blatt(p) ? [
    `2 *z*_R_ = 2π · ${fest(N, 3)} · (${fest(p.w0, 1)} µm)^2^ / ${fest(NM / 1000, 3)} µm = ${zahl(feld(p.w0), 3)} µm`,
    `${sag('Bei gleichem Licht je Ebene: Dosis', 'Same light per plane: dose')} = ${fest(dicke(p), 1)} µm / ${DICK} µm = ${fest(dicke(p) / DICK * 100, 1)} %`,
  ] : [
    sag(`Ein Stapel im Abstand *d* = ${fest(dicke(p), 1)} µm hat rund ${fest(DICK / dicke(p), 0)} Ebenen.`, `A stack with a spacing of *d* = ${fest(dicke(p), 1)} µm has about ${fest(DICK / dicke(p), 0)} planes.`),
    sag(`Jede Ebene durchstrahlt alle ${DICK} µm: rund ${fest(DICK / dicke(p), 0)}-fache Dosis`, `Each plane lights up all ${DICK} µm: about ${fest(DICK / dicke(p), 0)}× the dose`),
  ]),
  aufgabe: { text: 'Stelle ein Blatt ein, das höchstens 9 µm dick ist und ein Feld von mindestens 300 µm hat.', geschafft: (p) => blatt(p) && dicke(p) <= 9.001 && feld(p.w0) >= 300, lob: 'Geschafft. *w*_0_ ist der Radius: 4,2 bis 4,5 µm Taille sind 8,4 bis 9 µm Dicke. Noch dünner, und das Feld wird zu kurz.' },
  demo: [
    { text: 'Das Blatt kommt von links und trifft nur eine Ebene. Nur dort leuchtet der Fisch.', dauer: 5, p: { verfahren: 'blatt', w0: 3, z: -170 } },
    { text: 'Der Fisch wandert durch das Blatt. Schnitt für Schnitt wächst hinten rechts der Stapel.', dauer: 7, p: { z: 200 }, kamera: { hoehe: 34, drehung: 8 } },
    { text: 'Sehr dünnes Blatt: dünn nur in der Taille. Links und rechts läuft es auseinander, und fremde Ebenen mischen sich ins Bild.', dauer: 7, p: { w0: 1, z: 0 }, kamera: { hoehe: 50, drehung: 0 } },
    { text: 'Konfokal leuchtet für jede Ebene der ganze Fisch. Über den Stapel bekommt er ein Vielfaches an Licht.', dauer: 7, p: { verfahren: 'konfokal', w0: 3 }, kamera: { hoehe: 30, drehung: -16 } },
  ],
  kamera: { hoehe: 34, drehung: -8 },
  quellen: [
    { titel: 'Huisken und Stainier 2009: Selective plane illumination microscopy techniques in developmental biology', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2685720' },
    { titel: 'Remacha u. a.: How to define and optimize axial resolution in light-sheet microscopy', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6968747' },
    { titel: 'RP Photonics Encyclopedia: Rayleigh Length', url: 'https://www.rp-photonics.com/rayleigh_length.html' },
  ],
  en: {
    titel: 'Light-sheet microscopy',
    text: 'Most microscopes shine light through the whole sample, although only one plane is in focus. A light sheet comes in from the side and hits exactly this plane. A second objective looks at it at a right angle, and a camera records the whole section at once. The rest of the sample, here a fish larva, stays dark and does not bleach.',
    formelText: 'Gaussian beam: *w*_0_ waist radius (1/e^2^ of intensity), *d* sheet thickness, *z*_R_ Rayleigh length, *n* refractive index, *λ* vacuum wavelength. Field: 2 *z*_R_',
    begriffe: [
      ['Waist', 'The thinnest point, with radius *w*_0_ and thickness 2\u00a0*w*_0_ (full width at half maximum 1.18\u00a0*w*_0_).'],
      ['Rayleigh length', 'Distance from the waist at which the sheet is √2 times as thick.'],
      ['Light dose', 'Confocal lights up the whole fish for every plane, the sheet only the thickness *d*.'],
    ],
    grenze: 'Compared with the fish (3.3 mm long), the sheet is drawn 10× larger in length and 20× in thickness, in the camera image too. The detection depth of field is left out. Real tissue scatters: the sheet gets thicker along its path, and dense spots cast shadow stripes.',
    frage: {
      text: 'You make the sheet half as thick at the waist. How long is the stretch over which it stays thin?',
      antworten: ['A quarter as long', 'Half as long', 'Just as long, only the thickness changes'],
      warum: '**A quarter.** The Rayleigh length grows with the *square* of the waist. A thinner sheet needs a steeper cone of light, and that spreads faster beyond the waist. So you do not make the sheet as thin as possible, only as thin as the field of view you want allows.',
    },
    abb: 'Push the fish through the blue sheet: it glows only in the section. Back left is the camera image, with dashed lines at the ends of the field 2 *z*_R_.',
    regler: { w0: { name: 'Waist *w*_0_' }, z: { name: 'Sample position *z*' }, verfahren: { name: 'Method', wahl: { blatt: 'Light sheet', konfokal: 'Confocal' } } },
    aufgabe: { text: 'Set up a sheet that is at most 9 µm thick and has a field of at least 300 µm.', lob: 'Done. *w*_0_ is the radius: a waist of 4.2 to 4.5 µm means a thickness of 8.4 to 9 µm. Any thinner, and the field gets too short.' },
    demo: [
      'The sheet comes from the left and hits only one plane. Only there does the fish glow.',
      'The fish moves through the sheet. Section by section, the stack grows at the back right.',
      'A very thin sheet is thin only at the waist. To the left and right it spreads, and other planes mix into the image.',
      'In confocal mode the whole fish lights up for every plane. Over the stack it receives many times as much light.',
    ],
    quellen: ['Huisken and Stainier 2009: Selective plane illumination microscopy techniques in developmental biology', 'Remacha et al.: How to define and optimize axial resolution in light-sheet microscopy'],
  },
  szene(k, p) {
    // Blattebene ist z = Z0, das Licht läuft nach +x durch die Taille bei x = X0. Detektion nach hinten (−z).
    const { t, l, b, THREE } = k, Y = 3.3, X0 = 2, Z0 = 1.2, L = 9.6, XF = X0 - 0.4, XO = -4, HB = 1.42;
    const FI = 340, LA = 34, QU = 17; // Maßstab in µm je Einheit: Fisch, Blatt längs, Blatt quer
    // Höhe des Bündels: Die Zylinderlinse bei XZ sammelt sie in der hinteren Brennebene XB des Objektivs, hinter dem Objektiv läuft sie parallel. Die Dicke fokussiert erst das Objektiv
    const XZ = -9.4, XB = -7.5, HE = 1.1, hoehe = (x) => (x < XZ ? -HE : Math.min(HB, HE * (x - XB) / (XB - XZ)));
    const breite = (x, w0) => strahlradius((x - X0) * LA, w0, NM, N) / QU; // 1/e²-Radius in Einheiten

    /* ---------- Der Fisch als Rechenmodell: Fluoreszenz je Volumenelement ---------- */
    const PROF = [[-0.5, 0], [-0.47, 0.012], [-0.36, 0.02], [-0.2, 0.034], [-0.02, 0.046], [0.14, 0.062], [0.26, 0.082], [0.34, 0.09], [0.42, 0.08], [0.48, 0.05], [0.5, 0]]; // wie b.fischlarve
    const R = (x) => { const h = x / L; let i = 0; while (i < 9 && h > PROF[i + 1][0]) i++; const [a, r] = PROF[i], [c, s] = PROF[i + 1]; return h <= -0.5 || h >= 0.5 ? 0 : (r + (s - r) * (h - a) / (c - a)) * 0.85 * L; };
    const DOTTER = { x: 0.17 * L, y: -0.065 * L, a: 0.1275 * L, b: 0.0765 * L, c: 0.0808 * L }, AUGE = { x: 0.4 * L, y: 0.02 * L, z: 0.055 * L, r: 0.034 * L };
    const NX = 184, NY = 52, NZ = 41, BX = 10, BY = 2.83, YM = -0.17, BZ = 1.56, vol = new Float32Array(NX * NY * NZ);
    const zx = (i) => ((i + 0.5) / NX - 0.5) * BX, zy = (j) => ((j + 0.5) / NY - 0.5) * BY + YM, zz = (m) => ((m + 0.5) / NZ - 0.5) * BZ;
    for (let i = 0; i < NX; i++) {
      const x = zx(i), r = R(x);
      for (let j = 0; j < NY; j++) for (let m = 0; m < NZ; m++) {
        const y = zy(j), z = zz(m), q = r > 0 ? Math.hypot(y / (1.25 * r), z / r) : 9, d = Math.hypot((x - DOTTER.x) / DOTTER.a, (y - DOTTER.y) / DOTTER.b, z / DOTTER.c), rand = (s, f) => Math.exp(-(((s - 1 + f) / f) ** 2));
        let f = 0;
        if (q < 1) {
          f = 0.13 + 0.42 * rand(q, Math.min(0.5, 0.05 / r));
          if (x < 0.06 * L) f += 0.4 * Math.max(0, 1 - Math.abs((((x + Math.abs(y) * 0.45) / (0.032 * L)) % 1 + 1) % 1 - 0.5) / 0.16); // Muskelsegmente
          f += 0.75 * Math.exp(-(((y - 0.42 * r) / 0.05) ** 2) - (z / 0.09) ** 2); // Rückenmark
        }
        if (d < 1 && (q >= 1 || y < -0.1)) f = 0.05 + 0.5 * rand(d, 0.08);
        const e = Math.hypot(x - AUGE.x, y - AUGE.y) / AUGE.r, ez = (Math.abs(z) - AUGE.z) / 0.14;
        if (e < 1.05 && Math.abs(ez) < 1.6) f = 0.08 + 0.95 * Math.exp(-(((e - 0.86) / 0.16) ** 2) - ez * ez);
        vol[(i * NY + j) * NZ + m] = f;
      }
    }
    for (let n = 0; n < 900; n++) { // Zellkerne an zufälligen Stellen
      const x = (0.5 - 0.95 * k.zufall() ** 1.5) * L, r = R(x) * 0.9, w = k.zufall() * 6.283, s = Math.sqrt(k.zufall()) * r, y = Math.cos(w) * s * 1.25, z = Math.sin(w) * s, g = 0.045 + 0.02 * k.zufall(), h = 0.5 + 0.4 * k.zufall();
      const i0 = Math.round((x / BX + 0.5) * NX), j0 = Math.round(((y - YM) / BY + 0.5) * NY), m0 = Math.round((z / BZ + 0.5) * NZ);
      for (let i = Math.max(0, i0 - 3); i < Math.min(NX, i0 + 4); i++) for (let j = Math.max(0, j0 - 3); j < Math.min(NY, j0 + 4); j++) for (let m = Math.max(0, m0 - 3); m < Math.min(NZ, m0 + 4); m++) vol[(i * NY + j) * NZ + m] += h * Math.exp(-((zx(i) - x) ** 2 + (zy(j) - y) ** 2 + (zz(m) - z) ** 2) / (g * g));
    }
    // Kamerabild: Fluoreszenz, gewichtet mit dem Gauß-Profil des Blatts an dieser Stelle (Leistung je Spalte erhalten)
    const bild = new Float32Array(NX * NY), gew = new Float32Array(NZ);
    const rechne = (q) => {
      const tief = -q.z / FI, dz = BZ / NZ;
      for (let i = 0; i < NX; i++) {
        const w = blatt(q) ? Math.max(breite(XF + zx(i), q.w0), dz) : 0.055, norm = dz / (w * Math.sqrt(Math.PI / 2));
        let a = NZ, e = 0; for (let m = 0; m < NZ; m++) { const g = Math.exp(-2 * ((zz(m) - tief) / w) ** 2) * norm; gew[m] = g; if (g > 1e-3) { a = Math.min(a, m); e = m + 1; } }
        for (let j = 0; j < NY; j++) { let s = 0; const o = (i * NY + j) * NZ; for (let m = a; m < e; m++) s += vol[o + m] * gew[m]; bild[i * NY + j] = s; }
      }
    };

    /* ---------- Licht mit freier Form: Fläche aus l.blatt, die Deckung steckt je Ecke in der Texturkoordinate ---------- */
    const deckung = (d) => 0.04 * (0.5 - Math.sin(Math.asin(1 - 2 * klemm(d, 0.001, 0.999)) / 3)); // Umkehrung von smoothstep
    const lichtflaeche = (nm, alpha, geo) => { const m = k.zeige(l.blatt(1, 1, 1, { nm, alpha })); m.geometry.dispose(); m.geometry = geo; m.frustumCulled = false; return m; };
    // Das Blatt: drei ineinander liegende Schalen, hinter dem Objektiv auf die Taille zulaufend
    const S = 60, SCHALE = [1, 0.62, 0.3], X1 = -10, X2 = 9.6, xb = (i) => X1 + (X2 - X1) * i / S;
    const SEITEN = [[[1, 1], [-1, 1], 0.2], [[1, -1], [-1, -1], 0.2], [[1, 1], [1, -1], 0.62], [[-1, 1], [-1, -1], 0.62]], NV = SCHALE.length * SEITEN.length * (S + 1) * 2; // vorn, hinten, oben, unten: [y, z] beider Kanten, Deckung
    const bg = new THREE.BufferGeometry(), bp = new Float32Array(NV * 3), bu = new Float32Array(NV * 2).fill(0.5), bi = [];
    for (let q = 0; q < SCHALE.length * SEITEN.length; q++) for (let i = 0; i < S; i++) { const a = (q * (S + 1) + i) * 2; bi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    bg.setAttribute('position', new THREE.BufferAttribute(bp, 3)); bg.setAttribute('uv', new THREE.BufferAttribute(bu, 2)); bg.setIndex(bi);
    const licht = lichtflaeche(NM, 1, bg), kante = k.zeige(l.strahlen(Array.from({ length: 4 }, () => Array.from({ length: 41 }, () => [0, 0, 0])), { nm: NM, px: 1.8, alpha: 0.8 }));
    // Der leuchtende Schnitt im Fisch: Netz mit der Helligkeit des Kamerabilds
    const GX = NX / 2, GY = NY / 2, gg = new THREE.PlaneGeometry(BX, BY, GX - 1, GY - 1), gu = gg.attributes.uv, leuchte = lichtflaeche(EM, 2.2, gg); leuchte.position.set(XF, Y + YM, Z0); leuchte.renderOrder = 13.5;
    // Darunter dieselbe Fläche in Papierfarbe: Sie dämpft das Blau, sonst ginge das Grün darin unter
    const grund = lichtflaeche(EM, 5, gg); grund.position.copy(leuchte.position); grund.renderOrder = 13;
    const setzeBlatt = (w0) => {
      let o = 0;
      for (const f of SCHALE) for (const [k1, k2, staerke] of SEITEN) for (let i = 0; i <= S; i++) {
        const x = xb(i), w = breite(Math.max(x, XO), w0), d = deckung((0.3 + 0.7 * Math.sqrt(w0 / QU / w)) * staerke * klemm((X2 - x) / 2.4, 0, 1));
        for (const [v, s] of [k1, k2]) { bp[o * 3] = x; bp[o * 3 + 1] = Y + v * hoehe(x); bp[o * 3 + 2] = Z0 + s * w * f; bu[o * 2] = d; o++; }
      }
      bg.attributes.position.needsUpdate = bg.attributes.uv.needsUpdate = true;
      vergleich.setze([[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([v, s]) => Array.from({ length: 12 }, (_, i) => [i, i + 1].map((q) => { const x = XF - L / 2 + L * q / 12; return [x, Y + v * HB, Z0 + s * breite(x, w0)]; }))));
      kante.setze([[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([v, s]) => Array.from({ length: 41 }, (_, i) => { const x = X1 + (X2 - 2.4 - X1) * i / 40; return [x, Y + v * hoehe(x), Z0 + s * breite(Math.max(x, XO), w0)]; })));
    };

    /* ---------- Geräte ---------- */
    const zyl = k.zeige(t.platte(Array.from({ length: 13 }, (_, i) => { const w = -0.85 + 1.7 * i / 12; return [1.6 - 2.1 * Math.cos(w), -2.1 * Math.sin(w)]; }), 3.2, { glas: true, px: 1.6, kante: 50 })); zyl.position.set(XZ, Y, Z0); // Zylinderlinse: wölbt sich nur in der Blattebene, also in der Höhe
    const bel = k.zeige(t.gruppe(b.objektiv({ achse: 'x', r: 1.95, laenge: 4.2, spitze: 1.6, schnitt: true, offen: -140 }))); bel.rotation.y = Math.PI; bel.position.set(XO, Y, Z0);
    const f1 = k.zeige(b.fuss(1.5)); f1.position.set(-6.3, 0, Z0);
    const det = k.zeige(t.gruppe(b.objektiv({ achse: 'z', r: 1.6, laenge: 3.1, spitze: 0.95 }))); det.rotation.y = Math.PI; det.position.set(X0, Y, -0.75);
    const kam = k.zeige(t.gruppe(b.kamera({ achse: 'z', b: 2, tiefe: 1.1 }))); kam.rotation.y = Math.PI; kam.position.set(X0, Y, -3.95);
    const f2 = k.zeige(b.fuss(1.9)); f2.position.set(X0, 0, -2.6);
    const wanne = k.zeige(t.quader(10.7, 4.9, 3.3, { glas: true, alpha: 0.05, px: 1.6 })); wanne.position.set(XF, 2.45, Z0); wanne.children[0].visible = wanne.userData.huelle.visible = false; // nur Kanten und ein Hauch Glas, damit der Fisch darin sichtbar bleibt
    const fisch = k.zeige(t.gruppe()), tier = b.fischlarve({ laenge: L }); fisch.add(tier); tier.traverse((o) => { if (o.isMesh && o.renderOrder === 22) o.material.opacity = 0.1; });
    for (const x of [-2.4, 2.6]) { const st = t.zylinder(0.05, 0.05, x < 0 ? 2.95 : 1.95); st.position.set(x, x < 0 ? -1.72 : -2.32, 0); fisch.add(st); }
    const wagen = t.quader(6.4, 0.16, 0.7); wagen.position.y = -Y + 0.12; fisch.add(wagen);
    Object.assign(grund.material.uniforms, { uDunkel: { value: 0 }, uHell: { value: wagen.userData.flaeche.material.color } });

    /* ---------- Kamerabild hinten links, Stapel hinten rechts ---------- */
    const tafel = k.zeige(t.gruppe()), KB = 9.2, KH = KB * BY / BX, rahmen = t.quader(KB + 0.36, KH + 0.36, 0.14), schirm = l.schirm(KB, KH, { nx: NX, ny: NY }); schirm.position.z = 0.08; schirm.material.fog = false; tafel.add(rahmen, schirm); tafel.rotation.x = -0.4; tafel.position.set(-4.9, 4.5, -3.7);
    for (const x of [-8.4, -1.6]) { const st = k.zeige(t.zylinder(0.09, 0.09, 3.3)); st.position.set(x, 1.65, -3.6); }
    k.zeige(t.strich([[X0 - 0.9, Y, -4.9], [0.6, 3.1, -5.1], [0.1, 2.9, -4.9], [-0.35, 3.9, -4.2]], { px: 2 }));
    const F = 0.58, XS = 7, YS = 4.4, ZS = -3.2, ZF = 3.4, EB = 13, tiefe = (n) => 240 - 40 * n; // Ebene n liegt im Fisch bei dieser Tiefe in µm
    const oval = (x, y, a, c, n) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(i / n * 6.2832) * a, y + Math.sin(i / n * 6.2832) * c]);
    const umriss = (n) => {
      const d = tiefe(n) / FI, xs = [], aus = []; for (let i = 0; i <= 60; i++) { const x = (i / 60 - 0.5) * L; if (R(x) > Math.abs(d) + 1e-4) xs.push(x); }
      const y = (x) => 1.25 * Math.sqrt(Math.max(R(x) ** 2 - d * d, 0)); if (xs.length > 1) aus.push([...xs.map((x) => [x, y(x)]), ...xs.reverse().map((x) => [x, -y(x)]), [xs[xs.length - 1], y(xs[xs.length - 1])]]);
      const s = 1 - (d / DOTTER.c) ** 2; if (s > 0.02) aus.push(oval(DOTTER.x, DOTTER.y, DOTTER.a * Math.sqrt(s), DOTTER.b * Math.sqrt(s), 20));
      if (Math.abs(Math.abs(d) - AUGE.z) < 0.09) aus.push(oval(AUGE.x, AUGE.y, AUGE.r, AUGE.r, 12));
      return aus.map((q) => q.map(([x, v]) => [XS + x * F, YS + v * F, ZS + d * F * ZF]));
    };
    const ebenen = Array.from({ length: EB }, (_, n) => umriss(n)), stapel = k.zeige(l.strahlen(ebenen.flat(), { nm: EM, px: 1.1, alpha: 0.32 })), neueste = k.zeige(l.strahlen([...ebenen].sort((a, c) => c.flat().length - a.flat().length)[0], { nm: EM, px: 3 }));
    const kx = L * F / 2 + 0.15, ky = 0.9, kz = 0.75 * F * ZF, ecke = (a, c, d) => [XS + a * kx, YS - 0.1 + c * ky, ZS + d * kz], kasten = []; // Käfig um den Stapel
    for (const a of [-1, 1]) for (const c of [-1, 1]) kasten.push([ecke(a, c, -1), ecke(a, c, 1)], [ecke(a, -1, c), ecke(a, 1, c)], [ecke(-1, a, c), ecke(1, a, c)]);
    k.zeige(t.striche(kasten, { px: 1, alpha: 0.7 })); for (const a of [-1, 1]) for (const d of [-1, 1]) { const st = k.zeige(t.zylinder(0.05, 0.05, YS - 0.1 - ky)); st.position.set(XS + a * kx, (YS - 0.1 - ky) / 2, ZS + d * kz); }

    /* ---------- Maß, Nachweislicht, Konfokal ---------- */
    const mass = k.zeige(t.pfeil([-1, 0, 0], [1, 0, 0], { doppelt: true, px: 1.8, spitze: 0.28 })), marken = k.zeige(t.striche([[[0, 0, 0], [0, 1, 0]], [[0, 0, 0], [0, 1, 0]]], { px: 1.6, strich: 0.2 }));
    const kegel = k.zeige(l.buendel([[Z0, 1.3, 0.4], [-0.75, 0.9, 1], [-3.8, 0.8, 1]], { nm: EM, alpha: 0.5, achse: 'z' })); kegel.position.set(X0, Y, 0);
    const doppel = k.zeige(l.buendel([[-0.75, 0.82, 0.7], [Z0, 0.04, 1], [2.85, 0.69, 0.5]], { nm: NM, alpha: 1, achse: 'z' })), brenn = k.zeige(l.glut(1.1, { nm: NM }));
    const randst = k.zeige(l.strahlen(Array.from({ length: 10 }, (_, i) => { const w = i / 10 * 6.2832, q = (r, z) => [Math.cos(w) * r, Math.sin(w) * r, z]; return [q(0.82, -0.75), q(0, Z0), q(-0.69, 2.85)]; }), { nm: NM, px: 1.5, alpha: 0.85 })); // Randstrahlen des Doppelkegels
    const vergleich = k.zeige(t.striche(Array.from({ length: 48 }, () => [[0, 0, 0], [0, 0, 0]]), { px: 1.5, strich: 0.3, hand: 0.3 })); // Umriss des Lichtblatts, während Konfokal gewählt ist
    const rumpf = l.buendel(Array.from({ length: 31 }, (_, i) => { const x = (i / 30 - 0.5) * L; return [x, R(x) * 0.97, 1]; }), { nm: EM, alpha: 0.75 }); rumpf.scale.x = 1.25; fisch.add(rumpf);
    const M = 210, ph = k.zeige(l.photonen(M, { nm: NM, px: 8 })), WEG = 5.2, teil = Array.from({ length: M }, () => ({ s: 0, neu: true, rest: k.zufall() }));
    const start = (q, o) => { // Weg eines Photons: blau bis zum Farbstoff, dann grün in irgendeine Richtung. o ist die Probenlage in Einheiten
      const x = (0.5 - 0.92 * k.zufall()) * L, bl = blatt(p), r = R(x), h = bl ? Math.sqrt(Math.max(r * r - o * o, 0)) : r;
      q.g = (k.zufall() + k.zufall() + k.zufall() - 1.5) * 1.1; q.y = (2 * k.zufall() - 1) * HB * 0.92; q.trifft = h > 0.08 && k.zufall() < 0.62; if (q.trifft && bl) q.y = (2 * k.zufall() - 1) * h * 1.2;
      q.x = XF + x; q.z = bl ? Z0 : Z0 + o + (2 * k.zufall() - 1) * r * 0.85; if (q.trifft) q.g *= 0.35;
      const c = 2 * k.zufall() - 1, w = k.zufall() * 6.283, u = Math.sqrt(1 - c * c); q.r = [u * Math.cos(w), u * Math.sin(w), c]; if (k.zufall() < 0.3) q.r = [(X0 - q.x) * 0.42, -q.y * 0.3, -1];
      q.off = [k.zufall() * 6.283, Math.sqrt(k.zufall()) * 0.75]; q.s = 0; q.neu = false; q.bl = bl;
    };
    const ort = [X0, Y];

    /* ---------- Beschriftung ---------- */
    const sb = k.schild(sag('Beleuchtung', 'Illumination'), [-6.6, Y + 1.6, Z0], { dx: -70, dy: -40, handy: false }), se = k.schild(sag('Detektion', 'Detection'), [X0 + 0.5, Y + 1.4, -2.6], { dx: 54, dy: -52, handy: false });
    const sf = k.schild(sag('Feld', 'Field'), () => [X0, Y - HB - 0.45, Z0], { dy: 24, linie: false }); const sd = k.schild(sag('Dicke', 'Thickness'), () => [X0, Y + HB, Z0], { dx: 96, dy: -30 });
    const sk = k.schild(sag('Kamerabild', 'Camera image'), [-8.4, 5.7, -4.2], { dx: 20, dy: -24, linie: false }), st = k.schild(sag('Stapel', 'Stack'), [XS + 1.2, YS + 0.8, ZS - 1], { dy: -22, linie: false });
    k.griff('z', () => [XF + L * 0.5 + 0.15, Y - 0.1, Z0 + p.z / FI], { richtung: [0, 0, 1], proEinheit: FI });

    return {
      neu(p, id) {
        const bl = blatt(p), o = p.z / FI, zr = feld(p.w0) / 2 / LA;
        fisch.position.set(XF, Y, Z0 + o); rechne(p); if (id !== 'z') setzeBlatt(p.w0);
        licht.visible = kante.visible = bl; doppel.visible = brenn.visible = rumpf.visible = randst.visible = vergleich.visible = !bl;
        // gleiche Helligkeitsskala für Schirm und Schnitt; die gestrichelten Marken begrenzen das Feld 2 z_R
        schirm.maleRGB((u, v, i, j) => { const x = XF + zx(i); if (bl && j % 6 < 4 && Math.abs(Math.abs(x - X0) - zr) < 0.04) return [0.9, 0.9, 0.9]; const I = Math.min(bild[i * NY + j] * 1.15, 1), h = I ** 0.8, w = Math.max(0, I - 0.7); return [w, h, h * 0.5 + w]; });
        for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) gu.setXY(j * GX + i, deckung(bild[2 * i * NY + 2 * (GY - 1 - j)] * 1.3), 0.5); gu.needsUpdate = true;
        const n = klemm(Math.floor((p.z + 240) / 40 + 1e-6) + 1, 1, EB); stapel.setze(ebenen.slice(0, n).flat()); neueste.setze(ebenen[n - 1]); st.text = sag(`Stapel: ${n} von ${EB} Ebenen`, `Stack: ${n} of ${EB} planes`);
        const a = Math.max(X0 - zr, XO + 0.3), e = Math.min(X0 + zr, 9.6), y = Y - HB - 0.25; mass.setze([a, y, Z0], [e, y, Z0]); marken.setze([a, e].map((x) => [[x, y - 0.2, Z0], [x, Y + HB, Z0]])); mass.visible = sf.sichtbar = bl; marken.visible = bl && X0 + zr < 9.6;
        sf.text = `${sag('Feld', 'Field')} ${zahl(feld(p.w0), 3)} µm${X0 + zr < 9.6 ? '' : sag(', länger als die Zeichnung', ', longer than the drawing')}`; sd.text = `${bl ? '' : sag('zum Vergleich: Blatt, ', 'for comparison: sheet, ')}*d* = ${fest(dicke(p), 1)} µm`; sb.text = bl ? sag('Beleuchtung', 'Illumination') : sag('ohne Licht', 'no light'); se.text = bl ? sag('Detektion', 'Detection') : sag('Laser und Detektion', 'Laser and detection'); sk.text = bl ? (X0 + zr < 6.5 && !k.handy ? sag('Kamerabild, gestrichelt: Feld', 'Camera image, dashed: field') : sag('Kamerabild', 'Camera image')) : sag('Bild aus dem Abtasten', 'Image from scanning');
        for (const q of teil) if (q.bl !== bl) q.neu = true;
      },
      bild(zeit, dt, p) {
        const bl = blatt(p), o = p.z / FI;
        ort[0] = XF - 0.1 + 4.3 * Math.sin(zeit * 1.1); ort[1] = Y + 0.45 * Math.sin(zeit * 0.23);
        doppel.position.set(ort[0], ort[1], 0); randst.position.copy(doppel.position); brenn.position.set(ort[0], ort[1], Z0);
        teil.forEach((q, i) => {
          if (q.neu) { start(q, o); q.s = q.rest * 3.4; }
          q.s += dt; const xa = bl ? X1 : 0, bis = bl ? (q.trifft ? q.x : X2) - xa : (q.trifft ? q.z : 3) + 0.75, w = q.s * WEG;
          if (w < bis) {
            if (bl) { const x = xa + w; ph.setze(i, x, Y + q.y * hoehe(x) / HB, Z0 + q.g * breite(Math.max(x, XO), p.w0), { nm: NM, a: x > 7 ? Math.max(0, (X2 - x) / 2.6) : 0.9, gr: 7 }); }
            else { const z = -0.75 + w, r = q.off[1] * (z - Z0) / (Z0 + 0.75); ph.setze(i, ort[0] + Math.cos(q.off[0]) * r, ort[1] + Math.sin(q.off[0]) * r, z, { nm: NM, a: 0.9, gr: 7 }); if (q.trifft) q.x = ort[0] + Math.cos(q.off[0]) * r; q.y0 = ort[1] + Math.sin(q.off[0]) * r; }
          } else if (q.trifft) {
            const v = w - bis, z0 = q.z, zum = q.r[2] === -1, y0 = bl ? q.y + Y : q.y0 ?? Y, z = z0 + q.r[2] * v;
            ph.setze(i, q.x + q.r[0] * v, y0 + q.r[1] * v, z, { nm: EM, a: zum ? (z < -0.75 ? 0 : 1) : Math.max(0, 0.7 * (1 - v / 2.6)), gr: zum ? 11 : 8 });
            if (v > 2.6) { start(q, o); }
          } else start(q, o);
        });
        ph.fertig();
      },
    };
  },
};
