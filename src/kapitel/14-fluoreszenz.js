// Fluoreszenz: Anregung, Wärme, Leuchten. Filterwürfel von oben, dazu Termschema und Spektren
import { photonEV, klemm, fest } from '../physik.js';
import { sag } from '../sprache.js';

/* Glatte Näherung der Spektren: Summe schiefer Glocken [Höhe, Mitte, Breite links, Breite rechts] in nm.
   ab, em: Maxima nach FPbase (EGFP, mCherry) und Thermo Fisher (DAPI an DNA). kante: Dichroit, band: Sperrfilter */
const FARBSTOFF = {
  dapi: { name: 'DAPI', ab: 358, em: 461, kante: 410, band: [420, 480], kurveAb: [[1, 357.4, 26, 21], [0.10, 390, 14, 13]], kurveEm: [[1, 459.3, 23, 44], [0.12, 530, 30, 45]] },
  egfp: { name: 'EGFP', ab: 488, em: 507, kante: 500, band: [500, 550], kurveAb: [[1, 489.4, 14, 9], [0.42, 458, 20, 14], [0.06, 405, 20, 25]], kurveEm: [[1, 505.9, 8.5, 13], [0.36, 537, 14, 22], [0.05, 585, 20, 30]] },
  mcherry: { name: 'mCherry', ab: 587, em: 610, kante: 598, band: [605, 665], kurveAb: [[1, 588.2, 17, 10.5], [0.5, 548, 20, 16], [0.14, 510, 28, 20]], kurveEm: [[1, 608.9, 12, 19], [0.3, 652, 18, 28], [0.06, 700, 20, 25]] },
};
const summe = (l, x) => l.reduce((s, [h, m, a, b]) => s + h * Math.exp(-((x - m) ** 2) / (2 * (x < m ? a : b) ** 2)), 0);
for (const f of Object.values(FARBSTOFF)) { f.hAb = summe(f.kurveAb, f.ab); f.hEm = summe(f.kurveEm, f.em); f.e00 = (photonEV(f.ab) + photonEV(f.em)) / 2; }
const absorption = (f, nm) => summe(f.kurveAb, nm) / f.hAb, emission = (f, nm) => summe(f.kurveEm, nm) / f.hEm;
/** Anteil, den der Dichroit zur Probe lenkt; die Kante ist wenige Nanometer breit */
const umgelenkt = (f, nm) => 1 / (1 + Math.exp((nm - f.kante) / 2.2));
const angeregt = (p) => { const f = FARBSTOFF[p.farbstoff]; return absorption(f, p.nm) * umgelenkt(f, p.nm); };
const dunkel = (p) => angeregt(p) < 0.005;
const verlust = (p) => 1 - p.nm / FARBSTOFF[p.farbstoff].em;

