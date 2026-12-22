// Phasenkontrast nach Zernike: aus einem Phasenschub wird Helligkeit
import { phasenschub, phasenkontrast, grad, klemm, fest } from '../physik.js';
import { sag } from '../sprache.js';
import { zeile } from '../satz.js';

const NM = 550, NMED = 1.335, TR = 0.25, TAU = Math.sqrt(TR); // TR: Intensitätstransmission des Phasenrings
const phi = (p) => phasenschub(p.n - NMED, p.d, NM), mit = (p) => p.ring === 'an';
const iZelle = (p) => (mit(p) ? phasenkontrast(phi(p), TAU) : 1), iGrund = (p) => (mit(p) ? TR : 1);
const verhaeltnis = (p) => iZelle(p) / iGrund(p);

export default {
  id: 'phase', titel: 'Phasenkontrast',
  text: 'Eine lebende Zelle schluckt kaum Licht, sie bremst es nur. Hinter ihr hinkt die Welle um den Phasenschub *φ* hinterher, und das sieht keine Kamera. Frits Zernike trennte darum das direkte Licht vom gebeugten. Ein Ring im Objektiv verschiebt und schwächt nur das direkte. Treffen sich beide im Bild wieder, wird aus der Phase Helligkeit.',
  formel: '*φ* = 2π · (*n* − *n*_m_) · *d* / *λ*',
  formelText: '*n* Brechzahl der Zelle, *n*_m_ = 1,335 Medium, *d* Dicke der Zelle, *λ* = 550 nm Wellenlänge im Vakuum',
  begriffe: [
    ['Direktes Licht', 'Geht ungestört durch die Probe und im Objektiv nur durch den Ring.'],
    ['Gebeugtes Licht', 'Von der Zelle abgelenkt. Es füllt das Objektiv und verfehlt den Ring fast ganz.'],
    ['Phasenring', 'Lässt das direkte Licht *λ*/4 voreilen. Seine Intensität fällt auf 25 %, *S* wird halb so lang.'],
  ],
  grenze: 'Die Messwerte gelten für eine kleine Zelle und perfekt getrenntes Licht. Echte Ringe erfassen auch schwach gebeugtes Licht. Der helle Halo daraus ist nur am Rand gerechnet. Mit Ring ist das Bild viermal so lang belichtet. Winkel und Längen sind verzerrt.',
  frage: {
    text: 'Im Phasenkontrastbild ist eine Stelle der Zelle heller als ihre Umgebung. Woran liegt das?',
    antworten: [{ t: 'Die Zelle ist dort dünner als nebenan' }, { t: 'Das verrät das Bild allein nicht', richtig: true }, { t: 'Die Zelle schluckt dort weniger Licht' }],
    warum: '**Das Bild allein verrät es nicht.** Mit wachsendem Phasenschub wird die Zelle erst dunkler, bei 27° am dunkelsten, danach wieder heller. Ab 53° überstrahlt sie den Untergrund, der Kontrast kehrt sich um. Dazu kommt der Halo, den der Ring erzeugt. Phasenkontrast zeigt Formen, aber keine Karte der Dicke.',
  },
  abb: 'Durchgezogen das direkte Licht *S*, gestrichelt das gebeugte *D*. Die Karte addiert beide als Zeiger: Helligkeit ist die Länge von *P* im Quadrat.',
  regler: [
    { id: 'ring', name: 'Phasenring', art: 'wahl', wahl: [['aus', 'ohne'], ['an', 'mit']], wert: 'aus' },
    { id: 'd', name: 'Dicke *d*', min: 0.5, max: 5, schritt: 0.1, wert: 1.2, einheit: 'µm', stellen: 1 },
    { id: 'n', name: 'Brechzahl *n*', min: 1.34, max: 1.38, schritt: 0.001, wert: 1.36, stellen: 3 },
  ],
  werte: (p) => [
    { name: sag('Phasenschub *φ*', 'Phase shift *φ*'), wert: fest(grad(phi(p)), 0), einheit: '°' },
    { name: sag('Zelle : Untergrund', 'Cell : background'), wert: fest(verhaeltnis(p) * 100, verhaeltnis(p) < 0.1 ? 1 : 0), einheit: '%' },
    { name: sag('Kontrast', 'Contrast'), wert: fest(Math.abs(verhaeltnis(p) - 1) / (verhaeltnis(p) + 1) * 100, 0), einheit: '%' },
  ],
  rechnung: (p) => { const w = fest(grad(phi(p)), 1); return [
    `*φ* = 360° · (${fest(p.n, 3)} − ${fest(NMED, 3)}) · ${fest(p.d, 1)} µm / ${fest(NM / 1000, 2)} µm = ${w}°`,
    mit(p) ? `${sag('*I*_Zelle_ = 0,25', '*I*_cell_ = 0.25')} + 2 · (1 − cos ${w}°) − sin ${w}° = ${fest(iZelle(p), 3)}` : sag('*I*_Zelle_ = |1 + (e^i*φ*^ − 1)|² = 1, wie der Untergrund', '*I*_cell_ = |1 + (e^i*φ*^ − 1)|² = 1, like the background'),
  ]; },
  aufgabe: { text: 'Setze den Ring ein und mache die Zelle so dunkel, dass sie unter 6 % des Untergrunds kommt.', geschafft: (p) => mit(p) && verhaeltnis(p) < 0.06, lob: 'Bei *φ* ≈ 27° löscht das gebeugte Licht das geschwächte direkte fast aus. Dunkler wird eine durchsichtige Zelle mit diesem Ring nicht.' },
  demo: [
    { text: 'Die Zelle bremst das Licht, schluckt aber keines. *S* und *P* sind gleich lang: Im Bild ist nichts zu sehen.', dauer: 6, p: { ring: 'aus', n: 1.36, d: 1.2 } },
    { text: 'Der Ring dreht *S* um 90° und verkürzt ihn. Jetzt zeigen *S* und *D* gegeneinander, die Zelle wird dunkel.', dauer: 7, p: { ring: 'an', d: 1.6 }, kamera: { hoehe: 34, drehung: -13 } },
    { text: 'Dicker: *P* ist wieder so lang wie *S*. Die Mitte ist so hell wie der Untergrund, nur der dünne Rand bleibt dunkel.', dauer: 6, p: { d: 3.2 }, kamera: { hoehe: 34, drehung: 4 } },
    { text: 'Noch dicker, und der Kontrast kehrt sich um. Hell heißt hier nicht dünn.', dauer: 6, p: { d: 5 } },
  ],
  kamera: { hoehe: 32, drehung: -8, breite: 20.2, oben: 10 },
  quellen: [
    { titel: 'Nikon MicroscopyU: Introduction to Phase Contrast Microscopy', url: 'https://www.microscopyu.com/techniques/phase-contrast/introduction-to-phase-contrast-microscopy' },
    { titel: 'Frits Zernike: How I Discovered Phase Contrast (Nobelvortrag 1953)', url: 'https://www.nobelprize.org/prizes/physics/1953/zernike/lecture/' },
  ],
  en: {
    titel: 'Phase contrast',
    text: 'A living cell absorbs hardly any light, it only slows it down. Behind the cell the wave lags by the phase shift *φ*, and no camera can see that. So Frits Zernike separated the direct light from the diffracted light. A ring in the objective shifts and weakens only the direct light. When the two meet again in the image, phase turns into brightness.',
    formelText: '*n* refractive index of the cell, *n*_m_ = 1.335 medium, *d* thickness of the cell, *λ* = 550 nm wavelength in vacuum',
    begriffe: [
      ['Direct light', 'Passes undisturbed through the sample and, in the objective, only through the ring.'],
      ['Diffracted light', 'Deflected by the cell. It fills the objective and misses the ring almost entirely.'],
      ['Phase ring', 'Advances the direct light by *λ*/4 and cuts its intensity to 25 %, so *S* is half as long.'],
    ],
    grenze: 'The readings hold for a small cell and perfectly separated light. Real rings also catch light diffracted at small angles. The bright halo from this is calculated only at the edge. With the ring, the exposure is four times as long. Angles and lengths are distorted.',
    frage: {
      text: 'In a phase contrast image, one part of the cell is brighter than its surroundings. What is the reason?',
      antworten: ['The cell is thinner there than nearby', 'The image alone does not tell you', 'The cell absorbs less light there'],
      warum: '**The image alone does not tell you.** As the phase shift grows, the cell first gets darker, is darkest at 27° and then brightens again. Above 53° it outshines the background and the contrast is reversed. On top of this comes the halo produced by the ring. Phase contrast shows shapes, but it is not a map of thickness.',
    },
    abb: 'Solid: the direct light *S*. Dashed: the diffracted light *D*. The card adds them as phasors: brightness is the length of *P* squared.',
    regler: { ring: { name: 'Phase ring', wahl: { aus: 'Without', an: 'With' } }, d: { name: 'Thickness *d*' }, n: { name: 'Refractive index *n*' } },
    aufgabe: { text: 'Insert the ring and make the cell so dark that it falls below 6 % of the background.', lob: 'At *φ* ≈ 27° the diffracted light almost cancels the weakened direct light. With this ring, a transparent cell cannot get any darker.' },
    demo: [
      'The cell slows the light but absorbs none. *S* and *P* are equally long: there is nothing to see in the image.',
      'The ring turns *S* by 90° and shortens it. Now *S* and *D* oppose each other, and the cell goes dark.',
      'Thicker: *P* is as long as *S* again. The centre is as bright as the background, only the thin edge stays dark.',
      'Thicker still, and the contrast is reversed. Bright does not mean thin here.',
    ],
    quellen: ['Nikon MicroscopyU: Introduction to Phase Contrast Microscopy', 'Frits Zernike: How I Discovered Phase Contrast (Nobel Lecture 1953)'],
  },
  szene(k, p) {
    // Achse waagerecht auf Höhe Y. Ringblende in der Brennebene des Kondensors, Phasenring in der hinteren Brennebene des Objektivs, alles dünne Linsen
    const { t, l, b } = k, Y = 2.75, xR = -9.2, xK = -6.6, xP = -4, xO = -1.3, xI = 8.8, HR = 1.2, fK = xK - xR, G = xO - xP, B = xI - xO, fO = 1 / (1 / G + 1 / B), xB = xO + fO, s0 = HR / fK, rRing = s0 * fO, rL = 2.15;
    const KIPP = 40 * Math.PI / 180, cy = Math.cos(KIPP), cz = -Math.sin(KIPP), ort = (x, h) => [x, Y + h * cy, h * cz];
    const VOR = 0.6, vorn = (o) => () => { const q = typeof o === 'function' ? o() : o; return [q[0], q[1], q[2] + VOR]; }; k.wurzel.position.z = VOR;
    const setze = (o, x, y = Y, z = 0) => { o.position.set(x, y, z); return k.zeige(o); };
    k.zeige(t.strich([[-10.3, Y, 0], [xI, Y, 0]], { px: 1, strich: 0.5, alpha: 0.6 })).renderOrder = 4;

    // Ringblende: Scheibe und Außenring mit schmalem Spalt, gehalten von drei Stegen
    const SP = 0.12; setze(t.zylinder(HR - SP, HR - SP, 0.1, { achse: 'x', ton: 0.5 }), xR);
    setze(t.drehkoerper([[HR + SP, -0.05], [rL, -0.05], [rL, -0.14], [rL + 0.2, -0.14], [rL + 0.2, 0.14], [rL, 0.14], [rL, 0.05], [HR + SP, 0.05], [HR + SP, -0.05]], { achse: 'x', ton: 0.22 }), xR);
    k.zeige(t.striche([0.5, 2.6, 4.7].map((w) => [[xR - 0.07, Y + Math.cos(w) * (HR - SP), Math.sin(w) * (HR - SP)], [xR - 0.07, Y + Math.cos(w) * (HR + SP), Math.sin(w) * (HR + SP)]]), { px: 2.4 }));
    setze(t.quader(0.8, 0.5, 1.5), xR, 0.25);
    setze(t.linse(2 * rL, 5.4, 5.4, { achse: 'x' }), xK); setze(t.ring(rL + 0.06, 0.09, { achse: 'x' }), xK); setze(t.quader(0.6, 0.58, 1.4), xK, 0.29);
    // Objektträger mit durchsichtiger Zelle, deren Dicke dem Regler folgt
    setze(t.quader(0.12, 3.7, 2.8, { glas: true, px: 1.5 }), xP - 0.07); setze(b.fuss(Y - 1.8, { b: 0.7 }), xP - 0.07, 0);
    const zelle = setze(b.zelle({ r: 0.95, hoehe: 1 }), xP); zelle.rotation.z = -Math.PI / 2;
    // Objektiv aufgeschnitten: Linse und Platte mit Phasenring sitzen in einem Rohr
    setze(t.linse(2 * rL, 4.6, 4.6, { achse: 'x' }), xO);
    setze(t.drehkoerper([[rL, -0.55], [rL + 0.25, -0.55], [rL + 0.25, fO + 0.75], [1.75, fO + 0.75], [1.75, fO + 0.55], [rL, fO + 0.55], [rL, -0.55]], { achse: 'x', bogen: 215, offen: -40 }), xO); setze(b.fuss(0.4, { b: 1.1 }), xO + 1.2, 0);
    setze(t.zylinder(rL - 0.02, rL - 0.02, 0.07, { achse: 'x', glas: true, px: 1.4 }), xB);
    const wulst = 0.135, ring = setze(t.drehkoerper([[rRing - wulst, 0], [rRing + wulst, 0], [rRing + wulst, 0.13], [rRing - wulst, 0.13], [rRing - wulst, 0]], { achse: 'x', ton: 0.6 }), xB - 0.18);

    // Direktes Licht: von jedem Punkt des Rings ein paralleles Bündel durch die Probe, danach gleichmäßig über das ganze Bild
    const breite = [-0.6, 0, 0.6], direkt = [1, -1].flatMap((vz) => breite.map((h) => { const m = vz * s0; return [ort(xR, vz * HR), ort(xK, h + m * (xP - xK)), ort(xP, h), ort(xO, h - m * G), ort(xB, -m * fO), ort(xI, -B / G * h)]; }));
    k.zeige(l.strahlen(direkt.map((q) => q.slice(0, 5)), { nm: NM, px: 3, fluss: 5, abstand: 2.6 }));
    const nachRing = k.zeige(l.strahlen(direkt.map((q) => q.slice(4)), { nm: NM, px: 3, fluss: 5, abstand: 2.6 }));
    const mantel = (pr, alpha) => { const m = k.zeige(l.buendel(pr, { nm: NM, alpha })); m.position.y = Y; return m; };
    mantel([[-10.3, rL], [xR - 0.1, rL]], 0.34); mantel([[xR, HR], [xK, HR], [xP, 0.01], [xO, s0 * G], [xB, rRing]], 0.3);
    const mantelNach = mantel([[xB, rRing], [xI, 0.01]], 0.3);
    // Gebeugtes Licht: von der Zelle in alle Richtungen, füllt die Brennebene und trifft sich in einem Bildpunkt
    const gebeugt = k.zeige(l.strahlen([0.12, 0.27, 0.62, 0.75].flatMap((m) => [m, -m]).map((m) => [ort(xP, 0), ort(xO, m * G), ort(xB, m * fO), ort(xI, 0)]), { nm: NM, px: 2.6, strich: 0.34, fluss: 3, abstand: 2.6 }));
    const fuelle = mantel([[xP, 0.01], [xO, 0.77 * G], [xB, 0.77 * fO], [xI, 0.01]], 0.16);

    // Bild: dieselbe Fläche steht in der Bildebene auf der Achse und noch einmal groß dahinter
    const NB = 132, FELD = 13, rb = 2.65, bild = l.schirm(2 * rb, 2 * rb, { nx: NB, ny: NB, nm: NM }); bild.material.fog = false; bild.geometry.dispose(); bild.geometry = new k.THREE.CircleGeometry(rb, 72);
    const rahmen = k.zeige(t.gruppe(bild, t.ring(rb + 0.08, 0.1, { achse: 'z' }))); rahmen.position.set(5, 4.3, -4); rahmen.rotation.set(-0.35, -0.16, 0); setze(b.fuss(1.8), 5, 0, -3.05);
    const ebene = setze(new k.THREE.Mesh(bild.geometry, bild.material), xI + 0.04); ebene.rotation.y = -Math.PI / 2; setze(t.ring(rb + 0.06, 0.08, { achse: 'x' }), xI + 0.04);
    const profil = zelldicke(NB, FELD, k.zufall), Dre = new Float32Array(NB * NB), Dim = new Float32Array(NB * NB), Tre = new Float32Array(NB * NB), Tim = new Float32Array(NB * NB);

    let an = mit(p) ? 1 : 0, ziel = an;
    /** Zeiger des direkten Lichts: der Ring dreht ihn um bis zu 90° zurück und kürzt ihn auf die Wurzel seiner Transmission */
    const zeigerS = () => { const q = an * an * (3 - 2 * an), a = 1 + q * (TAU - 1), w = -q * Math.PI / 2; return { x: a * Math.cos(w), y: a * Math.sin(w), a }; };
    const karte = k.zeige(l.karte(11.2, 4.6, (g, W, H, stil) => {
      const f = phi(p), S = zeigerS(), D = { x: Math.cos(f) - 1, y: Math.sin(f) }, P = { x: S.x + D.x, y: S.y + D.y }, x0 = 352, y0 = 132, RS = 118, U = Math.min(RS / S.a, (x0 - 26) / Math.max(-P.x, 0.01)), farb = stil.licht(NM), px = (v) => [x0 + v.x * U, y0 - v.y * U];
      const pfeil = (a, z, dick, strich, farbe) => {
        const [ax, ay] = px(a), [bx, by] = px(z), L = Math.hypot(bx - ax, by - ay); if (L < 2) return; const ex = (bx - ax) / L, ey = (by - ay) / L, sp = Math.min(20, L * 0.6);
        g.strokeStyle = g.fillStyle = farbe; g.lineWidth = dick; g.setLineDash(strich ? [11, 9] : []); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx - ex * sp * 0.8, by - ey * sp * 0.8); g.stroke(); g.setLineDash([]);
        g.beginPath(); g.moveTo(bx, by); g.lineTo(bx - ex * sp - ey * sp * 0.45, by - ey * sp + ex * sp * 0.45); g.lineTo(bx - ex * sp + ey * sp * 0.45, by - ey * sp - ex * sp * 0.45); g.fill();
      };
      const wort = (s, x, y, farbe = stil.tusche, art = '30px', richtung = 'center') => { g.fillStyle = farbe; g.font = `${art} "STIX Buch", serif`; g.textAlign = richtung; g.fillText(s, x, y); };
      // Kreis mit dem Radius von S: endet P darauf, ist die Zelle so hell wie der Untergrund. Er behält seine Größe, der Maßstab wächst mit und steht dabei
      g.strokeStyle = stil.blass; g.lineWidth = 2; g.beginPath(); g.moveTo(14, y0); g.lineTo(x0 + RS + 6, y0); g.moveTo(x0, 10); g.lineTo(x0, H - 42); g.stroke();
      g.strokeStyle = farb; g.lineWidth = 2; g.setLineDash([5, 7]); g.beginPath(); g.arc(x0, y0, S.a * U, 0, 7); g.stroke(); g.setLineDash([]);
      const n = { x: 0, y: 0 }; pfeil(n, S, 7, false, farb); pfeil(S, P, 6, true, farb); pfeil(n, P, 6, false, stil.tusche);
      const pl = Math.hypot(P.x, P.y), quer = an > 0.5, [sx, sy] = px({ x: S.x * 0.55, y: S.y * 0.55 }), [qx, qy] = px({ x: S.x + D.x / 2, y: S.y + D.y / 2 }), [zx, zy] = px(P);
      wort('S', sx + (quer ? 24 : 0), sy + (quer ? 10 : 32), farb, 'italic 34px'); if (Math.hypot(D.x, D.y) > 0.12) wort('D', qx + (quer ? -26 : 28), qy + (quer ? 8 : 4), farb, 'italic 34px');
      wort('P', Math.max(zx - 26, 24), zy + (zy < 40 ? 30 : zx < 50 ? -16 : -8), stil.tusche, 'italic 34px');
      // Balken: Quadrat der Zeigerlängen
      const by = H - 46, m = 58, bx = [W - 164, W - 44], werte = [S.a * S.a, pl * pl];
      g.strokeStyle = stil.tusche; g.lineWidth = 2.5; g.beginPath(); g.moveTo(W - 226, by); g.lineTo(W - 10, by); g.stroke();
      werte.forEach((w, i) => { const h = Math.min(w * m, by - 38); g.fillStyle = farb; g.fillRect(bx[i] - 29, by - h, 58, h); g.strokeRect(bx[i] - 29, by - h, 58, h); wort(fest(w, 2), bx[i], by - h - 10, stil.tusche, '27px'); });
      wort(sag('Untergrund', 'Background'), bx[0], by + 32, stil.tusche, '26px'); wort(sag('Zelle', 'Cell'), bx[1], by + 32, stil.tusche, '26px');
      const satz = pl < S.a * 0.93 ? sag('*P* endet im Kreis: dunkler', '*P* inside the circle: darker') : pl > S.a * 1.07 ? sag('*P* ragt hinaus: heller', '*P* outside the circle: brighter') : sag('*P* auf dem Kreis: gleich hell', '*P* on the circle: equally bright');
      g.fillStyle = stil.tusche; g.textAlign = 'left'; const sb = zeile(g, satz, 14, H - 14, 27); if (U > RS * 1.03) wort(`${sag('Maßstab', 'Scale')} ${fest(U / RS, 1).replace(/[,.]0$/, '')}×`, 14 + sb + 24, H - 14, stil.tusche, '22px', 'left');
    }));
    karte.material.fog = false; karte.position.set(-4.6, 5.25, -4.6); karte.rotation.x = -0.35; for (const x of [-9, -0.2]) setze(t.zylinder(0.07, 0.07, 3.06), x, 1.53, -3.86); // Stützen enden an der Unterkante

    k.schild(sag('Ringblende', 'Condenser annulus'), vorn([xR, Y - rL * 0.8, 1.2]), { dx: 6, dy: 44 }); k.schild(sag('Zelle', 'Cell'), vorn(() => [xP + 0.3, Y - 0.6, 0.6]), { dx: -34, dy: 78 });
    k.schild(sag('Objektiv', 'Objective'), vorn([xO, Y - rL * 0.9, 1.2]), { dx: 6, dy: 50, handy: false });
    const rs = k.schild(sag('Phasenring', 'Phase ring'), vorn([xB, Y - rRing * 0.75, rRing * 0.7]), { dx: 86, dy: 66 }), bs = k.schild(sag('Bild', 'Image'), vorn([5 + rb * 0.75, 4.3 + rb * 0.7, -4.8]), { dx: 40, dy: -22 });
    k.schild(sag('Bildebene', 'Image plane'), vorn([xI, Y - rb * 0.85, 1.2]), { dx: -30, dy: 40, handy: false });
    k.griff('d', vorn(() => [xP + 0.2 + p.d * 0.18, Y + 1.2, -0.7]), { richtung: [1, 0, 0], proEinheit: 4 });

    function felder(p) {
      // Gebeugtes Feld D = exp(iφ) − 1. Sein grober Anteil (niedrige Raumfrequenzen) trifft ebenfalls den Ring: daraus entsteht der Halo.
      // Vereinfachung: Er wirkt hier nur am Rand (Gewicht in male), in der Mitte der Zelle gilt phasenkontrast() genau
      const f = phi(p); for (let i = 0; i < profil.length; i++) { const w = f * profil[i]; Dre[i] = Math.cos(w) - 1; Dim[i] = Math.sin(w); }
      grob(Dre, Tre, NB); grob(Dim, Tim, NB);
    }
    function male() {
      const S = zeigerS(), q = an * an * (3 - 2 * an), hell = 0.5 / (S.a * S.a), h = 0.6;
      bild.male((u, v, i, j) => { const o = j * NB + i, g = h * (1 - profil[o]) ** 3, tr = g * Tre[o], ti = g * Tim[o], re = S.x * (1 + tr) - S.y * ti + Dre[o] - tr, im = S.y * (1 + tr) + S.x * ti + Dim[o] - ti; return hell * (re * re + im * im); }, { nm: NM });
      nachRing.alpha = (S.a * S.a) ** (1 / 2.2); mantelNach.alpha = 0.3 * nachRing.alpha; ring.visible = an > 0.5; rs.text = an > 0.5 ? sag('Phasenring', 'Phase ring') : sag('Platte ohne Ring', 'Plate without ring'); karte.neu();
    }
    return {
      neu(_p, id) {
        ziel = mit(p) ? 1 : 0; if (id === null) an = ziel;
        zelle.scale.y = 0.1 + 0.13 * p.d; const D2 = 2 * (1 - Math.cos(phi(p))); gebeugt.alpha = klemm(D2, 0, 1) ** (1 / 2.2); fuelle.alpha = 0.16 * gebeugt.alpha;
        bs.text = mit(p) || an > 0.5 ? sag('Bild', 'Image') : sag('Bild: nichts zu sehen', 'Image: nothing to see'); if (id !== 'ring') felder(p); male();
      },
      bild(zeit, dt) { if (an !== ziel) { an = ziel > an ? Math.min(1, an + dt / 1.1) : Math.max(0, an - dt / 1.1); bs.text = ziel ? sag('Bild', 'Image') : sag('Bild: nichts zu sehen', 'Image: nothing to see'); male(); } },
    };
  },
};

