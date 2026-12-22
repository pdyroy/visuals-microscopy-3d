// Fluoreszenzlebensdauer: Puls, Warten, Photon, Stoppuhr. Aus den Stoppzeiten wächst ein Histogramm
import { ankunftszeit, lebensdauerAusMittel, fretAusAbstand, fretEffizienz, phasor, zufall, klemm, mische, fest, zahl } from '../physik.js';
import { sag } from '../sprache.js';

const T = 12.5, PULSE = 80;               // Periode in ns und Pulsrate in MHz
const TREFFER = 0.01;                     // nachgewiesene Photonen je Puls bei Farbstoffmenge 1: 0,8 MHz, ein Prozent der Pulse
const R0 = 5;                             // Förster-Radius in nm, typischer Wert
const TAKT = 80;                          // gezeigte Photonen je Sekunde bei Menge 1: 0,8 MHz, 10 000-fach verlangsamt
const NS = 0.2;                           // Sekunden im Bild je Nanosekunde: 200 Millionen Mal verlangsamt
const KANAELE = 50, BREIT = T / KANAELE;  // Histogramm mit 0,25 ns je Kanal

const abstand = (p) => (p.partner === 'ohne' ? Infinity : Number(p.partner));
const uebertrag = (p) => (p.partner === 'ohne' ? 0 : fretAusAbstand(abstand(p), R0));
const tauWahr = (p) => p.tau * (1 - uebertrag(p));
/** Mittlere Zahl nachgewiesener Photonen je Puls. Was der Partner übernimmt, fehlt dem Detektor */
const jePuls = (p) => TREFFER * p.menge * (1 - uebertrag(p));
/** Anteil der Treffer, bei denen mehr als ein Photon kam und die Uhr nur das erste sah (Poisson) */
const pileUpAnteil = (m) => 1 - m * Math.exp(-m) / -Math.expm1(-m);
/** Erwarteter Anteil der Photonen im Kanal um die Zeit t. Reste früherer Pulse sind enthalten, die Form bleibt dieselbe */
const kanalAnteil = (t, tau) => (Math.exp(-(t - BREIT / 2) / tau) - Math.exp(-(t + BREIT / 2) / tau)) / -Math.expm1(-T / tau);
/** Faktor F in sigma = F tau / Wurzel(N): 1 im Idealfall, größer, wenn das Fenster von 12,5 ns den Zerfall abschneidet */
const guete = (tau) => { const x = T / tau; return x > 60 ? 1 : tau / Math.sqrt(tau * tau - T * T * Math.exp(x) / Math.expm1(x) ** 2); };
const messung = (szene) => { const { n = 0, tau = Infinity } = szene?.stand?.() || {}, gut = n >= 10 && Number.isFinite(tau) && tau < 40; return { n, tau, gut, F: gut ? guete(tau) : 1, sigma: gut ? guete(tau) * tau / Math.sqrt(n) : Infinity }; };
const ganz = (n) => fest(n, 0);           // schmales Leerzeichen bei Tausendern wie im ganzen Buch

/* Falschfarben des Lebensdauerbilds, 0 bis 6 ns */
const FARBEN = [[226, 58, 46], [246, 160, 40], [104, 196, 78], [44, 180, 206], [74, 98, 226]];
const lebensfarbe = (ns) => { const x = klemm(ns / 6, 0, 1) * 4, i = Math.min(3, Math.floor(x)); return FARBEN[i].map((v, k) => mische(v, FARBEN[i + 1][k], x - i) / 255); };

