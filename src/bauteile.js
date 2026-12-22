// Wiederkehrende Geräte und Proben, damit alle Kapitel dieselbe Zeichensprache sprechen.
// Vereinbarung: achse ist die optische Achse ('x', 'y' oder 'z'). Ursprung und Richtung stehen je Bauteil im Kommentar.
import * as THREE from 'three';
import { richteAus, FARBE, papierMaterial } from './tusche.js';

export class Bauteile {
  constructor(t, l) { this.t = t; this.l = l; }

  /** Objektiv. Ursprung = Frontlinse (Probenseite), der Körper wächst in +achse. schnitt: aufgeschnitten, zeigt Linsen */
  objektiv({ achse = 'y', r = 1.05, laenge = 3.4, schnitt = false, offen = 0, spitze = 0.34 } = {}) {
    const L = laenge, g = this.t.gruppe();
    if (!schnitt) {
      g.add(this.t.drehkoerper([[0, 0], [spitze, 0], [spitze + 0.06, 0.06], [r * 0.62, L * 0.2], [r * 0.7, L * 0.2], [r * 0.7, L * 0.34], [r, L * 0.44], [r, L * 0.86], [r * 0.74, L * 0.87], [r * 0.74, L], [0, L]]));
      for (const [h, rr] of [[0.5, 1], [0.56, 1], [0.74, 1], [0.8, 1]]) { const k = this.t.kreis(r * rr + 0.01, { px: 1.1 }); k.position.y = L * h; g.add(k); }
      const n = 36, rillen = [];
      for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2, x = Math.cos(w) * (r + 0.012), z = Math.sin(w) * (r + 0.012); rillen.push([[x, L * 0.6, z], [x, L * 0.71, z]]); }
      g.add(this.t.striche(rillen, { px: 0.9 }));
    } else {
      const w = 0.13;
      g.add(this.t.drehkoerper([[spitze, 0], [spitze + 0.06, 0.02], [r * 0.7, L * 0.22], [r * 0.7, L * 0.34], [r, L * 0.44], [r, L * 0.86], [r * 0.74, L * 0.87], [r * 0.74, L], [r * 0.74 - w, L], [r * 0.74 - w, L * 0.84], [r - w, L * 0.82], [r - w, L * 0.47], [r * 0.7 - w, L * 0.36], [r * 0.7 - w, L * 0.24], [spitze - 0.02, 0.1], [spitze, 0]], { bogen: 220, offen }));
      const linsen = [[spitze * 1.9, 0.07, Infinity, spitze * 1.05], [r * 1.02, 0.29, -2.6, 0.9], [r * 1.5, 0.56, 2.1, 1.6], [r * 1.5, 0.74, 2.4, 2.4]];
      for (const [d, h, r1, r2] of linsen) { const o = this.t.linse(d, r1, r2, { achse: 'y', randdicke: 0.14, px: 1.3 }); o.position.y = L * h; g.add(o); }
    }
    g.userData.laenge = L;
    return richteAus(g, achse);
  }
  /** Laserkopf. Ursprung = Austrittsöffnung, der Strahl geht nach +achse, der Körper liegt in -achse */
  laser({ achse = 'x', laenge = 4.2, r = 0.8 } = {}) {
    const g = this.t.gruppe(), k = this.t.quader(r * 2, laenge, r * 2); k.position.y = -laenge / 2 - 0.3; g.add(k);
    const n = this.t.zylinder(0.34, 0.34, 0.32); n.position.y = -0.16; g.add(n);
    const rippen = [];
    for (let i = 1; i < 9; i++) { const y = -0.3 - laenge * i / 9; rippen.push([[-r, y, r + 0.01], [r, y, r + 0.01]], [[r + 0.01, y, -r], [r + 0.01, y, r]], [[-r - 0.01, y, -r], [-r - 0.01, y, r]]); }
    g.add(this.t.striche(rippen, { px: 0.9 }));
    return richteAus(g, achse);
  }
  /** Lampe mit Gehäuse. Ursprung = Austrittsöffnung, Licht nach +achse */
  lampe({ achse = 'x', r = 0.95, laenge = 2.4 } = {}) {
    const g = this.t.gruppe(this.t.drehkoerper([[0, -laenge], [r * 0.7, -laenge], [r, -laenge * 0.86], [r, -0.12], [r * 0.82, 0], [r * 0.7, 0], [r * 0.5, -0.5], [0, -0.7]]));
    for (const h of [0.3, 0.42, 0.54, 0.66]) { const k = this.t.kreis(r + 0.01, { px: 1 }); k.position.y = -laenge * h; g.add(k); }
    return richteAus(g, achse);
  }
  /** Kamera. Ursprung = Sensorfenster, der Körper liegt in +achse */
  kamera({ achse = 'x', b = 2, tiefe = 1.8 } = {}) {
    const g = this.t.gruppe(), k = this.t.quader(b, tiefe, b); k.position.y = tiefe / 2 + 0.35; g.add(k);
    const f = this.t.drehkoerper([[b * 0.26, 0], [b * 0.38, 0], [b * 0.38, 0.35], [b * 0.26, 0.35], [b * 0.26, 0]]); g.add(f);
    const s = this.t.quader(b * 0.34, 0.04, b * 0.34, { ton: 0.8, umriss: false }); s.position.y = 0.3; g.add(s);
    return richteAus(g, achse);
  }
  /** Punktdetektor (Photomultiplier). Ursprung = Eintrittsfenster, Körper in +achse */
  detektor({ achse = 'x', r = 0.7, laenge = 2.2 } = {}) {
    const g = this.t.gruppe(this.t.zylinder(r, r, laenge)); g.children[0].position.y = laenge / 2 + 0.12;
    const f = this.t.zylinder(r * 0.8, r * 0.8, 0.12, { ton: 0.75 }); f.position.y = 0.06; g.add(f);
    for (const h of [0.35, 0.5, 0.65, 0.8]) { const k = this.t.kreis(r + 0.01, { px: 0.9 }); k.position.y = laenge * h; g.add(k); }
    return richteAus(g, achse);
  }
  /** Spiegel als Platte, Normale entlang +z. Zum Umlenken um 45 Grad drehen: rotation.y oder rotation.x */
  spiegel(b = 1.8, h = 1.8, dicke = 0.2) {
    const g = this.t.gruppe(this.t.quader(b, h, dicke)), l = [];
    for (let i = 0; i < 7; i++) { const x = -b / 2 + b * (i + 0.5) / 7; l.push([[x, -h / 2, -dicke / 2 - 0.01], [Math.min(x + 0.3, b / 2), h / 2, -dicke / 2 - 0.01]]); }
    g.add(this.t.striche(l, { px: 0.9 }));
    return g;
  }
  /** Strahlteiler oder dichroitischer Spiegel: Glasplatte, Normale entlang +z */
  strahlteiler(b = 1.8, h = 1.8, dicke = 0.1) { return this.t.quader(b, h, dicke, { glas: true, px: 1.6 }); }
  /** Filter: runde Glasscheibe in Fassung. Achse wie angegeben */
  filter({ achse = 'x', r = 0.9 } = {}) {
    return richteAus(this.t.gruppe(this.t.drehkoerper([[r, -0.14], [r + 0.16, -0.14], [r + 0.16, 0.14], [r, 0.14], [r, -0.14]]), this.t.zylinder(r, r, 0.08, { glas: true, px: 1 })), achse);
  }
  /** Irisblende. setze(r) stellt den Öffnungsradius ein */
  iris({ achse = 'x', aussen = 1.4, r = 0.8, lamellen = 9 } = {}) {
    const g = this.t.gruppe(this.t.drehkoerper([[aussen, -0.14], [aussen + 0.2, -0.14], [aussen + 0.2, 0.14], [aussen, 0.14], [aussen, -0.14]]));
    const N = 54, pos = new Float32Array((N + 1) * 6), idx = [];
    for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(idx);
    const ton = new THREE.Color(); (this.t.toene ||= []).push([ton, 0.22]); ton.lerpColors(FARBE.papier, FARBE.tusche, 0.22);
    const m = new THREE.Mesh(geo, papierMaterial({ farbe: ton, seite: THREE.DoubleSide })); m.castShadow = true; g.add(m);
    const kreis = (q) => Array.from({ length: 48 }, (_, i) => { const w = i / 48 * Math.PI * 2; return [Math.cos(w) * q, 0, Math.sin(w) * q]; });
    const rand = this.t.strich(kreis(r), { geschlossen: true, px: 1.8 }), l = this.t.striche(Array.from({ length: lamellen }, () => [[0, 0, 0], [0, 0, 0]]), { px: 1.1 });
    g.add(rand, l);
    g.setze = (q) => {
      q = Math.max(0.02, Math.min(q, aussen - 0.02));
      for (let i = 0; i <= N; i++) { const w = i / N * Math.PI * 2, k = i * 6; pos[k] = Math.cos(w) * q; pos[k + 2] = Math.sin(w) * q; pos[k + 3] = Math.cos(w) * aussen; pos[k + 5] = Math.sin(w) * aussen; }
      geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
      rand.setze(kreis(q));
      l.setze(Array.from({ length: lamellen }, (_, i) => { const w = i / lamellen * Math.PI * 2, v = w + 0.9; return [[Math.cos(w) * q, 0, Math.sin(w) * q], [Math.cos(v) * aussen, 0, Math.sin(v) * aussen]]; }));
    };
    g.setze(r);
    return richteAus(g, achse);
  }
  /** Lochblende: Platte mit Loch, Normale entlang achse. setze(r) ändert den Lochradius */
  lochblende({ achse = 'x', b = 2.4, r = 0.1 } = {}) { const g = this.iris({ achse, aussen: b / 2, r, lamellen: 0 }); return g; }
  /** Objektträger mit Deckglas, liegt in der xz-Ebene. Ursprung = Oberseite des Objektträgers, dort liegt die Probe */
  objekttraeger({ b = 7, t = 2.6, deckglas = true, spalt = 0.16 } = {}) {
    const g = this.t.gruppe(), o = this.t.quader(b, 0.22, t, { glas: true, px: 1.6 }); o.position.y = -0.11; g.add(o);
    if (deckglas) { const d = this.t.quader(t * 0.9, 0.06, t * 0.9, { glas: true, px: 1.2 }); d.position.y = spalt + 0.03; g.add(d); g.userData.deckglas = d; }
    return g;
  }
  /** Zelle mit Kern, flach auf y = 0. glas: durchsichtig, damit man Licht darin sieht */
  zelle({ r = 1.4, hoehe = 0.7, saat = 1, glas = true, kern = true } = {}) {
    const g = this.t.gruppe(), geo = new THREE.SphereGeometry(1, 40, 20), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), w = Math.atan2(z, x);
      const f = 1 + 0.13 * Math.sin(w * 2 + saat) + 0.08 * Math.sin(w * 3 + saat * 2.7) + 0.05 * Math.sin(w * 5 + saat * 1.3);
      p.setXYZ(i, x * r * f, Math.max(y, -0.35) * hoehe + 0.35 * hoehe, z * r * f * 0.85);
    }
    geo.computeVertexNormals();
    g.add(this.t.koerper(geo, { glas, kante: 0, px: 1.6 }));
    if (kern) { const k = this.t.kugel(r * 0.34, { glas: true, px: 1.3 }); k.scale.y = 0.62; k.position.set(r * 0.12, hoehe * 0.55, 0); g.add(k); g.userData.kern = k; }
    return g;
  }
  /** Küvette aus Glas, offen nach oben. Ursprung = Mitte des Bodens */
  kuevette({ b = 2.4, h = 4, t = 2.4, fuellung = 0.82 } = {}) {
    const g = this.t.gruppe(), a = this.t.quader(b, h, t, { glas: true, px: 1.8 }); a.position.y = h / 2; g.add(a);
    const y = h * fuellung, x = b / 2 - 0.06, z = t / 2 - 0.06;
    g.add(this.t.strich([[-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z]], { geschlossen: true, px: 1.1 }));
    g.userData.pegel = y;
    return g;
  }
  /** Fuß mit Stange für Bauteile auf dem optischen Tisch. Ursprung = Boden, Stange bis hoehe */
  fuss(hoehe, { b = 0.9 } = {}) {
    const p = this.t.quader(b * 1.2, 0.14, b); p.position.y = 0.07;
    const h = this.t.zylinder(0.24, 0.24, hoehe * 0.45); h.position.y = hoehe * 0.225 + 0.1;
    const s = this.t.zylinder(0.11, 0.11, hoehe); s.position.y = hoehe / 2;
    return this.t.gruppe(p, h, s);
  }
  /** Linse in Fassung auf Fuß. Ursprung = Linsenmitte; der Fuß reicht hoehe nach unten. userData.linse ist das Glas */
  linseAufFuss({ d = 3, r1 = 4, r2 = 4, hoehe = 3, achse = 'x' } = {}) {
    const g = this.t.gruppe(), l = this.t.linse(d, r1, r2, { achse }), f = this.fuss(hoehe - d / 2 - 0.08); f.position.y = -hoehe;
    const ring = this.t.ring(d / 2 + 0.06, 0.09, { achse }); g.add(l, ring, f); g.userData.linse = l;
    return g;
  }
  /** Optische Schiene entlang x, liegt auf y = 0. Mit Millimeterteilung */
  schiene(l = 20, { b = 0.9 } = {}) {
    const g = this.t.gruppe(this.t.quader(l, 0.16, b)); g.children[0].position.y = 0.08;
    const s = []; for (let i = 0; i <= l * 2; i++) { const x = -l / 2 + i / 2; s.push([[x, 0.17, b / 2], [x, 0.17, b / 2 - (i % 10 === 0 ? 0.42 : i % 2 ? 0.12 : 0.22)]]); }
    g.add(this.t.striche(s, { px: 0.8, hand: 0.2 }));
    return g;
  }
  /** Auge im Schnitt. Ursprung = Hornhaut, blickt nach -achse, der Augapfel liegt in +achse */
  auge({ achse = 'x', r = 1.3 } = {}) {
    const g = this.t.gruppe(), k = this.t.kugel(r, { glas: true, px: 1.8 }); k.position.y = r + 0.12; g.add(k);
    const hh = this.t.kugel(r * 0.55, { glas: true, px: 1.3 }); hh.position.y = r * 0.62; hh.scale.set(1, 0.9, 1); g.add(hh);
    const l = this.t.linse(r * 0.8, 0.9, 0.6, { achse: 'y', px: 1.3 }); l.position.y = r * 0.62; g.add(l);
    const i = this.iris({ achse: 'y', aussen: r * 0.62, r: r * 0.24, lamellen: 0 }); i.position.y = r * 0.42; g.add(i); g.userData.iris = i;
    g.userData.netzhaut = 2 * r + 0.05;
    return richteAus(g, achse);
  }
  /** Zebrafischlarve entlang +x (Kopf bei +x), durchsichtig. laenge in Einheiten */
  fischlarve({ laenge = 6 } = {}) {
    const g = this.t.gruppe(), prof = [[0, -0.5], [0.012, -0.47], [0.02, -0.36], [0.034, -0.2], [0.046, -0.02], [0.062, 0.14], [0.082, 0.26], [0.09, 0.34], [0.08, 0.42], [0.05, 0.48], [0, 0.5]];
    const k = this.t.drehkoerper(prof.map(([r, h]) => [r * laenge * 0.85, h * laenge]), { glas: true, px: 1.7, zweiseitig: false }); k.rotation.z = -Math.PI / 2; k.scale.x = 1.25; g.add(k);
    const d = this.t.kugel(laenge * 0.085, { glas: true, px: 1.3 }); d.position.set(laenge * 0.17, -laenge * 0.065, 0); d.scale.set(1.5, 0.9, 0.95); g.add(d);
    for (const z of [1, -1]) { const a = this.t.kugel(laenge * 0.03, { ton: 0.7, px: 1.2 }); a.position.set(laenge * 0.4, laenge * 0.02, z * laenge * 0.055); a.scale.z = 0.5; g.add(a); }
    const L = laenge, f = this.t.platte([[-0.5 * L, 0], [-0.46 * L, 0.05 * L], [-0.3 * L, 0.075 * L], [-0.05 * L, 0.07 * L], [0.05 * L, 0.04 * L], [-0.05 * L, -0.045 * L], [-0.3 * L, -0.07 * L], [-0.46 * L, -0.05 * L]], 0.01, { glas: true, px: 1, alpha: 0.16 }); g.add(f);
    const somiten = []; for (let i = 0; i < 16; i++) { const x = L * (-0.42 + i * 0.032), r = L * (0.018 + i * 0.0014); somiten.push([[x, r, 0.02], [x + L * 0.014, 0, 0.02]], [[x + L * 0.014, 0, 0.02], [x, -r, 0.02]]); }
    g.add(this.t.striche(somiten, { px: 0.9 }));
    return g;
  }
  /**
   * Aufrechtes Lichtmikroskop, steht auf y = 0, optische Achse bei x = 0, z = 0. Höhe etwa 9.
   * userData.y nennt die Höhen: leuchtfeld, kondensor, probe, objektiv (Frontlinse), tubus, zwischenbild, okular
   */
  mikroskop({ schnitt = true } = {}) {
    const t = this.t, g = t.gruppe();
    const fuss = t.quader(5.4, 0.7, 3); fuss.position.set(-0.9, 0.35, 0); g.add(fuss);
    const S = new THREE.Shape(); S.moveTo(-3.4, 0.6); S.lineTo(-2.2, 0.6); S.bezierCurveTo(-2.3, 2, -2.35, 3, -2.3, 4.2); S.bezierCurveTo(-2.25, 5.5, -1.7, 6, -0.9, 6.1); S.lineTo(-0.9, 7.1); S.lineTo(-1.6, 7.1); S.bezierCurveTo(-3.1, 7, -3.7, 6, -3.75, 4.4); S.bezierCurveTo(-3.8, 3, -3.6, 2, -3.4, 0.6);
    g.add(t.platte(S, 1.1));
    const y = { leuchtfeld: 0.72, kondensor: 2.1, probe: 2.95, objektiv: 3.3, tubus: 6.2, zwischenbild: 7.9, okular: 8.7 };
    const lf = t.zylinder(0.62, 0.55, 0.22); lf.position.y = 0.8; g.add(lf);
    const kon = t.linse(1.3, 1.1, 1.4, { achse: 'y' }); kon.position.y = y.kondensor; const kr = t.ring(0.72, 0.1); kr.position.y = y.kondensor; g.add(kon, kr);
    const tisch = t.platte([[-1.9, -1.4], [1.9, -1.4], [1.9, 1.4], [-1.9, 1.4]], 0.16, { loecher: [Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * 6.2832) * 0.42, Math.sin(i / 24 * 6.2832) * 0.42])] });
    tisch.rotation.x = -Math.PI / 2; tisch.position.y = y.probe - 0.3; g.add(tisch);
    const ot = this.objekttraeger({ b: 2.8, t: 1 }); ot.position.y = y.probe; g.add(ot);
    const o = this.objektiv({ r: 0.62, laenge: 2, schnitt, spitze: 0.2 }); o.position.y = y.objektiv; g.add(o);
    const rev = t.drehkoerper([[0.5, 0], [1, 0.1], [1, 0.35], [0.8, 0.5], [0.5, 0.5], [0.5, 0]]); rev.position.y = 5.3; g.add(rev);
    const w = 0.12, R = 0.75;
    const rohr = t.drehkoerper([[R, 0], [R, 2.3], [R - 0.18, 2.4], [R - 0.18, 3.1], [R - 0.18 - w, 3.1], [R - 0.18 - w, 2.3], [R - w, 2.2], [R - w, 0], [R, 0]], schnitt ? { bogen: 215 } : {}); rohr.position.y = 5.8; g.add(rohr);
    const tl = t.linse(1.2, 2.6, 2.6, { achse: 'y' }); tl.position.y = y.tubus; const ok = t.linse(0.94, 1.4, 1.1, { achse: 'y' }); ok.position.y = y.okular; g.add(tl, ok);
    for (const z of [1, -1]) { const k = t.zylinder(0.48, 0.48, 0.34, { achse: 'z' }); k.position.set(-2.9, 1.7, z * 0.72); g.add(k); const k2 = t.zylinder(0.26, 0.26, 0.24, { achse: 'z' }); k2.position.set(-2.9, 1.7, z * 1); g.add(k2); }
    g.userData.y = y;
    return g;
  }
}
