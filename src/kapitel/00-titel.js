// Titelbild: ein ganzes Mikroskop. Weißes Licht besteht aus Photonen aller Farben, die Probe schluckt einen Teil davon.
import { sag } from '../sprache.js';

export default {
  id: 'titel', titel: 'Strahlengang', abb: 'Weißes Licht von unten, eine gefärbte Probe in der Mitte, ein Auge oben. Tippe links auf ein Kapitel.',
  en: { titel: 'Light Path', abb: 'White light from below, a stained sample in the middle, an eye at the top. Tap a chapter on the left.' },
  buchblick: { hoehe: 40 },
  kamera: { hoehe: 20, drehung: 14, oben: 12.4, breite: 11 },
  szene(k) {
    k.wurzel.scale.setScalar(1.12); const m = k.zeige(k.b.mikroskop()), y = m.userData.y, X = 0.6; m.position.set(X, 0, 0); m.scale.setScalar(1);
    const auge = k.zeige(k.b.auge({ achse: 'y', r: 0.9 })); auge.position.set(X, 9.25, 0);
    const zelle = k.zeige(k.b.zelle({ r: 0.42, hoehe: 0.2, saat: 4 })); zelle.position.set(X, y.probe, 0);
    // Bündel vor der Probe: Beleuchtung. Nach der Probe: was übrig bleibt
    const vor = k.zeige(k.l.buendel([[0.9, 0.42], [y.kondensor, 0.55], [y.probe + 0.05, 0.05]], { nm: 560, alpha: 0.35, achse: 'y' }));
    const nach = k.zeige(k.l.buendel([[y.probe + 0.05, 0.05], [y.objektiv, 0.17], [y.objektiv + 0.6, 0.38], [y.tubus, 0.38], [y.zwischenbild, 0.05], [y.okular, 0.2], [9.35, 0.12], [10.95, 0.02]], { nm: 610, alpha: 0.5, achse: 'y' }));
    vor.position.x = nach.position.x = X;
    const bahn = [[0.9, 0.36], [y.kondensor, 0.46], [y.probe, 0.03], [y.objektiv, 0.14], [y.objektiv + 0.6, 0.3], [y.tubus, 0.3], [y.zwischenbild, 0.03], [y.okular, 0.16], [9.35, 0.1], [10.95, 0]];
    const N = 90, ph = k.zeige(k.l.photonen(N, { px: 9 }));
    const teil = Array.from({ length: N }, (_, i) => ({ s: i / N, w: k.zufall() * 6.283, r: 0.25 + 0.75 * Math.sqrt(k.zufall()), nm: 420 + 260 * k.zufall(), durch: false }));
    for (const q of teil) q.durch = k.zufall() < (q.nm > 570 ? 0.92 : 0.12); // rot gefärbte Probe
    k.schild(sag('Lampe', 'Lamp'), [X, 0.95, 0.6], { dx: 120, dy: 6 });
    k.schild(sag('Kondensor', 'Condenser'), [X + 0.7, y.kondensor, 0], { dx: 100, dy: 0 });
    k.schild(sag('Probe', 'Sample'), [X + 0.4, y.probe, 0.3], { dx: 120, dy: -8 });
    k.schild(sag('Objektiv', 'Objective'), [X + 0.55, y.objektiv + 1.1, 0], { dx: 100, dy: -10 });
    k.schild(sag('Okular', 'Eyepiece'), [X + 0.55, y.okular, 0], { dx: 90, dy: 0 });
    return {
      bild(t, dt) {
        teil.forEach((q, i) => {
          q.s += dt * 0.09; if (q.s > 1) q.s -= 1;
          const h = 0.9 + q.s * 10.05; let j = 0; while (j < bahn.length - 2 && h > bahn[j + 1][0]) j++;
          const f = (h - bahn[j][0]) / (bahn[j + 1][0] - bahn[j][0]), r = k.P.mische(bahn[j][1], bahn[j + 1][1], f) * q.r, dreh = q.w + (h > y.zwischenbild ? Math.PI : 0) + (h > y.probe ? Math.PI : 0);
          ph.setze(i, X + Math.cos(dreh) * r, h, Math.sin(dreh) * r, { nm: q.nm, a: h > y.probe && !q.durch ? 0 : 1 });
        });
        ph.fertig();
      },
    };
  },
};
