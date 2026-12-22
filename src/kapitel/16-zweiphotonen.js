// Zwei-Photonen-Anregung: Das Signal wächst mit dem Quadrat der Intensität, also leuchtet nur der Fokus
import { zweiPhotonenVolumen, pulsVorteil, ebenenSignal, photonEV, klemm, mische, zahl, fest } from '../physik.js';
import { sag } from '../sprache.js';

const EIN = 488, ZWEI = 920, GRUEN = 520, N = 1.333; // Anregung mit einem und mit zwei Photonen, Leuchten, Wasser
const RATE = 80, LE = 150, LB = 50;                 // Pulsrate in MHz; Abschwächlängen in µm (Mäusehirn): 920 nm, blau (47 µm bei 473 nm, Yona u. a. 2016)
/** Strahl um den Fokus, Längen in µm: w0 (1/e²-Radius der Intensität) und zR des gezeichneten Kegels, bestimmt aus den Breiten nach Zipfel, Williams und Webb.
    zS: halbe Halbwertsbreite des Zwei-Photonen-Signals je Ebene. Sie ist 1,076-mal die der Punktbildfunktion (skalare Debye-Rechnung, NA 0,4 bis 1,1) */
function strahl(nm, na) { const v = zweiPhotonenVolumen(nm, na, N); return { w0: 2 * v.wxy / 1000, zR: v.wz / 1000 * Math.sqrt(Math.LN2 / (Math.SQRT2 - 1)), zS: 1.076 * Math.sqrt(Math.LN2) * v.wz / 1000 }; }
const volumen = (p) => zweiPhotonenVolumen(ZWEI, p.na, N).volumenFl;
/** Signal bei fester mittlerer Leistung, bezogen auf 100-fs-Pulse an der Oberfläche */
const signal = (p) => 100 / p.tau * Math.exp(-2 * p.z / LE);
const dauer = (fs) => (fs >= 995 ? `${fest(fs / 1000, 1)} ps` : `${fest(fs, 0)} fs`);

