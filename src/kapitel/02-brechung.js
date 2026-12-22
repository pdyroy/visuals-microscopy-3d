// Brechung, Teilreflexion und Totalreflexion an der Oberseite eines Deckglases
import { brechung, grenzwinkel, fresnel, grad, rad, fest } from '../physik.js';
import { sag } from '../sprache.js';

const GLAS = 1.523, N = { luft: 1.0, wasser: 1.333, oel: 1.515 }, NAME = { luft: ['Luft', 'Air'], wasser: ['Wasser', 'Water'], oel: ['Öl', 'Oil'] }; // alle bei 589 nm
const aus = (p) => { const a = rad(p.winkel), t2 = brechung(GLAS, N[p.medium], a); return { t2, R: fresnel(GLAS, N[p.medium], a).R, grenze: grad(grenzwinkel(GLAS, N[p.medium])) }; };
const durch = (p) => (1 - aus(p).R) * 100, prozent = (d) => fest(d, d > 99.9 ? 2 : 1);

export default {
  id: 'brechung', titel: 'Brechung am Deckglas',
  text: 'Trifft Licht schräg auf die Grenze zweier Stoffe, knickt es ab, weil es dort verschieden schnell läuft. Von Glas in Luft knickt es vom Lot weg, und ein Teil wird zurückgeworfen. Jenseits von 41° kommt gar nichts mehr heraus: Das Licht wird ganz zurückgeworfen und fehlt dem Objektiv. Öl bricht fast wie Glas und lässt auch diese Strahlen hinaus.',
  formel: '*n*_1_ · sin *θ*_1_ = *n*_2_ · sin *θ*_2_',
  formelText: '*n*_1_ Brechzahl des Glases, *n*_2_ Brechzahl des Stoffs darüber, *θ* Winkel zwischen Strahl und Lot',
  begriffe: [
    ['Brechzahl', 'So viel langsamer läuft Licht im Stoff als im Vakuum: *n*\u00a0=\u00a0*c*\u00a0/\u00a0*v*.'],
    ['Lot', 'Senkrechte auf der Grenzfläche. Von ihr aus misst man alle Winkel, nicht von der Fläche.'],
    ['Grenzwinkel', 'sin *θ*_G_ = *n*_2_ / *n*_1_. Trifft Licht flacher auf, wird es total reflektiert.'],
  ],
  grenze: 'Gerechnet ist mit unpolarisiertem Licht bei 589 nm. Immersionsöl mit der Aufschrift 1,518 ist dasselbe Öl, gemessen bei 546 nm. Bei Totalreflexion reicht das Feld noch rund 100 nm über das Glas hinaus. Das nutzt die TIRF-Mikroskopie.',
  frage: {
    text: 'Ein Tropfen Öl auf dem Deckglas bringt mehr Licht ins Objektiv. Warum?',
    antworten: [{ t: 'Er bündelt die Strahlen wie eine Linse' }, { t: 'Öl ist durchsichtiger als Luft' }, { t: 'Öl hat fast die Brechzahl von Glas', richtig: true }],
    warum: '**Fast die Brechzahl von Glas.** Dann ändert sich an der Grenze kaum etwas: Kein Strahl knickt merklich ab, fast nichts wird zurückgeworfen. Selbst bei 70° gehen 99,96 % hinaus, in Luft ist schon bei 41° Schluss. Der Tropfen sammelt also kein Licht, er nimmt nur den Spiegel weg.',
  },
  abb: 'Deckglas, 200-fach vergrößert, mit einem Farbstoff darin. Schwache Strahlen sind kräftiger gezeichnet, als sie sind. Zieh das Lot zur Seite.',
  regler: [
    { id: 'winkel', name: 'Einfallswinkel *θ*_1_', min: 0, max: 70, schritt: 0.5, wert: 30, einheit: '°', stellen: 1 },
    { id: 'medium', name: 'Über dem Glas', art: 'wahl', wahl: [['luft', 'Luft'], ['wasser', 'Wasser'], ['oel', 'Öl']], wert: 'luft' },
  ],
  werte: (p) => { const a = aus(p); return [
    { name: sag('Brechungswinkel', 'Angle of refraction'), wert: a.t2 === null ? sag('total', 'none') : fest(grad(a.t2), 1), einheit: a.t2 === null ? '' : '°' },
    { name: sag('durchgelassen', 'Transmitted'), wert: prozent(durch(p)), einheit: '%' },
    { name: sag('Grenzwinkel', 'Critical angle'), wert: fest(a.grenze, 1), einheit: '°' },
  ]; },
  rechnung: (p) => { const a = aus(p), s = GLAS * Math.sin(rad(p.winkel)) / N[p.medium], z = `sin *θ*_2_ = ${fest(GLAS, 3)} · sin ${fest(p.winkel, 1)}° / ${fest(N[p.medium], 3)} = ${fest(s, 3)}`; return a.t2 === null
    ? [z, sag('Ein Sinus über 1 ist unmöglich: Totalreflexion, *R* = 100 %', 'No sine exceeds 1: total internal reflection, *R* = 100 %')]
    : [`${z}, *θ*_2_ = ${fest(grad(a.t2), 1)}°`, `${sag('zurückgeworfen', 'reflected')} *R* = ${fest(a.R * 100, 2)} %, ${sag('durch', 'transmitted')} 1 − *R* = ${fest(durch(p), 2)} %`]; },
  aufgabe: { text: 'Hole einen Strahl mit mindestens 65° zu über 90 % aus dem Glas heraus.', geschafft: (p) => p.winkel >= 65 && durch(p) > 90, lob: 'Das schafft nur Öl. Gerade die flachen Strahlen machen das Bild scharf, deshalb tropft man bei den stärksten Objektiven Öl auf das Deckglas.' },
  demo: [
    { text: 'Der helle Strahl trifft auf die Grenze zur Luft. Er knickt vom Lot weg, knapp 5 % kehren um.', dauer: 6, p: { winkel: 25, medium: 'luft' } },
    { text: 'Kurz vor 41° läuft er fast an der Oberfläche entlang, und immer mehr Licht kehrt um.', dauer: 6, p: { winkel: 40.5 }, kamera: { hoehe: 42, drehung: 0, zoom: 1.12 } },
    { text: 'Jenseits von 41° kommt nichts mehr heraus. Die Oberfläche ist jetzt ein vollkommener Spiegel.', dauer: 6, p: { winkel: 52 } },
    { text: 'Wasser hebt die Grenze auf 61°. Derselbe Strahl kommt wieder hinaus.', dauer: 6, p: { medium: 'wasser', winkel: 52 } },
    { text: 'In Öl gehen fast alle Strahlen geradeaus weiter, als wäre die Grenze gar nicht da.', dauer: 7, p: { medium: 'oel', winkel: 68 }, kamera: { hoehe: 34, drehung: -12 } },
  ],
  kamera: { hoehe: 36, drehung: -7, breite: 20.4, oben: 7.9 },
  quellen: [
    { titel: 'RP Photonics Encyclopedia: Fresnel Equations', url: 'https://rp-photonics.com/fresnel_equations.html' },
    { titel: 'Schott: Technical Details of D 263 (Deckglas)', url: 'https://www.schott.com/en-gb/products/d-263/technical-details' },
    { titel: 'Cargille Immersion Oil Specifications', url: 'https://cargille.com/wp-content/uploads/2024/07/Cargille_Immersion_Oil_Specifications.pdf' },
  ],
  en: {
    titel: 'Refraction at the glass',
    text: 'When light meets the boundary between two materials at an angle, it bends, because its speed is different on each side. From glass into air it bends away from the normal, and part of it is reflected. Beyond 41° nothing gets out at all: the light is reflected completely and never reaches the objective. Oil refracts almost like glass and lets these rays out too.',
    formelText: '*n*_1_ refractive index of the glass, *n*_2_ refractive index of the material above it, *θ* angle between ray and normal',
    begriffe: [
      ['Refractive index', 'How many times slower light is in a material than in vacuum: *n*\u00a0=\u00a0*c*\u00a0/\u00a0*v*.'],
      ['Normal', 'Line at right angles to the boundary. All angles are measured from it, not from the surface.'],
      ['Critical angle', 'sin *θ*_c_ = *n*_2_ / *n*_1_. At any larger angle light is totally reflected.'],
    ],
    grenze: 'Calculated for unpolarised light at 589 nm. Immersion oil labelled 1.518 is the same oil, measured at 546 nm. In total internal reflection the field still reaches about 100 nm beyond the glass. TIRF microscopy makes use of this.',
    frage: {
      text: 'A drop of oil on the cover glass gets more light into the objective. Why?',
      antworten: ['It focuses the rays like a lens', 'Oil is more transparent than air', 'Oil has almost the refractive index of glass'],
      warum: '**Almost the refractive index of glass.** So hardly anything changes at the boundary: no ray bends noticeably, and almost nothing is reflected. Even at 70°, 99.96 % gets out, while in air it is all over at 41°. The drop does not collect any light, it only takes the mirror away.',
    },
    abb: 'Cover glass, magnified 200 times, with a dye inside. Weak rays are drawn stronger than they are. Drag the normal sideways.',
    regler: { winkel: { name: 'Angle of incidence *θ*_1_' }, medium: { name: 'Above the glass', wahl: { luft: 'Air', wasser: 'Water', oel: 'Oil' } } },
    aufgabe: { text: 'Get more than 90 % of a ray at 65° or more out of the glass.', lob: 'Only oil can do that. It is the most oblique rays that make the image sharp, so with the strongest objectives you put oil on the cover glass.' },
    demo: [
      'The bright ray meets the boundary to air. It bends away from the normal, and just under 5 % turns back.',
      'Just before 41° it almost skims the surface, and more and more light turns back.',
      'Beyond 41° nothing gets out any more. The surface is now a perfect mirror.',
      'Water raises the limit to 61°. The same ray gets out again.',
      'In oil almost all rays go straight on, as if the boundary were not there at all.',
    ],
    quellen: ['RP Photonics Encyclopedia: Fresnel Equations', 'Schott: Technical Details of D 263 (cover glass)', 'Cargille Immersion Oil Specifications'],
  },
  szene(k, p) {
    // Alles liegt auf einer schrägen Tafel, damit die Winkel aus jeder Ansicht fast unverzerrt sind.
    // Koordinaten auf der Tafel: x nach rechts, y die Tafel hinauf, Grenzfläche bei y = 0
    // X0 und OBEN sind so gewählt, dass auch der flachste Strahl (70° in Öl) die Frontlinse noch in der Zeichnung trifft
    const { t, l } = k, A = 0.72, Y0 = 3.05, Z0 = 0.35, X0 = -6, H = 3, UNTEN = -3.45, OBEN = 2.5, LINSE = 0.75, RAND = 9.2, TIEF = 1.9, nm = 589;
    const tafel = k.zeige(t.gruppe()); tafel.position.set(0, Y0, Z0); tafel.rotation.x = -A;
    const welt = (x, y, z = 0) => [x, Y0 + y * Math.cos(A) + z * Math.sin(A), Z0 - y * Math.sin(A) + z * Math.cos(A)];
    const setz = (o, x, y, z = 0) => { o.position.set(x, y, z); tafel.add(o); return o; }, block = (von, bis, o) => setz(t.quader(2 * RAND, bis - von, TIEF, { glas: true, px: 2, ...o }), 0, (von + bis) / 2);
    setz(t.quader(19.3, OBEN + LINSE - UNTEN + 0.7, 0.16, { schraffur: 0 }), 0, (OBEN + LINSE + UNTEN) / 2 + 0.1, -TIEF / 2 - 0.12); setz(t.quader(19.3, 0.24, TIEF + 0.5), 0, UNTEN - 0.16, 0.05);
    for (const x of [-7, 7]) { const s = k.zeige(t.quader(0.36, 4.6, 0.36)); s.position.set(x, 2.14, -4.34); s.rotation.x = 0.41; }
    const glas = block(UNTEN, 0), wasser = block(0, OBEN, { px: 1.5, alpha: 0.17 }), eins = block(UNTEN, OBEN), naht = t.strich([[-RAND, 0, TIEF / 2 + 0.01], [RAND, 0, TIEF / 2 + 0.01]], { px: 1.2, strich: 0.4, alpha: 0.7 }); tafel.add(naht);
    // Frontlinse des Objektivs: in diesem Maßstab ein flaches Stück, das über den Rand hinausreicht
    block(OBEN + 0.02, OBEN + LINSE, { px: 2.4, alpha: 0.5 }); setz(t.kugel(0.13, { ton: 0.7, px: 1.2 }), X0, -H);

    const ende = (x, y, a, hoch) => { // Weg vom Punkt (x, y) unter dem Winkel a zum Lot bis zum Rand der Zeichnung
      const dx = Math.sin(a), dy = hoch ? Math.cos(a) : -Math.cos(a), s = Math.min((hoch ? OBEN - y : UNTEN - y) / dy, dx > 1e-9 ? (RAND - x) / dx : dx < -1e-9 ? (-RAND - x) / dx : 99); return [x + dx * s, y + dy * s, s];
    };
    /** Weg hinter der Grenze: b Winkel im Stoff, a Winkel im Glas. In der Frontlinse (auch Glas) gilt wieder a */
    const bahn = (x, a, b, hoch, z) => {
      const [xe, ye] = ende(x, 0, b, hoch), oben = hoch && ye > OBEN - 1e-6, f = Math.min(1, (RAND - Math.sign(a) * xe) / Math.max(LINSE * Math.tan(Math.abs(a)), 1e-6));
      return [[x, 0, z], [xe, ye, z], oben ? [xe + LINSE * Math.tan(a) * f, ye + LINSE * f, z] : [xe, ye, z]];
    };
    // Fächer: ein Strahl alle 8 Grad, Deckung nach den Fresnel-Formeln (Wurzel, damit auch 4 % zu sehen sind)
    const WINKEL = Array.from({ length: 10 }, (_, i) => rad(i * 8)), leer = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    const facher = l.strahlen(WINKEL.flatMap((a) => (a ? [a, -a] : [a])).map((a) => { const [x, y] = ende(X0, -H, a, true), s = Math.min(1, H / Math.cos(a) / Math.hypot(x - X0, y + H)); return [[X0, -H, 0], [X0 + (x - X0) * s, -H + (y + H) * s, 0]]; }), { nm, px: 1.5, alpha: 0.42 }); tafel.add(facher);
    const wege = WINKEL.map(() => { const o = { raus: l.strahlen([leer, leer], { nm, px: 1.5 }), rein: l.strahlen([leer, leer], { nm, px: 1.5 }) }; tafel.add(o.raus, o.rein); return o; });
    const dick = { nm, px: k.handy ? 4 : 6 }, hin = l.strahl(leer, dick), raus = l.strahl(leer, dick), rein = l.strahl(leer, dick), quelle = l.glut(1.7, { nm }), treff = l.glut(1, { nm }); tafel.add(hin, raus, rein, quelle, treff); quelle.position.set(X0, -H, 0.02);
    // Lot und Winkelmesser wandern mit dem Auftreffpunkt
    const mess = t.gruppe(); tafel.add(mess); const bogen = (r) => { const s = t.strich(Array.from({ length: 13 }, () => [0, 0, 0]), { px: 1.7 }); s.r = r; mess.add(s); return s; };
    mess.add(t.strich([[0, UNTEN - 0.65, 1.3], [0, UNTEN, 0], [0, OBEN, 0]], { px: 1.5, strich: 0.36 }), t.strich(Array.from({ length: 56 }, (_, i) => [Math.sin(i / 28 * Math.PI) * 2.5, Math.cos(i / 28 * Math.PI) * 2.5, 0]), { px: 1, alpha: 0.4, geschlossen: true }), t.striche(Array.from({ length: 35 }, (_, i) => { const a = rad(i * 10 + 10), r = (i + 1) % 3 ? 2.34 : 2.2; return [[Math.sin(a) * r, Math.cos(a) * r, 0], [Math.sin(a) * 2.5, Math.cos(a) * 2.5, 0]]; }), { px: 1, alpha: 0.6 }));
    const b1 = bogen(1.5), b2 = bogen(1.5), kreisbogen = (s, von, bis) => s.setze(Array.from({ length: 13 }, (_, i) => { const a = von + (bis - von) * i / 12; return [Math.sin(a) * s.r, Math.cos(a) * s.r, 0]; }));
    const M = 230, ph = l.photonen(M, { nm, px: 8 }); tafel.add(ph);
    const teil = Array.from({ length: M }, (_, i) => neuesPhoton({ hell: i % 5 === 0 }));

    let xh = 0, a1 = 0, a2 = null;
    const med = k.schild('', welt(-7.4, OBEN - 0.5, 0.9), { dy: 0, linie: false }); k.schild(sag('Deckglas, *n* = 1,523', 'Cover glass, *n* = 1.523'), welt(6.9, UNTEN + 0.45, 0.9), { dy: 0, linie: false });
    k.schild(sag('Farbstoff', 'Dye'), welt(X0, -H, 0), { dx: -72, dy: 6, handy: false }); k.schild(sag('Frontlinse des Objektivs', 'Front lens of the objective'), welt(5.6, OBEN + LINSE / 2, 0.9), { dy: 0, linie: false, handy: false });
    const s1 = k.schild('*θ*_1_', () => welt(xh - Math.sin(a1 / 2) * 1.95, -Math.cos(a1 / 2) * 1.95), { dy: 0, linie: false });
    const s2 = k.schild('*θ*_2_', () => { const a = a2 === null ? Math.PI - a1 / 2 : a2 / 2; return welt(xh + Math.sin(a) * 1.95, Math.cos(a) * 1.95); }, { dy: 0, linie: false });
    k.griff('winkel', () => welt(xh, UNTEN - 0.65, 1.3), { richtung: [1, 0, 0], proEinheit: 9 });

    function neuesPhoton(q) { q.a = q.hell ? null : rad(156 * k.zufall() - 78); q.u = k.zufall(); q.t = k.zufall() * 4; return q; }
    return {
      neu(p) {
        const n2 = N[p.medium], e = aus(p); a1 = rad(p.winkel); a2 = e.t2; xh = X0 + H * Math.tan(a1);
        glas.visible = p.medium !== 'oel'; wasser.visible = p.medium === 'wasser'; eins.visible = naht.visible = p.medium === 'oel'; med.text = `${sag(...NAME[p.medium])}, *n* = ${fest(n2, 3)}`;
        const z = 0.03, weg = (o, b, hoch, anteil) => { o.setze(bahn(xh, a1, b, hoch, z)); o.alpha = Math.sqrt(anteil); };
        hin.setze([[X0, -H, z], [xh, 0, z]]); treff.position.set(xh, 0, z); weg(rein, a1, false, e.R); if (a2 === null) raus.alpha = 0; else weg(raus, a2, true, 1 - e.R);
        WINKEL.forEach((a, i) => {
          const R = fresnel(GLAS, n2, a).R, b = brechung(GLAS, n2, a), q = [1, -1].map((v) => X0 + v * H * Math.tan(a)), da = q.map((x) => Math.abs(x) < RAND), w = wege[i];
          const linien = (b, hoch) => [1, -1].map((v, j) => (da[j] && (a || !j) ? bahn(q[j], v * a, v * b, hoch, 0) : leer));
          w.rein.setze(linien(a, false)); w.rein.alpha = Math.sqrt(R) * 0.42; w.raus.alpha = b === null ? 0 : Math.sqrt(1 - R) * 0.42; if (b !== null) w.raus.setze(linien(b, true));
        });
        mess.position.x = xh; kreisbogen(b1, Math.PI, Math.PI + a1); if (a2 === null) kreisbogen(b2, Math.PI - a1, Math.PI); else kreisbogen(b2, 0, a2); s2.text = a2 === null ? '*θ*_1_' : '*θ*_2_'; s1.sichtbar = s2.sichtbar = p.winkel > (k.handy ? 15 : 4);
      },
      bild(t, dt, p) {
        // Jedes Photon läuft mit c/n und entscheidet sich an der Grenze zufällig: zurück mit Wahrscheinlichkeit R
        const n2 = N[p.medium], v = 4.4;
        teil.forEach((q, i) => {
          q.t += dt; const a = q.a ?? a1, s1 = H / Math.cos(a), t1 = s1 * GLAS / v, dx = Math.sin(a), dy = Math.cos(a), xs = X0 + H * Math.tan(a); let x, y;
          if (q.t < t1) { const s = q.t * v / GLAS; x = X0 + dx * s; y = -H + dy * s; if (Math.abs(x) > RAND) return neuesPhoton(Object.assign(q, { weg: 1 })), ph.setze(i, 0, 0, 0, { a: 0 }); } else {
            const zurueck = q.u < fresnel(GLAS, n2, a).R, b = zurueck ? a : brechung(GLAS, n2, a), s = (q.t - t1) * v / (zurueck ? GLAS : n2), [xe, ye, lang] = ende(xs, 0, b, !zurueck);
            x = xs + Math.sin(b) * s; y = (zurueck ? -1 : 1) * Math.cos(b) * s;
            if (s > lang) { // in der Frontlinse oder am Ende
              const m = (s - lang) * n2 / GLAS; x = xe + dx * m; y = ye + dy * m;
              if (zurueck || ye < OBEN - 1e-6 || y > OBEN + LINSE || Math.abs(x) > RAND) { neuesPhoton(q); q.t = 0; return ph.setze(i, 0, 0, 0, { a: 0 }); }
            }
          }
          ph.setze(i, x, y, 0.06, { a: q.hell ? 0.55 : 1, gr: (q.hell ? 10 : 6.5) * (k.handy ? 0.6 : 1) });
        });
        ph.fertig();
      },
    };
  },
};
