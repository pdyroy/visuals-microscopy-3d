// Numerische Apertur: wie viel Licht ein Objektiv einsammelt
import { oeffnungswinkel, sammelanteil, grad, rad, fest } from '../physik.js';
import { sag } from '../sprache.js';

const N = { luft: 1.0, wasser: 1.333, oel: 1.518 }, NAME = { luft: ['Luft', 'Air'], wasser: ['Wasser', 'Water'], oel: ['Öl', 'Oil'] };
const PROBE = 1.518; // Brechzahl des Einbettmittels um den Farbstoff, bleibt bei jedem Objektiv gleich
const na = (p) => N[p.medium] * Math.sin(rad(p.alpha));
const theta = (p) => oeffnungswinkel(na(p), PROBE), anteil = (p) => sammelanteil(na(p), PROBE) * 100; // Randstrahl im Präparat, Sammelanteil in %
export default {
  id: 'apertur', titel: 'Numerische Apertur',
  text: 'Ein leuchtender Punkt in der Probe schickt Photonen in alle Richtungen. Das Objektiv fängt nur die ein, die in seinen Lichtkegel fallen. Wie viel das ist, sagt die numerische Apertur. In ihr steckt neben dem Winkel die Brechzahl: Öl lässt Strahlen aus dem Glas, die an Luft umkehren. Die *NA* bestimmt Helligkeit *und* Auflösung und ist fast immer wichtiger als die Vergrößerung.',
  formel: '*NA* = *n* · sin *α*',
  formelText: '*n* Brechzahl zwischen Deckglas und Objektiv (Öl 1,518 bei 546\u00a0nm, wie auf der Flasche), *α* halber Öffnungswinkel des Kegels',
  begriffe: [
    ['Immersion', 'Ein Tropfen Öl oder Wasser ersetzt die Luft zwischen Deckglas und Objektiv.'],
    ['Arbeitsabstand', 'Freier Raum zwischen Frontlinse und Deckglas. Hohe *NA* kostet Abstand.'],
    ['Sammelanteil', 'Bruchteil aller Photonen, der im Kegel landet: (1\u00a0−\u00a0cos\u00a0*θ*)\u00a0/\u00a02 mit sin\u00a0*θ* = *NA*\u00a0/\u00a01,518.'],
  ],
  grenze: 'Der Farbstoff strahlt gleichmäßig und sitzt in einem Mittel mit der Brechzahl 1,518, fast wie Glas. In wässrigen Proben wirken von *NA* 1,4 nur etwa 1,33, und in der Tiefe wird das Bild unschärfer. Reflexe am Glas (Kapitel 2) sind nicht abgezogen.',
  frage: {
    text: 'Zwei Objektive mit derselben *NA* 0,8: eines 20-fach, eines 40-fach. Welches sammelt mehr Photonen aus einem Punkt?',
    antworten: [{ t: 'Das 40-fache' }, { t: 'Das 20-fache' }, { t: 'Beide gleich viele', richtig: true }],
    warum: '**Beide gleich viele.** Bei derselben Probe zählt nur die *NA*. Das 40-fache verteilt dieselben Photonen aber auf die vierfache Fläche, jeder Bildpunkt wird viermal dunkler. Darum ist bei schwacher Fluoreszenz ein Objektiv mit hoher *NA* und kleiner Vergrößerung im Vorteil.',
  },
  abb: 'Ein Farbstoff strahlt in alle Richtungen. Kräftig sind die Photonen, die das Objektiv erwischt, blass die verlorenen. Zieh das Objektiv heran.',
  regler: [
    { id: 'alpha', name: 'Halber Winkel *α*', min: 6, max: 72, schritt: 0.5, wert: 40, einheit: '°', stellen: 1 },
    { id: 'medium', name: 'Medium davor', art: 'wahl', wahl: [['luft', 'Luft'], ['wasser', 'Wasser'], ['oel', 'Öl']], wert: 'luft' },
  ],
  werte: (p) => [
    { name: '*NA*', wert: fest(na(p), 2) },
    { name: sag('eingesammelt', 'Collected'), wert: fest(anteil(p), 1), einheit: '%' },
    { name: sag('Brechzahl *n*', 'Refractive index *n*'), wert: fest(N[p.medium], 3) },
  ],
  rechnung: (p) => [
    `*NA* = ${fest(N[p.medium], 3)} · sin ${fest(p.alpha, 1)}° = ${fest(na(p), 3)}`,
    `sin *θ* = ${fest(na(p), 3)} / ${fest(PROBE, 3)}, *θ* = ${fest(grad(theta(p)), 1)}°: (1 − cos *θ*) / 2 = ${fest(anteil(p), 1)} %`,
  ],
  aufgabe: { text: 'Baue ein Objektiv mit einer *NA* von mindestens 1,40.', geschafft: (p) => na(p) >= 1.395, lob: 'Geschafft, und nur mit Öl. In Luft ist bei *NA* = 1 Schluss, denn der Sinus wird nie größer als 1.' },
  demo: [
    { text: 'Der Farbstoff strahlt in alle Richtungen. Das Objektiv sieht nur einen Kegel davon.', dauer: 5, p: { alpha: 20, medium: 'luft' } },
    { text: 'Größerer Winkel, mehr Photonen. Dafür muss das Objektiv näher heran. Viele kehren aber schon am Deckglas um.', dauer: 6, p: { alpha: 64 }, kamera: { hoehe: 18, drehung: -24 } },
    { text: 'Öl bricht fast wie das Deckglas. Jetzt kommen auch schräge Strahlen heraus, und die *NA* steigt über 1.', dauer: 6, p: { medium: 'oel', alpha: 67.5 }, kamera: { hoehe: 20, drehung: 8, zoom: 1.35 } },
  ],
  kamera: { hoehe: 28, drehung: -8, breite: 20.4, oben: 7 },
  quellen: [
    { titel: 'Nikon MicroscopyU: Numerical Aperture', url: 'https://www.microscopyu.com/microscopy-basics/numerical-aperture' },
    { titel: 'Evident Scientific: Numerical Aperture and Resolution', url: 'https://evidentscientific.com/en/microscope-resource/knowledge-hub/anatomy/numaperture' },
  ],
  en: {
    titel: 'Numerical aperture',
    text: 'A glowing point in the sample sends photons in all directions. The objective catches only those that fall into its cone of light. The numerical aperture tells you how many. Besides the angle it contains the refractive index: oil lets rays out of the glass that would turn back at air. The *NA* sets brightness *and* resolution and almost always matters more than magnification.',
    formelText: '*n* refractive index between cover glass and objective (oil 1.518 at 546\u00a0nm, as on the bottle), *α* half the opening angle of the cone',
    begriffe: [
      ['Immersion', 'A drop of oil or water replaces the air between cover glass and objective.'],
      ['Working distance', 'Free space between front lens and cover glass. A high *NA* shortens it.'],
      ['Collection efficiency', 'Fraction of all photons in the cone: (1\u00a0−\u00a0cos\u00a0*θ*)\u00a0/\u00a02 with sin\u00a0*θ* = *NA*\u00a0/\u00a01.518.'],
    ],
    grenze: 'The dye emits evenly in all directions and sits in a medium with refractive index 1.518, almost like glass. In aqueous samples an *NA* of 1.4 acts like only about 1.33, and the image gets blurrier with depth. Reflections at the glass (chapter 2) are not subtracted.',
    frage: {
      text: 'Two objectives share the same *NA* of 0.8: one is 20×, the other 40×. Which collects more photons from a point?',
      antworten: ['The 40×', 'The 20×', 'Both the same'],
      warum: '**Both the same.** For the same sample only the *NA* counts. But the 40× spreads the same photons over four times the area, so every point of the image is four times dimmer. That is why an objective with high *NA* and low magnification has the edge when fluorescence is weak.',
    },
    abb: 'A dye shines in all directions. Photons caught by the objective are drawn bold, the lost ones pale. Pull the objective closer.',
    regler: { alpha: { name: 'Half angle *α*' }, medium: { name: 'Medium in front', wahl: { luft: 'Air', wasser: 'Water', oel: 'Oil' } } },
    aufgabe: { text: 'Build an objective with an *NA* of at least 1.40.', lob: 'Done, and only with oil. In air you stop at *NA* = 1, because the sine is never larger than 1.' },
    demo: [
      'The dye shines in all directions. The objective sees only a cone of it.',
      'A larger angle means more photons. For that the objective has to come closer. But many already turn back at the cover glass.',
      'Oil refracts almost like the cover glass. Now oblique rays get out too, and the *NA* climbs above 1.',
    ],
  },
  szene(k, p) {
    // Optische Achse waagerecht entlang +x auf Höhe Y. Farbstoff bei x = X, die Oberseite des Deckglases bei X + D, das Objektiv kommt von rechts.
    // R: Radius, den der Lichtkegel an der Frontlinse hat
    const { t, l, b } = k, Y = 3.3, X = -4.6, D = 0.18, R = 1.42, L = 6.4, HOCH = 2.1, nm = 520;
    const deck = k.zeige(t.quader(0.12, 2 * HOCH, 3.8, { glas: true, px: 1.6 })); deck.position.set(X + D - 0.06, Y, 0);
    const fuss = k.zeige(b.fuss(Y - HOCH + 0.05)); fuss.position.set(X + D - 0.06, 0, 0);
    // Einbettmittel als Halbkugel um den Farbstoff: Was nach links geht, trifft ihre Fläche senkrecht und läuft geradeaus
    const mittel = k.zeige(t.drehkoerper([...Array.from({ length: 11 }, (_, i) => { const w = i / 10 * Math.PI / 2; return [Math.sin(w) * 1.25, -Math.cos(w) * 1.25]; }), [1.25, D - 0.12], [0, D - 0.12]], { glas: true, px: 1.4, achse: 'x' })); mittel.position.set(X, Y, 0);
    const obj = k.zeige(b.objektiv({ r: 2.3, laenge: L, spitze: 1.45, schnitt: true, achse: 'x', offen: -40 }));
    const halter = k.zeige(b.fuss(1.05));
    // Hinter der Frontlinse füllt das Licht die Linsen und verlässt das Objektiv als paralleles Bündel. [Abstand, Radius relativ zur Frontlinse]
    const INNEN = [[0, 1], [0.5, 1], [2.3, 1], [3.3, 1.15], [4.5, 1.15], [5.4, 1.04]], breiter = (x) => { let i = 0; while (i < INNEN.length - 2 && x > INNEN[i + 1][0]) i++; const [a, u] = INNEN[i], [c, v] = INNEN[i + 1]; return u + (v - u) * Math.min(1, (x - a) / (c - a)); };
    const kegel = k.zeige(l.buendel([[0, 0.02], [0.5, 0.5], [1, 1]], { nm, alpha: 0.8 })), weiter = k.zeige(l.buendel([...INNEN, [7, 1], [9, 1, 0]], { nm, alpha: 0.55 }));
    const rand = k.zeige(l.strahlen([1, -1].map(() => [[0, 0, 0], [0, 0, 0], [0, 0, 0]]), { nm, px: 2.2 })); rand.position.set(X, Y, 0);
    const tropfen = k.zeige(t.drehkoerper([[0, 0], [2, 0], [1.75, 0.5], [1.45, 1], [0, 1]], { glas: true, px: 1.5, achse: 'x' })); tropfen.position.set(X + D, Y, 0);
    kegel.position.set(X, Y, 0); const punkt = k.zeige(l.glut(1.3, { nm })); punkt.position.set(X, Y, 0);
    const leer = Array.from({ length: 13 }, () => [0, 0, 0]), bogen = k.zeige(t.strich(leer, { px: 1.5 })), zeiger = k.zeige(t.strich([[0, 0, 0], [0, 1, 0]], { px: 1.1 }));
    k.zeige(t.strich([[X - 2.2, Y, 0], [10, Y, 0]], { px: 1, strich: 0.5, alpha: 0.75 }));
    const M = 280, ph = k.zeige(l.photonen(M, { nm, px: 9 }));
    const teil = Array.from({ length: M }, (_, i) => ({ s: i / M, c: 2 * k.zufall() - 1, w: k.zufall() * 6.283 }));
    let weit = 1.8, vorn = R, alphaOrt = [0, 0, 0];
    k.schild('*α*', () => alphaOrt, { dy: 0, linie: false });
    k.schild(sag('Farbstoff', 'Dye'), [X, Y, 0], { dx: -96, dy: 34 }); k.schild(sag('Deckglas', 'Cover glass'), [X + D - 0.06, Y + HOCH, 0], { dx: -44, dy: -24 }); k.schild(sag('Einbettmittel', 'Mounting medium'), [X - 0.75, Y + 0.95, 0], { dx: -84, dy: -30, handy: false });
    const med = k.schild(sag('Luft', 'Air'), () => [X + D + (weit - D) * 0.55, Y - R * 0.8, 0.8], { dx: 26, dy: 74 }); k.schild(sag('Objektiv', 'Objective'), () => [X + weit + 3.6, Y + 2.3, 0], { dx: 30, dy: -34, handy: false });
    k.griff('alpha', () => [X + weit + 1.1, Y + 1.95, 0], { richtung: [-1, 0, 0], proEinheit: 16 });
    return {
      neu(p) {
        // Der Randstrahl läuft im Präparat unter th und nach der Brechung am Deckglas unter a. Je größer a, desto näher muss die Frontlinse heran
        const a = rad(p.alpha), ta = Math.tan(a), knick = D * Math.tan(theta(p)); weit = Math.min(D + (R - knick) / ta, 5.6); vorn = knick + (weit - D) * ta;
        obj.position.set(X + weit, Y, 0); halter.position.set(X + weit + 4.2, 0, 0); weiter.position.set(X + weit, Y, 0);
        kegel.setze([[0, 0.02], [D, knick], [weit, vorn]]); rand.setze([1, -1].map((v) => [[0, 0, 0], [D, v * knick, 0], [weit, v * vorn, 0]]));
        const ende = 9.9 - X - weit; weiter.setze([...INNEN.map(([x, f]) => [x, vorn * f]), [Math.max(L + 0.1, ende - 3), vorn * 1.04], [ende, vorn * 1.04, 0]]);
        tropfen.visible = p.medium !== 'luft'; tropfen.scale.y = weit - D; med.text = sag(...NAME[p.medium]);
        // Winkelbogen im Freiraum vor dem Objektiv. Ist er zu eng für das Zeichen, steht es darüber
        const xs = X + D - knick / ta, rb = Math.min(1.7, 0.86 * (X + weit - xs)), eng = rb < 1; zeiger.visible = eng;
        bogen.setze(leer.map((_, i) => { const w = a * i / 12; return [xs + Math.cos(w) * rb, Y + Math.sin(w) * rb, 0]; }));
        const [xm, ym] = [xs + Math.cos(a * 0.6) * rb, Y + Math.sin(a * 0.6) * rb]; alphaOrt = eng ? [xm + 0.05, Y + 2.5, 0] : [xs + Math.cos(a / 2) * rb * 0.72, Y + Math.sin(a / 2) * rb * 0.72, 0]; if (eng) zeiger.setze([[xm, ym, 0], [xm + 0.05, Y + 2.25, 0]]);
      },
      bild(t, dt, p) {
        const ca = Math.cos(rad(p.alpha)), n2 = N[p.medium];
        teil.forEach((q, i) => {
          q.s += dt * 0.3; if (q.s >= 1) { q.s -= 1; q.c = 2 * k.zufall() - 1; q.w = k.zufall() * 6.283; }
          const s = Math.sqrt(1 - q.c * q.c), s2 = PROBE * s / n2, c2 = s2 < 1 ? Math.sqrt(1 - s2 * s2) : 0, drin = q.c > 0 && c2 > ca, weg = q.s * 5, bis = q.c > 0 ? D / q.c : 99; let x, r, da = true;
          if (drin) { x = q.s * 13; r = x < D ? x * s / q.c : D * s / q.c + (Math.min(x, weit) - D) * s2 / c2; if (x > weit) r *= breiter(x - weit); }
          else if (weg < bis) { x = q.c * weg; r = s * weg; }
          else if (s2 >= 1) { x = 2 * D - q.c * weg; r = s * weg; } // Totalreflexion an der Oberseite des Deckglases
          else { x = D + c2 * (weg - bis); r = s * bis + s2 * (weg - bis); da = x < weit || r > (x < weit + 2.2 ? 1.65 : 2.35); } // trifft außen auf das Objektiv
          ph.setze(i, X + x, Y + Math.cos(q.w) * r, Math.sin(q.w) * r, { a: drin ? 1 : da ? Math.max(0, 0.45 * (1 - q.s)) : 0, gr: drin ? 10 : 6 });
        });
        ph.fertig();
      },
    };
  },
};