export default {
  id: 'lebensdauer', titel: 'Fluoreszenzlebensdauer', raum: 'dunkel',
  text: 'Ein angeregter Farbstoff wartet, bevor er leuchtet. Wie lange, ist jedes Mal Zufall. Der Mittelwert ist fest: die Lebensdauer *τ*. Ein Laserpuls startet eine Stoppuhr, das erste Photon hält sie an. Aus vielen Stoppzeiten wächst eine Exponentialkurve. Sie verrät *τ*, egal ob viel oder wenig Farbstoff da ist. Was das Molekül umgibt, ändert *τ* dagegen sehr wohl.',
  formel: '*I*(*t*) = *I*_0_ · e^−*t* / *τ*^        *σ* = *F* · *τ* / √*N*',
  formelText: '*I* Photonen je Zeitkanal, *t* Zeit seit dem Puls, *τ* Lebensdauer, *σ* ihr Fehler bei *N* Photonen, *F* Gütefaktor, bestenfalls 1',
  begriffe: [
    ['Pile-up', 'Kommen nach einem Puls zwei Photonen, zählt nur das erste. *τ* erscheint zu kurz.'],
    ['FRET', 'Förster-Energietransfer: Ein Partner in wenigen Nanometern Abstand übernimmt Energie, *τ* sinkt.'],
    ['Phasor', 'Jeder Zerfall wird ein Punkt. Kurze *τ* liegen rechts, Mischungen im Inneren.'],
  ],
  grenze: 'Hier gibt es je Pixel nur ein *τ*, keinen Untergrund und eine perfekte Uhr. Echte Detektoren verschmieren die Zeit, echte Proben mischen oft mehrere Lebensdauern. Gezeigt sind nur Pulse, die anregen. Bei 5 nm Abstand (Förster-Radius) geht hier die Hälfte über.',
  frage: {
    text: 'Du verdünnst den Farbstoff auf ein Zehntel. Was passiert mit der gemessenen Lebensdauer?',
    antworten: [{ t: 'Sie sinkt, denn es kommt weniger Licht an' }, { t: 'Sie bleibt gleich, die Messung dauert nur länger', richtig: true }, { t: 'Sie steigt, denn die Photonen kommen seltener' }],
    warum: '**Sie bleibt gleich.** Jedes Molekül würfelt für sich, wann es leuchtet. Weniger Moleküle liefern weniger Photonen pro Sekunde, aber dieselben Wartezeiten. Das Histogramm wächst langsamer und bekommt dieselbe Form. Erst sehr dicht gepackte Farbstoffe löschen sich gegenseitig, dann sinkt *τ*.',
  },
  abb: 'Jede Stoppzeit fällt in ihren Kanal. Zellbild: *τ* in Falschfarben, das Quadrat ist der Messpunkt. Zeitlupe: Uhr 2 · 10^8^-fach, Zählen 10\u202f000-fach.',
  regler: [
    { id: 'tau', name: 'Lebensdauer *τ*', min: 0.3, max: 6, schritt: 0.1, wert: 2.6, einheit: 'ns' },
    { id: 'menge', name: 'Farbstoffmenge', min: 0.1, max: 10, schritt: 0.1, wert: 1, log: true, format: (v) => `${fest(v, 1)}${sag('-fach', '×')}` },
    { id: 'partner', name: 'FRET-Partner', art: 'wahl', wahl: [['ohne', 'ohne'], ['6', '6 nm'], ['5', '5 nm'], ['4', '4 nm']], wert: 'ohne' },
  ],
  werte: (p, szene) => {
    const { n, tau, gut, sigma } = messung(szene), fret = p.partner !== 'ohne';
    return [
      { name: sag('Lebensdauer', 'Lifetime'), wert: gut ? `${fest(tau, 2)} ± ${fest(sigma, 2)}` : sag('misst noch', 'measuring'), einheit: gut ? 'ns' : '' },
      { name: sag('gezählte Photonen', 'Photons counted'), wert: ganz(n) },
      fret ? { name: sag('FRET-Effizienz', 'FRET efficiency'), wert: gut ? fest(Math.max(0, fretEffizienz(tau, p.tau)) * 100, 0) : sag('misst noch', 'measuring'), einheit: gut ? '%' : '' }
        : { name: sag('Pile-up-Anteil', 'Pile-up fraction'), wert: fest(pileUpAnteil(jePuls(p)) * 100, pileUpAnteil(jePuls(p)) < 0.01 ? 2 : 1), einheit: '%' },
    ];
  },
  rechnung: (p, szene) => {
    const { n, tau, gut, F, sigma } = messung(szene), m = jePuls(p);
    return [
      gut ? `*σ* = *F* · *τ* / √*N* = ${fest(F, 2)} · ${fest(tau, 2)} ns / √${ganz(n)} = ${fest(sigma, 2)} ns` : sag('Für *σ* = *F* · *τ* / √*N* fehlen noch Photonen.', 'Not enough photons yet for *σ* = *F* · *τ* / √*N*.'),
      p.partner !== 'ohne' ? (gut ? `*E* = 1 − ${fest(tau, 2)} ns / ${fest(p.tau, 2)} ns = ${fest(fretEffizienz(tau, p.tau) * 100, 0)} %` : `*E* = 1 / (1 + (${p.partner} nm / ${R0} nm)^6^) = ${fest(uebertrag(p) * 100, 0)} %`)
        : `${sag('Photonen je Puls', 'Photons per pulse')} = ${zahl(m * PULSE, 2)} MHz / ${PULSE} MHz = ${zahl(m * 100, 2)} %`,
    ];
  },
  aufgabe: { text: 'Bringe den Punkt im Phasordiagramm auf den höchsten Punkt des Halbkreises.', geschafft: (p) => Math.abs(tauWahr(p) - T / (2 * Math.PI)) < 0.035, lob: 'Dort ist *τ* = 12,5 ns / 2π = 1,99 ns. Rechts vom Scheitel liegen kürzere Lebensdauern, links längere. Das liest man ganz ohne Kurvenanpassung ab.' },
  demo: [
    { text: 'Ein blauer Puls regt den Farbstoff an und startet die Uhr. Nach zufälliger Wartezeit hält ein Photon sie an.', dauer: 7, p: { tau: 2.6, menge: 1, partner: 'ohne' }, kamera: { hoehe: 42, drehung: 3, breite: 19.8, oben: 5.8 } },
    { text: 'Jede Stoppzeit fällt in ihren Kanal. Aus lauter Zufällen wächst eine glatte Exponentialkurve.', dauer: 6, kamera: { hoehe: 36, drehung: -12, breite: 18.8, oben: 6.8 } },
    { text: 'Zehnmal so viel Farbstoff: Das Histogramm wächst zehnmal so schnell. Seine Form bleibt.', dauer: 7, p: { menge: 10 }, kamera: { hoehe: 36, drehung: -8, breite: 19.8, oben: 6.2 } },
    { text: 'Ein Partner in 5 nm Abstand übernimmt die Hälfte der Anregungen. Die Lebensdauer halbiert sich.', dauer: 7, p: { menge: 3, partner: '5' }, kamera: { hoehe: 38, drehung: 6, breite: 20, oben: 6.8 } },
    { text: 'Der Partner sitzt nur im Zellkern. Dort wird der Farbstoff dunkler, und im Zellbild wechselt die Farbe.', dauer: 7, p: { partner: '4' }, kamera: { hoehe: 44, drehung: 0, breite: 15.5, mitte: 2.6, oben: 8.4 } },
  ],
  kamera: { hoehe: 36, drehung: -4, breite: 20.6, oben: 6 },
  quellen: [
    { titel: 'PicoQuant: Time-Correlated Single Photon Counting, Technical Note', url: 'https://research.ece.ncsu.edu/farfurnik/wp-content/uploads/sites/34/2025/10/technote_tcspc.pdf' },
    { titel: 'Digman u. a. 2008: The phasor approach to fluorescence lifetime imaging analysis', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2157251' },
    { titel: 'FPbase: EGFP', url: 'https://www.fpbase.org/protein/egfp/' },
  ],
  en: {
    titel: 'Fluorescence lifetime',
    text: 'An excited dye molecule waits before it emits light. How long is a matter of chance every time. The mean is fixed: the lifetime *τ*. A laser pulse starts a stopwatch, the first photon stops it. Many of these times build up an exponential curve. It reveals *τ*, whether there is a lot of dye or only a little. What surrounds the molecule, however, does change *τ*.',
    formelText: '*I* photons per time channel, *t* time since the pulse, *τ* lifetime, *σ* its error for *N* photons, *F* figure of merit, 1 at best',
    begriffe: [
      ['Pile-up', 'If two photons follow a pulse, only the first one counts. *τ* then appears too short.'],
      ['FRET', 'Förster resonance energy transfer: a partner a few nanometres away takes over energy, *τ* drops.'],
      ['Phasor', 'Every decay becomes a point. Short *τ* lie on the right, mixtures inside the semicircle.'],
    ],
    grenze: 'Here each pixel has a single *τ*, no background and a perfect clock. Real detectors blur the time, real samples often mix several lifetimes. Only pulses that excite the dye are shown. At 5 nm, the Förster radius *R*_0_, half of the excitations are transferred here.',
    frage: {
      text: 'You dilute the dye to one tenth. What happens to the measured lifetime?',
      antworten: ['It drops, because less light arrives', 'It stays the same, the measurement just takes longer', 'It rises, because the photons arrive less often'],
      warum: '**It stays the same.** Each molecule rolls its own dice for when to emit. Fewer molecules deliver fewer photons per second, but the same waiting times. The histogram grows more slowly and takes on the same shape. Only when dye molecules are packed very densely do they quench each other, and then *τ* drops.',
    },
    abb: 'Each stop time drops into its channel. Cell image: *τ* in false colour, the square marks the spot measured. Slow motion: clock 2 · 10^8^×, counting 10,000×.',
    regler: { tau: { name: 'Lifetime *τ*' }, menge: { name: 'Amount of dye' }, partner: { name: 'FRET partner', wahl: { ohne: 'none' } } },
    aufgabe: { text: 'Move the point in the phasor plot to the highest point of the semicircle.', lob: 'There *τ* = 12.5 ns / 2π = 1.99 ns. Shorter lifetimes lie to the right of the top, longer ones to the left. You read this off without any curve fitting.' },
    demo: [
      'A blue pulse excites the dye and starts the clock. After a random wait, a photon stops it.',
      'Each stop time drops into its channel. Out of pure chance, a smooth exponential curve grows.',
      'Ten times as much dye: the histogram grows ten times as fast. Its shape stays the same.',
      'A partner 5 nm away takes over half of the excitations. The lifetime is halved.',
      'The partner sits only in the nucleus. There the dye gets dimmer, and the colour changes in the cell image.',
    ],
    quellen: ['PicoQuant: Time-Correlated Single Photon Counting, Technical Note', 'Digman et al. 2008: The phasor approach to fluorescence lifetime imaging analysis'],
  },
  szene(k, p) {
    // Vorn auf Höhe Y der Aufbau entlang x: Laser, Farbstoff, Linse, Detektor, Uhr. Dahinter das Histogramm, ganz hinten zwei Karten
    const { t, l, b, THREE } = k, Y = 1.1, Z = 1.6, XL = -7, XD = -3.75, XS = -0.1, XF = 1.45, XP = 2.05, EIN = 470, AUS = 520, ROT = 610;
    const setz = (o, x, y, z) => { o.position.set(x, y, z); return k.zeige(o); };
    /* ---- Aufbau ---- */
    setz(b.laser({ r: 0.55, laenge: 2.4 }), XL, Y, Z); setz(t.quader(1.9, 0.55, 0.8), XL - 1.5, 0.275, Z);
    setz(b.linseAufFuss({ d: 1.8, r1: 2, r2: 2, hoehe: Y }), XS, Y, Z);
    setz(b.filter({ r: 0.55 }), XF, Y, Z); setz(t.quader(0.4, Y - 0.7, 0.7), XF, (Y - 0.7) / 2, Z);
    setz(b.detektor({ r: 0.6, laenge: 2.1 }), XP, Y, Z); setz(t.quader(1.5, 0.5, 0.8), XP + 1.2, 0.25, Z);
    /* Farbstoffe als Proteinfässer, 0,42 Einheiten je Nanometer: Durchmesser 2,4 nm, Höhe 4,2 nm */
    const fass = () => {
      const g = t.gruppe(t.zylinder(0.5, 0.5, 1.76, { glas: true, px: 1.6, alpha: 0.2 })), q = [], n = 11;
      for (let i = 0; i < n; i++) for (const s of i % 2 ? [1, 0, -1] : [-1, 0, 1]) { const w = (i + s * 0.55) / n * Math.PI * 2; q.push([Math.cos(w) * 0.5, s * 0.74, Math.sin(w) * 0.5]); }
      const teller = t.zylinder(0.78, 0.78, 0.1, { glas: true, px: 1.5 }); teller.position.y = 0.1 - Y;
      g.add(teller, t.strich(q, { px: 1.5, alpha: 0.75, geschlossen: true }), t.kugel(0.13, { ton: 0.85, px: 1 })); return g;
    };
    setz(fass(), XD, Y, Z); const partner = setz(fass(), XD, Y, Z), RICHT = [0.8, 0.6], mass = k.zeige(t.pfeil([0, 0, 0], [1, 0, 0], { px: 1.6, spitze: 0.22, doppelt: true }));
    const ort2 = [0, 0, 0];
    /* ---- Lichtwege ---- */
    k.zeige(l.strahl([[XL, Y, Z], [XD, Y, Z]], { nm: EIN, px: 3, alpha: 0.6 }));
    const weg = [[XD, 0.03], [XS, 0.78], [XF, 0.38], [XP, 0.22]]; const em = setz(l.buendel(weg.map(([x, r]) => [x - XD, r]), { nm: AUS, alpha: 0.32 }), XD, Y, Z);
    const puls = k.zeige(l.strahl([[0, 0, 0], [0, 0, 0]], { nm: EIN, px: 8 })), kopf = k.zeige(l.glut(1.5, { nm: EIN }));
    const anreg = setz(l.glut(1.5, { nm: EIN }), XD, Y, Z), blitz = setz(l.glut(2.6, { nm: AUS }), XD, Y, Z), klick = setz(l.glut(1.5, { nm: AUS }), XP, Y, Z), rot = k.zeige(l.glut(2.1, { nm: ROT })), sprung = k.zeige(l.glut(0.8, { nm: EIN }));
    const ph = k.zeige(l.photonen(8, { nm: AUS, px: 15 }));
    /* ---- Uhr: ein Umlauf ist genau eine Pulsperiode ---- */
    const RU = 1.6, XU = 8.15, uhr = setz(t.gruppe(t.zylinder(RU + 0.12, RU + 0.12, 0.42, { achse: 'z' })), XU, 0.95, 2.3); uhr.rotation.x = -0.95; uhr.scale.setScalar(0.84); // klein und rechts vorn: Die Zeitachse bleibt bis 12,5 ns frei
    const krone = t.zylinder(0.2, 0.2, 0.2); krone.position.y = RU + 0.2; const knopf = t.zylinder(0.34, 0.34, 0.18); knopf.position.y = RU + 0.38; const kopfstueck = t.gruppe(krone, knopf); kopfstueck.rotation.z = -0.7; uhr.add(kopfstueck);
    const blattU = l.karte(2 * RU, 2 * RU, maleUhr, { dichte: 100 }); blattU.geometry.dispose(); blattU.geometry = new THREE.CircleGeometry(RU, 56); blattU.position.z = 0.225; uhr.add(blattU);
    const zeiger = (px, r, r2) => { const g = t.gruppe(t.strich([[0, -r2, 0], [0, r, 0]], { px, hand: 0.2 })); g.position.z = 0.27; uhr.add(g); return g; };
    const laeufer = zeiger(1.6, 1.62, 0.4), stopp = zeiger(4.2, 1.18, 0.25), nabe = t.zylinder(0.12, 0.12, 0.12, { achse: 'z', ton: 1, px: 1 }); nabe.position.z = 0.28; uhr.add(nabe);
    const uglut = l.glut(1.3, { nm: AUS }); uglut.position.z = 0.3; stopp.add(uglut); uglut.position.set(0, 1.18, 0.05);
    setz(t.quader(1.35, 0.8, 0.45), XU, 0.4, 1.6);
    /* Kabel: Startsignal vom Laser, Stoppsignal vom Detektor. Der Punkt ist das Signal */
    const kabelA = [[XL - 2.7, 0.9, Z - 0.3], [XL - 2.8, 0.3, 0.4], [-9.1, 0.08, -0.45], [-4, 0.08, -0.5], [1, 0.08, -0.5], [4.4, 0.08, -0.4], [5.9, 0.2, 0.3], [7, 0.8, 1.5]], kabelB = [[XP + 2.2, Y, Z], [XP + 2.7, 0.9, 1.7], [XP + 3.1, 0.55, 1.9], [XP + 3.8, 0.55, 2.05], [6.62, 0.75, 2.15]];
    for (const q of [kabelA, kabelB]) { const glatt = new THREE.CatmullRomCurve3(q.map((o) => new THREE.Vector3(...o)), false, 'centripetal').getPoints(q.length * 6).map((o) => o.toArray()); q.splice(0, q.length, ...glatt); k.zeige(t.strich(q, { px: 2.2, hand: 0.4 })); }
    const signalA = k.zeige(t.kugel(0.13, { ton: 1, px: 1 })), signalB = k.zeige(t.kugel(0.13, { ton: 1, px: 1 }));

    /* ---- Histogramm ---- */
    const X0 = -8.75, B = 17.5, HH = 5.4, ZH = -2.05, TIEF = 0.66, YH = 0.14, dx = B / KANAELE, xt = (ns) => X0 + ns / T * B, REGEN = 90;
    setz(t.quader(B + 0.7, YH, TIEF + 0.35), X0 + B / 2, YH / 2, ZH);
    const skala = setz(l.karte(B + 0.7, 0.95, (g, W, H, stil) => {
      const e = W / (B + 0.7), x = (ns) => (0.35 + ns / T * B) * e; g.lineWidth = 3; g.font = `${H * 0.52}px "STIX Buch", serif`; g.textAlign = 'center';
      for (let i = 0; i <= 25; i++) { const gross = i % 5 === 0; g.beginPath(); g.moveTo(x(i / 2), 0); g.lineTo(x(i / 2), H * (gross ? 0.3 : 0.16)); g.stroke(); if (gross) g.fillText(i ? `${fest(i / 2, i % 2 ? 1 : 0)} ns` : '0', klemm(x(i / 2), H * 0.35, W - H), H * 0.8); }
    }), X0 + B / 2, 0.24, ZH + TIEF / 2 + 0.62); skala.rotation.x = -1.1;
    // Fallhöhe des Regens: links hoch, rechts vor den Karten so niedrig, dass kein Photon wie ein Messpunkt im Phasor aussieht
    const fall = (x, oben) => mische(2.6, klemm(1.2 - oben, 0.45, 1.1), klemm((x + 4.2) / 1.6, 0, 1));
    const turm = tuerme(THREE, l, KANAELE, AUS); k.zeige(turm.m); const tropf = k.zeige(l.photonen(REGEN, { nm: AUS, px: 7 }));
    const kurve = k.zeige(t.strich(Array.from({ length: 61 }, () => [0, 0, 0]), { px: 3, hand: 0.3 })), kurveD = k.zeige(t.strich(Array.from({ length: 61 }, () => [0, 0, 0]), { px: 1.8, hand: 0.3, strich: 0.4 }));
    const fahne = k.zeige(t.striche([[[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]], [[0, 0, 0], [0, 0, 0]]], { px: 2.4, hand: 0.2 }));

    /* ---- Karten: Lebensdauerbild und Phasor ---- */
    const KB = 5.95, KH = 4.1, karte = (x, f) => { const m = l.karte(KB, KH, f), q = t.quader(KB + 0.1, KH + 0.1, 0.1); q.position.z = -0.08; const g = t.gruppe(q, m); g.rotation.x = -0.6; setz(g, x, 2.4, -4.15); return { m, g }; };
    const bild = karte(0.55, maleRahmen), NX = 62, NY = 48, schirm = l.schirm(4.13, 3.2, { nx: NX, ny: NY, glatt: false }); schirm.position.set(-0.68, -0.3, 0.03); bild.g.add(schirm);
    const phas = karte(6.8, (g, W, H, stil) => malePhasor(g, W, H, stil, p)), punkt = t.kugel(0.1, { ton: 1, px: 1 }), pglut = l.glut(1.1, { nm: AUS }), hof = t.kreis(1, { px: 1.6, hand: 0.2, achse: 'z' }), phOrt = (g, s) => [(PH.x + g * PH.d - 0.5) * KB, (0.5 - PH.y) * KH + s * PH.d * KB, 0.12];
    phas.g.add(punkt, pglut, hof);
    const rz = zufall(41), gauss = () => Math.sqrt(-2 * Math.log(1 - rz())) * Math.cos(6.2832 * rz()), zellen = Array.from({ length: NX * NY }, (_, q) => ({ ...zellbild(((q % NX) + 0.5) / NX * 2 - 1, (Math.floor(q / NX) + 0.5) / NY * 2 - 1), a: gauss(), c: gauss() }));

    /* ---- Zählwerk ---- */
    const zahlen = new Float64Array(KANAELE), regen = Array.from({ length: REGEN }, () => ({ an: false, i: 0, s: 0, ns: 0 }));
    let rnd = zufall(91), N = 0, summe = 0, cosS = 0, sinS = 0, rest = 0, S = 10, q = 1, Sd = 10, zuletzt = 0, takte = 0, bildN = 0, gezaehlt = -1;
    /** Eine Stoppzeit: das früheste von einem oder mehreren Photonen nach demselben Puls, gemessen ab dem letzten Puls */
    const stoppzeit = (tau, m) => {
      const u = rnd(); let f = ankunftszeit(tau, rnd) % T, w = m * Math.exp(-m) / -Math.expm1(-m), c = w;
      for (let j = 2; u > c && j < 9; j++) { w *= m / j; c += w; f = Math.min(f, ankunftszeit(tau, rnd) % T); }
      return f;
    };
    const zaehle = (ns) => { zahlen[Math.min(KANAELE - 1, Math.floor(ns / BREIT))]++; N++; summe += ns; cosS += Math.cos(2 * Math.PI * ns / T); sinS += Math.sin(2 * Math.PI * ns / T); };
    const stand = () => ({ n: N, tau: N ? lebensdauerAusMittel(summe / N, T) : Infinity });
    const erwartet = () => Math.max(N, 60);
    /** Skala in Stufen: so viele Photonen passen auf die volle Höhe S, ein Baustein steht für q davon */
    const stufe = () => {
      const c = erwartet() * kanalAnteil(BREIT / 2, tauWahr(p)) * 1.08 + 1;
      for (let z = 1; ; z *= 10) for (const [a, w] of [[10, 1], [12, 1], [15, 1], [20, 2], [24, 2], [30, 2], [40, 4], [50, 5], [60, 5], [80, 5]]) if (a * z >= c) { S = a * z; q = w * z; return; }
    };
    const zeichneHistogramm = () => {
      const h = HH / Sd, z0 = ZH - TIEF / 2, z1 = ZH + TIEF / 2, tau = tauWahr(p), n = erwartet();
      for (let i = 0; i < KANAELE; i++) turm.kasten(i, X0 + i * dx, X0 + (i + 0.94) * dx, YH, YH + zahlen[i] * h, z0, z1, zahlen[i] / q, 0.68);
      regen.forEach((r, j) => { if (!r.an) return tropf.setze(j, 0, 0, 0, { a: 0 }); const x = X0 + (r.i + 0.47) * dx, oben = YH + zahlen[r.i] * h; tropf.setze(j, x, oben + fall(x, oben) * (1 - r.s * r.s), ZH, { a: Math.min(1, r.s * 4) }); });
      tropf.fertig(); turm.fertig();
      const linie = (tt, nn) => Array.from({ length: 61 }, (_, i) => { const ns = BREIT / 2 + (T - BREIT) * (i / 60) ** 1.6; return [xt(ns), YH + nn * kanalAnteil(ns, tt) * h, z1 + 0.04]; });
      kurve.setze(linie(tau, n)); kurveD.visible = p.partner !== 'ohne'; if (kurveD.visible) kurveD.setze(linie(p.tau, n * kanalAnteil(BREIT / 2, tau) / kanalAnteil(BREIT / 2, p.tau)));
      // Fahne bei der geschätzten Lebensdauer, Klammer: eine Standardabweichung nach links und rechts
      const m = messung({ stand }); fahne.visible = m.gut; if (!m.gut) return;
      const x = xt(Math.min(m.tau, T)), a = xt(klemm(m.tau - m.sigma, 0, T)), e = xt(klemm(m.tau + m.sigma, 0, T)), zv = z1 + 0.08, yk = YH + n * kanalAnteil(Math.max(m.tau, BREIT / 2), tau) * h, yb = YH + 0.3;
      fahne.setze([[[x, YH, zv], [x, yk + 0.75, zv]], [[a, yb, zv], [e, yb, zv]], [[a, yb - 0.13, zv], [a, yb + 0.13, zv]], [[e, yb - 0.13, zv], [e, yb + 0.13, zv]]]); schildOrt[0] = x; schildOrt[1] = YH; schildOrt[2] = zv; // Schild am Fuß der Fahne, neben der Fehlerklammer
    };
    const maleZellen = () => {
      // Der Messpunkt liegt im Kern. Ohne Partner kommen von gleich viel Farbstoff mehr Photonen, N0
      bildN = N; const tk = tauWahr(p), F = [guete(p.tau), guete(tk)], N0 = N / (1 - uebertrag(p)), cx = 25, cy = 26;
      schirm.maleRGB((u, v, i, j) => {
        const z = zellen[j * NX + i], d = Math.max(Math.abs(i - cx), Math.abs(j - cy)); if (d === 3) return [1, 1, 1];
        const c = (z.kern ? N : N0) * z.i, n = Math.max(0, c + Math.sqrt(c) * z.c); if (n < 0.5) return [0, 0, 0];
        const f = lebensfarbe(Math.max(0.02, (z.kern ? tk : p.tau) * (1 + F[z.kern ? 1 : 0] * z.a / Math.sqrt(Math.max(c, 1))))), h = Math.min(1, n / (N0 + 25)) ** 0.4; return f.map((x) => x * h);
      });
    };
    const phasorPunkt = () => { const n = Math.max(N, 1), g = N ? cosS / n : 1, s = N ? sinS / n : 0, r = Math.sqrt(Math.max(0, 1 - g * g - s * s) / 2 / n) * PH.d * KB; for (const o of [punkt, pglut, hof]) o.position.set(...phOrt(g, s)); hof.scale.setScalar(Math.max(2 * r, 0.12)); };
    const lege = () => { const r = regen.find((x) => !x.an), ns = stoppzeit(tauWahr(p), jePuls(p)); if (!r) return zaehle(ns); r.an = true; r.s = 0; r.ns = ns; r.i = Math.min(KANAELE - 1, Math.floor(ns / BREIT)); return r; };

    /* ---- Schilder ---- */
    // Griff an der Spitze der Fahne, mit Partner auf der gestrichelten Kurve des Farbstoffs ohne Partner
    const griffOrt = () => [xt(p.tau), YH + erwartet() * kanalAnteil(BREIT / 2, tauWahr(p)) * Math.exp((BREIT / 2 - p.tau) / p.tau) * HH / Sd + (p.partner === 'ohne' ? 0.75 : 0), ZH + TIEF / 2 + 0.08];
    const schildOrt = [xt(p.tau), 3, ZH];
    const sch = {
      f: k.schild(sag('Farbstoff', 'Dye'), [XD - 0.3, Y - 0.5, Z + 0.4], { dx: -20, dy: 44 }), p: k.schild('Partner', () => [ort2[0] + 0.7, 0.4, ort2[2]], { dx: 72, dy: 6 }), d: k.schild(sag('Detektor', 'Detector'), [XP + 1.3, Y - 0.3, Z + 0.6], { dx: 6, dy: 42, handy: false }), l: k.schild(sag('Pulslaser', 'Pulsed laser'), [XL - 1.6, Y - 0.3, Z + 0.6], { dx: -4, dy: 38, handy: false }),
      u: k.schild(sag('Stoppuhr', 'Stopwatch'), [XU - 1.1, 0.1, 2.9], { dx: -34, dy: k.handy ? 2 : 10, linie: false }), b: k.schild('', () => [X0 + dx, YH + Math.max(zahlen[0], zahlen[1], zahlen[2]) * HH / Sd + 0.1, ZH - 0.3], { dx: 34, dy: k.handy ? -72 : -36 }), t: k.schild('*τ*', () => schildOrt, { dx: k.handy ? 48 : 64, dy: -9, linie: false }), o: k.schild(sag('ohne Partner', 'without partner'), () => griffOrt(), { dx: -2, dy: -56, handy: false }),
    };
    k.griff('tau', () => griffOrt(), { richtung: [1, 0, 0], proEinheit: T / B });
    const beschrifte = () => { sch.b.text = sag(`1 Baustein = ${ganz(q)} Photon${q > 1 ? 'en' : ''}`, `1 block = ${ganz(q)} photon${q > 1 ? 's' : ''}`); const m = messung({ stand }); sch.o.sichtbar = sch.p.sichtbar = p.partner !== 'ohne'; sch.d.sichtbar = sch.u.sichtbar = !sch.o.sichtbar; sch.t.sichtbar = m.gut; sch.t.text = `*τ* = ${fest(m.tau, 2)} ns`; };

    const aufWeg = (q, s) => { let L = 0; const d = q.slice(1).map((v, i) => { const w = Math.hypot(v[0] - q[i][0], v[1] - q[i][1], v[2] - q[i][2]); L += w; return w; }); let r = klemm(s, 0, 1) * L; for (let i = 0; i < d.length; i++) { if (r <= d[i] || i === d.length - 1) { const f = r / d[i]; return q[i].map((v, a) => mische(v, q[i + 1][a], f)); } r -= d[i]; } return q[0]; };
    /* Ein Durchgang in Zeitlupe, ganz aus der Zeit berechnet. n zählt die Pulse */
    const FLUG = 0.4, LAUF = 0.5, PER = T * NS, plan = new Map();
    const durchgang = (n) => { if (!plan.has(n)) { const r = zufall(296 + n), e = -Math.log(1 - r()); plan.set(n, { e, u: r(), rho: Math.sqrt(r()), w: r() * 6.283, v: r() }); if (plan.size > 40) plan.delete(plan.keys().next().value); } return plan.get(n); };

    return {
      laufend: true, stand,
      neu(p, id) {
        // Neue Messung: Zähler auf null, dann sofort die Photonen der ersten drei Sekunden, damit die Form gleich zu sehen ist
        const E = uebertrag(p), tau = tauWahr(p), m = jePuls(p), rate = TAKT * p.menge * (1 - E);
        rnd = zufall(91); zahlen.fill(0); N = summe = cosS = sinS = rest = 0; for (let i = 0; i < Math.round(rate * 3); i++) zaehle(stoppzeit(tau, m));
        regen.forEach((r) => { r.an = false; }); const n = Math.min(REGEN, Math.round(rate * 0.55)); for (let i = 0; i < n; i++) lege().s = (i + 0.5) / n;
        stufe(); if (id === null) Sd = S;
        const r = p.partner === 'ohne' ? 0 : abstand(p) * 0.42; partner.visible = mass.visible = r > 0; ort2[0] = XD + RICHT[0] * r; ort2[1] = Y; ort2[2] = Z + RICHT[1] * r; partner.position.set(...ort2); rot.position.set(...ort2);
        if (r) mass.setze([XD, Y + 1.25, Z], [ort2[0], Y + 1.25, ort2[2]]);
        sch.p.text = r ? `Partner, ${p.partner} nm` : 'Partner'; em.alpha = klemm(0.32 * (p.menge * (1 - E)) ** 0.4, 0.1, 0.8);
        zeichneHistogramm(); maleZellen(); phasorPunkt(); beschrifte(); phas.m.neu();
      },
      bild(zeit, dt, p) {
        /* Zählen, 10 000-fach verlangsamt */
        const E = uebertrag(p), tau = tauWahr(p); rest += dt * TAKT * p.menge * (1 - E);
        for (const r of regen) if (r.an && (r.s += dt / 0.55) >= 1) { r.an = false; zaehle(r.ns); }
        while (rest >= 1) { rest--; lege(); }
        stufe(); Sd += (S - Sd) * Math.min(1, dt * 5); zeichneHistogramm();
        takte += dt; if (takte > 0.25) { takte = 0; beschrifte(); phasorPunkt(); if (N > bildN * 1.12) maleZellen(); }

        /* Einzelne Photonen, 200 Millionen Mal verlangsamt */
        const jetzt = Math.floor(zeit / PER), glueh = { an: 0, bl: 0, kl: 0, ro: 0, sp: 0, uh: 0 }; let sA = null, sB = null, letzter = -1, stoppNs = 0; puls.visible = kopf.visible = false; let i = 0;
        for (let n = Math.max(0, jetzt - 6); n <= jetzt; n++) {
          const d = durchgang(n), a = zeit - n * PER, ns = d.e * tau, tEm = FLUG + ns * NS, fret = d.u < E, ziel = d.v < 0.22, c = a - tEm;
          if (a < FLUG) { const x = mische(XL, XD, a / FLUG); puls.visible = kopf.visible = true; puls.setze([[Math.max(XL, x - 0.8), Y, Z], [x, Y, Z]]); kopf.position.set(x, Y, Z); }
          if (a < FLUG + LAUF) sA = aufWeg(kabelA, a / (FLUG + LAUF));
          if (a >= FLUG && c < 0) glueh.an = Math.max(glueh.an, 0.62 + 0.38 * Math.exp(-(a - FLUG) * 5));
          if (c >= 0 && !fret) {
            glueh.bl = Math.max(glueh.bl, Math.exp(-c * 6));
            if (c < 0.38) { const x = mische(XD, XP, c / 0.38), r = weg.reduce((v, [wx, wr], j) => (j && x >= weg[j - 1][0] && x <= wx ? mische(weg[j - 1][1], wr, (x - weg[j - 1][0]) / (wx - weg[j - 1][0])) : v), 0) * 0.85 * d.rho; ph.setze(i++, x, Y + Math.cos(d.w) * r, Z + Math.sin(d.w) * r, { nm: AUS }); }
            else { glueh.kl = Math.max(glueh.kl, Math.exp(-(c - 0.38) * 6)); if (c < LAUF) sB = aufWeg(kabelB, (c - 0.38) / 0.12); }
            const h = c - LAUF; if (h >= 0 && n * PER + tEm > letzter) { letzter = n * PER + tEm; stoppNs = ns % T; glueh.uh = Math.max(0.35, Math.exp(-h * 2)); }
            // Der Baustein dieser Messung fliegt von der Uhr zu seinem Kanal
            if (h >= 0 && h < 0.75) { const s = h / 0.75, kn = Math.min(KANAELE - 1, Math.floor((ns % T) / BREIT)), ex = X0 + (kn + 0.5) * dx, ey = YH + zahlen[kn] * HH / Sd; ph.setze(i++, mische(XU, ex, s), mische(1.4, ey, s) + 4 * s * (1 - s), mische(1.8, ZH, s), { nm: AUS, gr: 17 }); }
            if (h >= 0.75 && n > gezaehlt) { gezaehlt = n; if (h < 1.2 && dt) zaehle(ns % T); }
          }
          if (c >= 0 && fret) {
            // Die Anregung springt zum Partner. Er leuchtet rot, und das nur in etwa jedem fünften Fall
            if (c < 0.22) { glueh.sp = 1; sprung.position.set(...[XD, Y, Z].map((v, j) => mische(v, ort2[j], c / 0.22))); }
            else { glueh.ro = Math.max(glueh.ro, (ziel ? 1 : 0.5) * Math.exp(-(c - 0.22) * 4)); if (ziel && c < 1.4) { const w = (c - 0.22) * 6, f = d.w; ph.setze(i++, ort2[0] + Math.cos(f) * w * 0.8, ort2[1] + Math.abs(Math.sin(f)) * w * 0.7, ort2[2] + 0.3 * w, { nm: ROT, a: 1 - (c - 0.22) / 1.2 }); } }
          }
        }
        for (; i < ph.anzahl; i++) ph.setze(i, 0, 0, 0, { a: 0 }); ph.fertig();
        anreg.alpha = glueh.an; blitz.alpha = glueh.bl; klick.alpha = glueh.kl; rot.alpha = glueh.ro; sprung.alpha = glueh.sp; uglut.alpha = glueh.uh;
        signalA.visible = !!sA; if (sA) signalA.position.set(...sA); signalB.visible = !!sB; if (sB) signalB.position.set(...sB);
        laeufer.rotation.z = -2 * Math.PI * (((zeit - FLUG - LAUF) / PER % 1 + 1) % 1); stopp.rotation.z = -2 * Math.PI * stoppNs / T;
      },
    };
  },
};

/** Türme aus Bausteinen in einem einzigen Netz. Der Stoff ist der des Lichtgebirges: Farbe aus nm, Tuschelinien an jeder vollen Zahl der uv-Koordinate */
function tuerme(THREE, l, n, nm) {
  const m = l.gebirge(1, 1, 1, { nx: 1, nz: 1, nm }), geo = new THREE.BufferGeometry(), F = 16, pos = new Float32Array(n * F * 3), nor = new Float32Array(n * F * 3), uv = new Float32Array(n * F * 2), wert = new Float32Array(n * F), idx = [];
  const SEITEN = [[0, 0, 1], [0, 1, 0], [1, 0, 0], [-1, 0, 0]], TON = [0.72, 1, 0.42, 0.42];
  for (let i = 0; i < n; i++) for (let s = 0; s < 4; s++) { const a = i * F + s * 4; idx.push(a, a + 1, a + 2, a, a + 2, a + 3); for (let j = 0; j < 4; j++) nor.set(SEITEN[s], (a + j) * 3); }
  for (const [name, feld, teile] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['aW', wert, 1]]) geo.setAttribute(name, new THREE.BufferAttribute(feld, teile));
  geo.setIndex(idx); m.geometry.dispose(); m.geometry = geo; m.material.uniforms.uLinien.value.set(1, 1); m.frustumCulled = false;
  const ecke = (e, x, y, z, u, v, w) => { pos[e * 3] = x; pos[e * 3 + 1] = y; pos[e * 3 + 2] = z; uv[e * 2] = u; uv[e * 2 + 1] = v; wert[e] = w; };
  return {
    m,
    /** Kasten i von (x0, y0, z0) bis (x1, y1, z1), aus v Bausteinen, Leuchtkraft w */
    kasten(i, x0, x1, y0, y1, z0, z1, v, w) {
      const e = i * F, W = TON.map((f) => f * w); if (y1 <= y0) x1 = x0;
      ecke(e, x0, y0, z1, 0, 0, W[0]); ecke(e + 1, x1, y0, z1, 1, 0, W[0]); ecke(e + 2, x1, y1, z1, 1, v, W[0]); ecke(e + 3, x0, y1, z1, 0, v, W[0]);
      const o = W[1] * klemm((y1 - y0) / 0.2, 0.25, 1); ecke(e + 4, x0, y1, z1, 0, 0, o); ecke(e + 5, x1, y1, z1, 1, 0, o); ecke(e + 6, x1, y1, z0, 1, 1, o); ecke(e + 7, x0, y1, z0, 0, 1, o);
      ecke(e + 8, x1, y0, z1, 0, 0, W[2]); ecke(e + 9, x1, y0, z0, 1, 0, W[2]); ecke(e + 10, x1, y1, z0, 1, v, W[2]); ecke(e + 11, x1, y1, z1, 0, v, W[2]);
      ecke(e + 12, x0, y0, z0, 0, 0, W[3]); ecke(e + 13, x0, y0, z1, 1, 0, W[3]); ecke(e + 14, x0, y1, z1, 1, v, W[3]); ecke(e + 15, x0, y1, z0, 0, v, W[3]);
    },
    fertig() { for (const a of ['position', 'uv', 'aW']) geo.attributes[a].needsUpdate = true; },
  };
}

