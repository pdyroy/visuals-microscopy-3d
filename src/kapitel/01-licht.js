// Licht: Unterwegs eine Welle, beim Ankommen einzelne Photonen
import { photonEV, photonJ, photonenRate, zahl, fest, klemm, mische } from '../physik.js';
import { sag } from '../sprache.js';

// Der Regler lp ist der Zehnerlogarithmus der Leistung in Watt. Gerechnet wird mit genau den zwei Stellen, die er anzeigt
const leistung = (lp) => Number((10 ** lp).toPrecision(2)), rate = (p) => photonenRate(leistung(p.lp) * 1000, p.nm);
const VORSILBE = [[-18, 'a'], [-15, 'f'], [-12, 'p'], [-9, 'n'], [-6, 'µ'], [-3, 'm'], [0, ''], [3, 'k']];
/** Zahl mit passender Vorsilbe als [Wert, Einheit] */
function vorsilbe(x, einheit, stellen = 2) {
  const e = Math.log10(x) + 1e-9, [z, v] = [...VORSILBE].reverse().find(([q]) => e >= q) || VORSILBE[0];
  return [zahl(Number((x / 10 ** z).toPrecision(stellen)), stellen), v + einheit];
}
const watt = (lp) => vorsilbe(leistung(lp), 'W').join(' ');
const NM = 200, FENSTER = 0.1, BINS = 50; // 1 cm = 200 nm; ein Balken des Schreibers = 0,1 s

