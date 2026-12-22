// Physikkern. Reine Funktionen ohne DOM und ohne three.js, damit Node sie testen kann.
import { sag, ort } from './sprache.js';
// Einheiten stehen im Namen oder im Kommentar. Winkel in Radiant, Wellenlängen in nm (Vakuum).

export const H = 6.62607015e-34;      // J s, exakt seit 2019
export const C = 299792458;           // m/s, exakt
export const E_LADUNG = 1.602176634e-19; // C, exakt

const { PI, sin, cos, tan, asin, atan, sqrt, exp, log, abs, min, max, pow } = Math;

export const grad = (rad) => rad * 180 / PI;
export const rad = (g) => g * PI / 180;
export const klemm = (x, a, b) => min(b, max(a, x));
export const mische = (a, b, t) => a + (b - a) * t;

/* ---------- Licht ---------- */
export const photonJ = (nm) => H * C / (nm * 1e-9);
export const photonEV = (nm) => photonJ(nm) / E_LADUNG;
export const nmAusEV = (eV) => H * C / (eV * E_LADUNG) * 1e9;
export const frequenzTHz = (nm) => C / (nm * 1e-9) / 1e12;
/** Photonen pro Sekunde bei gegebener Leistung in mW */
export const photonenRate = (mW, nm) => mW * 1e-3 / photonJ(nm);

/* ---------- Brechung ---------- */
/** Brechungswinkel nach Snellius, null bei Totalreflexion */
export function brechung(n1, n2, t1) {
  const s = n1 * sin(t1) / n2;
  return abs(s) > 1 ? null : asin(s);
}
/** Grenzwinkel der Totalreflexion, null wenn n1 <= n2 */
export const grenzwinkel = (n1, n2) => (n1 > n2 ? asin(n2 / n1) : null);
/** Fresnel-Reflexionsgrade für Intensität */
export function fresnel(n1, n2, t1) {
  const t2 = brechung(n1, n2, t1);
  if (t2 === null) return { Rs: 1, Rp: 1, R: 1 };
  const a = cos(t1), b = cos(t2);
  const rs = (n1 * a - n2 * b) / (n1 * a + n2 * b);
  const rp = (n1 * b - n2 * a) / (n1 * b + n2 * a);
  return { Rs: rs * rs, Rp: rp * rp, R: (rs * rs + rp * rp) / 2 };
}

/* ---------- Linse und Mikroskop ---------- */
/** Dünne Linse: g Gegenstandsweite, f Brennweite. b Bildweite (negativ: virtuell), V Abbildungsmaßstab (negativ: umgekehrt) */
export function linse(g, f) {
  if (abs(g - f) < 1e-9) return { b: Infinity, V: -Infinity };
  const b = 1 / (1 / f - 1 / g);
  return { b, V: -b / g };
}
export const objektivBrennweite = (fTubus, M) => fTubus / M;
/** Durchmesser des sichtbaren Objektfelds in mm, SFZ = Sehfeldzahl des Okulars in mm */
export const sehfeld = (SFZ, Mobj) => SFZ / Mobj;

/* ---------- Numerische Apertur ---------- */
export const oeffnungswinkel = (NA, n) => (NA >= n ? PI / 2 : asin(NA / n));
export const apertur = (n, alpha) => n * sin(alpha);
/** Anteil der isotrop abgestrahlten Photonen, den das Objektiv einsammelt */
export const sammelanteil = (NA, n) => (1 - cos(oeffnungswinkel(NA, n))) / 2;