export default {
  id: 'fluoreszenz', titel: 'Fluoreszenz', raum: 'dunkel',
  text: 'Ein Farbstoff schluckt ein Photon und springt in einen angeregten Zustand. Einen Teil der Energie gibt er in Pikosekunden als Wärme ab. Erst Nanosekunden später sendet er ein neues Photon aus, mit weniger Energie und größerer Wellenlänge. Der Filterwürfel lenkt das Anregungslicht zur Probe und lässt nur das Leuchten zur Kamera.',
  formel: '*E* = *h* · *c* / *λ*      Verlust = 1 − *λ*_ein_ / *λ*_aus_',
  formelText: '*E* Energie eines Photons, *λ*_ein_ Wellenlänge der Anregung, *λ*_aus_ des Leuchtens; der Verlust wird Wärme',
  begriffe: [
    ['Stokes-Verschiebung', 'Abstand der Maxima von Absorption und Leuchten, hier 19 bis 103 nm.'],
    ['Dichroit', 'Spiegel aus dünnen Schichten: Er lenkt kurze Wellenlängen um und lässt lange durch.'],
    ['Kasha-Regel', 'Geleuchtet wird fast immer aus dem untersten Niveau von *S*_1_.'],
  ],
  grenze: 'Die Spektren sind geglättet, nur ihre Maxima sind Messwerte, die Filterkanten Beispiele. Nicht jede Anregung endet im Leuchten: bei EGFP 60 %, bei mCherry 22 %. Das Leuchten ist 10^4^ bis 10^6^ Mal schwächer als die Anregung. Die Tubuslinse vor der Kamera fehlt.',
  frage: {
    text: 'Du regst EGFP erst mit 488 nm an, dann mit 440 nm. Was ändert sich am Leuchten?',
    antworten: [{ t: 'Es wird schwächer, die Farbe bleibt', richtig: true }, { t: 'Es wird blauer, denn die Photonen haben mehr Energie' }, { t: 'Es wird heller, denn jedes Photon bringt mehr Energie' }],
    warum: '**Nur die Helligkeit ändert sich.** Die zusätzliche Energie geht in Pikosekunden als Wärme verloren. Geleuchtet wird aus dem untersten Niveau von *S*_1_, egal wie hoch der Sprung war. EGFP absorbiert bei 440 nm aber deutlich schlechter als bei 488 nm. Es entstehen weniger Photonen, und jedes ist so grün wie vorher.',
  },
  abb: 'Offener Filterwürfel. Im Spektrum gestrichelt die Kante des Dichroits, grau das Band des Sperrfilters. 100 % Anregung: genau im Absorptionsmaximum.',
  regler: [
    { id: 'nm', name: 'Anregung *λ*_ein_', min: 350, max: 640, schritt: 1, wert: 460, einheit: 'nm', art: 'spektrum' },
    { id: 'farbstoff', name: 'Farbstoff', art: 'wahl', wahl: [['dapi', 'DAPI'], ['egfp', 'EGFP'], ['mcherry', 'mCherry']], wert: 'egfp' },
  ],
  werte: (p) => [
    { name: sag('Anregung, relativ', 'Relative excitation'), wert: fest(angeregt(p) * 100, 0), einheit: '%' },
    { name: sag('Leuchten *λ*_aus_', 'Emission *λ*_em_'), wert: dunkel(p) ? sag('keines', 'none') : fest(FARBSTOFF[p.farbstoff].em, 0), einheit: dunkel(p) ? '' : 'nm' },
    { name: sag('Energieverlust', 'Energy loss'), wert: dunkel(p) ? sag('entfällt', 'n/a') : fest(verlust(p) * 100, 1), einheit: dunkel(p) ? '' : '%' },
  ],
  rechnung: (p) => {
    const f = FARBSTOFF[p.farbstoff], ein = photonEV(p.nm), aus = photonEV(f.em);
    if (p.nm > f.kante && !dunkel(p)) return [`${sag('*E*_ein_ = 1239,8', '*E*_ex_ = 1239.8')} eV·nm / ${p.nm.toFixed(0)} nm = ${fest(ein, 2)} eV`, sag(`Der Spiegel lenkt nur noch ${fest(umgelenkt(f, p.nm) * 100, 0)} % zur Probe um.`, `The mirror now sends only ${fest(umgelenkt(f, p.nm) * 100, 0)} % to the sample.`)];
    if (p.nm > f.kante) return [`${sag('*E*_ein_ = 1239,8', '*E*_ex_ = 1239.8')} eV·nm / ${p.nm.toFixed(0)} nm = ${fest(ein, 2)} eV`, sag(`Über ${f.kante} nm lässt der Spiegel das Licht durch.`, `Above ${f.kante} nm the mirror lets the light through.`)];
    if (dunkel(p)) return [`${sag('*E*_ein_ = 1239,8', '*E*_ex_ = 1239.8')} eV·nm / ${p.nm.toFixed(0)} nm = ${fest(ein, 2)} eV`, sag(`Bei ${p.nm.toFixed(0)} nm absorbiert ${f.name} fast nichts.`, `At ${p.nm.toFixed(0)} nm ${f.name} absorbs almost nothing.`)];
    return [`${sag('*E*_ein_ − *E*_aus_', '*E*_ex_ − *E*_em_')} = ${fest(ein, 3)} eV − ${fest(aus, 3)} eV = ${fest(ein - aus, 2)} eV`, `${sag('Verlust', 'Loss')} = 1 − ${p.nm.toFixed(0)}/${f.em} = ${fest(verlust(p) * 100, 1)} %`];
  },
  aufgabe: { text: 'Triff das Anregungsmaximum eines der drei Farbstoffe auf 2 nm genau.', geschafft: (p) => Math.abs(p.nm - FARBSTOFF[p.farbstoff].ab) <= 2, lob: 'Getroffen. Am Maximum schluckt der Farbstoff die meisten Photonen. Daneben brauchst du für dasselbe Bild mehr Licht.' },
  demo: [
    { text: 'Der Filter lässt aus dem Lampenlicht nur Blau durch. Der Spiegel lenkt es zur Zelle, und sie leuchtet grün.', dauer: 7, p: { farbstoff: 'egfp', nm: 488 } },
    { text: 'Kürzere Wellenlänge, höherer Sprung. Der Überschuss wird Wärme, die Farbe des Leuchtens bleibt.', dauer: 7, p: { nm: 440 }, kamera: { drehung: 9, hoehe: 40, mitte: 0.4, zoom: 1.02 } },
    { text: 'Über 500 nm geht das Licht gerade durch den Spiegel. Es hätte auch zu wenig Energie, um EGFP anzuregen.', dauer: 6, p: { nm: 540 }, kamera: { drehung: -12, hoehe: 46, mitte: -0.6, zoom: 1.04 } },
    { text: 'Ein anderer Farbstoff braucht anderes Licht, einen anderen Spiegel und einen anderen Sperrfilter.', dauer: 7, p: { farbstoff: 'mcherry', nm: 587 } },
  ],
  kamera: { hoehe: 42, drehung: -4, breite: 21, oben: 8.4 },
  quellen: [
    { titel: 'FPbase: EGFP', url: 'https://www.fpbase.org/compare/egfp' },
    { titel: 'Lichtman und Conchello: Fluorescence microscopy, Nature Methods 2005', url: 'https://link.springer.com/article/10.1038/nmeth817' },
    { titel: 'Evident: Fluorescence Filters and Filter Cubes', url: 'https://evidentscientific.com/en/microscope-resource/knowledge-hub/techniques/fluorescence/filters' },
  ],
  en: {
    titel: 'Fluorescence',
    text: 'A dye absorbs a photon and jumps to an excited state. Within picoseconds it gives off part of the energy as heat. Only nanoseconds later does it emit a new photon, with less energy and a longer wavelength. The filter cube steers the excitation light to the sample and lets only the fluorescence through to the camera.',
    formel: '*E* = *h* · *c* / *λ*      Loss = 1 − *λ*_ex_ / *λ*_em_',
    formelText: '*E* energy of a photon, *λ*_ex_ excitation wavelength, *λ*_em_ emission wavelength; the loss turns into heat',
    begriffe: [
      ['Stokes shift', 'Distance between the peaks of absorption and emission, here 19 to 103 nm.'],
      ['Dichroic', 'A mirror made of thin layers: it reflects short wavelengths and lets long ones through.'],
      ['Kasha’s rule', 'Emission almost always starts from the lowest level of *S*_1_.'],
    ],
    grenze: 'The spectra are smoothed, only their peaks are measured, and the filter edges are examples. Not every excitation ends in emission: the quantum yield is 60 % for EGFP, 22 % for mCherry. Emission is 10^4^ to 10^6^ times weaker than excitation. The tube lens is left out.',
    frage: {
      text: 'You excite EGFP first at 488 nm, then at 440 nm. What changes about its fluorescence?',
      antworten: ['It gets weaker, the colour stays the same', 'It gets bluer, as the photons have more energy', 'It gets brighter, as each photon brings more energy'],
      warum: '**Only the brightness changes.** The extra energy is lost as heat within picoseconds. Emission starts from the lowest level of *S*_1_, no matter how high the jump was. But EGFP absorbs far less at 440 nm than at 488 nm. Fewer photons are emitted, and each one is just as green as before.',
    },
    abb: 'Open filter cube. Dashed line in the spectrum: the dichroic edge. Grey: the emission filter band. 100 % excitation: exactly at the absorption peak.',
    regler: { nm: { name: 'Excitation *λ*_ex_' }, farbstoff: { name: 'Dye', wahl: { dapi: 'DAPI', egfp: 'EGFP', mcherry: 'mCherry' } } },
    aufgabe: { text: 'Hit the excitation peak of one of the three dyes to within 2 nm.', lob: 'Got it. At its peak the dye absorbs the most photons. Away from it you need more light for the same image.' },
    demo: [
      'The filter passes only blue from the lamp light. The mirror steers it to the cell, and the cell glows green.',
      'Shorter wavelength, higher jump. The excess turns into heat, but the colour of the emission stays the same.',
      'Above 500 nm the light goes straight through the mirror. It would also have too little energy to excite EGFP.',
      'A different dye needs different light, a different mirror and a different emission filter.',
    ],
    quellen: ['FPbase: EGFP', 'Lichtman and Conchello: Fluorescence microscopy, Nature Methods 2005', 'Evident: Fluorescence Filters and Filter Cubes'],
  },
  szene(k, p) {
    // Alles liegt in einer waagerechten Ebene: Anregung von links entlang +x, im Würfel nach hinten (-z) zur Probe, Leuchten nach vorn (+z) zur Kamera
    const { t, l, b } = k, Y = 2.6, X = -1.6, Z = -0.2, W = 1.65, ZF = -4.45, ZP = -5.4, XF = X - W - 0.2, ZS = Z + W + 0.2, XL = -7.9;
    const setz = (o, x, y, z) => { o.position.set(x, y, z); return k.zeige(o); };
    /* ---- Geräte ---- */
    setz(b.lampe({ r: 1, laenge: 1.9 }), XL, Y, Z); setz(t.zylinder(0.5, 0.2, Y - 1, { kante: 0 }), XL - 1, (Y - 1) / 2, Z);
    setz(b.filter({ achse: 'x', r: 1.1 }), XF, Y, Z); setz(b.filter({ achse: 'z', r: 1.1 }), X, Y, ZS);
    setz(b.kamera({ achse: 'z', b: 1.8, tiefe: 1 }), X, Y, ZS + 0.4); k.zeige(t.strich([[X - 0.9, Y - 0.6, ZS + 1.3], [X - 1.7, 0.5, 2.9], [X - 2.6, 0.1, 2.8], [X - 3.6, 0.3, 2.2]], { px: 2 }));
    const boden = t.quader(2 * W + 0.3, 0.14, 2 * W + 0.3); setz(boden, X, Y - 1.5, Z); setz(t.zylinder(0.7, 0.5, Y - 1.55), X, (Y - 1.55) / 2, Z);
    for (const [x, z] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) setz(t.quader(0.18, 2.9, 0.18, { px: 1.4 }), X + x * W, Y, Z + z * W);
    const quadrat = (r) => [[-r, -r], [r, -r], [r, r], [-r, r]], rahmen = t.platte(quadrat(W + 0.1), 0.12, { loecher: [quadrat(W - 0.09)] }); rahmen.rotation.x = -Math.PI / 2; setz(rahmen, X, Y + 1.5, Z);
    setz(t.quader(0.1, 2.7, 2 * W - 0.26, { ton: 0.7 }), X + W, Y, Z);
    const spiegel = b.strahlteiler(3.9, 2.5, 0.09); spiegel.rotation.y = Math.PI / 4; setz(spiegel, X, Y, Z);
    setz(b.objektiv({ achse: 'z', r: 1.25, laenge: 2.35, spitze: 0.62, schnitt: true, offen: 180 }), X, Y, ZF);
    const traeger = t.quader(4.6, 4.4, 0.12, { glas: true, px: 1.6, alpha: 0.22 }); setz(traeger, X, Y + 0.1, ZP - 0.12); setz(t.quader(3, 0.3, 0.7), X, 0.15, ZP - 0.12);
    const zelle = b.zelle({ r: 1.62, hoehe: 0.5, saat: 1 }); zelle.rotation.x = Math.PI / 2; zelle.scale.set(1.12, 1, 1.05); setz(zelle, X, Y + 0.1, ZP - 0.05);

    /* ---- Licht ---- */
    const LAMPE = [365, 430, 500, 570, 630], weiss = LAMPE.map((nm, i) => k.zeige(l.strahl([[XL, Y, Z + (i - 2) * 0.32], [XF - 0.1, Y, Z + (i - 2) * 0.32]], { nm, px: 3.2, fluss: 4, abstand: 1.6, alpha: 0.9 })));
    const ex = [l.buendel([[0, 0.62], [X - XF, 0.62]]), l.buendel([[0, 0.62], [Z - ZF - 0.9, 0.62], [Z - ZF, 0.5], [Z - ZP, 0.95]]), l.buendel([[0, 0.62], [W - 0.05, 0.62]])];
    setz(ex[0], XF, Y, Z); ex[1].rotation.set(-Math.PI / 2, 0, 0); setz(ex[1], X, Y, Z); setz(ex[2], X, Y, Z);
    const em = l.buendel([[0, 0.12], [ZF - ZP, 0.58], [ZF - ZP + 0.8, 0.95], [ZS - ZP, 0.95], [ZS - ZP + 0.6, 0.6]], { achse: 'z' }); setz(em, X, Y, ZP);
    // Jeder Farbstoff sitzt an einer anderen Stelle: DAPI im Zellkern, EGFP überall in der Zelle, mCherry in den Mitochondrien
    const umriss = (o) => { const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), g = kontur(Math.atan2(z, x)); q.setX(i, x * g); q.setZ(i, z * g); } q.needsUpdate = true; return o; };
    const ellipse = (rx, ry, tief) => { const o = l.buendel([0, 0.35, 0.7, 0.9, 1].map((q) => [tief * Math.sqrt(1 - q * q), Math.max(q, 0.01)]).reverse(), { achse: 'z' }); o.scale.set(rx, 1, ry); return o; };
    const kern = t.gruppe(ellipse(0.62, 0.62, 0.3), l.glut(1.9)); kern.position.set(0.2, 0, 0.28);
    const leib = t.gruppe(umriss(ellipse(LEIB[0], LEIB[1], 0.4)), l.glut(3.6)); leib.position.z = 0.1;
    const wuermer = [];
    for (let v = 0; v < 900 && wuermer.length < 24; v++) {
      // Mitochondrien: kurze gebogene Fäden, zufällig um den Kern verteilt, mit Abstand zueinander
      const w = k.zufall() * 6.283, r = 0.5 + 0.5 * k.zufall(), x = Math.cos(w) * r * 1.4, y = Math.sin(w) * r * 0.95, d = k.zufall() * 3.14, b = (k.zufall() - 0.5) * 0.9;
      if (Math.hypot(x - 0.2, y) < 0.8 || wuermer.some((o) => Math.hypot(o[2][0] - x, o[2][1] - y) < 0.3)) continue;
      wuermer.push([-2, -1, 0, 1, 2].map((q) => [x + Math.cos(d + b * q / 2) * q * 0.085, y + Math.sin(d + b * q / 2) * q * 0.085, 0.3]));
    }
    const mito = t.gruppe(l.strahlen(wuermer, { px: 4.5 }), l.glut(3.2));
    const glueh = { dapi: kern, egfp: leib, mcherry: mito }; const sitz = t.gruppe(kern, leib, mito); setz(sitz, X, Y + 0.1, ZP);
    const NE = 34, NL = 170, ph = k.zeige(l.photonen(NE + NL, { px: 9 }));
    const teil = Array.from({ length: NE + NL }, (_, i) => ({ s: k.zufall(), a: k.zufall() * 6.283, r: Math.sqrt(k.zufall()), c: 2 * k.zufall() - 1, w: k.zufall() * 6.283, u: k.zufall() }));

    /* ---- Kamerabild ---- */
    const NB = 72, monitor = t.gruppe(t.quader(4.6, 3.3, 0.2)), sch = l.schirm(4.2, 2.94, { nx: NB, ny: 50 }); monitor.children[0].position.z = -0.12; monitor.add(sch); monitor.rotation.x = -0.7; setz(monitor, -7.1, 1.4, 2.1);

    /* ---- Karten ---- */
    const karte = (B, H, x, y, z, kipp, f) => { const m = l.karte(B, H, f), q = t.quader(B + 0.1, H + 0.1, 0.1); q.position.z = -0.08; const g = t.gruppe(q, m); g.rotation.x = -kipp; g.position.set(x, y, z); k.zeige(g); return { m, g }; };
    const JB = 7.3, JH = 7.2, jab = karte(JB, JH, 6.35, 3.3, -0.7, 0.5, (g, B, H, stil) => maleTermschema(g, B, H, stil, p)), spek = karte(6, 3.7, -7.15, 2.55, -4.85, 0.4, (g, B, H, stil) => maleSpektren(g, B, H, stil, p));
    const punkt = t.kugel(0.17, { ton: 1, px: 1 }), blitz = l.glut(1.3); jab.g.add(punkt, blitz);

    /* ---- Schilder ---- */
    const s = {
      a: k.schild(sag('Anregungsfilter', 'Excitation filter'), [XF, Y + 1.25, Z], { dx: -50, dy: -6, handy: false }), d: k.schild(sag('Dichroit', 'Dichroic'), [X + 0.9, Y + 1.1, Z - 0.9], { dx: 50, dy: -8 }),
      z: k.schild(sag('Zelle', 'Cell'), [X + 1.5, Y + 0.9, ZP], { dx: 52, dy: -14 }), o: k.schild(sag('Objektiv', 'Objective'), [X + 1.1, Y + 0.5, ZF + 1.4], { dx: 46, dy: -16, handy: false }),
      s: k.schild(sag('Sperrfilter', 'Emission filter'), [X + 1.1, Y - 0.3, ZS], { dx: 48, dy: 40 }), m: k.schild(sag('Kamerabild', 'Camera image'), [-4.7, 1.2, 2.3], { dx: 40, dy: 14, linie: false }),
    };
    let uhr = 0;
    return {
      neu(p) {
        const f = FARBSTOFF[p.farbstoff], R = umgelenkt(f, p.nm), I = angeregt(p), sicht = Math.sqrt(I);
        ex.forEach((e, i) => { e.nm = p.nm; e.alpha = 0.8 * [1, R, 1 - R][i]; });
        const nah = LAMPE.reduce((m, nm, i) => (Math.abs(nm - p.nm) < Math.abs(LAMPE[m] - p.nm) ? i : m), 0); weiss.forEach((w, i) => { w.nm = i === nah ? p.nm : LAMPE[i]; w.material.uniforms.uPx.value = i === nah ? 5 : 2.6; }); // die Strähne, die der Filter durchlässt
        em.nm = f.em; em.alpha = 0.75 * sicht;
        for (const [id, g] of Object.entries(glueh)) { g.visible = id === p.farbstoff; g.children.forEach((o, i) => { o.nm = f.em; o.alpha = i ? 0.55 * sicht : sicht; }); }
        sch.male((u, v) => I * bildDerZelle(p.farbstoff, u * 1.4, v * 0.98, wuermer), { nm: f.em });
        jab.m.neu(); spek.m.neu(); punkt.visible = R > 0.01;
      },
      bild(t, dt, p) {
        uhr += dt; const f = FARBSTOFF[p.farbstoff], R = umgelenkt(f, p.nm), I = angeregt(p);
        teil.forEach((q, i) => {
          const ein = i < NE; q.s += dt * (ein ? 0.28 : 0.3); if (q.s >= 1) { q.s -= 1; q.u = k.zufall(); q.c = 2 * k.zufall() - 1; q.w = k.zufall() * 6.283; q.a = k.zufall() * 6.283; }
          const cy = Math.cos(q.a) * q.r, cx = Math.sin(q.a) * q.r;
          if (ein) {
            // Anregung: gerade bis zum Spiegel, dann nach hinten (Anteil R) oder geradeaus
            const l1 = X - XF, r = 0.55, um = q.u < R, l2 = um ? Z - ZP : W, w = q.s * (l1 + l2), schraeg = cx * r;
            if (w < l1 - schraeg) ph.setze(i, XF + w, Y + cy * r, Z + cx * r, { nm: p.nm }); else if (um) ph.setze(i, X - schraeg, Y + cy * r, Z + schraeg - (w - l1 + schraeg), { nm: p.nm }); else ph.setze(i, XF + w, Y + cy * r, Z + cx * r, { nm: p.nm });
            return;
          }
          // Leuchten: in alle Richtungen, nur was in den Kegel des Objektivs fällt, kommt zur Kamera
          if ((i - NE) / NL >= I - 0.004) { ph.setze(i, 0, 0, 0, { a: 0 }); return; }
          const [qx, qy] = ort(p.farbstoff, q, wuermer), si = Math.sqrt(1 - q.c * q.c), drin = q.c > 0.72;
          if (drin) { const w = q.s * (ZS + 0.5 - ZP), g = ZF - ZP, z = klemm(w / (g + 0.6), 0, 1), rr = 0.85 * Math.sqrt((1 - q.c) / 0.28); ph.setze(i, X + qx * (1 - z) + Math.cos(q.w) * rr * z, Y + 0.1 + qy * (1 - z) + Math.sin(q.w) * rr * z, ZP + 0.3 + w, { nm: f.em, gr: 10 }); }
          else { const w = q.s * 2.6; ph.setze(i, X + qx + Math.cos(q.w) * si * w, Y + 0.1 + qy + Math.sin(q.w) * si * w, ZP + 0.3 + q.c * w, { nm: f.em, gr: 7, a: 0.75 * (1 - q.s) }); }
        });
        ph.fertig();
        // Kugel auf der Karte: Sprung, Abgeben von Wärme, Warten, Leuchten. Zeit stark gedehnt und nicht maßstäblich
        const z = (uhr / 4.2 + 0.35) % 1, plan = termPlan(p), [px, py, an] = plan(z), ort3 = (x, y) => [(x - 0.5) * JB, (0.5 - y) * JH, 0.12];
        punkt.position.set(...ort3(px, py)); blitz.position.set(...ort3(px, py)); blitz.nm = an > 0 ? p.nm : f.em; blitz.alpha = Math.abs(an);
      },
    };
  },
};

