import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/physik.js';

const nah = (ist, soll, rel = 1e-3, text = '') =>
  assert.ok(Math.abs(ist - soll) <= Math.abs(soll) * rel + 1e-12, `${text} ist ${ist}, soll ${soll}`);

test('Photonenenergie', () => {
  nah(P.photonEV(1239.841984), 1, 1e-8);
  nah(P.photonEV(532), 2.3305, 1e-4);
  nah(P.nmAusEV(P.photonEV(488)), 488, 1e-12);
  nah(P.frequenzTHz(500), 599.585, 1e-5);
  nah(P.photonenRate(1, 532), 2.678e15, 1e-3);
});
test('Brechung', () => {
  nah(P.grad(P.grenzwinkel(1.518, 1)), 41.2, 2e-3);
  nah(P.grad(P.grenzwinkel(1.518, 1.33)), 61.18, 2e-3);
  assert.equal(P.brechung(1.5, 1, P.rad(45)), null);
  assert.equal(P.grenzwinkel(1, 1.5), null);
  nah(P.fresnel(1, 1.5, 0).R, 0.04, 1e-9);
  nah(P.fresnel(1, 1.5, Math.atan(1.5)).Rp + 1, 1, 1e-9, 'Brewster');
});
test('Linse', () => {
  const l = P.linse(30, 20); nah(l.b, 60); nah(l.V, -2);
  const s = P.linse(10, 20); nah(s.b, -20); nah(s.V, 2);
  nah(P.objektivBrennweite(200, 40), 5);
  nah(P.sehfeld(22, 40), 0.55);
});
test('Numerische Apertur und Sammelanteil', () => {
  nah(P.sammelanteil(1, 1), 0.5);
  nah(P.sammelanteil(1.4, 1.518), 0.3067, 2e-3);
  nah(P.sammelanteil(0.1, 1), 0.002506, 1e-3);
  nah(P.grad(P.oeffnungswinkel(0.95, 1)), 71.805, 1e-4);
});
test('Bessel und Airy', () => {
  nah(P.besselJ(0, 0), 1); nah(P.besselJ(0, 1), 0.7651976866, 1e-8); nah(P.besselJ(1, 2), 0.5767248078, 1e-8);
  nah(P.besselJ(1, 50), -0.09751182812, 1e-6);
  assert.ok(P.airy(3.8317) < 1e-5);
  nah(P.airy(5.1356), 0.0175, 1e-2);
  nah(P.airy(1.6163), 0.5, 2e-3);
});
test('Auflösungsgrenzen', () => {
  nah(P.rayleigh(520, 1.4), 226.5, 1e-3);
  nah(P.abbeGrenze(520, 1.4), 185.71, 1e-3);
  assert.ok(P.psfLateral(P.rayleigh(520, 1.4), 520, 1.4) < 1e-5);
  nah(P.psfLateral(P.halbwertsbreite(520, 1.4) / 2, 520, 1.4), 0.5, 3e-3);
  nah(P.zweiPunkteEinsattelung(P.rayleigh(520, 1.4), 520, 1.4), 0.265, 1e-2, 'Rayleigh-Einsattelung');
  assert.ok(P.zweiPunkteEinsattelung(P.sparrow(520, 1.4) * 0.97, 520, 1.4) < 1e-3, 'Sparrow');
  assert.ok(P.zweiPunkteEinsattelung(P.sparrow(520, 1.4) * 1.06, 520, 1.4) > 1e-3, 'über Sparrow');
});
test('Tiefe', () => {
  nah(P.psf3d(0, 0, 520, 1.4, 1.518), 1, 1e-6);
  assert.ok(P.psf3d(0, P.axialNullstelle(520, 1.4, 1.518), 520, 1.4, 1.518) < 1e-5, 'axiale Nullstelle');
  nah(P.psf3d(100, 0, 520, 1.4, 1.518), P.psfLateral(100, 520, 1.4), 1e-3);
  nah(P.schaerfentiefe(550, 0.25, 1, 10, 6.5), 8800 + 2600, 1e-6);
});
test('Gitter', () => {
  const o = P.gitterOrdnungen(1000, 550, 0.5);
  assert.equal(o.filter((x) => x.imObjektiv).length, 1);
  assert.ok(P.gitterKontrast(o) < 1e-9, 'nur nullte Ordnung: kein Bild');
  const o2 = P.gitterOrdnungen(1000, 550, 0.6);
  assert.equal(o2.filter((x) => x.imObjektiv).length, 3);
  assert.ok(P.gitterKontrast(o2) > 0.9);
  const schraeg = P.gitterOrdnungen(1000, 550, 0.3, 0.3);
  assert.deepEqual(schraeg.filter((x) => x.imObjektiv).map((x) => x.m), [-1, 0]);
  let mittel = 0; for (let i = 0; i < 512; i++) mittel += P.gitterBild(i / 512, P.gitterOrdnungen(1000, 1, 1, 0, 15)) / 512;
  nah(mittel, 0.49, 0.03, 'Parseval');
});
test('Kamera', () => {
  nah(P.pixelObjekt(6.5, 100), 65); nah(P.nyquistPixel(520, 1.4), 92.86, 1e-3);
  nah(P.snr(100), 10); nah(P.snr(100, 0, 10), 7.071, 1e-3);
  const r = P.zufall(7); let s = 0, q = 0; const n = 40000;
  for (let i = 0; i < n; i++) { const k = P.poisson(5, r); s += k; q += k * k; }
  nah(s / n, 5, 0.02); nah(q / n - (s / n) ** 2, 5, 0.04);
});
test('Kontrast', () => {
  nah(P.transmission(50000, 1e-5, 1), 0.31623, 1e-4);
  nah(P.phasenkontrast(0, 0.4), 0.16, 1e-9);
  assert.ok(P.phasenkontrast(0.3, 1, 1) < 1, 'positiv: verzögert ist dunkel');
  assert.ok(P.phasenkontrast(0.3, 1, -1) > 1, 'negativ: verzögert ist hell');
  nah(P.phasenkontrast(0.01, 1, 1), 1 - 0.02, 1e-3, 'linear in phi');
  nah(P.gekreuztePolarisatoren(P.rad(45), 0.01, 27.5, 550), 1, 1e-9);
  assert.ok(P.gekreuztePolarisatoren(0, 0.01, 27.5, 550) < 1e-20);
});
test('Konfokal, Gaußstrahl, zwei Photonen', () => {
  nah(P.airyEinheit(520, 1.4), 453, 2e-3);
  nah(P.konfokalSchnitt(488, 520, 1.4, 1.518, 1), 847, 2e-2);
  nah(P.rayleighLaenge(1, 488, 1.33), 8.56, 2e-3);
  nah(P.strahlradius(P.rayleighLaenge(2, 488, 1.33), 2, 488, 1.33), 2 * Math.SQRT2, 1e-9);
  const v = P.zweiPhotonenVolumen(920, 1.0, 1.33);
  nah(v.wxy, 211.4, 1e-3); nah(v.wz, 762, 5e-3);
  nah(P.pulsVorteil(80, 100), 83000, 1e-3);
  nah(P.ebenenSignal(3, 3, 2), 0.5); assert.equal(P.ebenenSignal(9, 3, 1), 1);
});
test('Lebensdauer', () => {
  const p = P.phasor(2.6, 80); nah(p.g, 0.369, 3e-3); nah(p.s, 0.4825, 3e-3);
  nah((p.g - 0.5) ** 2 + p.s ** 2, 0.25, 1e-9, 'Universalkreis');
  const r = P.zufall(3); let s = 0, k = 0;
  while (k < 60000) { const t = P.ankunftszeit(2.6, r); if (t < 12.5) { s += t; k++; } }
  nah(P.lebensdauerAusMittel(s / k, 12.5), 2.6, 0.02);
  nah(P.fretAusAbstand(5, 5), 0.5); nah(P.fretEffizienz(1.3, 2.6), 0.5);
});
test('Farben liegen im Bildschirmbereich und haben den richtigen Ton', () => {
  for (let nm = 300; nm < 1100; nm += 5) for (const v of P.farbe(nm)) assert.ok(v >= 0 && v <= 1, `${nm}`);
  const [r1, g1, b1] = P.farbe(450); assert.ok(b1 > g1 && b1 > r1);
  const [r2, g2, b2] = P.farbe(530); assert.ok(g2 > r2 && g2 > b2);
  const [r3, g3, b3] = P.farbe(640); assert.ok(r3 > g3 && r3 > b3);
});
test('Zahlenformat', () => {
  assert.equal(P.zahl(226.5), '227'); assert.equal(P.zahl(2.3305), '2,33'); assert.equal(P.zahl(2.678e15), '2,68 · 10^15^');
  assert.equal(P.zahl(-0.5), '−0,5'); assert.equal(P.fest(1.4, 2), '1,40'); assert.equal(P.zahl(9.999e-7), '1 · 10^−6^');
});