export default {
  id: 'zweiphotonen', titel: 'Zwei Photonen', raum: 'dunkel',
  text: 'Zwei Photonen mit je etwa halber Energie können einen Farbstoff gemeinsam anregen, wenn sie fast gleichzeitig eintreffen. Das gelingt nur, wo sich Licht extrem dicht drängt: im Fokus und während eines sehr kurzen Laserpulses. Das Signal wächst mit dem *Quadrat* der Intensität. Darum leuchtet ein einziger Punkt, davor und dahinter bleibt es dunkel.',
  formel: '*S* ∝ ⟨*I*^2^⟩ = *g* · ⟨*I*⟩^2^,   *g* = 0,664 / (*f* · *τ*)',
  formelText: '*S* Leuchten, *I* Intensität, ⟨ ⟩ zeitliches Mittel, *g* Vorteil der Pulse, *f* Pulsrate (80 MHz), *τ* Pulsdauer (Halbwertsbreite, Gauß-Puls)',
  begriffe: [
    ['Femtosekunde', 'Ein Billiardstel einer Sekunde. In 100 fs kommt Licht nur 30 µm weit.'],
    ['Nahinfrarot', 'Hier 920 nm, für uns unsichtbar. Gewebe streut es schwächer als blaues Licht.'],
    ['Abschwächlänge', 'Nach ihr laufen noch 37 % des Lichts geradeaus: bei 920 nm 150 µm, bei Blau nur etwa 50 µm.'],
  ],
  grenze: 'Die Taille ist maßstäblich, der echte Kegel doppelt so weit offen. Die Tiefe ist gestaucht, die Pulse sind verkürzt (100 fs sind in Wasser 22 µm). Schwaches Licht ist aufgehellt. Streuung wie im Mäusehirn. In großer Tiefe leuchtet auch die Oberfläche mit.',
  frage: {
    text: 'Warum braucht ein Zwei-Photonen-Mikroskop keine Lochblende vor dem Detektor?',
    antworten: [{ t: 'Leuchten entsteht praktisch nur im Fokus', richtig: true }, { t: 'Infrarotes Licht wird im Gewebe nicht gestreut' }, { t: 'Der Detektor misst nur während der Laserpulse' }],
    warum: '**Es gibt kein fremdes Leuchten, das man abfangen müsste.** Fast jedes grüne Photon stammt aus dem Fokus, auch wenn es auf dem Rückweg gestreut wird und schief ankommt. Man darf alle zählen, am besten mit einem großen Detektor dicht am Objektiv. Eine Lochblende würde die gestreuten wegwerfen. Darum gelingen Bilder aus einem halben Millimeter Tiefe.',
  },
  abb: 'Links blaues Dauerlicht, rechts infrarote Pulse in Zeitlupe. 100 % Signal: 100 fs an der Oberfläche. Die *NA* ändert nur, wie eng das Leuchten sitzt.',
  regler: [
    { id: 'na', name: 'Apertur *NA*', min: 0.4, max: 1.1, schritt: 0.01, wert: 0.9, einheit: '', stellen: 2 },
    { id: 'tau', name: 'Pulsdauer *τ*', min: 50, max: 10000, schritt: 5, wert: 100, log: true, format: dauer },
    { id: 'z', name: 'Tiefe im Gewebe', min: 20, max: 800, schritt: 10, wert: 100, einheit: 'µm' },
  ],
  werte: (p) => [
    { name: sag('Anregungsvolumen', 'Excitation volume'), wert: fest(volumen(p), 2), einheit: 'fL' },
    { name: sag('Vorteil der Pulse', 'Pulse advantage'), wert: zahl(pulsVorteil(RATE, p.tau), 2), einheit: '×' },
    { name: 'Signal', wert: zahl(signal(p) * 100, 2), einheit: '%' },
  ],
  rechnung: (p) => [
    `*g* = ${sag('0,664', '0.664')} / (80 MHz · ${dauer(p.tau)}) = ${zahl(pulsVorteil(RATE, p.tau), 2)}`,
    `Signal = (100 fs / ${dauer(p.tau)}) · e^−2 · ${fest(p.z, 0)} / 150^ = ${zahl(signal(p) * 100, 2)} %`,
  ],
  aufgabe: { text: 'Hole aus mindestens 300 µm Tiefe noch 3 % Signal, mit höchstens 0,30 fL Anregungsvolumen.', geschafft: (p) => p.z >= 300 && signal(p) >= 0.03 && volumen(p) <= 0.3, lob: 'Kürzere Pulse holen Signal zurück. Im Labor dreht man in der Tiefe zusätzlich die Laserleistung auf, hier bleibt sie fest.' },
  demo: [
    { text: 'Links reicht ein blaues Photon. Jede Ebene des Lichtkegels leuchtet gleich stark, nur verschieden breit.', dauer: 6, p: { na: 0.9, tau: 100, z: 20 }, kamera: { hoehe: 28, drehung: 12, breite: 13, mitte: -3.6 } },
    { text: 'Rechts müssen zwei infrarote Photonen zusammentreffen. Das gelingt nur im Fokus.', dauer: 6, kamera: { hoehe: 28, drehung: -12, breite: 13, mitte: 3.6 } },
    { text: 'Kleine Apertur, langer Fokus: fast 20-mal so viel Volumen, aber schwächer angeregt. Das Signal bleibt etwa gleich.', dauer: 6, p: { na: 0.44 }, kamera: { hoehe: 28, drehung: -6 } },
    { text: 'Gleiche mittlere Leistung, aber 50-mal längere Pulse: Das Leuchten bricht ein.', dauer: 6, p: { na: 0.9, tau: 5000 } },
    { text: 'Tief im Gewebe werden Photonen gestreut und fehlen im Fokus. Halb so viel Licht heißt nur ein Viertel Signal.', dauer: 6, p: { tau: 100, z: 300 }, kamera: { hoehe: 28, drehung: -10, breite: 14, mitte: 3 } },
  ],
  kamera: { hoehe: 27, drehung: 0, breite: 20.8, oben: 9 },
  quellen: [
    { titel: 'Zipfel, Williams, Webb 2003: Nonlinear Magic', url: 'https://pubmed.ncbi.nlm.nih.gov/14595365/' },
    { titel: 'Denk, Strickler, Webb 1990: Two-Photon Laser Scanning Fluorescence Microscopy', url: 'https://pubmed.ncbi.nlm.nih.gov/2321027/' },
    { titel: 'Abschwächlängen im Mäusehirn bei 920 und 1300 nm (PMC6191617)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6191617' },
  ],
  en: {
    titel: 'Two photons',
    text: 'Two photons, each with about half the energy, can excite a dye together if they arrive at almost the same moment. This only works where light is packed extremely tightly: at the focus and during a very short laser pulse. The signal grows with the *square* of the intensity. So only a single point glows, while in front of it and behind it everything stays dark.',
    formel: '*S* ∝ ⟨*I*^2^⟩ = *g* · ⟨*I*⟩^2^,   *g* = 0.664 / (*f* · *τ*)',
    formelText: '*S* emission, *I* intensity, ⟨ ⟩ average over time, *g* pulse advantage, *f* repetition rate (80 MHz), *τ* pulse duration (FWHM, Gaussian pulse)',
    begriffe: [
      ['Femtosecond', 'A millionth of a billionth of a second. In 100 fs light travels only 30 µm.'],
      ['Near infrared', 'Here 920 nm, invisible to us. Tissue scatters it less than blue light.'],
      ['Attenuation length', 'Depth where 37 % of light still goes straight: 150 µm at 920 nm, only about 50 µm for blue.'],
    ],
    grenze: 'The waist is to scale, but the real cone opens twice as wide. Depth is compressed and the pulses are shortened (100 fs are 22 µm in water). Faint light is brightened. Scattering is that of mouse brain. At great depth the surface glows as well.',
    frage: {
      text: 'Why does a two-photon microscope need no pinhole in front of the detector?',
      antworten: ['Practically all fluorescence arises at the focus', 'Infrared light is not scattered in tissue', 'The detector only measures during the laser pulses'],
      warum: '**There is no out-of-focus fluorescence to block.** Almost every green photon comes from the focus, even if it is scattered on the way back and arrives at an angle. You can count them all, ideally with a large detector close to the objective. A pinhole would throw the scattered ones away. That is why you can image half a millimetre deep.',
    },
    abb: 'Left, steady blue light. Right, infrared pulses in slow motion. 100 % signal: 100 fs at the surface. The *NA* only changes how tightly the glow is confined.',
    regler: { na: { name: 'Aperture *NA*' }, tau: { name: 'Pulse duration *τ*' }, z: { name: 'Depth in tissue' } },
    aufgabe: { text: 'Get at least 3 % signal from 300 µm or deeper, with an excitation volume of at most 0.30 fL.', lob: 'Shorter pulses bring the signal back. In the lab you would also turn up the laser power at depth, here it stays fixed.' },
    demo: [
      'On the left one blue photon is enough. Every plane of the light cone glows equally strongly, only spread more or less widely.',
      'On the right two infrared photons have to meet. That only happens at the focus.',
      'Small aperture, long focus: almost 20× the volume, but excited more weakly. The signal stays about the same.',
      'Same average power, but pulses 50× as long: the emission collapses.',
      'Deep in tissue, photons are scattered and never reach the focus. Half the light means only a quarter of the signal.',
    ],
    quellen: ['Zipfel, Williams, Webb 2003: Nonlinear Magic', 'Denk, Strickler, Webb 1990: Two-photon laser scanning fluorescence microscopy', 'Attenuation lengths in mouse brain at 920 and 1300 nm (PMC6191617)'],
  },
  szene(k, p) {
    // Spiegelbildlicher Aufbau: beide Objektive außen, die Gewebeblöcke in der Mitte. Maßstab am Fokus: 1 Einheit = 2 µm
    const { t, l, b } = k, Y = 3.1, Z = -0.6, XF = 3.05, HB = 2.6, XO = 6.75, LO = 3.2, U = 0.5, BH = 3.7, BT = 3.4, ENDE = 10.4;
    const tiefZeichen = (z) => 3.3 * Math.log(1 + z / 5) / Math.log(161); // Abstand Oberfläche bis Fokus in Einheiten, logarithmisch gestaucht
    const seite = (vz, nm) => {
      const g = k.zeige(t.gruppe()); g.position.set(vz * XF, Y, Z);
      // Alles in Richtung s vom Objektiv zum Fokus: s = 0 im Fokus, negativ zum Objektiv hin. Bühne: x = vz (XF − s)
      const o = b.objektiv({ achse: 'y', r: 2.1, laenge: LO, spitze: 1.9, schnitt: true, offen: vz > 0 ? -40 : 40 }); o.rotation.z = -vz * Math.PI / 2; o.position.set(vz * XO, Y, Z); k.zeige(o);
      const f = b.fuss(0.8, { b: 1.3 }); f.position.set(vz * (XO + 1.9), 0, Z); k.zeige(f);
      const w = t.quader(2 * HB, BH, BT, { glas: true, px: 1.7, alpha: 0.2 }); g.add(w);
      const sockel = t.quader(2 * HB + 0.5, 0.35, BT + 0.4), saeule = t.quader(1.6, Y - BH / 2 - 0.35, 1.6); sockel.position.set(vz * XF, Y - BH / 2 - 0.18, Z); saeule.position.set(vz * XF, (Y - BH / 2 - 0.35) / 2, Z); k.zeige(sockel); k.zeige(saeule);
      const licht = (n, opt) => { const m = l.buendel(Array.from({ length: n }, (_, i) => [i, 1]), opt); m.rotation.z = vz * Math.PI / 2; g.add(m); return m; }; // Bündelachse s
      return { vz, nm, g, block: w, innen: licht(4, { nm, alpha: 0.5 }), kegel: licht(37, { nm, alpha: 0.5 }), huelle: [0.35, 0.7, 1.05].map((q) => ({ q, m: licht(37, { nm: GRUEN, alpha: 1 }) })), punkt: g.add(l.glut(1, { nm: GRUEN })).children.at(-1), dunst: vz < 0 ? licht(13, { nm: GRUEN, alpha: 0.38 }) : null };
    };
    const A = seite(-1, EIN), B = seite(1, ZWEI), S = Array.from({ length: 37 }, (_, i) => { const u = (i - 18) / 18; return Math.sign(u) * Math.abs(u) ** 2.2; }); // Stützstellen, dicht am Fokus
    const wEin = (s) => A.st.w0 * U * Math.hypot(1, s / (A.st.zR * U)), wZwei = (s) => B.st.w0 * U * Math.hypot(1, s / (B.st.zR * U));
    // Tafeln: hinten das Signal je Ebene in derselben Breite wie der Block, vorn Energie und Pulse
    const tafel = (bb, h, x, y, z, kipp, fn) => { const m = k.zeige(l.karte(bb, h, fn)); m.position.set(x, y, z); m.rotation.x = kipp; return m; };
    const schrift = (g, px, a = 'center') => { g.font = `${px}px "STIX Buch"`; g.textAlign = a; };
    const kurve = (q, ordnung, kopf) => tafel(2 * HB + 0.3, 3.1, q.vz * XF, 5.75, -4.6, -0.35, (g, W, H, st) => {
      const x = (s) => W / 2 - q.vz * s * W / (2 * HB + 0.3), y = (v) => H * (0.86 - 0.54 * v), zS = q.st.zS * U;
      schrift(g, W / 15.5); g.fillStyle = st.tusche; g.fillText(kopf, W / 2, W / 11);
      g.fillStyle = st.licht(GRUEN); g.globalAlpha = 0.4; g.beginPath(); g.moveTo(x(-HB), y(0)); for (let i = 0; i <= 200; i++) { const s = -HB + 2 * HB * i / 200; g.lineTo(x(s), y(ebenenSignal(s, zS, ordnung))); } g.lineTo(x(HB), y(0)); g.fill();
      g.globalAlpha = 1; g.strokeStyle = st.licht(GRUEN); g.lineWidth = W / 70; g.beginPath(); for (let i = 0; i <= 200; i++) { const s = -HB + 2 * HB * i / 200; g[i ? 'lineTo' : 'moveTo'](x(s), y(ebenenSignal(s, zS, ordnung))); } g.stroke();
      g.strokeStyle = g.fillStyle = st.tusche; g.lineWidth = W / 150; g.beginPath(); g.moveTo(x(-HB), y(0)); g.lineTo(x(HB), y(0)); g.stroke();
      const m = 2 * U * W / (2 * HB + 0.3); g.lineWidth = W / 90; g.beginPath(); g.moveTo(W * 0.07, H * 0.94); g.lineTo(W * 0.07 + m, H * 0.94); g.stroke(); schrift(g, W / 17, 'left'); g.fillText('2 µm', W * 0.09 + m, H * 0.965);
    });
    A.st = strahl(EIN, p.na); B.st = strahl(ZWEI, p.na);
    const kA = kurve(A, 1, sag('Signal je Ebene: überall gleich', 'Signal per plane: uniform')), kB = kurve(B, 2, sag('Signal je Ebene: Gipfel im Fokus', 'Signal per plane: peak at focus'));
    tafel(8.6, 2.7, -4.8, 0.95, 2.55, -0.9, (g, W, H, st) => {
      const e = (ev) => H * (0.88 - 0.66 * ev / 2.75), pf = (x, a, c, nm) => { g.strokeStyle = g.fillStyle = st.licht(nm); g.lineWidth = W / 90; const d = Math.sign(e(c) - e(a)), h = W / 42; g.beginPath(); g.moveTo(x, e(a)); g.lineTo(x, e(c) - d * h); g.stroke(); g.beginPath(); g.moveTo(x, e(c)); g.lineTo(x - h * 0.55, e(c) - d * h * 1.2); g.lineTo(x + h * 0.55, e(c) - d * h * 1.2); g.fill(); };
      const E1 = photonEV(EIN), E2 = photonEV(ZWEI), G = photonEV(GRUEN), px = W / 27;
      for (const [x, zwei] of [[0.04, false], [0.53, true]]) {
        const n = (ev, a, c, dash) => { g.strokeStyle = st.tusche; g.lineWidth = W / 220; g.setLineDash(dash ? [W / 90, W / 90] : []); g.beginPath(); g.moveTo(W * (x + a), e(ev)); g.lineTo(W * (x + c), e(ev)); g.stroke(); g.setLineDash([]); };
        n(0, 0, 0.43); n(zwei ? 2 * E2 : E1, 0, 0.17); n(G, 0.2, 0.37); if (zwei) n(E2, 0, 0.17, true);
        if (zwei) { pf(W * (x + 0.07), 0, E2, ZWEI); pf(W * (x + 0.07), E2, 2 * E2, ZWEI); } else pf(W * (x + 0.07), 0, E1, EIN); pf(W * (x + 0.29), G, 0, GRUEN);
        g.fillStyle = st.tusche; schrift(g, px, 'left'); g.fillText(zwei ? `2 × ${fest(E2, 2)} eV` : `${fest(E1, 2)} eV`, W * (x + 0.095), e(zwei ? 0.62 : 1.2)); g.fillText(`${fest(G, 2)} eV`, W * (x + 0.312), e(1.2)); g.fillText(zwei ? sag('zwei Photonen zugleich', 'Two photons at once') : sag('ein Photon', 'One photon'), W * x, H * 0.115);
      }
    });
    const pulse = tafel(8.6, 2.7, 4.8, 0.95, 2.55, -0.9, (g, W, H, st) => {
      const y0 = H * 0.7, lg = Math.log(p.tau / 50) / Math.log(200), br = W * (0.007 + 0.05 * lg), h = H * (0.5 - 0.4 * lg), x = [0.14, 0.5, 0.86].map((q) => q * W), px = W / 27;
      g.fillStyle = st.licht(ZWEI); g.beginPath(); g.moveTo(W * 0.03, y0); for (let i = 0; i <= 400; i++) { const q = W * (0.03 + 0.94 * i / 400); g.lineTo(q, y0 - h * x.reduce((s, c) => s + Math.exp(-(((q - c) / br) ** 2) * 2.77), 0)); } g.lineTo(W * 0.97, y0); g.fill();
      g.strokeStyle = g.fillStyle = st.tusche; g.lineWidth = W / 220; g.beginPath(); g.moveTo(W * 0.03, y0); g.lineTo(W * 0.97, y0); g.stroke();
      const ym = H * 0.42, a = W / 60; g.beginPath(); g.moveTo(x[1] + br + a, ym); g.lineTo(x[2] - br - a, ym); g.moveTo(x[1] + br + 2.4 * a, ym - a * 0.8); g.lineTo(x[1] + br + a, ym); g.lineTo(x[1] + br + 2.4 * a, ym + a * 0.8); g.moveTo(x[2] - br - 2.4 * a, ym - a * 0.8); g.lineTo(x[2] - br - a, ym); g.lineTo(x[2] - br - 2.4 * a, ym + a * 0.8); g.stroke();
      schrift(g, px); g.fillText(sag('12,5 ns', '12.5 ns'), (x[1] + x[2]) / 2, ym - px * 0.4); g.fillText(dauer(p.tau), x[0] + br + W * 0.075, H * 0.4); schrift(g, px * 0.98, 'left'); g.fillText(sag('Laserpulse, 80 Millionen je Sekunde', 'Laser pulses, 80 million per second'), W * 0.03, H * 0.115); g.fillText(sag(`Pause ${zahl(12.5e6 / p.tau, 3)}-mal so lang wie der Puls, hier gestaucht`, `Gap ${zahl(12.5e6 / p.tau, 3)}× as long as the pulse, shortened here`), W * 0.03, H * 0.92);
    });
    // Tiefe: Maßpfeil von der Oberfläche bis zum Fokus
    const YT = Y - BH / 2 + 0.7, ZT = Z + BT / 2 + 0.04; const pfeil = k.zeige(t.pfeil([XF + HB, YT, ZT], [XF, YT, ZT], { doppelt: true, px: 1.8, spitze: 0.3 })); k.zeige(t.strich([[XF, YT - 0.2, ZT], [XF, Y, Z + 0.1]], { px: 1.2, strich: 0.3, alpha: 0.8 }));
    const tief = k.schild(sag('Tiefe', 'Depth'), () => [XF + D / 2, YT, ZT], { dx: 0, dy: -15, linie: false });
    k.schild(sag('488 nm, ein Photon', '488 nm, one photon'), [-XO - LO + 0.2, Y + 1.2, Z], { dx: 34, dy: -66 }); k.schild(sag('920 nm, unsichtbar', '920 nm, invisible'), [XO + LO - 0.2, Y + 1.2, Z], { dx: -30, dy: -66 });
    k.schild(sag('Gewebe mit Farbstoff', 'Tissue with dye'), [-XF, Y + BH / 2, Z], { dx: 8, dy: 0, linie: false, handy: false });
    k.griff('na', () => { const s = XF + HB + 0.35 - XF; return [-(XF + s), Y + wEin(s), Z]; }, { richtung: [0, 1, 0], proEinheit: 0.55 });
    // Photonen. Schiefe Geraden, deren Hüllkurve genau der Gauß-Strahl ist: Abstand von der Achse q · w(s)
    const NB = 70, NI = 110, NG = 60, M = NB + NI + 2 * NG, ph = k.zeige(l.photonen(M, { px: 8 })), wuerfel = Array.from({ length: M }, () => Array.from({ length: 6 }, () => k.zufall()));
    const zufallAus = (i, runde, j) => { const v = wuerfel[(i * 7 + runde * 31 + j * 13) % M][j]; return (v + runde * 0.618) % 1; };
    const FERN = XO - XF, WEG = ENDE - XF + HB, eng = (wf) => Math.min(0.72, 1.24 / wf); let stark = 1, D = tiefZeichen(p.z); // eng: hinten im Objektiv ist das Bündel schmaler als an der Frontlinse und passt durch die engste Stelle (1,34)
    const auf = (q, s, r, w) => { // r: Abstand am Fokus in Einheiten von w0; liefert Bühnenpunkt
      const st = q.st, w0 = st.w0 * U, steil = st.w0 / st.zR, x = Math.max(s, -FERN), a = -Math.sin(w) * w0 + Math.cos(w) * steil * x, c = Math.cos(w) * w0 + Math.sin(w) * steil * x, e = mische(1, eng((q === A ? wEin : wZwei)(FERN)), klemm((-FERN - s) / (0.24 * LO), 0, 1)); return [q.vz * (XF - s), Y + a * r * e, Z + c * r * e];
    };
    return {
      neu(p) {
        A.st = strahl(EIN, p.na); B.st = strahl(ZWEI, p.na); stark = Math.min(1.15, signal(p) ** 0.2);
        D = tiefZeichen(p.z); pfeil.setze([XF + D, YT, ZT], [XF, YT, ZT]);
        for (const [q, w, ordnung, laenge] of [[A, wEin, 1, LB], [B, wZwei, 2, LE]]) {
          const wf = w(FERN), zS = q.st.zS * U, rest = Math.exp(-p.z / laenge); // Anteil, der ungestreut am Fokus ankommt
          q.block.scale.x = (D + HB) / (2 * HB); q.block.position.x = -q.vz * (HB - D) / 2;
          const wh = wf * eng(wf); q.innen.setze([[-(ENDE - XF), wh], [-FERN - 0.36 * LO, wh], [-FERN - 0.24 * LO, wh], [-FERN, wf]]);
          // Ohne Sprung an der Oberfläche: Erst im Gewebe geht Licht verloren
          q.kegel.setze(S.map((u) => { const s = u < 0 ? u * FERN : u * HB, tiefe = klemm((s + D) / D, 0, 1); return [s, w(s), 0.9 * (1 - (ordnung === 1 ? 0.5 : 0.3) * tiefe) * (0.4 + 0.6 * rest ** tiefe) * (s > HB * 0.75 ? klemm((HB - s) / (HB * 0.25), 0, 1) : 1)]; }));
          q.kegel.alpha = q === A ? 0.42 : 0.85; q.innen.alpha = q === A ? 0.38 : 0.76;
          // Längs der Blickrichtung summiert leuchtet der Kegel wie Signal je Ebene durch Breite; die Wurzel macht schwaches Licht sichtbar. Links verblasst er mit dem ungestreuten Anteil
          q.huelle.forEach(({ q: r, m }) => { m.setze(S.map((u) => { const s = u < 0 ? u * D : u * HB, frei = ordnung === 1 ? rest ** klemm((s + D) / D, 0, 1) : 1; return [s, w(s) * r * (ordnung === 2 ? 0.8 : 1), Math.sqrt(ebenenSignal(s, zS, ordnung) * w(0) / w(s) * frei)]; })); m.grund = Math.exp(-(ordnung === 2 ? 2 : 1.6) * r * r) * (ordnung === 2 ? 0.95 : 0.8) * Math.min(1.25, (0.465 / B.st.w0) ** (ordnung === 2 ? 1 : 1 / 3)); m.alpha = m.grund * (q === B ? stark : 1); });
          // Gestreutes Blau regt den Farbstoff weiter an, nur nicht mehr dort, wo der Kegel ist
          q.dunst?.setze(Array.from({ length: 13 }, (_, i) => { const t = i / 12, s = -D + (D + HB) * t, weg = 1 - rest ** klemm((s + D) / D, 0, 1); return [s, mische(w(s), 1.45, Math.sqrt(weg)), weg * (i === 12 ? 0 : 1)]; }));
          q.punkt.scale.setScalar(ordnung === 2 ? 1.5 : 0.8);
        }
        tief.text = `${sag('Tiefe', 'Depth')} ${fest(p.z, 0)} µm`; kA.neu(); kB.neu(); pulse.neu();
      },
      bild(zeit, dt, p) {
        const T = 2.4, lauf = zeit / T, runde = Math.floor(lauf), kopf = -(ENDE - XF) + (lauf - runde) * (WEG + 1.5), blitz = kopf < 0 ? Math.exp(-((kopf / 0.5) ** 2)) : Math.exp(-kopf / 1.6), lg = Math.log(p.tau / 50) / Math.log(200), breit = 0.1 + 0.75 * lg;
        A.punkt.alpha = 0.75 * Math.exp(-p.z / LB / 2); B.punkt.alpha = klemm(stark * (0.7 + 0.3 * blitz) * Math.min(1, 0.465 / B.st.w0), 0, 1); for (const { m } of B.huelle) m.alpha = m.grund * stark * (0.62 + 0.38 * blitz);
        for (let i = 0; i < M; i++) {
          if (i < NB + NI) { // Laserphotonen: blau als gleichmäßiger Strom, infrarot zu Pulsen gebündelt. Im Gewebe wird ein Teil gestreut
            const blau = i < NB, q = blau ? A : B, s0 = i / NB + zeit * 0.09, r0 = blau ? Math.floor(s0) : runde, w = zufallAus(i, r0, 2) * 6.283, r = Math.sqrt(-Math.log(1 - 0.86 * zufallAus(i, r0, 1)) / 2);
            const s = blau ? -(ENDE - XF) + (s0 - r0) * WEG : kopf + breit * Math.sqrt(-2 * Math.log(1 - 0.99 * zufallAus(i, runde, 0))) * Math.cos(6.283 * zufallAus(i, runde, 3));
            const ort = -(blau ? LB : LE) * Math.log(1 - zufallAus(i, r0, 4)), sx = -D + ort / p.z * D, nm = q.nm; // Ort der Streuung
            if (ort < p.z && s > sx) { const [x, y, z] = auf(q, sx, r, w), d = s - sx, a = zufallAus(i, r0, 5) * 6.283, c = 0.25 + 0.75 * zufallAus(i, r0, 1); ph.setze(i, x - q.vz * d * c, y + d * Math.cos(a) * 0.8, z + d * Math.sin(a) * 0.8, { nm, gr: blau ? 6 : 8, a: klemm(1 - d / 2.4, 0, 1) }); } else ph.setze(i, ...auf(q, s, r, w), { nm, gr: blau ? 7 : 10, a: s < -(ENDE - XF) ? 0 : (blau ? 0.85 : 1) * klemm((HB - s) * 2, 0, 1) });
          } else { // grüne Photonen: links aus jeder Ebene gleich viele, rechts nach dem Puls aus dem Fokus
            const j = i - NB - NI, links = j < NG, q = links ? A : B, f = links ? j / NG + zeit * 0.35 : lauf - 0.02 * zufallAus(i, 0, 0), r0 = Math.floor(f), alt = links ? (f - r0) * 1.6 : (f - r0) * T - (ENDE - XF) / (WEG + 1.5) * T, c = 2 * zufallAus(i, r0, 1) - 1, w = zufallAus(i, r0, 2) * 6.283, e = Math.sqrt(1 - c * c), v = 1.9;
            const s = links ? -D + (D + HB) * zufallAus(i, r0, 3) : klemm(q.st.zS * U * Math.tan(Math.PI * (zufallAus(i, r0, 3) - 0.5)), -D, HB), r = Math.sqrt(-Math.log(1 - 0.86 * zufallAus(i, r0, 4)) / 2) * (links ? 1 : 0.7);
            const irr = links && zufallAus(i, r0, 5) > Math.exp(-p.z / LB * klemm((s + D) / D, 0, 1)), R = 1.45 * Math.sqrt(zufallAus(i, r0, 4)), [x, y, z] = irr ? [q.vz * (XF - s), Y + Math.cos(w + 2) * R, Z + Math.sin(w + 2) * R] : auf(q, s, r, w + 2); // irr: von gestreutem Blau angeregt
            ph.setze(i, x + c * v * alt, y + e * Math.cos(w) * v * alt, z + e * Math.sin(w) * v * alt, { nm: GRUEN, gr: 8, a: alt < 0 || (!links && j - NG > NG * Math.min(1, signal(p) ** 0.5)) ? 0 : 0.9 * klemm(1 - alt / 1.4, 0, 1) });
          }
        }
        ph.fertig();
      },
    };
  },
};