/** Umriss der Zelle wie in b.zelle mit saat 1: Abstand vom Mittelpunkt über dem Winkel, dazu die Halbachsen des leuchtenden Leibs */
const kontur = (w) => 1 + 0.13 * Math.sin(w * 2 + 1) + 0.08 * Math.sin(w * 3 + 2.7) + 0.05 * Math.sin(w * 5 + 1.3), LEIB = [1.62 * 1.12 * 0.96, 1.62 * 0.85 * 1.05 * 0.96];
/** Startpunkt eines Photons in der Zelle, je nach Farbstoff */
function ort(id, q, wuermer) {
  if (id === 'mcherry') { const w = wuermer[Math.floor(q.r * (wuermer.length - 0.01))][2]; return [w[0], w[1]]; }
  const [a, b, x] = id === 'dapi' ? [0.55, 0.55, 0.2] : [...LEIB, 0], g = id === 'dapi' ? 1 : 0.95 * kontur(-q.a); return [x + Math.cos(q.a) * q.r * a * g, Math.sin(q.a) * q.r * b * g];
}
const HOHL = [[-0.9, 0.35, 0.16], [-0.75, -0.3, 0.2], [-1.15, -0.05, 0.12], [1.15, 0.2, 0.15], [0.95, -0.45, 0.13], [-0.3, 0.75, 0.13], [-0.25, -0.78, 0.11]]; // Vakuolen: dort ist kein Farbstoff
const KOERNER = [[0.05, 0.2, 0.12], [0.42, 0.28, 0.09], [0.36, -0.12, 0.14], [-0.08, -0.2, 0.1], [0.12, -0.4, 0.08], [0.6, 0, 0.08], [0.18, 0.44, 0.07]]; // dicht gepackte DNA
/** Helligkeit des Kamerabilds; u, v wie in der Zelle, etwa -2 bis 2 */
function bildDerZelle(id, u, v, wuermer) {
  const x = u * 1.65, y = v * 1.65, g = (d) => 1 / (1 + Math.exp(d * 14));
  const kern = Math.hypot((x - 0.2) / 0.62, y / 0.62), xl = x / LEIB[0], yl = y / LEIB[1], leib = Math.hypot(xl, yl) / kontur(Math.atan2(-yl, xl)); // Hochachse des Bilds zeigt gegen die z-Achse der liegenden Zelle
  if (id === 'dapi') return g(kern - 1) * Math.min(1, 0.5 + KOERNER.reduce((n, [a, b, c]) => n + 0.5 * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (c * c)), 0));
  if (id === 'egfp') { let loch = 0; for (const [a, b, c] of HOHL) loch += Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (c * c)); return g(leib - 1) * Math.max(0.12, 0.58 + 0.34 * g(kern - 1) - 0.42 * loch); }
  let m = 9; for (const w of wuermer) for (const q of w) m = Math.min(m, (x - q[0]) ** 2 + (y - q[1]) ** 2); return 0.04 * g(leib - 1) + Math.exp(-m / 0.006);
}