/* ---------- Bessel und Beugung ---------- */
/** Besselfunktionen J0 und J1 über Simpson-Integration, relative Fehler < 1e-9 für |x| < 60 */
export function besselJ(m, x) {
  const N = 2 * Math.ceil(24 + abs(x) * 0.8);
  let s = 0;
  for (let i = 0; i <= N; i++) {
    const t = PI * i / N;
    s += (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * cos(m * t - x * sin(t));
  }
  return s / (3 * N);
}
const AIRY_N = 4096, AIRY_MAX = 60;
let airyTab = null;
/** Airy-Muster (2 J1(v)/v)^2, Maximum 1 */
export function airy(v) {
  v = abs(v);
  if (!airyTab) {
    airyTab = new Float64Array(AIRY_N + 2);
    for (let i = 0; i < airyTab.length; i++) {
      const x = i / AIRY_N * AIRY_MAX;
      airyTab[i] = x < 1e-6 ? 1 : pow(2 * besselJ(1, x) / x, 2);
    }
  }
  if (v >= AIRY_MAX) return 0;
  const f = v / AIRY_MAX * AIRY_N, i = Math.floor(f);
  return mische(airyTab[i], airyTab[i + 1], f - i);
}
/** Laterale Punktbildfunktion: Abstand r in nm in der Objektebene */
export const psfLateral = (rNm, nm, NA) => airy(2 * PI * NA * rNm / nm);
export const rayleigh = (nm, NA) => 0.6098 * nm / NA;
export const abbeGrenze = (nm, NA) => nm / (2 * NA);
export const sparrow = (nm, NA) => 0.47 * nm / NA;
export const halbwertsbreite = (nm, NA) => 0.5145 * nm / NA;
/** Zwei inkohärente Punkte im Abstand dNm: Einsattelung zwischen den Gipfeln, 0 = keine Trennung, 1 = volle Trennung */
export function zweiPunkteEinsattelung(dNm, nm, NA) {
  let gipfel = 0;
  for (let i = -100; i <= 100; i++) {
    const x = i / 100 * dNm;
    gipfel = max(gipfel, psfLateral(x - dNm / 2, nm, NA) + psfLateral(x + dNm / 2, nm, NA));
  }
  const mitte = 2 * psfLateral(dNm / 2, nm, NA);
  return gipfel > 0 ? 1 - mitte / gipfel : 0;
}

/* ---------- Tiefe ---------- */
/** Axialer Abstand vom Zentrum zur ersten Nullstelle der Punktbildfunktion (paraxial), nm */
export const axialNullstelle = (nm, NA, n) => 2 * n * nm / (NA * NA);
/** Schärfentiefe im Objektraum, nm. e: kleinste auflösbare Strecke auf dem Detektor in µm */
export const schaerfentiefe = (nm, NA, n, M, eUm) => nm * n / (NA * NA) + n * eUm * 1000 / (M * NA);
/** Dreidimensionale Punktbildfunktion, skalar und paraxial (Born und Wolf). r und z in nm, Maximum 1 */
export function psf3d(rNm, zNm, nm, NA, n) {
  const v = 2 * PI * NA * rNm / nm, u = 2 * PI * NA * NA * zNm / (n * nm);
  const N = 2 * Math.ceil(16 + (abs(u) + abs(v)) * 0.7);
  let re = 0, im = 0;
  for (let i = 0; i <= N; i++) {
    const p = i / N, w = (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * besselJ0schnell(v * p) * p;
    re += w * cos(u * p * p / 2); im += w * sin(u * p * p / 2);
  }
  const k = 2 / (3 * N);
  return (re * re + im * im) * k * k;
}
// Abramowitz und Stegun 9.4.1 und 9.4.3, Fehler < 1e-7
function besselJ0schnell(x) {
  x = abs(x);
  if (x < 3) {
    const t = (x / 3) ** 2;
    return 1 + t * (-2.2499997 + t * (1.2656208 + t * (-0.3163866 + t * (0.0444479 + t * (-0.0039444 + t * 0.00021)))));
  }
  const t = 3 / x;
  const f = 0.79788456 + t * (-0.00000077 + t * (-0.0055274 + t * (-0.00009512 + t * (0.00137237 + t * (-0.00072805 + t * 0.00013558)))));
  const w = x - 0.78539816 + t * (-0.04166397 + t * (-0.00003954 + t * (0.00262573 + t * (-0.00054125 + t * (-0.00029333 + t * 0.00013558)))));
  return f * cos(w) / sqrt(x);
}

/* ---------- Beugung am Gitter ---------- */
/** Ordnungen, die das Objektiv einfängt. gNm Gitterperiode, naBel Schrägstellung der Beleuchtung als NA (0 = axial) */
export function gitterOrdnungen(gNm, nm, NA, naBel = 0, maxOrdnung = 15) {
  const liste = [];
  for (let m = -maxOrdnung; m <= maxOrdnung; m++) {
    const na = naBel + m * nm / gNm;
    liste.push({ m, na, imObjektiv: abs(na) <= NA + 1e-12 });
  }
  return liste;
}
/** Fourierkoeffizient eines Strichgitters mit Tastverhältnis 1:1 (Steg undurchlässig, Spalt durchlässig) */
export const gitterKoeffizient = (m) => (m === 0 ? 0.5 : sin(PI * m / 2) / (PI * m));
/** Kohärentes Bild des Gitters aus den eingefangenen Ordnungen. x in Perioden */
export function gitterBild(xPerioden, ordnungen) {
  let re = 0, im = 0;
  for (const o of ordnungen) {
    if (!o.imObjektiv) continue;
    const a = gitterKoeffizient(o.m), p = 2 * PI * o.m * xPerioden;
    re += a * cos(p); im += a * sin(p);
  }
  return re * re + im * im;
}
/** Michelson-Kontrast des Gitterbilds */
export function gitterKontrast(ordnungen) {
  let lo = Infinity, hi = 0;
  for (let i = 0; i < 256; i++) { const v = gitterBild(i / 256, ordnungen); lo = min(lo, v); hi = max(hi, v); }
  return hi + lo > 1e-12 ? (hi - lo) / (hi + lo) : 0;
}
/** Abbe mit Kondensor */
export const abbeKondensor = (nm, NAobj, NAkond) => nm / (NAobj + min(NAobj, NAkond));

/* ---------- Kamera ---------- */
/** Pixelgröße in der Objektebene, nm */
export const pixelObjekt = (pixelUm, M) => pixelUm * 1000 / M;
/** Größte Pixelkante im Objekt, die die Abbe-Grenze nach Nyquist noch abtastet, nm */
export const nyquistPixel = (nm, NA) => abbeGrenze(nm, NA) / 2;
/** Signal-Rausch-Verhältnis eines Pixels: N Photoelektronen, Untergrund und Ausleserauschen in Elektronen */
export const snr = (N, untergrund = 0, ausleseRauschen = 0) => N / sqrt(N + untergrund + ausleseRauschen ** 2);
/** Zufallszahlengenerator mit Startwert (mulberry32), damit Bilder reproduzierbar rauschen */
export function zufall(saat = 1) {
  let a = saat >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Poisson-verteilte Zahl; ab Mittelwert 40 Normalnäherung */
export function poisson(mittel, rnd) {
  if (mittel <= 0) return 0;
  if (mittel > 40) {
    const g = sqrt(-2 * log(1 - rnd())) * cos(2 * PI * rnd());
    return max(0, Math.round(mittel + sqrt(mittel) * g));
  }
  const L = exp(-mittel);
  let k = 0, p = 1;
  do { k++; p *= rnd(); } while (p > L);
  return k - 1;
}

/* ---------- Kontrast ---------- */
/** Lambert-Beer mit dekadischem Extinktionskoeffizienten: eps in L/(mol cm), c in mol/L, d in cm */
export const transmission = (eps, c, d) => pow(10, -eps * c * d);
/** Phasenschub in Radiant: dn Brechzahlunterschied, dUm Dicke in µm */
export const phasenschub = (dn, dUm, nm) => 2 * PI * dn * dUm * 1000 / nm;
/**
 * Phasenkontrast nach Zernike im Idealfall (das gesamte direkte Licht geht durch den Ring).
 * phi Phasenschub, tau Amplitudentransmission des Rings, vz +1 verzögertes Objekt erscheint dunkel (positiver Phasenkontrast).
 * Untergrund = tau^2
 */
export function phasenkontrast(phi, tau = 1, vz = 1) {
  // direktes Licht: tau * exp(-+ i pi/2); gestreutes Licht: exp(i phi) - 1
  const re = cos(phi) - 1, im = sin(phi) - vz * tau;
  return re * re + im * im;
}
/** Doppelbrechendes Objekt zwischen gekreuzten Polarisatoren. dn Doppelbrechung */
export const gekreuztePolarisatoren = (theta, dn, dUm, nm) =>
  pow(sin(2 * theta), 2) * pow(sin(PI * dn * dUm * 1000 / nm), 2);
export const malus = (theta) => pow(cos(theta), 2);
/** DIC: Intensität aus Phasendifferenz der beiden Teilstrahlen und Vorspannung (Bias), beide in Radiant */
export const dic = (dPhi, bias) => pow(sin((dPhi + bias) / 2), 2);

/* ---------- Konfokal ---------- */
export const airyEinheit = (nm, NA) => 1.2197 * nm / NA; // Durchmesser in der Objektebene, nm
/** Dicke des optischen Schnitts (Halbwertsbreite) in nm nach Wilhelm et al., gültig ab etwa 1 AE */
export function konfokalSchnitt(nmEx, nmEm, NA, n, AE) {
  const beugung = 0.88 * nmEm / (n - sqrt(n * n - NA * NA));
  const geometrie = sqrt(2) * n * (AE * airyEinheit(nmEm, NA)) / NA;
  return sqrt(beugung * beugung + geometrie * geometrie);
}

/* ---------- Gauß'scher Strahl ---------- */
/** Rayleighlänge in µm. w0 in µm (1/e^2-Radius der Intensität) */
export const rayleighLaenge = (w0Um, nm, n) => PI * n * w0Um * w0Um / (nm / 1000);
export const strahlradius = (zUm, w0Um, nm, n) => w0Um * sqrt(1 + pow(zUm / rayleighLaenge(w0Um, nm, n), 2));
/** Numerische Apertur (1/e^2-Halbwinkel, paraxial) zu einer Strahltaille */
export const aperturAusTaille = (w0Um, nm) => (nm / 1000) / (PI * w0Um);

/* ---------- Zwei Photonen ---------- */
/** 1/e-Radien des quadrierten Anregungsvolumens nach Zipfel, Williams und Webb 2003, in nm */
export function zweiPhotonenVolumen(nm, NA, n) {
  const wxy = NA <= 0.7 ? 0.32 * nm / (sqrt(2) * NA) : 0.325 * nm / (sqrt(2) * pow(NA, 0.91));
  const wz = 0.532 * nm / sqrt(2) / (n - sqrt(n * n - NA * NA));
  return { wxy, wz, volumenFl: pow(PI, 1.5) * wxy * wxy * wz * 1e-9 }; // nm^3 nach Femtoliter (µm^3)
}
/** Verstärkung des Zweiphotonensignals durch Pulse gegenüber Dauerstrich gleicher mittlerer Leistung. Gauß-Puls: g_p = 0,664 */
export const pulsVorteil = (fMHz, tauFs, gp = 0.664) => gp / (fMHz * 1e6 * tauFs * 1e-15);
/** Signal einer Ebene im Abstand z vom Fokus, normiert auf den Fokus. Ordnung 1: linear, Ordnung 2: Zweiphotonen */
export const ebenenSignal = (z, zR, ordnung) => (ordnung === 1 ? 1 : 1 / (1 + pow(z / zR, 2)));

/* ---------- Fluoreszenz und Lebensdauer ---------- */
export const zerfall = (t, tau) => (t < 0 ? 0 : exp(-t / tau));
/** Exponentiell verteilte Ankunftszeit in ns */
export const ankunftszeit = (tau, rnd) => -tau * log(1 - rnd());
/** Phasorkoordinaten eines einfach exponentiellen Zerfalls. tau in ns, f in MHz */
export function phasor(tauNs, fMHz) {
  const wt = 2 * PI * fMHz * 1e6 * tauNs * 1e-9;
  return { g: 1 / (1 + wt * wt), s: wt / (1 + wt * wt) };
}
/** Lebensdauer aus dem Mittelwert der Ankunftszeiten in einem Fenster 0..T (Maximum-Likelihood für einfachen Zerfall ohne Untergrund) */
export function lebensdauerAusMittel(mittel, T) {
  if (mittel >= T / 2) return Infinity;
  let lo = 1e-3, hi = 1e3;
  for (let i = 0; i < 80; i++) {
    const t = sqrt(lo * hi), x = T / t;
    const erwartet = t - (x > 500 ? 0 : T / (exp(x) - 1));
    if (erwartet < mittel) lo = t; else hi = t;
  }
  return sqrt(lo * hi);
}
export const fretEffizienz = (tauDA, tauD) => 1 - tauDA / tauD;
export const fretAusAbstand = (r, R0) => 1 / (1 + pow(r / R0, 6));
/** Anteil der Laserpulse mit mindestens einem Photon; mehr als wenige Prozent verfälschen TCSPC (Pile-up) */
export const pileUp = (mittelProPuls) => 1 - exp(-mittelProPuls);

/* ---------- Farbe des Lichts ---------- */
const lappen = (x, a, m, s1, s2) => { const t = (x - m) * (x < m ? s1 : s2); return a * exp(-t * t / 2); };
/** CIE-1931-Normspektralwerte, Näherung von Wyman, Sloan und Shirley 2013 */
export function cieXYZ(nm) {
  return [
    lappen(nm, 0.362, 442.0, 0.0624, 0.0374) + lappen(nm, 1.056, 599.8, 0.0264, 0.0323) + lappen(nm, -0.065, 501.1, 0.0490, 0.0382),
    lappen(nm, 0.821, 568.8, 0.0213, 0.0247) + lappen(nm, 0.286, 530.9, 0.0613, 0.0322),
    lappen(nm, 1.217, 437.0, 0.0845, 0.0278) + lappen(nm, 0.681, 459.0, 0.0385, 0.0725),
  ];
}
/**
 * Bildschirmfarbe einer Wellenlänge als [r,g,b] in sRGB 0..1. Spektralfarben liegen außerhalb des
 * Bildschirmfarbraums, deshalb wird entsättigt und auf volle Helligkeit gebracht.
 * Unsichtbares Licht: unter 390 nm Violettgrau, über 720 nm dunkles Rot (Konvention des Buchs).
 */
export function farbe(nm) {
  const uv = klemm((402 - nm) / 14, 0, 1), ir = klemm((nm - 708) / 14, 0, 1); // weicher Übergang ins Unsichtbare
  const [X, Y, Z] = cieXYZ(klemm(nm, 415, 680));
  let c = [
    3.2406 * X - 1.5372 * Y - 0.4986 * Z,
    -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
    0.0557 * X - 0.2040 * Y + 1.0570 * Z,
  ];
  // Negative Anteile abschneiden, Grün dabei leicht entsättigen: der Farbton läuft stetig von Violett bis Rot
  const heller = 0.2 * max(0, -c[0]);
  c = [max(0, c[0]), max(0, c[1]), max(0, c[2] + heller)];
  const hi = max(...c);
  c = c.map((v) => { v /= hi; return v <= 0.0031308 ? 12.92 * v : 1.055 * pow(v, 1 / 2.4) - 0.055; });
  return c.map((v, i) => v * (1 - uv - ir) + [0.42, 0.30, 0.62][i] * uv + [0.44, 0.06, 0.13][i] * ir);
}
export const sichtbar = (nm) => nm >= 390 && nm <= 720;

/* ---------- Zahlen auf Deutsch ---------- */
/** Tausender trennt im Deutschen ein schmales geschütztes Leerzeichen, im Englischen ein Komma */
const lies = (x, o) => { const t = x.toLocaleString(ort(), { useGrouping: 'min2', ...o }).replace('-', '−'); return sag(t.replace(/\./g, '\u202f'), t); };
/** Zahl mit Dezimalkomma und sinnvollen Stellen. stellen = signifikante Stellen */
export function zahl(x, stellen = 3) {
  if (x === Infinity) return '∞';
  if (x === -Infinity) return '−∞';
  if (!Number.isFinite(x)) return sag('nicht definiert', 'undefined');
  if (x === 0) return '0';
  const a = abs(x);
  if (a >= 1e6 || a < 1e-3) {
    let e = Math.floor(Math.log10(a)), m = x / pow(10, e);
    if (abs(Number(m.toPrecision(stellen))) >= 10) { m /= 10; e += 1; }
    return `${lies(m, { maximumSignificantDigits: stellen })} · 10^${String(e).replace('-', '−')}^`;
  }
  return lies(x, { maximumSignificantDigits: max(stellen, a >= 1000 ? 4 : 0) });
}
/** Zahl mit fester Zahl von Nachkommastellen */
export const fest = (x, n = 1) => (Number.isFinite(x)
  ? lies(x, { minimumFractionDigits: n, maximumFractionDigits: n }) : zahl(x));
