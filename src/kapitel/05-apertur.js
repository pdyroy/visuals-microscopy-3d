// Numerische Apertur: wie viel Licht ein Objektiv einsammelt
import { oeffnungswinkel, sammelanteil, grad, rad, fest, brechung } from '../physik.js';
import { sag } from '../sprache.js';

const N = { luft: 1.0, wasser: 1.333, oel: 1.518 }, NAME = { luft: ['Luft', 'Air'], wasser: ['Wasser', 'Water'], oel: ['Öl', 'Oil'] };
const na = (p) => N[p.medium] * Math.sin(rad(p.alpha));
export default {
  id: 'apertur', titel: 'Numerische Apertur',
  text: 'Ein leuchtender Punkt in der Probe schickt Photonen in alle Richtungen. Das Objektiv fängt nur die ein, die in seinen Lichtkegel fallen. Wie weit dieser Kegel offen ist, sagt die numerische Apertur. Sie bestimmt Helligkeit *und* Auflösung, und sie ist fast immer wichtiger als die Vergrößerung.',
  formel: '*NA* = *n* · sin *α*',
  formelText: '*n* Brechzahl zwischen Deckglas und Objektiv, *α* halber Öffnungswinkel des Kegels',
  begriffe: [
    ['Immersion', 'Ein Tropfen Öl oder Wasser ersetzt die Luft zwischen Deckglas und Objektiv.'],
    ['Arbeitsabstand', 'Freier Raum zwischen Frontlinse und Deckglas. Hohe *NA* kostet Abstand.'],
    ['Sammelanteil', 'Bruchteil aller Photonen, der im Kegel landet: (1 − cos *α*) / 2.'],
  ],
  grenze: 'Gezeichnet ist ein Farbstoff direkt am Deckglas, umgeben vom selben Medium wie das Objektiv. Sitzt er in Wasser, zählt dessen Brechzahl: Ein Ölobjektiv mit *NA* 1,4 sammelt dann anders, und tief in der Probe wird das Bild unschärfer.',
  frage: {
    text: 'Zwei Objektive mit derselben *NA* 0,8: eines 20-fach, eines 40-fach. Welches sammelt mehr Photonen aus einem Punkt?',
    antworten: [{ t: 'Das 40-fache' }, { t: 'Das 20-fache' }, { t: 'Beide gleich viele', richtig: true }],
    warum: '**Beide gleich viele.** Nur der Winkel des Kegels zählt. Das 40-fache verteilt dieselben Photonen aber auf die vierfache Fläche, jeder Bildpunkt wird viermal dunkler. Darum ist bei schwacher Fluoreszenz ein Objektiv mit hoher *NA* und kleiner Vergrößerung im Vorteil.',
  },
  abb: 'Ein Farbstoff strahlt in alle Richtungen. Farbig sind die Photonen, die das Objektiv erwischt, blass die verlorenen.',
  regler: [
    { id: 'alpha', name: 'Halber Winkel *α*', min: 6, max: 72, schritt: 0.5, wert: 40, einheit: '°', stellen: 1 },
    { id: 'medium', name: 'Medium davor', art: 'wahl', wahl: [['luft', 'Luft'], ['wasser', 'Wasser'], ['oel', 'Öl']], wert: 'luft' },
  ],
  werte: (p) => [
    { name: '*NA*', wert: fest(na(p), 2) },
    { name: sag('eingesammelt', 'collected'), wert: fest(sammelanteil(na(p), N[p.medium]) * 100, 1), einheit: '%' },
    { name: sag('Brechzahl *n*', 'Refractive index *n*'), wert: fest(N[p.medium], 3) },
  ],
  rechnung: (p) => [
    `*NA* = ${fest(N[p.medium], 3)} · sin ${fest(p.alpha, 1)}° = ${fest(na(p), 2)}`,
    `${sag('Anteil', 'Fraction')} = (1 − cos ${fest(p.alpha, 1)}°) / 2 = ${fest(sammelanteil(na(p), N[p.medium]) * 100, 1)} %`,
  ],
  aufgabe: { text: 'Baue ein Objektiv mit einer *NA* von mindestens 1,40.', geschafft: (p) => na(p) >= 1.4, lob: 'Geschafft, und nur mit Öl. In Luft ist bei *NA* = 1 Schluss, denn der Sinus wird nie größer als 1.' },
  demo: [
    { text: 'Der Farbstoff strahlt in alle Richtungen. Das Objektiv sieht nur einen Kegel davon.', dauer: 5, p: { alpha: 20, medium: 'luft' } },
    { text: 'Größerer Winkel, mehr Photonen. Dafür muss die Frontlinse näher heran.', dauer: 6, p: { alpha: 64 }, kamera: { hoehe: 18, drehung: -24 } },
    { text: 'Öl hat fast dieselbe Brechzahl wie das Deckglas. Nichts wird mehr weggebrochen, die *NA* steigt über 1.', dauer: 6, p: { medium: 'oel', alpha: 67.5 }, kamera: { hoehe: 20, drehung: 8, zoom: 1.35 } },
  ],
  kamera: { hoehe: 28, drehung: -8, breite: 17, oben: 6.5 },
  quellen: [
    { titel: 'Nikon MicroscopyU: Numerical Aperture', url: 'https://www.microscopyu.com/microscopy-basics/numerical-aperture' },
    { titel: 'Evident Scientific: Numerical Aperture and Resolution', url: 'https://evidentscientific.com/en/microscope-resource/knowledge-hub/anatomy/numaperture' },
  ],
  en: {
    titel: 'Numerical aperture',
    text: 'A glowing point in the sample sends photons in all directions. The objective catches only those that fall into its cone of light. How wide this cone opens is given by the numerical aperture. It sets both brightness *and* resolution, and it almost always matters more than magnification.',
    formelText: '*n* refractive index between cover glass and objective, *α* half the opening angle of the cone',
    begriffe: [
      ['Immersion', 'A drop of oil or water replaces the air between cover glass and objective.'],
      ['Working distance', 'Free space between front lens and cover glass. A high *NA* costs distance.'],
      ['Collection efficiency', 'Fraction of all photons that land in the cone: (1 − cos *α*) / 2.'],
    ],
    grenze: 'The dye is drawn right at the cover glass, surrounded by the same medium as the objective. If it sits in water, the index of water counts: an oil objective with *NA* 1.4 then collects differently, and deep in the sample the image gets blurrier.',
    frage: {
      text: 'Two objectives share the same *NA* of 0.8, one is 20×, the other 40×. Which collects more photons from a point?',
      antworten: ['The 40×', 'The 20×', 'Both the same'],
      warum: '**Both the same.** Only the angle of the cone counts. But the 40× spreads the same photons over four times the area, so every point of the image is four times dimmer. That is why an objective with high *NA* and low magnification has the edge when fluorescence is weak.',
    },
    abb: 'A dye shines in all directions. Photons caught by the objective are in colour, the lost ones are pale.',
    regler: { alpha: { name: 'Half angle *α*' }, medium: { name: 'Medium in front', wahl: { luft: 'Air', wasser: 'Water', oel: 'Oil' } } },
    aufgabe: { text: 'Build an objective with an *NA* of at least 1.40.', lob: 'Done, and only with oil. In air you stop at *NA* = 1, because the sine is never larger than 1.' },
    demo: [
      'The dye shines in all directions. The objective sees only a cone of it.',
      'A larger angle means more photons. The front lens has to come closer for that.',
      'Oil has almost the same refractive index as the cover glass. Nothing is bent away any more, and the *NA* climbs above 1.',
    ],
  },
  szene(k, p) {
    // Optische Achse waagerecht entlang +x auf Höhe Y. Farbstoff bei x = X, das Objektiv kommt von rechts.
    const { t, l, b } = k, Y = 3.3, X = -4.2, R = 1.45, L = 6.4, nm = 520;
    const glas = k.zeige(t.quader(0.2, 5.2, 4.6, { glas: true, px: 1.6 })); glas.position.set(X - 0.16, Y, 0);
    const deck = k.zeige(t.quader(0.08, 3.8, 3.8, { glas: true, px: 1.3 })); deck.position.set(X + 0.12, Y, 0);
    const fuss = k.zeige(b.fuss(0.75)); fuss.position.set(X - 0.16, 0, 0);
    const obj = k.zeige(b.objektiv({ r: 2.3, laenge: L, spitze: R, schnitt: true, achse: 'x', offen: -40 }));
    const of = b.fuss(1.05); const halter = k.zeige(of);
    const kegel = k.zeige(l.buendel([[0, 0.02], [1, 1]], { nm, alpha: 0.8 })), weiter = k.zeige(l.buendel([[0, 1], [0.6, 1.2], [2, 1.5], [L + 2.2, 1.5]], { nm, alpha: 0.55 }));
    const tropfen = k.zeige(t.drehkoerper([[0, 0], [2, 0], [1.75, 0.5], [R, 1], [0, 1]], { glas: true, px: 1.5, achse: 'x' })); tropfen.position.set(X + 0.17, Y, 0);
    kegel.position.set(X, Y, 0); const punkt = k.zeige(l.glut(1.5, { nm })); punkt.position.set(X, Y, 0);
    const bogen = k.zeige(t.strich(Array.from({ length: 13 }, () => [0, 0, 0]), { px: 1.5 })); k.zeige(t.strich([[X - 1.5, Y, 0], [10, Y, 0]], { px: 1, strich: 0.5, alpha: 0.75 }));
    const M = 260, ph = k.zeige(l.photonen(M, { nm, px: 9 }));
    const teil = Array.from({ length: M }, (_, i) => ({ s: i / M, c: 2 * k.zufall() - 1, w: k.zufall() * 6.283 }));
    let weit = 1.8;
    k.schild('*α*', () => { const a = rad(p.alpha) / 2; return [X + Math.cos(a) * 1.3, Y + Math.sin(a) * 1.3, 0]; }, { dy: 0, linie: false });
    k.schild(sag('Farbstoff', 'Dye'), [X, Y, 0], { dx: -90, dy: -64 }); k.schild(sag('Deckglas', 'Cover glass'), [X + 0.12, Y - 1.6, 1.9], { dx: -30, dy: 46 });
    const med = k.schild(sag('Luft', 'Air'), () => [X + 0.2 + weit * 0.6, Y - R * 0.8, 0.8], { dx: 26, dy: 74 }); k.schild(sag('Objektiv', 'Objective'), () => [X + weit + 3.6, Y + 2.3, 0], { dx: 30, dy: -34 });
    k.griff('alpha', () => [X + Math.cos(rad(p.alpha)) * 1.7, Y + Math.sin(rad(p.alpha)) * 1.7, 0], { richtung: [0, 1, 0], proEinheit: 24 });
    return {
      neu(p) {
        // Je größer der Winkel, desto näher muss die Frontlinse (Radius R) an den Farbstoff
        const a = rad(p.alpha); weit = Math.min(R / Math.tan(a), 5.4); const r = weit * Math.tan(a);
        obj.position.set(X + weit, Y, 0); halter.position.set(X + weit + 4.2, 0, 0); weiter.position.set(X + weit, Y, 0);
        kegel.setze([[0, 0.02], [weit, r]]); weiter.setze([[0, r], [0.6, r * 1.12], [2, r * 1.2], [Math.max(L, 9.8 - X - weit), r * 1.2]]);
        tropfen.visible = p.medium !== 'luft'; tropfen.scale.y = Math.max(weit - 0.15, 0.05); med.text = sag(...NAME[p.medium]);
        bogen.setze(Array.from({ length: 13 }, (_, i) => { const w = a * i / 12; return [X + Math.cos(w) * 1.7, Y + Math.sin(w) * 1.7, 0]; }));
      },
      bild(t, dt, p) {
        const a = rad(p.alpha), ca = Math.cos(a), v = 5;
        teil.forEach((q, i) => {
          q.s += dt * 0.3; if (q.s >= 1) { q.s -= 1; q.c = 2 * k.zufall() - 1; q.w = k.zufall() * 6.283; }
          const s = Math.sqrt(1 - q.c * q.c), drin = q.c > ca; let x = q.c * q.s * v, r = s * q.s * v;
          if (drin) { const xl = weit, rl = weit * s / q.c; x = q.s * 13; r = x < xl ? x * s / q.c : rl * 1.18; }
          ph.setze(i, X + x, Y + Math.cos(q.w) * r, Math.sin(q.w) * r, { a: drin ? 1 : Math.max(0, 0.45 * (1 - q.s)), gr: drin ? 10 : 6 });
        });
        ph.fertig();
      },
    };
  },
};
