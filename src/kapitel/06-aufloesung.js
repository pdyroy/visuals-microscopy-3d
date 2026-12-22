// Auflösung nach Rayleigh: zwei leuchtende Punkte und ihr Gebirge aus Licht in der Bildebene
import { airy, besselJ, zweiPunkteEinsattelung, fest } from '../physik.js';
import { sag } from '../sprache.js';

const FELD = 1600, TIEFE = 500, NM = 0.01; // Ausschnitt in nm, Maßstab: 1 cm im Buch = 100 nm in der Probe
const rayleigh = (p) => 0.61 * p.nm / p.na;
const tal = (p) => Math.max(0, zweiPunkteEinsattelung(p.d, p.nm, p.na));
const urteil = (p) => (p.d >= rayleigh(p) ? sag('getrennt', 'resolved') : tal(p) > 0.001 ? sag('teilweise', 'partly') : sag('ein Fleck', 'one spot'));
const SCHRIFT = '"STIX Buch", "Times New Roman", serif';
export default {
  id: 'aufloesung', titel: 'Auflösung',
  text: 'Kein Objektiv bildet einen Punkt als Punkt ab. Licht wird an seiner runden Öffnung gebeugt und bildet ein Scheibchen mit blassen Ringen. Zwei nahe Punkte ergeben zwei Scheibchen, deren Helligkeiten sich addieren. Ob du noch *zwei* Punkte siehst, hängt davon ab, wie tief das Tal zwischen den beiden Gipfeln ist.',
  formel: '*d*_R_ = 0,61 · *λ* / *NA*',
  formelText: '*d*_R_ Rayleigh-Abstand in der Probe, *λ* Wellenlänge des Lichts im Vakuum, *NA* numerische Apertur',
  begriffe: [
    ['Airy-Scheibe', 'Das helle Beugungsscheibchen bis zum ersten dunklen Ring, Radius *d*_R_.'],
    ['Rayleigh-Kriterium', 'Der Gipfel des einen Punkts liegt auf dem ersten dunklen Ring des anderen.'],
    ['Einsattelung', 'So viel dunkler als die Gipfel ist die Mitte. Bei *d*_R_ sind es rund 26,5 %.'],
  ],
  grenze: 'Beide Punkte leuchten gleich hell und unabhängig voneinander, wie zwei Farbstoffe. Im Gleichtakt wären sie bei *d*_R_ noch verschmolzen. Rauschen fehlt, und bei hoher *NA* sind echte Scheibchen gut 10 % breiter. Rayleigh ist Vereinbarung, keine Naturgrenze.',
  frage: {
    text: 'Zwei grüne Punkte, 150 nm entfernt, verschmelzen bei 60×/1,4. Was zeigt ein Objektiv 100×/1,4?',
    antworten: [{ t: 'Denselben Fleck, nur größer', richtig: true }, { t: 'Zwei Punkte, weil es stärker vergrößert' }, { t: 'Zwei Punkte, aber dunkler' }],
    warum: '**Denselben Fleck, nur größer.** In der Formel stehen Wellenlänge und *NA*, die Vergrößerung kommt nicht vor. Was das Licht nicht mehr trennt, holt keine Vergrößerung zurück. Zu klein darf sie trotzdem nicht sein, sonst sind die Pixel der Kamera zu grob für das Bild: Kapitel 10.',
  },
  abb: 'Zwei Punkte und ihr Bild als Gebirge: Höhe ist Helligkeit, der höchste Gipfel ist immer gleich hoch. Ein Karo misst 100 nm.',
  regler: [
    { id: 'd', name: 'Abstand *d*', min: 50, max: 1000, schritt: 10, wert: 420, einheit: 'nm' },
    { id: 'na', name: 'Apertur *NA*', min: 0.1, max: 1.45, schritt: 0.01, wert: 0.95, stellen: 2 },
    { id: 'nm', name: 'Wellenlänge *λ*', min: 400, max: 700, schritt: 5, wert: 520, einheit: 'nm', art: 'spektrum' },
  ],
  werte: (p) => [
    { name: 'Rayleigh *d*_R_', wert: fest(rayleigh(p), 0), einheit: 'nm' },
    { name: sag('Einsattelung', 'Central dip'), wert: fest(tal(p) * 100, 1), einheit: '%' },
    { name: sag('Urteil', 'Verdict'), wert: urteil(p) },
  ],
  rechnung: (p) => [
    `*d*_R_ = ${sag('0,61', '0.61')} · ${fest(p.nm, 0)} nm / ${fest(p.na, 2)} = ${fest(rayleigh(p), 0)} nm`,
    `*d* / *d*_R_ = ${fest(p.d, 0)} nm / ${fest(rayleigh(p), 0)} nm = ${fest(p.d / rayleigh(p), 2)}`,
  ],
  aufgabe: { text: 'Trenne zwei Punkte, die höchstens 200 nm auseinander liegen.', geschafft: (p) => p.d <= 200 && p.d >= rayleigh(p), lob: 'Geschafft. Das gelingt nur mit hoher *NA* und kurzer Wellenlänge. Für noch kleinere Abstände braucht man andere Tricks als eine bessere Linse.' },
  demo: [
    { text: 'Zwei Punkte, 600 nm auseinander. Jeder wird zu einem Berg aus Licht, dazwischen ist es dunkel.', dauer: 5, p: { d: 600, na: 0.95, nm: 520 } },
    { text: 'Die Punkte rücken zusammen, das Tal füllt sich. Beim Rayleigh-Abstand bleibt gut ein Viertel Tiefe.', dauer: 7, p: { d: 334 }, kamera: { hoehe: 30, drehung: -16 } },
    { text: 'Noch näher, und aus zwei Bergen wird einer. Die Kamera zeigt einen einzigen Fleck.', dauer: 6, p: { d: 220 }, kamera: { hoehe: 32, drehung: -8 } },
    { text: 'Mehr *NA* macht jeden Berg schmaler. Das Tal kommt zurück.', dauer: 6, p: { na: 1.45 }, kamera: { hoehe: 28, drehung: 12, zoom: 1.12 } },
    { text: 'Kürzere Wellen helfen genauso. Violett trennt feiner als Grün.', dauer: 6, p: { nm: 420 }, kamera: { hoehe: 34, drehung: 0 } },
  ],
  kamera: { hoehe: 35, drehung: -5, breite: 20.8, oben: 9 },
  quellen: [
    { titel: 'Nikon MicroscopyU: The Diffraction Barrier in Optical Microscopy', url: 'https://www.microscopyu.com/techniques/super-resolution/the-diffraction-barrier-in-optical-microscopy' },
    { titel: 'Evident Scientific: Numerical Aperture and Image Resolution', url: 'https://evidentscientific.com/en/microscope-resource/tutorials/imageformation/rayleighdisks' },
    { titel: 'Latychevskaia: Lateral and axial resolution criteria, arXiv 1905.02774', url: 'https://arxiv.org/pdf/1905.02774' },
  ],
  en: {
    titel: 'Resolution',
    text: 'No objective images a point as a point. Light is diffracted at its round aperture and forms a small disk with faint rings. Two nearby points give two disks whose brightnesses add up. Whether you still see *two* points depends on how deep the valley between the two peaks is.',
    formel: '*d*_R_ = 0.61 · *λ* / *NA*',
    formelText: '*d*_R_ Rayleigh separation in the sample, *λ* wavelength of the light in vacuum, *NA* numerical aperture',
    begriffe: [
      ['Airy disk', 'The bright diffraction disk out to the first dark ring, radius *d*_R_.'],
      ['Rayleigh criterion', 'The peak of one point lies on the first dark ring of the other.'],
      ['Central dip', 'How much darker the middle is than the peaks. At *d*_R_ it is about 26.5 %.'],
    ],
    grenze: 'Both points shine equally brightly and independently, like two dyes. If they shone in step, they would still be merged at *d*_R_. Noise is left out, and at high *NA* real disks are a good 10 % wider. Rayleigh is a convention, not a limit set by nature.',
    frage: {
      text: 'Two green points 150 nm apart merge at 60×/1.4. What does a 100×/1.4 objective show?',
      antworten: ['The same spot, only larger', 'Two points, because it magnifies more', 'Two points, but dimmer'],
      warum: '**The same spot, only larger.** The formula contains wavelength and *NA*, but not magnification. What the light no longer separates, no magnification can bring back. Still, magnification must not be too low, or the pixels of the camera are too coarse for the image: see chapter 10.',
    },
    abb: 'Two points and their image as mountains: height is brightness, and the highest peak always has the same height. One square measures 100 nm.',
    regler: { d: { name: 'Separation *d*' }, na: { name: 'Aperture *NA*' }, nm: { name: 'Wavelength *λ*' } },
    aufgabe: { text: 'Resolve two points that are at most 200 nm apart.', lob: 'Done. It takes a high *NA* and a short wavelength. For even smaller separations you need tricks other than a better lens.' },
    demo: [
      'Two points, 600 nm apart. Each becomes a mountain of light, and it is dark in between.',
      'The points move closer and the valley fills up. At the Rayleigh separation a good quarter of the depth is left.',
      'Closer still, and two mountains become one. The camera shows a single spot.',
      'More *NA* makes each mountain narrower. The valley comes back.',
      'Shorter waves help just as well. Violet resolves finer detail than green.',
    ],
  },
  szene(k, p) {
    const { t, l } = k, B = FELD * NM, T = TIEFE * NM, Z0 = 0, Y0 = 0.22, H = 2.8, HOCH = 2.6; // Gebirge B x T, Mitte bei z = Z0, Fuß bei Y0
    let g = {};
    /** Helligkeit in der Bildebene, x und z in nm, höchster Gipfel 1 */
    const eins = (x, z, x0) => airy(g.q * Math.hypot(x - x0, z)) / g.max;
    const summe = (x, z) => eins(x, z, -p.d / 2) + eins(x, z, p.d / 2);
    const rechne = () => {
      g = { q: 2 * Math.PI * p.na / p.nm, max: 1 }; let m = 0;
      for (let i = 0; i <= 80; i++) m = Math.max(m, summe(p.d * i / 80, 0));
      g.max = m; g.mitte = summe(0, 0);
      for (let i = 0, b = 0; i <= 80; i++) { const x = p.d * i / 80, s = summe(x, 0); if (s > b) { b = s; g.gipfel = x; } }
    };
    rechne();

    // Platte mit Gebirge. Die Schnittlinie durch beide Gipfel ist nachgezogen
    const platte = k.zeige(t.quader(B + 0.5, 0.2, T + 1.4)); platte.position.set(0, 0.1, Z0 + 0.55);
    const berg = k.zeige(l.gebirge(B, T, H, { nx: 160, nz: 60, nm: p.nm, linien: 16 })); berg.position.set(0, Y0, Z0);
    const N = 160, grat = k.zeige(t.strich(Array.from({ length: N + 1 }, () => [0, 0, 0]), { px: 2.4, hand: 0.3 }));
    // Maßstab vorn auf der Platte, darauf die beiden leuchtenden Punkte
    const skala = k.zeige(l.karte(B, 1.05, (c, W, h, st) => {
      c.fillStyle = st.papier; c.fillRect(0, 0, W, h); const e = W / 16; c.lineWidth = 3; c.fillStyle = st.tusche; c.textAlign = 'center'; c.font = `${e * 0.6}px ${SCHRIFT}`;
      c.beginPath(); c.moveTo(0, 3); c.lineTo(W, 3); for (let i = 0; i <= 16; i++) { c.moveTo(i * e, 3); c.lineTo(i * e, i % 2 ? h * 0.16 : h * 0.3); } c.stroke();
      for (let i = 2; i < 16; i += 2) c.fillText(`${String((i - 8) * 100).replace('-', '−')}${i === 14 ? ' nm' : ''}`, i * e, h * 0.88);
    }, { dichte: 60 }));
    skala.rotation.x = -Math.PI / 2; skala.position.set(0, Y0 + 0.005, Z0 + T / 2 + 0.6);
    const punkte = [-1, 1].map(() => k.zeige(l.glut(1.1, { nm: p.nm }))), zp = Z0 + T / 2 + 0.12;
    const mass = k.zeige(t.pfeil([-1, 0, 0], [1, 0, 0], { doppelt: true, spitze: 0.22, px: 1.7 }));

    // Hinten: Schnittkurve und Kamerabild, beide nach hinten gekippt
    const staffel = (b, h, x, z, neig, y = HOCH) => {
      const s = t.gruppe(), rahmen = t.quader(b + 0.24, h + 0.24, 0.16);
      for (const v of [-1, 1]) { const q = k.zeige(t.quader(0.2, y - 0.02, 0.2)); q.position.set(x + v * b * 0.36, (y - 0.02) / 2, z - 0.46); }
      rahmen.position.set(0, h / 2, -0.1); s.add(rahmen); s.position.set(x, y, z); s.rotation.x = neig; return k.zeige(s);
    };
    const BK = 10.2, HK = 4.3, BS = 8.4, HS = 4.3;
    const links = staffel(BK, HK, -4.75, -3.05, -0.35), rechts = staffel(BS, HS, 5.15, -3.05, -0.35);
    const kurve = l.karte(BK, HK, (c, W, h, st) => {
      const e = W / 25, x0 = e * 0.9, x1 = W - e * 0.9, yb = h - e * 1.75, yt = e * 2.35, X = (nm) => x0 + (nm / FELD + 0.5) * (x1 - x0), Y = (w) => yb - w * (yb - yt), farbe = st.licht(p.nm);
      const zug = (fn, zu) => { c.beginPath(); for (let i = 0; i <= 240; i++) { const x = (i / 240 - 0.5) * FELD; c[i ? 'lineTo' : 'moveTo'](X(x), Y(fn(x))); } if (zu) { c.lineTo(x1, yb); c.lineTo(x0, yb); c.closePath(); } };
      zug((x) => summe(x, 0), true); c.globalAlpha = 0.24; c.fillStyle = farbe; c.fill(); c.globalAlpha = 1;
      c.lineWidth = e * 0.13; c.strokeStyle = farbe; c.setLineDash([e * 0.42, e * 0.36]); for (const v of [-1, 1]) { zug((x) => eins(x, 0, v * p.d / 2)); c.stroke(); } c.setLineDash([]);
      c.lineWidth = e * 0.16; c.strokeStyle = st.tusche; zug((x) => summe(x, 0)); c.stroke();
      c.lineWidth = e * 0.08; c.fillStyle = st.tusche; c.font = `${e * 1.15}px ${SCHRIFT}`; c.textAlign = 'center'; c.beginPath(); c.moveTo(x0, yb); c.lineTo(x1, yb); for (let i = 0; i <= 8; i++) { c.moveTo(X((i - 4) * 200), yb); c.lineTo(X((i - 4) * 200), yb + e * 0.3); } c.stroke();
      for (const x of [-600, -400, -200, 0, 200, 400, 600]) c.fillText(String(x).replace('-', '−'), X(x), yb + e * 1.3); c.fillText('nm', X(740), yb + e * 1.3);
      // Rayleigh-Abstand vom linken Gipfel aus: Endet er vor dem rechten Gipfel, sind die Punkte getrennt
      const a = X(-p.d / 2), b = X(Math.min(-p.d / 2 + rayleigh(p), FELD / 2)), z = X(p.d / 2), yr = yt - e * 0.55, s = e * 0.3;
      c.strokeStyle = st.blass; c.setLineDash([e * 0.2, e * 0.25]); c.beginPath(); for (const x of [a, z]) { c.moveTo(x, yb); c.lineTo(x, yt - e * 0.2); } c.stroke(); c.setLineDash([]);
      c.strokeStyle = st.tusche; c.lineWidth = e * 0.13; c.beginPath(); c.moveTo(a, yr - s); c.lineTo(a, yr + s); c.moveTo(a, yr); c.lineTo(b, yr); if (rayleigh(p) - p.d / 2 < FELD / 2) { c.moveTo(b, yr - s); c.lineTo(b, yr + s); } else { c.moveTo(b - s * 1.4, yr - s); c.lineTo(b, yr); c.lineTo(b - s * 1.4, yr + s); } c.stroke(); // Pfeil: Der Abstand reicht über die Karte hinaus
      c.textAlign = 'left'; c.fillText(`Rayleigh ${fest(rayleigh(p), 0)} nm`, Math.min(a, W - e * 9), yr - e * 0.55);
      const dip = tal(p); if (dip > 0.02) { // Tiefe des Tals
        const xm = X(0), ym = Y(g.mitte); c.lineWidth = e * 0.09; c.beginPath(); c.moveTo(X(-g.gipfel), yt); c.lineTo(X(g.gipfel), yt); c.moveTo(xm, yt); c.lineTo(xm, ym); if (ym - yt > e * 0.8) { c.moveTo(xm - e * 0.24, ym - e * 0.42); c.lineTo(xm, ym); c.lineTo(xm + e * 0.24, ym - e * 0.42); } c.stroke();
      }
    }, { dichte: 84 });
    kurve.position.set(0, HK / 2, 0); links.add(kurve);
    const bild = l.schirm(BS, HS, { nx: 168, ny: 86, nm: p.nm }); bild.position.set(0, HS / 2, 0); rechts.add(bild);

    for (const m of [skala, kurve, bild]) m.material.fog = false; // auch von weit weg (Handy) satte Farben

    // Photonenregen: Jedes Photon landet zufällig, verteilt wie das Beugungsscheibchen seines Punkts
    const ort = [0]; for (let v = 0, i = 1; i <= 200; i++) { const E = i / 210; while (1 - besselJ(0, v) ** 2 - besselJ(1, v) ** 2 < E) v += 0.04; ort.push(v); }
    const M = k.handy ? 60 : 110, ph = k.zeige(l.photonen(M, { nm: p.nm, px: 7 })), wuerfle = (q) => { q.r = ort[Math.floor(k.zufall() * 201)]; q.w = k.zufall() * 6.283; q.v = k.zufall() < 0.5 ? -1 : 1; };
    const teil = Array.from({ length: M }, (_, i) => { const q = { s: i / M }; wuerfle(q); return q; });

    k.schild(sag('zwei Punkte', 'Two points'), () => [-p.d / 2 * NM, Y0, zp], { dx: -74, dy: -26 });
    const sattel = k.schild(sag('Sattel', 'Central dip'), () => [0, Y0 + g.mitte * H, Z0], { dx: 0, dy: -36 });
    k.schild(sag('Kamerabild', 'Camera image'), [5.15, HOCH + 4.15, -4.6], { dx: 0, dy: -22, linie: false }); k.schild(sag('Schnitt durch beide Gipfel', 'Section through both peaks'), [-4.75, HOCH + 4.15, -4.6], { dx: 0, dy: -22, linie: false, handy: false });
    k.griff('d', () => [p.d / 2 * NM + 0.75, Y0 + 0.1, zp], { richtung: [1, 0, 0], proEinheit: 200 });
    return {
      neu(p) {
        rechne(); berg.nm = bild.nm = p.nm; const rand = (x, z) => Math.abs(x) > 0.999 || Math.abs(z) > 0.999;
        berg.setze((x, z) => (rand(x, z) ? 0 : summe(x * FELD / 2, z * TIEFE / 2)));
        grat.setze(Array.from({ length: N + 1 }, (_, i) => { const x = i / N * 2 - 1; return [x * B / 2, Y0 + 0.02 + (rand(x, 0) ? 0 : summe(x * FELD / 2, 0) * H), Z0]; }));
        punkte.forEach((q, i) => { q.nm = p.nm; q.position.set((i - 0.5) * p.d * NM, Y0 + 0.12, zp); });
        const r = p.d / 2 * NM; mass.visible = r > 0.5; mass.setze([-r + 0.12, Y0 + 0.05, zp], [r - 0.12, Y0 + 0.05, zp]);
        bild.male((u, v) => summe(u * FELD / 2, v * FELD / 2 * HS / BS), { nm: p.nm }); kurve.neu(); sattel.sichtbar = tal(p) > 0.02;
      },
      bild(zeit, dt, p) {
        teil.forEach((q, i) => {
          q.s += dt * 0.55; if (q.s >= 1) { q.s -= 1; wuerfle(q); }
          const x = q.v * p.d / 2 + q.r / g.q * Math.cos(q.w), z = q.r / g.q * Math.sin(q.w), drin = Math.abs(x) < FELD / 2 && Math.abs(z) < TIEFE / 2;
          const boden = drin ? summe(x, z) * H : 0, y = boden + (H + 1.4 - boden) * (1 - q.s);
          ph.setze(i, x * NM, Y0 + y, Z0 + z * NM, { nm: p.nm, a: drin ? Math.min(1, q.s * 4) * 0.9 : 0 });
        });
        ph.fertig();
      },
    };
  },
};