/** Dicke der Zelle, größter Wert 1: flache Kuppel mit Kern und Körnern */
function zelldicke(N, FELD, zufall) {
  const px = 2 * FELD / N, z = new Float32Array(N * N), umriss = (w) => 7.4 * (1 + 0.13 * Math.sin(w * 2 + 1) + 0.08 * Math.sin(w * 3 + 2.7) + 0.05 * Math.sin(w * 5 + 1.3));
  const koerner = Array.from({ length: 26 }, () => { const w = zufall() * 6.283, r = (0.45 + 0.42 * zufall()) * umriss(w); return [Math.cos(w) * r, Math.sin(w) * r, 0.35 + 0.25 * zufall()]; });
  let hoch = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + 0.5) * px - FELD, y = (j + 0.5) * px - FELD, rho = Math.hypot(x, y) / umriss(Math.atan2(y, x)); if (rho >= 1) continue;
    const haube = (1 - rho * rho) ** 0.7, kern = 1 / (1 + Math.exp((Math.hypot((x - 0.6) / 1.2, y) - 2.5) / 0.16)); let k = 0; for (const [a, b, r] of koerner) k += Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (r * r));
    const w = 0.62 * haube + 0.2 * kern + 0.16 * Math.min(1, k) * Math.min(1, haube * 3); z[j * N + i] = w; hoch = Math.max(hoch, w);
  }
  return z.map((w) => w / hoch);
}
/** Grober Anteil eines Felds: dreimal gleitendes Mittel, entspricht einem Gauß mit sigma von 14 Bildpunkten */
function grob(von, nach, N) {
  const r = 14; let a = Float32Array.from(von), z = new Float32Array(N * N);
  const zug = (q, s, o, d) => { for (let j = 0; j < N; j++) { const a0 = j * o, im = (i) => a0 + (i < 0 ? 0 : i >= N ? N - 1 : i) * d; let m = 0; for (let i = -r; i <= r; i++) m += q[im(i)]; for (let i = 0; i < N; i++) { s[a0 + i * d] = m / (2 * r + 1); m += q[im(i + r + 1)] - q[im(i - r)]; } } };
  for (let i = 0; i < 3; i++) { zug(a, z, N, 1); zug(z, a, 1, N); }
  nach.set(a);
}