/** Zelle mit Kern und dunkler Nachbarzelle: Helligkeit i (Kern = 1) und ob dort der Partner sitzt. u, v von -1 bis 1 */
function zellbild(u, v) {
  const x = u * 1.29, y = v, form = (cx, cy, r, s) => { const w = Math.atan2(y - cy, x - cx); return Math.hypot((x - cx) / 1.12, y - cy) / (r * (1 + 0.12 * Math.sin(2 * w + s) + 0.07 * Math.sin(3 * w + 2 * s) + 0.04 * Math.sin(7 * w + s))); }, weich = (d, s) => 1 / (1 + Math.exp((d - 1) * s));
  const kern = Math.hypot((x + 0.22) / 0.4, (y - 0.06) / 0.34), leib = form(-0.16, 0, 0.8, 1.1), nachbar = form(1.22, -0.78, 0.62, 2.4), fleck = (l) => l.reduce((s, [a, c, r]) => s + Math.exp(-((x - a) ** 2 + (y - c) ** 2) / (r * r)), 0);
  if (kern < 1) return { i: Math.max(0.4, 1 - 0.55 * fleck([[-0.34, 0.14, 0.09], [-0.08, -0.04, 0.1]])), kern: true };
  const korn = 0.9 + 0.16 * Math.sin(x * 17 + 3 * Math.sin(y * 9)) * Math.sin(y * 19 + 2);
  return { i: Math.max(0.36 * korn * weich(leib, 26) * (1 - 0.75 * Math.min(1, fleck([[0.42, 0.24, 0.1], [0.36, -0.3, 0.08], [-0.72, -0.2, 0.09], [0.1, 0.55, 0.08]]))), 0.14 * weich(nachbar, 26), 0), kern: false };
}

