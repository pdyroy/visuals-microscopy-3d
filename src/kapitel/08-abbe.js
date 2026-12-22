// Abbe: Das Bild eines Gitters entsteht aus den Beugungsordnungen, die das Objektiv einfängt
import { zeile } from '../satz.js';
import { gitterOrdnungen, gitterKoeffizient, gitterBild, gitterKontrast, grad, fest } from '../physik.js';
import { sag } from '../sprache.js';

const NM = 550, nah = (p) => (p.licht === 'schraeg' ? -p.na : 0); // Beleuchtung als sin θ, schräg von oben links genau am Rand der Öffnung
// Alle Ordnungen, die sich ausbreiten (|sin θ| ≤ 1) und Licht tragen (gerade Ordnungen fallen bei 1:1 aus)
const ordnungen = (p) => gitterOrdnungen(p.g, NM, p.na, nah(p)).filter((o) => Math.abs(o.na) <= 1 && Math.abs(gitterKoeffizient(o.m)) > 1e-6);
const grenze = (p) => NM / (p.licht === 'schraeg' ? 2 * p.na : p.na);
export default {
  id: 'abbe', titel: 'Abbe und das Gitter',
  text: 'Ein feines Gitter lenkt Licht nur in wenige scharfe Richtungen, die Beugungsordnungen. Je feiner das Gitter, desto weiter laufen sie auseinander. Das Objektiv fängt einen Teil davon ein und überlagert ihn auf dem Schirm. Erst dort entsteht das Bild, durch Interferenz. Ordnungen, die am Objektiv vorbeilaufen, fehlen im Bild, und keine Vergrößerung holt sie zurück.',
  formel: '*g* · (sin *θ_m_* − sin *θ*_0_) = *m* · *λ*',
  formelText: '*g* Gitterperiode, *θ_m_* Winkel der Ordnung *m* zur Achse, *θ*_0_ Einfallswinkel, *λ* Wellenlänge',
  begriffe: [
    ['Ordnung', 'Richtung, in der die Wellen aller Lücken im Takt sind. Die nullte läuft geradeaus.'],
    ['Brennebene', 'Ebene hinter den Linsen, oft noch im Objektiv. Jede Ordnung wird dort ein Punkt.'],
    ['Periode', 'Ein Strich plus eine Lücke. Die Grenze gilt für sie, nicht für den Strich.'],
  ],
  grenze: 'Gerechnet ist ein Gitter in Luft mit gleich breiten Strichen und Lücken, dabei fehlen alle geraden Ordnungen außer der nullten. Mit Öl reicht die *NA* bis über 1,4. Fluoreszenz leuchtet inkohärent: Dort spielt der Kondensor keine Rolle, es gilt *λ*/(2 *NA*).',
  frage: {
    text: 'Vom Licht hinter einem Gitter kommt nur die nullte Ordnung durch das Objektiv. Was siehst du im Bild?',
    antworten: [{ t: 'Eine gleichmäßig helle Fläche', richtig: true }, { t: 'Das Gitter, aber dunkler und flauer' }, { t: 'Nichts, das Bild bleibt schwarz' }],
    warum: '**Eine helle, leere Fläche.** Die nullte Ordnung allein ist eine einzige ebene Welle. Sie bringt Licht mit, aber keine Auskunft über das Gitter. Streifen entstehen erst, wenn sich mindestens zwei Ordnungen überlagern. Damit auch die Periode stimmt, müssen es zwei benachbarte sein, meist die nullte und eine erste.',
  },
  abb: 'Gitter, Wellen und Bild: 1 cm steht für 1 µm, das Objektiv ist verkleinert. Kräftiger Strahl: viel Licht. Ab der Brennebene füllt jede Ordnung das Bild.',
  regler: [
    { id: 'g', name: 'Gitterperiode *g*', min: 200, max: 3000, schritt: 10, wert: 1800, format: (v) => `${Math.round(v)} nm` },
    { id: 'na', name: 'Apertur *NA*', min: 0.3, max: 0.95, schritt: 0.01, wert: 0.6, stellen: 2 },
    { id: 'licht', name: 'Beleuchtung', art: 'wahl', wahl: [['gerade', 'gerade'], ['schraeg', 'schräg']], wert: 'gerade' },
  ],
  werte: (p) => {
    const o = ordnungen(p), n = o.filter((q) => q.imObjektiv).length;
    return [
      { name: sag('Ordnungen im Bild', 'Orders in image'), wert: String(n), einheit: `${sag('von', 'of')} ${o.length}` },
      { name: sag('Bildkontrast', 'Image contrast'), wert: fest(gitterKontrast(o) * 100, 0), einheit: '%' },
      { name: p.licht === 'schraeg' ? sag('Grenze *λ*/(2 *NA*)', 'Limit *λ*/(2 *NA*)') : sag('Grenze *λ*/*NA*', 'Limit *λ*/*NA*'), wert: String(Math.round(grenze(p))), einheit: 'nm' },
    ];
  },
  rechnung: (p) => {
    const s = NM / p.g + nah(p), z = p.licht === 'schraeg' ? ` − ${fest(p.na, 2)}` : '';
    return [
      `sin *θ*_1_ = 550 nm / ${p.g} nm${z} = ${fest(s, 2)}${s <= 1 ? `, *θ*_1_ = ${fest(grad(Math.asin(s)), 1)}°` : sag(', diese Ordnung gibt es nicht', ', no such order')}`,
      p.licht === 'schraeg' ? `*g*_min_ = 550 nm / (2 · ${fest(p.na, 2)}) = ${fest(grenze(p), 0)} nm` : `*g*_min_ = 550 nm / ${fest(p.na, 2)} = ${Math.round(grenze(p))} nm`,
    ];
  },
  aufgabe: {
    text: 'Mach ein Gitter sichtbar, dessen Periode kleiner ist als *λ*/*NA*.',
    geschafft: (p) => p.g < NM / p.na && gitterKontrast(ordnungen(p)) > 0.1,
    lob: 'Geschafft, und nur mit schrägem Licht. Die nullte Ordnung streift den einen Rand der Öffnung, am anderen passt noch eine erste hinein. So halbiert sich die Grenze.',
  },
  demo: [
    { text: 'Das Gitter spaltet die Welle in Ordnungen auf. Drei davon fängt das Objektiv, auf dem Schirm stehen Streifen.', dauer: 6, p: { g: 2000, na: 0.6, licht: 'gerade' } },
    { text: 'Ein feineres Gitter spreizt die Ordnungen. Nur die nullte kommt noch durch: Das Bild ist gleichmäßig hell, ohne Streifen.', dauer: 6, p: { g: 750 }, kamera: { drehung: -16, hoehe: 24 } },
    { text: 'Schräges Licht kippt den ganzen Fächer. Jetzt passen die nullte und eine erste Ordnung hinein.', dauer: 6, p: { licht: 'schraeg' }, kamera: { drehung: -6, hoehe: 22 } },
    { text: 'Grobes Gitter, große Öffnung: Jede weitere Ordnung macht die Kanten im Bild steiler.', dauer: 6, p: { licht: 'gerade', g: 3000, na: 0.95 }, kamera: { drehung: -20, hoehe: 28 } },
  ],
  kamera: { hoehe: 27, drehung: -10, oben: 7.6 },
  quellen: [
    { titel: 'ZEISS: Spatial Frequency and Image Resolution', url: 'https://www.zeiss.com/microscopy/en/resources/insights-hub/foundational-knowledge/spatial-frequency-and-image-resolution.html' },
    { titel: 'Evident Scientific: Microscope Image Formation', url: 'https://evidentscientific.com/en/microscope-resource/knowledge-hub/anatomy/image' },
  ],
  en: {
    titel: 'Abbe and the grating',
    text: 'A fine grating sends light in only a few sharp directions, the diffraction orders. The finer the grating, the further apart they spread. The objective catches some of them and overlays them on the screen. Only there does the image form, by interference. Orders that miss the objective are missing from the image, and no magnification brings them back.',
    formelText: '*g* grating period, *θ_m_* angle of order *m* to the axis, *θ*_0_ angle of incidence, *λ* wavelength',
    begriffe: [
      ['Order', 'Direction in which the waves from all gaps are in step. The zeroth goes straight on.'],
      ['Back focal plane', 'Plane behind the lenses, often still inside the objective. Each order becomes a point there.'],
      ['Period', 'One bar plus one gap. The limit applies to the period, not to the bar.'],
    ],
    grenze: 'This is calculated for a grating in air with bars and gaps of equal width, so all even orders except the zeroth are missing. With oil the *NA* reaches beyond 1.4. Fluorescence is incoherent: there the condenser plays no part, and the limit is *λ*/(2 *NA*).',
    frage: {
      text: 'Of the light behind a grating, only the zeroth order gets through the objective. What do you see in the image?',
      antworten: ['An evenly bright area', 'The grating, but dimmer and with less contrast', 'Nothing, the image stays black'],
      warum: '**A bright, empty area.** The zeroth order alone is a single plane wave. It brings light but no information about the grating. Stripes appear only when at least two orders overlap. For the period to be right as well, they must be neighbours, usually the zeroth and one first order.',
    },
    abb: 'Grating, waves and image: 1 cm is 1 µm, the objective is shown smaller. Bold ray: a lot of light. Beyond the back focal plane each order fills the image.',
    regler: { g: { name: 'Grating period *g*' }, na: { name: 'Aperture *NA*' }, licht: { name: 'Illumination', wahl: { gerade: 'Axial', schraeg: 'Oblique' } } },
    aufgabe: { text: 'Make a grating visible that has a period smaller than *λ*/*NA*.', lob: 'Done, and only with oblique light. The zeroth order grazes one edge of the aperture, and a first order just fits in at the other. This halves the limit.' },
    demo: [
      'The grating splits the wave into orders. The objective catches three of them, and stripes appear on the screen.',
      'A finer grating spreads the orders. Only the zeroth still gets through: the image is evenly bright, without stripes.',
      'Oblique light tilts the whole fan. Now the zeroth and one first order fit in.',
      'Coarse grating, large aperture: each further order makes the edges in the image steeper.',
    ],
  },
  szene(k, p) {
    // Achse entlang +x auf Höhe Y. 1 Einheit = 1 µm für Gitter, Wellen und Bild. Objektiv und Brennebene rücken mit der NA
    const { t, l, b, THREE } = k, Y = 3.5, X = -6.7, S = 6.2, HOCH = 5, R = 1.5, L = 3.6, RB = 2.5, F = 1.9, LAM = NM / 1000;
    k.zeige(b.schiene(20.4)); k.zeige(t.strich([[-10, Y, 0], [S, Y, 0]], { px: 1, strich: 0.5, alpha: 0.6 }));
    // Gitter: Glasplatte mit undurchsichtigen Stegen, Lücke in der Mitte
    const gitter = k.zeige(t.gruppe()); gitter.position.set(X, Y, 0); gitter.rotation.y = -0.3;
    const glas = t.quader(0.1, HOCH + 0.3, 2.6, { glas: true, px: 1.6 }); glas.position.x = -0.13; const gf = b.fuss(Y - HOCH / 2 - 0.3); gf.position.y = -Y + 0.15; gitter.add(glas, gf);
    const N = 28, vorlage = t.quader(1, 1, 1, { ton: 0.82, umriss: false, kante: 0 }).userData.flaeche, stege = new THREE.InstancedMesh(vorlage.geometry, vorlage.material, N);
    stege.castShadow = true; stege.frustumCulled = false; gitter.add(stege);
    const leer = [[0, 0, 0], [0, 0, 0]], kanten = t.striche(Array.from({ length: N * 6 }, () => leer), { px: 1.1, hand: 0.4 }); gitter.add(kanten);
    // Objektiv und hintere Brennebene, darin eine Blende in der Größe der Öffnung
    const obj = k.zeige(t.gruppe()), ob = b.objektiv({ r: RB, laenge: L, spitze: R, schnitt: true, achse: 'x', offen: -40 }), of = b.fuss(Y - RB - 0.1); of.position.set(L * 0.65, -Y + 0.15, 0);
    const xB = L + 1.15, blende = b.iris({ achse: 'x', aussen: 2, r: 1 }), dreh = t.gruppe(blende); dreh.rotation.y = 0.55; dreh.position.x = xB;
    const bf = b.fuss(Y - 2.35); bf.position.set(xB, -Y + 0.15, 0); obj.add(ob, of, dreh, bf); obj.position.y = Y;
    // Schirm mit Bild und Profil, dem Licht und dem Betrachter zugewandt
    const tafel = k.zeige(t.gruppe()); tafel.position.set(S, Y, 0); tafel.rotation.order = 'YXZ'; tafel.rotation.set(-0.25, -0.32, 0);
    const brett = t.quader(6.3, HOCH + 1.2, 0.14); brett.position.set(1.15, 0.4, -0.1); const kopf = l.karte(5.9, 0.72, (g, B, H, stil) => { g.fillStyle = stil.papier; g.fillRect(0, 0, B, H); g.fillStyle = stil.tusche; zeile(g, sag('Bild', 'Image'), B * 0.29, H * 0.72, H * 0.68, { ausrichtung: 'mitte' }); zeile(g, sag('Helligkeit', 'Brightness'), B * 0.8, H * 0.72, H * 0.68, { ausrichtung: 'mitte' }); }); kopf.position.set(1.22, HOCH / 2 + 0.42, 0); const bild = l.schirm(3.4, HOCH, { nx: 4, ny: 256, nm: NM }); bild.position.z = 0.01;
    let ord = ordnungen(p);
    const karte = l.karte(2.3, HOCH, (g, B, H, stil) => {
      const e = H / HOCH, per = p.g / 1000, w = (I) => B * (0.06 + 0.86 * I / 1.35);
      g.fillStyle = stil.blass; g.globalAlpha = 0.5;
      for (let i = -14; i < 14; i++) { const y0 = Math.max(0, H / 2 + (i + 0.25) * per * e), y1 = Math.min(H, H / 2 + (i + 0.75) * per * e); if (y1 > y0) g.fillRect(0, y0, B, y1 - y0); }
      g.globalAlpha = 1; g.beginPath(); g.moveTo(w(0), 0);
      for (let y = 0; y <= H; y++) g.lineTo(w(gitterBild((y / H - 0.5) * HOCH / per, ord)), y);
      g.lineTo(w(0), H); g.closePath(); g.fillStyle = stil.licht(NM); g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1; g.strokeStyle = stil.licht(NM); g.lineWidth = B * 0.03; g.stroke();
      g.strokeStyle = stil.tusche; g.lineWidth = B * 0.012; g.strokeRect(1, 1, B - 2, H - 2);
    });
    karte.position.set(3, 0, 0.01); const tf = b.fuss(Y - HOCH / 2 - 0.4); tf.position.set(S, 0.15, -0.1); k.zeige(tf); tafel.add(brett, kopf, bild, karte); tafel.updateMatrix();
    const ziel = [-2.1, 0, 2.1].map((v) => new THREE.Vector3(0, v, 0.03).applyMatrix4(tafel.matrix));
    // Licht: einfallende Welle, dann je Betrag der Ordnung ein Strahlensatz, Deckung nach Beugungseffizienz
    const welle = k.zeige(l.strahlen(Array.from({ length: 10 }, () => leer), { nm: NM, px: 2.4, alpha: 0.85 })), ein = k.zeige(l.strahlen([leer, leer, leer], { nm: NM, px: 1.8, alpha: 0.6 }));
    const eff = (m) => (gitterKoeffizient(m) / gitterKoeffizient(0)) ** 2;
    const saetze = [0, 1, 3, 5, 7, 9].map((m) => ({ m, haupt: k.zeige(l.strahlen(Array.from({ length: 6 }, () => leer), { nm: NM, px: 2 + 3.4 * eff(m) ** 0.4, alpha: Math.max(0.24, eff(m) ** 0.4), fluss: 0.6, abstand: LAM })), faecher: k.zeige(l.strahlen(Array.from({ length: 6 }, () => leer), { nm: NM, px: 1 + 1.2 * eff(m) ** 0.4, alpha: 0.75 * Math.max(0.26, eff(m) ** 0.4) })) }));
    const punkte = Array.from({ length: 11 }, () => k.zeige(l.glut(0.9, { nm: NM })));
    // Außenradius des Objektivs im Abstand s hinter der Frontlinse: dort endet ein verlorener Strahl
    const huelle = (s) => (s < 0 || s > L ? 0 : s < 0.22 * L ? R + (0.7 * RB - R) * s / (0.22 * L) : s < 0.34 * L ? 0.7 * RB : s < 0.44 * L ? 0.7 * RB + 0.3 * RB * (s / L - 0.34) / 0.1 : s < 0.86 * L ? RB : 0.74 * RB);
    let weit = 2; const lage = { p1: [X, Y, 0], m1: [X, Y, 0], v: [X, Y, 0] };
    k.schild(sag('Gitter', 'Grating'), [X, Y - HOCH / 2 + 0.3, 1.4], { dx: -38, dy: 34 }); k.schild(sag('Objektiv', 'Objective'), () => [X + weit + 2.2, Y + RB, 0], { dx: 0, dy: -30 });
    k.schild(sag('Brennebene', 'Back focal plane'), () => [X + weit + xB, Y - 1.8, 0], { dx: 0, dy: 44, handy: false }); const vorbei = k.schild(sag('geht verloren', 'Lost'), () => lage.v, { dx: -44, dy: -62, handy: false });
    const s1 = k.schild('+1', () => lage.p1, { dx: 0, dy: -20, klein: true, linie: false }), s2 = k.schild('−1', () => lage.m1, { dx: 0, dy: 20, klein: true, linie: false, handy: false });
    k.griff('na', () => [X + weit + 1.6, Y - RB, 0.6], { richtung: [-1, 0, 0], proEinheit: 0.2 });
    const matrix = new THREE.Matrix4();
    return {
      neu(p) {
        ord = ordnungen(p); const tanA = p.na / Math.sqrt(1 - p.na * p.na); weit = R / tanA; obj.position.x = X + weit; blende.setze(F * p.na);
        // Stege: Lücke von −g/4 bis g/4, Steg von g/4 bis 3g/4, am Plattenrand abgeschnitten
        const per = p.g / 1000, st = []; let n = 0;
        for (let i = -14; i < 14; i++) {
          const y0 = Math.max(-HOCH / 2, (i + 0.25) * per), y1 = Math.min(HOCH / 2, (i + 0.75) * per); if (y1 - y0 < 0.004) continue;
          matrix.makeScale(0.2, y1 - y0, 2.4).setPosition(0.02, (y0 + y1) / 2, 0); stege.setMatrixAt(n++, matrix);
          const q = (x, y, z) => [x + 0.02, y, z]; st.push([q(0.1, y0, 1.2), q(0.1, y1, 1.2)], [q(-0.1, y0, 1.2), q(-0.1, y1, 1.2)], [q(0.1, y1, -1.2), q(0.1, y1, 1.2)], [q(-0.1, y1, -1.2), q(-0.1, y1, 1.2)], [q(-0.1, y1, 1.2), q(0.1, y1, 1.2)], [q(-0.1, y0, 1.2), q(0.1, y0, 1.2)]);
        }
        stege.count = n; stege.instanceMatrix.needsUpdate = true; kanten.setze(st);
        // Ordnungen: gefangene laufen über die Brennebene (Höhe F · sin θ) zum Schirm, die anderen am Objektiv vorbei
        punkte.forEach((q) => { q.visible = false; }); let z = 0, weg = null;
        for (const s of saetze) {
          const haupt = [], faecher = [];
          for (const o of ord) if (Math.abs(o.m) === s.m) {
            const c = Math.sqrt(1 - o.na * o.na);
            if (o.imObjektiv) {
              const h = weit * o.na / Math.max(c, 0.01), B = [X + weit + xB, Y + F * o.na, 0]; haupt.push([[X, Y, 0], [X + weit, Y + h, 0], B]);
              for (const q of ziel) faecher.push([B, q]);
              const g = punkte[z++]; if (g) { g.visible = true; g.position.set(...B); g.alpha = Math.max(0.4, eff(o.m) ** 0.3); g.scale.setScalar(0.55 + 0.45 * eff(o.m) ** 0.4); }
            } else {
              let r = 0.2; for (; r < 8; r += 0.1) { const x = r * c, y = r * o.na; if (Y + y < 0.2 || Y + y > 8.2 || Math.abs(y) < huelle(x - weit)) break; }
              haupt.push([[X, Y, 0], [X + r * c, Y + r * o.na, 0]]); if (!weg && o.na > 0) { weg = o; lage.v = [X + r * c * 0.55, Y + r * o.na * 0.55, 0]; }
            }
            if (o.m === 1 || o.m === -1) { const r = Math.min(3.4, o.imObjektiv ? Math.hypot(weit, weit * o.na / c) * 0.7 : 3.4); lage[o.m > 0 ? 'p1' : 'm1'] = [X + r * c, Y + r * o.na, 0]; }
          }
          s.haupt.visible = haupt.length > 0; s.haupt.setze(haupt); s.faecher.visible = faecher.length > 0; s.faecher.setze(faecher);
        }
        vorbei.sichtbar = !!weg; const zeigt = (m) => ord.some((o) => o.m === m && (weit > 1.1 || !o.imObjektiv)); s1.sichtbar = zeigt(1); s2.sichtbar = zeigt(-1);
        const tief = Y - lage.p1[1]; s1.dy = tief > 0.15 ? -20 - 46 * tief : -20; s1.linie = tief > 0.15; // Strahl knapp unter der Achse: Schild darüber, mit Linie
        const reihe = Array.from({ length: 256 }, (_, j) => gitterBild(((j + 0.5) / 256 - 0.5) * HOCH / per, ord));
        bild.male((u, v, i, j) => reihe[j] * 0.77, { nm: NM }); // hellste Stelle bei drei Ordnungen 1,29: nichts wird abgeschnitten
        karte.neu(); this.bild(this.t || 0, 0, p);
      },
      bild(zeit, dt, p) {
        // Ebene Welle: Wellenberge im Abstand λ, senkrecht zur Laufrichtung, laufen auf das Gitter zu
        this.t = zeit; const s = nah(p), c = Math.sqrt(1 - s * s), hb = 1.7, ph = (zeit * 0.6 / LAM) % 1;
        // Schräge Fronten enden an der Gitterplatte: q läuft von einem Rand des Bündels zum anderen, davon bleibt nur, was vor der Platte liegt
        const fronten = [], w = hb * c, vorn = X - 0.2;
        for (let i = -3; i < 6; i++) {
          const r = (i + 1 - ph) * LAM + 0.05, x = X - r * c, y = Y - r * s, qe = s < 0 ? Math.min(w, (vorn - x) / -s) : x < vorn ? w : -w;
          if (qe > -w + 0.03) fronten.push([[x + s * w, y - c * w, 0], [x - s * qe, y + c * qe, 0]]);
        }
        welle.setze(fronten);
        ein.setze([-1, 0, 1].map((q) => [[X - 3.4 * c, Y + q * hb - 3.4 * s, 0], [X, Y + q * hb, 0]]));
      },
    };
  },
};
