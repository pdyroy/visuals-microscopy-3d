// Hellfeld und Dunkelfeld: Absorption gegen Streuung, vom selben Präparat
import { airy, klemm, mische, zahl, fest } from '../physik.js';
import { sag } from '../sprache.js';

const NM = 550, INNEN = 0.8, AUSSEN = 0.95, STREU = 0.02, FELD = 11; // Hohlkegel eines trockenen Dunkelfeldkondensors; FELD: Radius des Bildfelds in µm
const T = (p) => 10 ** -p.A, dunkel = (p) => p.verfahren === 'dunkel';
/** Anteil des direkten Lichts, der ins Objektiv gelangt. Die Pupille ist nach der Sinusbedingung in NA gleichmäßig gefüllt */
const untergrund = (p) => (dunkel(p) ? klemm((p.NA ** 2 - INNEN ** 2) / (AUSSEN ** 2 - INNEN ** 2), 0, 1) : 1);
/** Helligkeit hinter einer Stelle, die den Anteil S streut. Jede Beleuchtungsrichtung zählt für sich: Trifft sie das Objektiv (Anteil u),
    fehlt dort S wie im Hellfeld. Läuft sie vorbei, kommt nur S an wie im Dunkelfeld */
const helligkeit = (u, S, T = 1) => u * (T - S) + (1 - u) * S;
/** Michelson-Kontrast eines farblosen Partikels gegen den Untergrund */
const partikel = (p) => { const u = untergrund(p), I = helligkeit(u, STREU); return Math.abs(I - u) / (I + u); };
const proz = (x) => (x > 0.9995 ? '100' : x < 0.0005 ? '0' : fest(x * 100, 1));

/* Kondensor als eine Glaslinse mit ebener Frontfläche: jeder Strahl erfüllt Snellius, alle treffen sich in der Probe */
const GLAS = 1.52, WD = 0.75, DICK = 3.8;
function kondensor(s) {
  const c = Math.sqrt(1 - s * s), sg = s / GLAS, cg = Math.sqrt(1 - sg * sg), L = ((GLAS - 1) * DICK + WD - WD / c) / (GLAS - cg), h2 = WD * s / c;
  return { h: h2 + L * sg, x: -WD - L * cg, h2 };
}
/* Das Präparat: Umriss der Zelle, Farbstoffverteilung und Streuung an Kanten, Längen in µm */
const umriss = (w) => 6.1 * (1 + 0.13 * Math.sin(w * 2 + 1) + 0.08 * Math.sin(w * 3 + 2.7) + 0.05 * Math.sin(w * 5 + 1.3));
const PARTIKEL = [[-8.4, 3.1], [-7.1, 6.6], [-4.4, 8.3], [0.6, 8.9], [4.6, 7.9], [8.6, 3.6], [9.5, -1.2], [7.2, -5.4], [7.75, -5.4], [3.1, -8.8], [-2.2, -8.4], [-6.6, -6.7], [-9.4, -2.3], [6.9, 5.3], [-5.6, 5.5]];