/* ---------- Karten ---------- */
const PH = { x: 0.12, y: 0.82, d: 0.74 }; // Phasorebene auf der Karte: Ursprung (Anteile der Breite und Höhe) und Länge der Einheit (Anteil der Breite)
const schrift = (g, px, kursiv) => { g.font = `${kursiv ? 'italic ' : ''}${px}px "STIX Buch", serif`; };
function maleUhr(g, W, H, stil) {
  const r = W / 2; g.save(); g.translate(r, r); g.strokeStyle = g.fillStyle = stil.tusche; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, r - 4, 0, 7); g.stroke();
  schrift(g, W * 0.12); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 25; i++) { const w = i / 25 * 2 * Math.PI, c = Math.sin(w), s = -Math.cos(w), gross = i % 5 === 0, a = r * (gross ? 0.8 : 0.88); g.lineWidth = gross ? 6 : 2.5; g.beginPath(); g.moveTo(c * a, s * a); g.lineTo(c * r * 0.96, s * r * 0.96); g.stroke(); if (gross) g.fillText(i ? fest(i / 2, i % 2 ? 1 : 0) : '0', c * r * 0.62, s * r * 0.62); }
  schrift(g, W * 0.1, true); g.fillText('ns', 0, r * 0.3); g.restore();
}
function maleRahmen(g, W, H, stil) {
  const px = W / 15.5; g.fillStyle = stil.tusche; schrift(g, px); g.textAlign = 'left'; g.fillText(sag('Zellbild, Farbe = Lebensdauer', 'Cell image, colour = lifetime'), W * 0.043, px * 1.3);
  // Farbleiste 0 bis 6 ns
  const x = W * 0.79, b = W * 0.05, o = H * 0.21, u = H * 0.957; for (let y = o; y < u; y += 2) { const f = lebensfarbe((u - y) / (u - o) * 6); g.fillStyle = `rgb(${f.map((v) => Math.round(v * 255)).join(',')})`; g.fillRect(x, y, b, 2.5); }
  g.fillStyle = g.strokeStyle = stil.tusche; g.lineWidth = 2.5; g.strokeRect(x, o, b, u - o);
  for (const ns of [0, 2, 4, 6]) { const y = u - (u - o) * ns / 6; g.beginPath(); g.moveTo(x + b, y); g.lineTo(x + b * 1.4, y); g.stroke(); g.fillText(ns === 6 ? '6 ns' : String(ns), x + b * 1.6, klemm(y + px * 0.33, o + px * 0.6, u)); }
}
function malePhasor(g, W, H, stil, p) {
  const px = W / 15.5, x = (a) => (PH.x + a * PH.d) * W, y = (s) => PH.y * H - s * PH.d * W, r = 0.5 * PH.d * W; g.fillStyle = g.strokeStyle = stil.tusche; schrift(g, px); g.textAlign = 'left'; g.fillText('Phasor', W * 0.043, px * 1.3);
  g.lineWidth = 3; g.beginPath(); g.moveTo(x(0), y(0.56)); g.lineTo(x(0), y(0)); g.lineTo(x(1.08), y(0)); g.stroke();
  g.textAlign = 'center'; for (const [a, s] of [[0, '0'], [0.5, fest(0.5, 1)], [1, '1']]) { g.beginPath(); g.moveTo(x(a), y(0)); g.lineTo(x(a), y(0) + 9); g.stroke(); g.fillText(s, x(a), y(0) + px * 1.25); }
  schrift(g, px * 1.1, true); g.fillText('g', x(0.75), y(0) + px * 1.2); g.fillText('s', x(0) - px * 0.75, y(0.47)); schrift(g, px * 0.95);
  g.lineWidth = 5; g.beginPath(); g.arc(x(0.5), y(0), r, Math.PI, 2 * Math.PI); g.stroke();
  for (const ns of [0.5, 1, 2, 3, 4, 6]) { const f = phasor(ns, PULSE), cx = x(f.g), cy = y(f.s), nx = (f.g - 0.5) * 2, ny = f.s * 2; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - nx * 9, cy + ny * 9); g.lineTo(cx + nx * 9, cy - ny * 9); g.stroke(); g.fillText(ns === 0.5 ? `${fest(ns, 1)} ns` : String(ns), cx + nx * px * (ns === 0.5 ? 1.75 : 1.05), cy - ny * px * 0.95 + px * 0.33); }
  schrift(g, px * 0.95, true); g.fillText(sag('lang', 'long'), x(0.2), y(0.05)); g.fillText(sag('kurz', 'short'), x(0.8), y(0.05));
  // Offener Kreis: Farbstoff ohne Partner
  if (p.partner !== 'ohne') { const f = phasor(p.tau, PULSE); g.fillStyle = stil.papier; g.lineWidth = 4; g.beginPath(); g.arc(x(f.g), y(f.s), px * 0.36, 0, 7); g.fill(); g.stroke(); }
}