/* ---------- Termschema: Pfeillängen im gleichen Maßstab wie die Photonenenergie ---------- */
const EMAX = 3.75, hoehe = (e) => 0.9 - 0.82 * e / EMAX, SPALTE = { ab: 0.36, em: 0.7 }, STUFE = 0.15;
/** Reicht die Energie knapp nicht von ganz unten bis S1, hilft Wärme mit: Der Sprung beginnt auf einem angeregten Schwingungsniveau von S0 */
const start = (p) => (dunkel(p) ? 0 : Math.max(0, FARBSTOFF[p.farbstoff].e00 - photonEV(p.nm)));
/** Bahn der Kugel: z 0..1 nach [x, y, Blitz]; Blitz > 0 Anregung, < 0 Leuchten */
function termPlan(p) {
  const f = FARBSTOFF[p.farbstoff], E = photonEV(p.nm), tief = start(p), oben = tief + E, geht = !dunkel(p), s1 = f.e00, unten = f.e00 - photonEV(f.em), m = (a, b, q) => a + (b - a) * klemm(q, 0, 1);
  return (z) => {
    if (!geht) return [SPALTE.ab, hoehe(0), 0];
    if (z < 0.12) return [SPALTE.ab, hoehe(tief), 0];
    if (z < 0.17) return [SPALTE.ab, hoehe(m(tief, oben, (z - 0.12) / 0.05)), 0.9];
    if (z < 0.42) { const q = (z - 0.17) / 0.25; return [m(SPALTE.ab, SPALTE.em, q), hoehe(m(oben, s1, Math.min(q * 1.25, 1))), Math.max(0, 0.9 - q * 6)]; }
    if (z < 0.74) return [SPALTE.em, hoehe(s1), 0];
    if (z < 0.79) return [SPALTE.em, hoehe(m(s1, unten, (z - 0.74) / 0.05)), -1];
    const q = (z - 0.79) / 0.21; return [m(SPALTE.em, SPALTE.ab, q), hoehe(m(unten, tief, q * 1.6)), Math.min(0, -1 + q * 5)];
  };
}
function schreiber(g, B, stil) {
  const px = B / 17, schrift = (f = 1, kursiv = false) => { g.font = `${kursiv ? 'italic ' : ''}${px * f}px "STIX Buch", serif`; };
  schrift(); g.fillStyle = stil.tusche;
  return { px, schrift, text: (s, x, y, a = 'left') => { g.textAlign = a; g.fillText(s, x, y); },
    /** "10 hoch e s" */
    zehn: (e, x, y) => { g.textAlign = 'left'; g.fillText('10', x, y); const b = g.measureText('10').width; schrift(0.68); g.fillText(e, x + b + 1, y - px * 0.42); const c = g.measureText(e).width; schrift(); g.fillText(' s', x + b + c + 1, y); } };
}
function maleTermschema(g, B, H, stil, p) {
  const f = FARBSTOFF[p.farbstoff], E = photonEV(p.nm), eEm = photonEV(f.em), I = angeregt(p), geht = !dunkel(p), w = schreiber(g, B, stil), y = (e) => hoehe(e) * H, x0 = 0.15 * B, x1 = 0.93 * B;
  const linie = (a, b, c, d, dick, farbe = stil.tusche, st = []) => { g.setLineDash(st); g.lineWidth = dick; g.strokeStyle = farbe; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.setLineDash([]); };
  // Grundzustand und angeregter Zustand mit Schwingungsniveaus; nach oben blasser
  for (const [e0, name] of [[0, '0'], [f.e00, '1']]) {
    for (let i = 5; i >= 0; i--) { if (e0 + i * STUFE > EMAX) continue; g.globalAlpha = i ? 0.62 - i * 0.09 : 1; linie(x0, y(e0 + i * STUFE), x1, y(e0 + i * STUFE), i ? 2.2 : 6); } g.globalAlpha = 1;
    w.schrift(1.35, true); g.fillStyle = stil.tusche; w.text('S', 0.045 * B, y(e0) + w.px * 0.35); const b = g.measureText('S').width; w.schrift(0.85); w.text(name, 0.045 * B + b + 1, y(e0) + w.px * 0.62); w.schrift();
  }
  const pfeil = (x, a, b, farbe, dick, alpha = 1) => { const v = Math.sign(b - a), sp = w.px * 0.9; g.globalAlpha = alpha; linie(x, a, x, b - v * sp * 0.8, dick, farbe); g.fillStyle = farbe; g.beginPath(); g.moveTo(x, b); g.lineTo(x - sp * 0.55, b - v * sp); g.lineTo(x + sp * 0.55, b - v * sp); g.fill(); g.globalAlpha = 1; g.fillStyle = stil.tusche; };
  const xa = SPALTE.ab * B, xe = SPALTE.em * B, matt = 0.35 + 0.65 * Math.sqrt(I);
  pfeil(xa, y(start(p)), y(start(p) + E), stil.licht(p.nm), 9, geht ? matt : 0.55); const my = y(Math.min(E, f.e00) * 0.62);
  const xt = xa - w.px * 4;
  w.text(`${p.nm.toFixed(0)} nm`, xt, my); w.text(`${fest(E, 2)} eV`, xt, my + w.px * 1.15); if (geht) w.zehn('−15', xt, my + w.px * 2.3);
  if (!geht) { w.text(p.nm > f.kante && E < f.e00 ? sag('zu wenig Energie', 'Too little energy') : sag('kaum Absorption', 'Hardly absorbed'), xe, y(f.e00 * 0.5), 'center'); return; }
  // Wärme: Schlängellinie von der getroffenen Höhe hinunter zum untersten Niveau von S1
  const yo = y(E), yu = y(f.e00); if (E > f.e00 + 0.02) { g.lineWidth = 4; g.strokeStyle = stil.tusche; g.beginPath(); for (let i = 0; i <= 80; i++) { const q = i / 80, xx = xa + (xe - xa) * (0.06 + 0.84 * q), yy = yo + (yu - yo) * Math.min(q * 1.1, 1) + Math.sin(q * 50) * w.px * 0.17 * Math.min(1, (1 - q) * 6); g[i ? 'lineTo' : 'moveTo'](xx, yy); } g.stroke(); }
  w.text(sag('Wärme', 'Heat'), (xa + xe) / 2, yu + w.px * 1.35, 'center'); w.zehn('−12', (xa + xe) / 2 - w.px * 1.35, yu + w.px * 2.5);
  pfeil(xe, y(f.e00), y(f.e00 - eEm), stil.licht(f.em), 9, matt);
  w.text(`${f.em} nm`, xe + w.px * 0.6, my); w.text(`${fest(eEm, 2)} eV`, xe + w.px * 0.6, my + w.px * 1.15); w.zehn('−9', xe + w.px * 0.6, my + w.px * 2.3);
}
/* ---------- Spektren mit Filterbändern ---------- */
function maleSpektren(g, B, H, stil, p) {
  const f = FARBSTOFF[p.farbstoff], w = schreiber(g, B, stil), a = 340, z = 710, X = (nm) => B * (0.035 + 0.93 * (nm - a) / (z - a)), y0 = H * 0.8, h = H * 0.5, px = w.px * 1.12;
  const kurve = (fn, voll) => { for (let nm = a; nm < z; nm += 2) { const v = fn(nm); if (v < 0.004) continue; g.globalAlpha = voll; g.fillStyle = stil.licht(nm); g.fillRect(X(nm), y0 - h * v, X(nm + 2) - X(nm) + 1, h * v); } g.globalAlpha = 1; g.strokeStyle = stil.tusche; g.lineWidth = 3; g.beginPath(); for (let nm = a; nm <= z; nm += 2) g[nm === a ? 'moveTo' : 'lineTo'](X(nm), y0 - h * fn(nm)); g.stroke(); };
  // Sperrfilter: durchgelassenes Band
  g.fillStyle = stil.blass; g.globalAlpha = 0.5; const bx = X(f.band[0]), bb = X(f.band[1]) - bx; g.fillRect(bx, y0 - h * 1.08, bb, h * 1.08); g.globalAlpha = 1; g.strokeStyle = stil.tusche; g.lineWidth = 2; g.strokeRect(bx, y0 - h * 1.08, bb, h * 1.08);
  kurve((nm) => absorption(f, nm), 0.45); kurve((nm) => emission(f, nm), 0.85);
  g.strokeStyle = g.fillStyle = stil.tusche; g.lineWidth = 3; g.beginPath(); g.moveTo(X(a), y0); g.lineTo(X(z), y0); g.stroke();
  for (const nm of [400, 500, 600, 700]) { g.beginPath(); g.moveTo(X(nm), y0); g.lineTo(X(nm), y0 + 8); g.stroke(); w.text(nm === 700 ? '700 nm' : String(nm), X(nm) + (nm === 700 ? px * 0.7 : 0), y0 + px * 1.25, nm === 700 ? 'right' : 'center'); }
  g.setLineDash([9, 7]); g.lineWidth = 3; g.beginPath(); g.moveTo(X(f.kante), y0); g.lineTo(X(f.kante), y0 - h * 1.2); g.stroke(); g.setLineDash([]);
  g.strokeStyle = stil.licht(p.nm); g.lineWidth = 8; g.beginPath(); g.moveTo(X(p.nm), y0); g.lineTo(X(p.nm), y0 - h * 1.2); g.stroke();
  g.fillStyle = stil.tusche; w.text('Absorption', B * 0.035, px * 1.25); w.text(sag('Leuchten', 'Emission'), B * 0.965, px * 1.25, 'right');
}