export default {
  id: 'dunkelfeld', titel: 'Hellfeld und Dunkelfeld',
  text: 'Im **Hellfeld** läuft das Licht durch die Probe ins Objektiv. Gefärbte Stellen schlucken einen Teil davon und erscheinen dunkel. Im **Dunkelfeld** verdeckt eine Scheibe die Mitte des Kondensors. Das direkte Licht kommt so schräg, dass es am Objektiv vorbeiläuft. Nur was die Probe streut, kommt an. Selbst winzige farblose Partikel leuchten dann auf schwarzem Grund.',
  formel: '*T* = 10^−*A*^     *NA*_Obj_ < *NA*_innen_',
  formelText: '*T* Transmission, *A* = *ε* · *c* · *d* Extinktion aus Farbstoff, Konzentration und Dicke, *NA*_innen_ Innenrand des Hohlkegels',
  begriffe: [
    ['Extinktion', '*A* = 0,3 lässt die Hälfte des Lichts durch, *A* = 1 nur ein Zehntel.'],
    ['Hohlkegel', 'Licht aus allen Richtungen ringsum, aber keines nahe der Achse.'],
    ['Kontrast', '(*I*_max_ − *I*_min_) / (*I*_max_ + *I*_min_). Bei schwarzem Grund sind es 100 %.'],
  ],
  grenze: 'Angenommen: Ein Partikel streut 2 % des Lichts auf seinem Beugungsscheibchen. Das schaffen erst Kunststoffkugeln von rund 300 nm, bei 100 nm ist es etwa 0,01 %. Die Winkel stimmen, Probe und Streulicht sind vergrößert, Tubuslinse und Kamera fehlen.',
  frage: {
    text: 'Im Dunkelfeld leuchten Partikel von 50 nm als helle Punkte. Was verrät dir ein solcher Punkt?',
    antworten: [{ t: 'Dass dort etwas Licht streut', richtig: true }, { t: 'Wie groß das Partikel wirklich ist' }, { t: 'Dass Dunkelfeld feiner auflöst als Hellfeld' }],
    warum: '**Dass dort etwas streut.** Unter der Auflösungsgrenze wird jedes Partikel zum gleich großen Beugungsscheibchen, ob es 50 oder 100 nm misst, wie ein Stern am Nachthimmel. Nur die Helligkeit gibt einen Hinweis: Bei gleichem Material streuen 100 nm rund 64-mal so viel wie 50 nm. Zwei dicht benachbarte Partikel verschmelzen zu einem Fleck.',
  },
  abb: 'Schalte um und verfolge, wohin das direkte Licht läuft. Vom Hohlkegel ist nur ein Schnitt gezeichnet. Hinten siehst du, was im Bild ankommt.',
  regler: [
    { id: 'verfahren', name: 'Verfahren', art: 'wahl', wahl: [['hell', 'Hellfeld'], ['dunkel', 'Dunkelfeld']], wert: 'hell' },
    { id: 'A', name: 'Extinktion *A*', min: 0, max: 1.5, schritt: 0.01, wert: 0.5, stellen: 2 },
    { id: 'NA', name: 'Objektiv *NA*_Obj_', min: 0.25, max: 0.95, schritt: 0.01, wert: 0.4, stellen: 2 },
  ],
  werte: (p) => [
    { name: sag('Transmission *T*', 'Transmittance *T*'), wert: proz(T(p)), einheit: '%' },
    { name: sag('Untergrund', 'Background'), wert: proz(untergrund(p)), einheit: '%' },
    { name: sag('Partikelkontrast', 'Particle contrast'), wert: proz(partikel(p)), einheit: '%' },
  ],
  rechnung: (p) => [
    `*T* = 10^−${fest(p.A, 2)}^ = ${zahl(T(p), 3)}`,
    !dunkel(p) ? `${sag('Zellkontrast', 'Cell contrast')} = (1 − ${zahl(T(p), 3)}) / (1 + ${zahl(T(p), 3)}) = ${fest((1 - T(p)) / (1 + T(p)) * 100, 0)} %`
      : p.NA <= INNEN ? sag(`*NA*_Obj_ = ${fest(p.NA, 2)}, *NA*_innen_ = 0,80: kein direktes Licht`, `*NA*_obj_ = ${fest(p.NA, 2)}, *NA*_inner_ = 0.80: no direct light`)
        : `${sag('Untergrund', 'Background')} = (${fest(p.NA, 2)}² − ${fest(INNEN, 2)}²) / (${fest(AUSSEN, 2)}² − ${fest(INNEN, 2)}²) = ${proz(untergrund(p))} %`,
  ],
  aufgabe: { text: 'Stelle ein Dunkelfeldbild ein, das so fein wie möglich auflöst und trotzdem schwarzen Grund hat.', geschafft: (p) => dunkel(p) && p.NA > 0.765 && p.NA < 0.8005, lob: 'Knapp unter *NA* 0,80 streift das Objektiv den Hohlkegel. In der Praxis lässt man etwas Reserve, weil Staub und Reflexe den Grund aufhellen.' },
  demo: [
    { text: 'Hellfeld: Das Licht läuft durch die Zelle ins Objektiv. Mehr Farbstoff schluckt mehr davon.', dauer: 6, p: { verfahren: 'hell', NA: 0.4, A: 1.2 } },
    { text: 'Ohne Farbstoff ist die Zelle fast weg. Die farblosen Partikel ringsum waren nie zu sehen.', dauer: 6, p: { A: 0 }, kamera: { hoehe: 34, drehung: 6 } },
    { text: 'Eine Scheibe verdeckt die Mitte. Das direkte Licht läuft vorbei, nur Streulicht kommt an.', dauer: 7, p: { verfahren: 'dunkel' }, kamera: { hoehe: 26, drehung: -26 } },
    { text: 'Größere *NA*, kleinere Scheibchen: Rechts unten trennen sich zwei eng benachbarte Partikel.', dauer: 6, p: { NA: 0.79 }, kamera: { hoehe: 32, drehung: 0 } },
    { text: 'Über *NA* 0,80 dringt der Hohlkegel ins Objektiv. Der schwarze Grund ist dahin.', dauer: 6, p: { NA: 0.9 } },
  ],
  kamera: { hoehe: 32, drehung: -8, breite: 20.2, oben: 9.6 },
  quellen: [
    { titel: 'Evident Scientific: Darkfield Illumination', url: 'https://evidentscientific.com/en/microscope-resource/knowledge-hub/techniques/darkfield' },
    { titel: 'Evident Scientific: Substage Condensers', url: 'https://evidentscientific.com/en/microscope-resource/knowledge-hub/anatomy/condensers' },
  ],
  en: {
    titel: 'Bright and dark field',
    text: 'In **bright field** the light passes through the sample into the objective. Stained areas absorb part of it and look dark. In **dark field** an opaque disk covers the centre of the condenser. The direct light now arrives so obliquely that it misses the objective. Only what the sample scatters gets in. Even tiny colourless particles then shine on a black background.',
    formel: '*T* = 10^−*A*^     *NA*_obj_ < *NA*_inner_',
    formelText: '*T* transmittance, *A* = *ε* · *c* · *d* absorbance from dye, concentration and thickness, *NA*_inner_ inner edge of the hollow cone',
    begriffe: [
      ['Absorbance', '*A* = 0.3 lets half the light through, *A* = 1 only a tenth.'],
      ['Hollow cone', 'Light from all directions around the axis, but none close to it.'],
      ['Contrast', '(*I*_max_ − *I*_min_) / (*I*_max_ + *I*_min_). On a black background it is 100 %.'],
    ],
    grenze: 'Assumed: a particle scatters 2 % of the light falling on its diffraction disk. It takes plastic beads of around 300 nm to do that, at 100 nm it is about 0.01 %. The angles are right, sample and scattered light are enlarged, tube lens and camera are left out.',
    frage: {
      text: 'In dark field, 50 nm particles shine as bright dots. What does such a dot tell you?',
      antworten: ['That something there scatters light', 'How large the particle really is', 'That dark field resolves finer detail than bright field'],
      warum: '**That something there scatters light.** Below the resolution limit every particle becomes a diffraction disk of the same size, whether it measures 50 or 100 nm, like a star in the night sky. Only the brightness gives a hint: for the same material, a 100 nm particle scatters about 64 times as much as a 50 nm one. Two particles close together merge into one spot.',
    },
    abb: 'Switch over and follow where the direct light goes. Only a section of the hollow cone is drawn. At the back you see what arrives in the image.',
    regler: { verfahren: { name: 'Method', wahl: { hell: 'Bright field', dunkel: 'Dark field' } }, A: { name: 'Absorbance *A*' }, NA: { name: 'Objective *NA*_obj_' } },
    aufgabe: { text: 'Set up a dark-field image that resolves as finely as possible and still has a black background.', lob: 'Just below *NA* 0.80 the objective grazes the hollow cone. In practice you leave some margin, because dust and reflections brighten the background.' },
    demo: [
      'Bright field: the light passes through the cell into the objective. More dye absorbs more of it.',
      'Without dye the cell almost vanishes. The colourless particles around it were never visible.',
      'A disk covers the centre. The direct light misses the objective, only scattered light gets in.',
      'Higher *NA*, smaller diffraction disks: at the lower right, two closely spaced particles separate.',
      'Above *NA* 0.80 the hollow cone enters the objective. The black background is gone.',
    ],
  },
  szene(k, p) {
    // Achse waagerecht auf Höhe Y, Probe bei x = X, Licht von links. Strahlen liegen in einer Ebene, die um KIPP nach hinten geneigt ist
    const { t, l, b } = k, Y = 3.3, X = -3.4, R = 1, RP = 1.05, KIPP = 40 * Math.PI / 180, cy = Math.cos(KIPP), cz = -Math.sin(KIPP), LINKS = -10.3, RECHTS = 10;
    const ort = (x, h) => [x, Y + h * cy, h * cz], hA = kondensor(AUSSEN).h, hI = kondensor(INNEN).h;
    // Alles steht etwas vor der Mitte, damit das Bild hinten Platz hat. Schilder rechnen in Bühnenkoordinaten und brauchen denselben Versatz
    const VOR = 0.6, vorn = (o) => () => { const q = typeof o === 'function' ? o() : o; return [q[0], q[1], q[2] + VOR]; }; k.wurzel.position.z = VOR;
    const achse = k.zeige(t.strich([[LINKS, Y, 0], [RECHTS, Y, 0]], { px: 1, strich: 0.5, alpha: 0.6 })); achse.renderOrder = 4;

    // Blenden: Iris (Aperturblende) und Zentralblende auf eigenem Fuß, die im Hellfeld nach hinten herausfährt
    const iris = k.zeige(b.iris({ aussen: hA + 0.18, r: hA })); iris.position.set(X - 5.55, Y, 0);
    const irisFuss = k.zeige(t.quader(0.8, 0.5, 1.5)); irisFuss.position.set(X - 5.55, 0.25, 0);
    const scheibe = k.zeige(t.gruppe()), rund = t.zylinder(hI, hI, 0.1, { achse: 'x', ton: 0.55 }), sf = b.fuss(Y - hI + 0.1, { b: 0.8 }); sf.position.y = -Y; scheibe.add(rund, sf);
    // Kondensorlinse: das Profil folgt aus derselben Rechnung wie die Strahlen
    const profil = [[0, -WD - DICK]]; for (let i = 1; i <= 24; i++) { const q = kondensor(0.965 * i / 24); profil.push([q.h, q.x]); }
    const letzter = profil[profil.length - 1];
    const glas = k.zeige(t.drehkoerper(profil, { achse: 'x', glas: true, px: 1.6, kante: 0, zweiseitig: false })); glas.position.set(X, Y, 0);
    // Rand und ebene Fläche bekommen keinen Umriss: Fast von der Kante gesehen würde er zum schwarzen Balken
    const plan = k.zeige(t.drehkoerper([letzter, [letzter[0], -WD], [0, -WD]], { achse: 'x', glas: true, umriss: false, kante: 0, zweiseitig: false })); plan.position.set(X, Y, 0);
    const fassung = k.zeige(t.ring(letzter[0] + 0.08, 0.1, { achse: 'x' })); fassung.position.set(X - WD - 0.16, Y, 0);
    const kf = k.zeige(t.quader(0.6, 0.62, 1.5)); kf.position.set(X - WD - 0.16, 0.31, 0);

    // Objektträger, Zelle mit Kern und Partikel
    const traeger = k.zeige(t.quader(0.14, 4.3, 3, { glas: true, px: 1.5 })); traeger.position.set(X - 0.13, Y, 0);
    const tf = k.zeige(b.fuss(Y - 2.15, { b: 0.7 })); tf.position.set(X - 0.13, 0, 0);
    const zelle = k.zeige(b.zelle({ r: 0.72, hoehe: 0.34 })); zelle.position.set(X - 0.06, Y, 0); zelle.rotation.z = -Math.PI / 2;
    k.zeige(t.strich([[X + 0.02, Y + 2.2, 0], [X + 0.12, Y + 0.6, 0.02]], { px: 1.1, hand: 0.3 })); // Bezugslinie vom Schild Probe zur Zelle
    const farbstoff = new k.THREE.Color(); t.toene.push([farbstoff, 0.75]); t.toeneNeu();
    const haut = [zelle.children[0], zelle.userData.kern].map((g) => { const m = g.userData.flaeche.material; m.color = farbstoff; return m; });
    k.zeige(t.striche(PARTIKEL.map(([x, y]) => { const q = [X + 0.02, Y + y * 0.125, -x * 0.125]; return [q, [q[0] + 0.02, q[1], q[2]]]; }), { px: 2.6 }));

    const obj = k.zeige(b.objektiv({ r: 1.75, laenge: 4.6, spitze: R, schnitt: true, achse: 'x', offen: -40 })), of = k.zeige(b.fuss(Y - 1.6, { b: 1 }));

    // Licht: direkt in durchgezogenen Strahlen, gestreut als Kegel und einzelne Photonen
    const N = 6, leer = Array.from({ length: 2 * N }, () => [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]]);
    const vor = k.zeige(l.strahlen(leer, { nm: NM, px: 2.6, fluss: 5, abstand: 2.4 })), nach = k.zeige(l.strahlen(leer, { nm: NM, px: 2.6, fluss: 5, abstand: 2.4 }));
    const profile = () => [[LINKS, 1], [X - 3, 1], [X - 1, 0.5], [X, 0.01]], huelle = [0, 1].map(() => k.zeige(l.buendel(profile(), { nm: NM, alpha: 0.4 })));
    const kegel = [0, 1].map(() => k.zeige(l.buendel([[X, 0.01], [X + 1, 1]], { nm: NM, alpha: 0.4 })));
    const lampe = k.zeige(l.buendel([[LINKS, hA], [X - 5.6, hA]], { nm: NM, alpha: 0.26 }));
    const streu = k.zeige(l.buendel([[X, 0.01], [X + 1, R], [X + 2, RP], [RECHTS, RP]], { nm: NM, alpha: 0.4 }));
    for (const m of [...huelle, ...kegel, lampe, streu]) m.position.y = Y;
    const M = 190, ph = k.zeige(l.photonen(M, { nm: NM, px: 8 })), teil = Array.from({ length: M }, (_, i) => ({ s: i / M, c: 0, w: 0 }));
    const wuerfle = (q) => { q.c = k.zufall() < 0.85 ? 1 - k.zufall() ** 1.6 : -k.zufall(); q.w = k.zufall() * 6.283; }; teil.forEach(wuerfle);

    // Rundes Bild hinten rechts
    const NB = 120, rb = 2.65, BY = 4.75, bild = l.schirm(2 * rb, 2 * rb, { nx: NB, ny: NB, nm: NM }), rahmen = k.zeige(t.gruppe());
    bild.material.fog = false; bild.geometry.dispose(); bild.geometry = new k.THREE.CircleGeometry(rb, 72);
    rahmen.add(bild, t.ring(rb + 0.08, 0.1, { achse: 'z' })); rahmen.position.set(7, BY, -4); rahmen.rotation.set(-0.35, -0.2, 0);
    const bf = k.zeige(b.fuss(BY - 2.55)); bf.position.set(7, 0, -3.15);
    const feld = praeparat(NB, k.zufall), weich = {}, tb = new Float32Array(NB * NB);
    let naBild = 0, an = dunkel(p) ? 1 : 0, ziel = an, weit = 1.8;

    const s = {
      blende: k.schild(sag('Zentralblende', 'Central stop'), vorn(() => [X - 6.15, scheibe.position.y + hI * 0.75, scheibe.position.z - 0.6]), { dx: 10, dy: -52 }),
      kond: k.schild(sag('Kondensor', 'Condenser'), vorn([X - 2.4, Y + 1.5, -1.3]), { dx: 20, dy: -56, handy: false }), probe: k.schild(sag('Probe', 'Sample'), vorn([X + 0.02, Y + 2.2, 0]), { dx: 0, dy: -14, linie: false }),
      direkt: k.schild(sag('direktes Licht', 'Direct light'), vorn(() => s.ort), { dx: 54, dy: -34 }), streu: k.schild(sag('gestreutes Licht', 'Scattered light'), vorn(() => s.streuOrt), { dx: 34, dy: 88 }),
      bild: k.schild(sag('Bild der Probe', 'Image of the sample'), vorn([7 - rb * 0.72, BY + rb * 0.7, -4.8]), { dx: -34, dy: -20 }), ort: [X, Y, 0], streuOrt: [X, Y, 0],
    };
    k.griff('NA', vorn(() => [X + weit + 1.5, Y - 0.8, 1.25]), { richtung: [-1, 0, 0], proEinheit: 0.3 });

    function licht(p) {
      // an: 0 Hellfeld, 1 Dunkelfeld. Dazwischen öffnet sich die Iris, während die Scheibe einfährt.
      // Deckung der Strahlen hinter der Probe: Transmission mit derselben Tonkurve (1/2,2) wie auf dem Schirm
      const q = an * an * (3 - 2 * an), sa = mische(0.8 * p.NA, AUSSEN, q), si = INNEN * q, trans = T(p) ** (1 / 2.2), a = Math.asin(p.NA);
      weit = Math.min(R / Math.tan(a), 5); obj.position.set(X + weit, Y, 0); of.position.set(X + weit + 3.2, 0, 0);
      scheibe.position.set(X - 6.15, Y, mische(-5, 0, q)); iris.setze(kondensor(sa).h + 0.03);
      const davor = [], danach = [];
      for (let i = 0; i < 2 * N; i++) {
        const vz = i < N ? 1 : -1, na = si + (sa - si) * ((i % N) + 0.5) / N, c = kondensor(na), tan = na / Math.sqrt(1 - na * na);
        davor.push([ort(LINKS, vz * c.h), ort(X + c.x, vz * c.h), ort(X - WD, vz * c.h2), ort(X, 0)]);
        const hw = weit * tan;
        if (na <= p.NA) { const e = -vz * RP * na / p.NA; danach.push([ort(X, 0), ort(X + weit, -vz * hw), ort(X + weit + 1.5, e), ort(RECHTS, e)]); }
        else { const e = hw < R + 0.1 ? weit : Math.min(3 / tan, 3); danach.push([ort(X, 0), ort(X + e, -vz * e * tan)]); }
      }
      vor.setze(davor); nach.setze(danach); nach.alpha = trans;
      // Volle Hüllen nur im Hellfeld. Im Dunkelfeld ist die Mitte leer, dort stehen nur die Strahlen des Schnitts oben und unten
      lampe.setze([[LINKS, hA], [X - mische(5.6, 6.1, q), hA]]);
      [sa, si].forEach((na, i) => {
        const c = kondensor(Math.max(na, 0.002)), tan = na / Math.sqrt(1 - na * na), e = na > p.NA ? Math.min(3 / Math.max(tan, 0.1), 3) : weit, da = i ? q : 1;
        huelle[i].setze([[i ? LINKS : X - 5.55, c.h], [X + c.x, c.h], [X - WD, c.h2], [X, 0.01]]); huelle[i].alpha = 0.22 * (1 - q) * da;
        kegel[i].setze([[X, 0.01], [X + e, e * tan]]); kegel[i].alpha = 0.42 * trans * (1 - q) * da;
      });
      streu.setze([[X, 0.01], [X + weit, R * 0.98], [X + weit + 1.5, RP], [RECHTS, RP]]); streu.alpha = 0.3;
      // Schilder am äußersten Strahl. Ist vor dem Objektiv kein Platz, rücken sie dahinter
      const na = si + (sa - si) * (N - 0.5) / N, tan = na / Math.sqrt(1 - na * na), eng = weit < 1.6, e = weit * 0.42;
      s.ort = na > p.NA ? ort(X + (weit * tan < R + 0.1 ? weit : 2.7 / tan), weit * tan < R + 0.1 ? weit * tan : 2.7) : eng ? ort(X + weit + 5.4, RP * na / p.NA) : ort(X + e, e * tan);
      s.streuOrt = eng ? [X + weit + 5.7, Y - 0.6, 0.3] : [X + weit * 0.55, Y - 0.12, 0.15]; s.streu.dx = eng ? 10 : 34; s.streu.dy = eng ? 60 : 88;
      haut[0].opacity = 0.2 + 0.7 * (1 - 10 ** (-0.45 * p.A)); haut[1].opacity = 0.3 + 0.7 * (1 - T(p));
    }
    function male(p) {
      const n = NB * NB, px = 2 * FELD / NB;
      if (naBild !== p.NA) {
        // Unschärfe der Punktbildfunktion: für Flächen als Gauß mit sigma = 0,21 λ/NA, für Partikel das volle Airy-Muster
        naBild = p.NA; const sig = 0.21 * NM / 1000 / p.NA / px; weich.sig = sig; weich.s = gauss(feld.streu, NB, sig, new Float32Array(n));
        const reich = 1.116 * NM / 1000 / p.NA, v = 2 * Math.PI * p.NA / (NM / 1000);
        for (const [x, y] of PARTIKEL) {
          const i0 = Math.max(0, Math.floor((x - reich + FELD) / px)), i1 = Math.min(NB - 1, Math.ceil((x + reich + FELD) / px)), j0 = Math.max(0, Math.floor((y - reich + FELD) / px)), j1 = Math.min(NB - 1, Math.ceil((y + reich + FELD) / px));
          for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) weich.s[j * NB + i] += 0.95 * airy(v * Math.hypot((i + 0.5) * px - FELD - x, (j + 0.5) * px - FELD - y));
        }
      }
      if (weich.A !== p.A || weich.NA !== p.NA) { weich.A = p.A; weich.NA = p.NA; for (let i = 0; i < n; i++) tb[i] = 10 ** (-p.A * feld.farbe[i]); gauss(tb, NB, weich.sig, tb); }
      const tr = tb, u = untergrund({ ...p, verfahren: 'dunkel' }), hell = 1 / (STREU + 1.1 * u), q = an * an * (3 - 2 * an);
      bild.male((_u, _v, i, j) => { const o = j * NB + i, S = STREU * weich.s[o] * tr[o]; return (1 - q) * 0.82 * helligkeit(1, S, tr[o]) + q * hell * helligkeit(u, S, tr[o]); }, { nm: NM });
    }
    return {
      neu(p, id) { ziel = dunkel(p) ? 1 : 0; if (id === null) an = ziel; licht(p); male(p); },
      bild(zeit, dt, p) {
        if (an !== ziel) { an = ziel > an ? Math.min(ziel, an + dt / 0.9) : Math.max(ziel, an - dt / 0.9); licht(p); male(p); }
        const ca = Math.sqrt(1 - p.NA * p.NA);
        teil.forEach((q, i) => {
          q.s += dt * 0.28; if (q.s >= 1) { q.s -= 1; wuerfle(q); }
          const sn = Math.sqrt(1 - q.c * q.c), drin = q.c > ca; let x = q.c * q.s * 3.6, r = sn * q.s * 3.6;
          if (drin) { x = q.s * (RECHTS - X); const rl = weit * sn / q.c, e = RP * sn / p.NA; r = x < weit ? x * sn / q.c : x < weit + 1.5 ? mische(rl, e, (x - weit) / 1.5) : e; }
          ph.setze(i, X + x, Y + Math.cos(q.w) * r, Math.sin(q.w) * r, { a: drin ? 1 : Math.max(0, 0.55 * (1 - q.s)), gr: drin ? 9 : 6 });
        });
        ph.fertig();
      },
    };
  },
};