export default {
  id: 'licht', titel: 'Welle und Photon',
  text: 'Licht breitet sich als Welle aus: Ein elektrisches und ein magnetisches Feld schwingen quer zur Laufrichtung. Seine Energie gibt es aber nur in ganzen Portionen ab, den Photonen. Wie groß eine Portion ist, legt allein die Wellenlänge fest. Blaue Photonen tragen mehr Energie als rote. Die Leistung sagt nur noch, wie viele davon pro Sekunde ankommen.',
  formel: '*E* = *h* · *f* = *h* · *c* / *λ*',
  formelText: '*E* Energie eines Photons, *h* Planck-Konstante, *f* Frequenz, *c* Lichtgeschwindigkeit, *λ* Wellenlänge im Vakuum',
  begriffe: [
    ['Photon', 'Kleinste Portion Licht. Ein Detektor nimmt sie ganz auf oder gar nicht.'],
    ['Elektronenvolt', 'Energie, die ein Elektron beim Durchlaufen von 1 Volt gewinnt: 1\u00a0eV = 1,602\u00a0·\u00a010^−19^\u00a0J.'],
    ['Schrotrauschen', 'Photonen treffen zufällig ein. Bei *N* Klicks schwankt die Zahl um √*N*.'],
  ],
  grenze: 'Kein Photon ist ein Stück dieser Kurve. Die Welle sagt, wie wahrscheinlich es wo ankommt. In Glas schrumpft *λ*, die Energie bleibt gleich. Echte Detektoren verpassen Photonen und klicken auch im Dunkeln. Unsichtbares ist in Ersatzfarbe gezeichnet.',
  frage: {
    text: 'Ein blauer Strahl (470 nm) und ein roter (650 nm) haben beide 1 mW. Welcher bringt mehr Photonen pro Sekunde?',
    antworten: [{ t: 'Der rote', richtig: true }, { t: 'Der blaue' }, { t: 'Beide gleich viele, die Leistung ist ja gleich' }],
    warum: '**Der rote.** Ein Milliwatt ist ein Tausendstel Joule pro Sekunde, egal in welcher Farbe. Ein blaues Photon trägt 2,64 eV, ein rotes nur 1,91 eV. Für dieselbe Leistung braucht es im Roten also 1,38-mal so viele. Dafür kann ein einzelnes blaues Photon Farbstoffe anregen, für die ein rotes zu schwach ist.',
  },
  abb: 'Die Welle, 50 000-fach vergrößert und in extremer Zeitlupe, ihre Höhe nur angedeutet. Die Klicks laufen in Echtzeit. Zieh die Marke im Spektrum.',
  regler: [
    { id: 'nm', name: 'Wellenlänge *λ*', min: 380, max: 1000, schritt: 1, wert: 532, art: 'spektrum', format: (v) => `${Math.round(v)} nm` },
    { id: 'lp', name: 'Leistung *P*', min: -18, max: -3, schritt: 0.1, wert: -17.5, format: watt },
  ],
  werte: (p) => { const [w, e] = vorsilbe(1 / rate(p), 's', 3); return [
    { name: sag('je Photon', 'Per photon'), wert: fest(photonEV(p.nm), 2), einheit: 'eV' },
    { name: sag('Photonen pro s', 'Photons per s'), wert: zahl(rate(p), 3) },
    { name: sag('mittlere Wartezeit', 'Mean waiting time'), wert: w, einheit: e },
  ]; },
  rechnung: (p) => [
    `*E* = ${sag('1239,8', '1239.8')} eV nm / ${Math.round(p.nm)} nm = ${fest(photonEV(p.nm), 3)} eV = ${zahl(photonJ(p.nm), 4)} J`,
    `*P* / *E* = ${watt(p.lp)} / ${zahl(photonJ(p.nm), 4)} J = ${zahl(rate(p), 3)} ${sag('pro s', 'per s')}`,
  ],
  aufgabe: {
    text: 'Stelle unsichtbares Infrarotlicht ein, das den Detektor etwa 100-mal pro Sekunde klicken lässt.',
    geschafft: (p) => p.nm > 780 && rate(p) > 80 && rate(p) < 125,
    lob: 'Rund 20 aW genügen. Kein Auge sieht dieses Infrarot, der Detektor zählt es trotzdem. In Kapitel 16 regt es Farbstoffe an, immer zu zweit.',
  },
  demo: [
    { text: 'Ein Laser mit 3,2 Attowatt (aW). Unterwegs ist sein Licht eine Welle, am Detektor klickt es rund neunmal pro Sekunde.', dauer: 6, p: { nm: 532, lp: -17.5 } },
    { text: 'Kürzere Wellenlänge: Die Welle rückt zusammen, jedes Photon trägt mehr Energie.', dauer: 6, p: { nm: 400 }, kamera: { hoehe: 34, drehung: -4 } },
    { text: 'Über etwa 780 nm sieht das Auge nichts mehr. Der Detektor klickt weiter, mit kleineren Portionen.', dauer: 6, p: { nm: 920 }, kamera: { hoehe: 24, drehung: -22 } },
    { text: 'Mehr Leistung bei gleicher Farbe: Aus einzelnen Klicks wird ein glatter Strom. Die Portion bleibt gleich groß.', dauer: 7, p: { nm: 532, lp: -9 }, kamera: { hoehe: 26, drehung: -10 } },
  ],
  kamera: { hoehe: 27, drehung: -10, breite: 20.5, oben: 9 },
  quellen: [
    { titel: 'NIST: Conversion factors for energy equivalents (CODATA 2022)', url: 'https://pml.nist.gov/cuu/pdf/factors_2022.pdf' },
    { titel: 'CIE e-ILV 17-21-003: visible radiation', url: 'https://cie.co.at/eilvterm/17-21-003' },
  ],
  en: {
    titel: 'Wave and photon',
    text: 'Light travels as a wave: an electric and a magnetic field oscillate at right angles to the direction of travel. But it hands over its energy only in whole packets, the photons. The wavelength alone sets the size of a packet. Blue photons carry more energy than red ones. The power then only tells you how many of them arrive per second.',
    formelText: '*E* energy of one photon, *h* Planck constant, *f* frequency, *c* speed of light, *λ* wavelength in vacuum',
    begriffe: [
      ['Photon', 'The smallest packet of light. A detector absorbs all of it or none.'],
      ['Electronvolt', 'Energy an electron gains when it crosses 1 volt: 1\u00a0eV = 1.602\u00a0·\u00a010^−19^\u00a0J.'],
      ['Shot noise', 'Photons arrive at random. With *N* clicks the count fluctuates by √*N*.'],
    ],
    grenze: 'No photon is a piece of this curve. The wave tells you how likely one is to arrive at any given point. In glass *λ* shrinks, while the energy stays the same. Real detectors miss photons and also click in the dark. Invisible light is drawn in a substitute colour.',
    frage: {
      text: 'A blue beam (470 nm) and a red one (650 nm) both carry 1 mW. Which delivers more photons per second?',
      antworten: ['The red one', 'The blue one', 'Both the same, since the power is the same'],
      warum: '**The red one.** A milliwatt is a thousandth of a joule per second, whatever the colour. A blue photon carries 2.64 eV, a red one only 1.91 eV. For the same power you therefore need 1.38 times as many red ones. In return, a single blue photon can excite dyes for which a red one is too weak.',
    },
    abb: 'The wave, magnified 50,000 times and in extreme slow motion, its height only hinted at. The clicks run in real time. Drag the marker in the spectrum.',
    regler: { nm: { name: 'Wavelength *λ*' }, lp: { name: 'Power *P*' } },
    aufgabe: { text: 'Choose invisible infrared light that makes the detector click about 100 times per second.', lob: 'About 20 aW is enough. No eye can see this infrared, yet the detector counts it. In chapter 16 it excites dyes, always two photons at a time.' },
    demo: [
      'A laser with 3.2 attowatts (aW). On its way the light is a wave, but the detector clicks about nine times per second.',
      'Shorter wavelength: the crests move closer together, and each photon carries more energy.',
      'Above about 780 nm the eye sees nothing. The detector keeps clicking, with smaller packets.',
      'More power at the same colour: single clicks merge into a smooth stream. The size of a packet stays the same.',
    ],
  },
  szene(k, p) {
    // Strahl entlang +x auf Höhe Y, vom Laser bei XL bis zum Detektor bei XD
    const { t, l, b } = k, Y = 3.2, XL = -6, XD = 6.2, L = XD - XL;
    const las = k.zeige(b.laser({ laenge: 3.3, r: 0.85 })); las.position.set(XL, Y, 0);
    for (const x of [XL - 1, XL - 2.9]) k.zeige(b.fuss(Y - 0.85)).position.set(x, 0, 0);
    const det = k.zeige(b.detektor({ r: 1, laenge: 2.7 })); det.position.set(XD, Y, 0); k.zeige(b.fuss(Y - 1)).position.set(XD + 1.6, 0, 0);
    k.zeige(t.strich([[XL, Y, 0], [XD, Y, 0]], { px: 1.2, alpha: 0.8 }));
    // Felder: E senkrecht (+y), B waagerecht (+z), im gleichen Takt. E × B zeigt nach +x, in Laufrichtung
    const N = 112, KAMM = 58, leer = (n) => Array.from({ length: n }, () => [0, 0, 0]), paare = (n) => Array.from({ length: n }, () => leer(2));
    const eF = k.zeige(l.strahl(leer(N + 1), { px: 4.6 })), eK = k.zeige(l.strahlen(paare(KAMM + 1), { px: 1.5, alpha: 0.6 }));
    const bF = k.zeige(l.strahl(leer(N + 1), { px: 2.2 })), bK = k.zeige(l.strahlen(paare(KAMM + 1), { px: 1.2, alpha: 0.32 }));
    const blitz = k.zeige(l.glut(3.4)); blitz.position.set(XD - 0.1, Y, 0);
    const mass = k.zeige(t.pfeil([0, 0, 0], [1, 0, 0], { px: 1.5, spitze: 0.3, doppelt: true })), hilf = k.zeige(t.striche(paare(2), { px: 1, alpha: 0.6 }));
    // Schreiber: jeder Balken zählt die Klicks einer Zehntelsekunde
    const SB = 10.4, SH = 2.4, x0 = -SB / 2 + 3.3, x1 = SB / 2 - 0.35, y0 = -SH / 2 + 0.4, y1 = SH / 2 - 0.4, SX = 3.2, S = k.zeige(t.gruppe());
    S.position.set(SX, 6.5, -2.5); S.rotation.x = -0.45;
    let voll = 4, mittel = 1;
    const blatt = l.karte(SB, SH, (g, B, H, stil) => {
      const px = B / SB, X = (x) => (x + SB / 2) * px, YY = (y) => (SH / 2 - y) * px, schrift = (q, kursiv) => { g.font = `${kursiv ? 'italic ' : ''}${q * px}px "STIX Buch", serif`; };
      g.textBaseline = 'middle'; schrift(0.58, true); g.fillText(sag('Klicks', 'Clicks'), 0.32 * px, YY(0.36)); g.fillText(sag('je 0,1 s', 'per 0.1 s'), 0.32 * px, YY(-0.36));
      schrift(0.54); g.textAlign = 'right'; g.fillText('0', X(x0 - 0.2), YY(y0));
      if (voll < 1e4) g.fillText(zahl(voll, 2), X(x0 - 0.2), YY(y1));
      else { const e = Math.floor(Math.log10(voll) + 1e-9); schrift(0.36); const b = g.measureText(String(e)).width; g.fillText(String(e), X(x0 - 0.16), YY(y1 + 0.16)); schrift(0.5); g.fillText(`${zahl(voll / 10 ** e, 1)}·10`, X(x0 - 0.18) - b, YY(y1 - 0.02)); }
      g.lineWidth = 0.035 * px; g.beginPath(); g.moveTo(X(x0), YY(y1 + 0.12)); g.lineTo(X(x0), YY(y0)); g.lineTo(X(x1), YY(y0)); g.moveTo(X(x0 - 0.12), YY(y1)); g.lineTo(X(x0), YY(y1)); g.stroke();
      g.strokeStyle = stil.blass; g.setLineDash([0.16 * px, 0.14 * px]); g.beginPath(); const m = YY(mische(y0, y1, mittel / voll)); g.moveTo(X(x0), m); g.lineTo(X(x1), m); g.stroke();
    });
    S.add(blatt); const w = (x1 - x0) / BINS, balken = t.striche(paare(BINS), { px: 2.5, hand: 0, vor: 0.02 }); S.add(balken);
    const mast = t.zylinder(0.15, 0.15, 6.25), sockel = t.zylinder(0.7, 0.7, 0.16), quer = t.quader(SB - 1, 0.24, 0.12); quer.position.z = -0.42; S.add(quer); mast.position.set(7.4, 3.125, -3); sockel.position.set(7.4, 0.08, -3); k.zeige(mast, sockel);
    k.zeige(t.strich([[XD + 2.82, Y, 0], [XD + 3.25, Y + 0.02, -0.1], [XD + 3.5, Y + 0.3, -0.6], [XD + 3.4, Y + 1.1, -1.5], [XD + 2.9, Y + 1.9, -2.3], [SX + 4.9, 5.85, -2.45]], { px: 3 }));
    // Pult mit dem Spektrum: Höhe der Fläche = Energie je Photon
    const PB = 19.4, PH = 2.45, u0 = -PB / 2 + 1.5, u1 = PB / 2 - 0.5, v0 = -PH / 2 + 0.76, EV = 0.45, U = (nm) => mische(u0, u1, (nm - 380) / 620), pult = k.zeige(t.gruppe());
    pult.position.set(0, 1.04, 2.62); pult.rotation.x = -0.75;
    const skala = l.karte(PB, PH, (g, B, H, stil) => {
      const px = B / PB, X = (x) => (x + PB / 2) * px, YY = (y) => (PH / 2 - y) * px;
      for (let i = 0; i < 310; i++) {
        const nm = 380 + i * 2 + 1, h = photonEV(nm) * EV, feld = (farbton, a) => { g.fillStyle = stil.licht(farbton); g.globalAlpha = a; g.fillRect(X(U(nm - 1)), YY(v0 + h), X(U(nm + 1)) - X(U(nm - 1)) + 1, h * px); };
        // An den Rändern des Sichtbaren verblasst die Farbe allmählich
        if (nm < 415) { feld(385, 0.9); feld(415, (nm - 380) / 35); } else if (nm < 680) feld(nm, 1); else { feld(740, mische(0.9, 0.3, klemm((nm - 690) / 110, 0, 1))); if (nm < 750) feld(679, (750 - nm) / 70); }
      }
      g.globalAlpha = 1; g.fillStyle = stil.tusche; g.lineWidth = 0.045 * px; g.beginPath();
      for (let nm = 380; nm <= 1000; nm += 5) g[nm === 380 ? 'moveTo' : 'lineTo'](X(U(nm)), YY(v0 + photonEV(nm) * EV)); g.stroke();
      g.lineWidth = 0.03 * px; g.beginPath(); g.moveTo(X(u0), YY(v0 + 3.5 * EV)); g.lineTo(X(u0), YY(v0)); g.lineTo(X(u1), YY(v0));
      for (let nm = 380; nm <= 1000; nm += 10) { g.moveTo(X(U(nm)), YY(v0)); g.lineTo(X(U(nm)), YY(v0 - (nm % 100 ? 0.1 : 0.2))); }
      for (let e = 0; e <= 3; e++) { g.moveTo(X(u0 - 0.12), YY(v0 + e * EV)); g.lineTo(X(u0), YY(v0 + e * EV)); } g.stroke();
      g.font = `${0.52 * px}px "STIX Buch", serif`; g.textBaseline = 'middle'; g.textAlign = 'center';
      for (let nm = 400; nm <= 900; nm += 100) g.fillText(nm, X(U(nm)), YY(v0 - 0.46)); g.textAlign = 'right'; g.fillText('1000 nm', X(u1) + 0.1 * px, YY(v0 - 0.46));
      g.fillText('3 eV', X(u0 - 0.2), YY(v0 + 3 * EV)); g.fillText('0', X(u0 - 0.2), YY(v0));
      g.textAlign = 'center'; g.font = `italic ${0.52 * px}px "STIX Buch", serif`; g.fillText(sag('unsichtbar', 'invisible'), X(U(890)), YY(v0 + 0.29));
    });
    pult.add(skala); const saeule = l.strahl([[0, 0, 0], [0, 1, 0]], { px: 7 }), kopf = l.glut(1.1), marke = t.striche(paare(3), { px: 2, hand: 0.3 }), faden = t.strich(leer(2), { px: 1.3 }); pult.add(saeule, kopf, marke, faden);
    const keil = t.quader(PB, 0.14, 0.7); k.zeige(keil).position.set(0, 0.07, 3.3);
    const cp = Math.cos(0.75), sp = Math.sin(0.75), aufPult = (x, y) => [x, 1.04 + y * cp + 0.05, 2.62 - y * sp];
    const schild = {
      l: k.schild('', () => [mitte, Y + hoch * 1.25 + 0.4, 0], { dy: -16, linie: false }), e: k.schild('', () => aufPult(U(p.nm), v0 + photonEV(p.nm) * EV), { dx: 52, dy: -17 }),
    };
    k.schild('Laser', [XL - 2.4, Y + 0.85, 0], { dx: -18, dy: -42, handy: false }); k.schild(sag('Detektor', 'Detector'), [XD + 1.9, Y - 0.6, 0.8], { dx: 30, dy: 34, handy: false });
    k.schild(k.handy ? sag('*E*-Feld', '*E* field') : sag('elektrisches Feld', 'Electric field'), () => [xE, Y + aE * 0.94, 0], { dx: k.handy ? -84 : -62, dy: k.handy ? -22 : -56 }); k.schild(sag('Magnetfeld', 'Magnetic field'), () => [xB, Y, aE * 0.94], { dx: 40, dy: 26 });
    k.griff('nm', () => aufPult(U(p.nm), PH / 2 + 0.05), { richtung: [1, 0, 0], proEinheit: 620 / (u1 - u0) });

    let phase = 0, hoch = 1.8, mitte = 0, xE = 0, xB = 0, aE = 1, uhr = 0;
    const klicks = Array.from({ length: BINS }, () => wurf());
    /** Zufall eines Balkens: u für kleine, z für große Mittelwerte. So ändern sich Balken stetig, wenn man am Regler zieht */
    function wurf() { return { u: k.zufall(), z: Math.sqrt(-2 * Math.log(1 - k.zufall())) * Math.cos(6.2832 * k.zufall()) }; }
    function zahlVon({ u, z }, m) {
      if (m > 40) return m + Math.sqrt(m) * z;
      let n = 0, q = Math.exp(-m), s = q; while (u > s && n < 200) { n++; q *= m / n; s += q; } return n;
    }
    function welle() {
      const la = p.nm / NM, K = 2 * Math.PI / la, f = (x) => Math.cos(K * (x - XL) - phase) * hoch, i = Array.from({ length: N + 1 }, (_, j) => XL + L * j / N), kx = Array.from({ length: KAMM + 1 }, (_, j) => XL + L * j / KAMM);
      eF.setze(i.map((x) => [x, Y + f(x), 0])); bF.setze(i.map((x) => [x, Y, f(x)]));
      eK.setze(kx.map((x) => [[x, Y, 0], [x, Y + f(x), 0]])); bK.setze(kx.map((x) => [[x, Y, 0], [x, Y, f(x)]]));
      // Maßpfeil läuft mit zwei Bergen mit und springt nach einem Durchgang zurück
      const berg = XL + phase / K, a = berg - la * Math.floor((berg + 5.4) / la), y = Y + hoch * 1.25 + 0.3; mitte = a + la / 2;
      mass.setze([a, y, 0], [a + la, y, 0]); hilf.setze([a, a + la].map((x) => [[x, Y + hoch + 0.06, 0], [x, y + 0.2, 0]]));
      xE = a + la * Math.ceil((-5.4 - a) / la); xB = a + la * Math.floor(((k.handy && p.nm > 650 ? -1.5 : 4.4) - a) / la); aE = hoch;
    }
    function schreibe() {
      balken.setze(klicks.map((q, i) => { const x = x1 - (i + uhr / FENSTER) * w, y = mische(y0, y1, klemm(zahlVon(q, mittel) / voll, 0, 1)); return x < x0 + 0.05 ? [[x0, y0, 0.03], [x0, y0, 0.03]] : [[x, y0, 0.03], [x, y, 0.03]]; }));
    }
    return {
      neu(p) {
        for (const o of [eF, eK, bF, bK, blitz, saeule, kopf]) o.nm = p.nm;
        const s = (p.lp + 18) / 15, e = photonEV(p.nm) * EV, u = U(p.nm); hoch = mische(1.15, 1.75, s);
        saeule.setze([[u, v0, 0.04], [u, v0 + e, 0.04]]); faden.setze([[u, v0 + e, 0.05], [u, PH / 2, 0.05]]); kopf.position.set(u, v0 + e, 0.06); marke.setze([[[u, v0, 0.05], [u - 0.2, v0 - 0.3, 0.05]], [[u, v0, 0.05], [u + 0.2, v0 - 0.3, 0.05]], [[u - 0.2, v0 - 0.3, 0.05], [u + 0.2, v0 - 0.3, 0.05]]]);
        schild.l.text = `*λ* = ${Math.round(p.nm)} nm`; schild.e.text = `${fest(photonEV(p.nm), 2)} eV`; schild.e.dx = (p.nm > 620 ? -1 : 1) * (k.handy ? 84 : 52);
        // Skala des Schreibers: runde Zahl, unter der auch die Schwankung um den Mittelwert Platz hat
        mittel = rate(p) * FENSTER; const platz = Math.max(4, 2 * mittel, mittel + 3 * Math.sqrt(mittel)), z = 10 ** Math.floor(Math.log10(platz));
        voll = [1, 2, 3, 4, 5, 6, 8, 10].find((f) => f * z >= platz * 0.9999) * z; blatt.neu(); welle(); schreibe();
      },
      bild(t, dt) {
        phase += dt * 1.3 * 2 * Math.PI * NM / p.nm; uhr += dt; // gleiche Geschwindigkeit für alle Farben
        while (uhr >= FENSTER) { uhr -= FENSTER; klicks.pop(); klicks.unshift(wurf()); if (zahlVon(klicks[0], mittel) > 0) blitz.alpha = 1; }
        blitz.alpha = Math.max(0.12, blitz.alpha * Math.exp(-dt / 0.16)); welle(); schreibe();
      },
    };
  },
};