/** Karten des Präparats: farbe = Anteil der Extinktion (Kern 1), streu = Betragsquadrat des Brechzahlgefälles, größter Wert etwa 1 */
function praeparat(N, zufall) {
  const px = 2 * FELD / N, q = new Float32Array(N * N), farbe = new Float32Array(N * N), streu = new Float32Array(N * N);
  const koerner = Array.from({ length: 34 }, () => { const w = zufall() * 6.283, r = Math.sqrt(zufall()) * 0.84 * umriss(w); return [Math.cos(w) * r, Math.sin(w) * r, 0.22 + 0.2 * zufall()]; });
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + 0.5) * px - FELD, y = (j + 0.5) * px - FELD, rho = Math.hypot(x, y) / umriss(Math.atan2(y, x)); if (rho > 1.15) continue;
    const haube = Math.sqrt(Math.max(0, 1 - rho * rho)), kern = 1 / (1 + Math.exp((Math.hypot((x - 0.7) / 1.15, y - 0.2) - 2.1) / 0.12));
    let k = 0; for (const [a, b, r] of koerner) { const d = ((x - a) ** 2 + (y - b) ** 2) / (r * r); if (d < 9) k += Math.exp(-d); }
    const o = j * N + i; q[o] = haube + 0.32 * kern + 0.16 * k * haube; farbe[o] = 0.4 * haube + 0.6 * kern * haube + 0.1 * k * haube * (1 - kern);
  }
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const o = j * N + i, gx = (q[o + 1] - q[o - 1]) / (2 * px), gy = (q[o + N] - q[o - N]) / (2 * px); streu[o] = Math.min(1.6, (gx * gx + gy * gy) * 1.5); }
  return { farbe, streu };
}
/** Weichzeichner in zwei Durchgängen, sigma in Bildpunkten. ziel darf die Quelle sein */
function gauss(quelle, N, sigma, ziel) {
  const r = Math.max(1, Math.ceil(sigma * 2.4)), k = Float32Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-(((i - r) / sigma) ** 2) / 2)), summe = k.reduce((a, b) => a + b), rand = new Float32Array(N + 2 * r), z = new Float32Array(N * N);
  const falte = (von, nach, schritt, zeile) => {
    for (let j = 0; j < N; j++) {
      const o = j * zeile; for (let i = -r; i < N + r; i++) rand[i + r] = von[o + (i < 0 ? 0 : i >= N ? N - 1 : i) * schritt];
      for (let i = 0; i < N; i++) { let a = 0; for (let m = 0; m <= 2 * r; m++) a += k[m] * rand[i + m]; nach[o + i * schritt] = a / summe; }
    }
  };
  falte(quelle, z, 1, N); falte(z, ziel, N, 1);
  return ziel;
}
