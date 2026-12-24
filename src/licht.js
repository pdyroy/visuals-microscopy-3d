// Licht: das Einzige im Buch, das Farbe hat. Farben kommen aus der Wellenlänge (physik.farbe).
// Auf hellem Papier deckt Licht wie Tinte, im Dunkelraum addiert es sich wie echtes Licht.
import * as THREE from 'three';
import { farbe, klemm } from './physik.js';
import { UNI, STRICH_VERTEX, strichGeometrie, fuelleStriche, richteAus } from './tusche.js';

const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
/** Lineare Farbe für hell (abgedunkelt, damit Gelb und Grün auf Weiß stehen) und dunkel */
export function lichtfarbe(nm) {
  const [r, g, b] = farbe(nm).map(lin);
  const L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const f = Math.min(1, 0.27 / Math.max(L, 0.001));
  const boden = nm > 720 ? 2.2 : 1;
  return { hell: new THREE.Color(r * f, g * f, b * f), dunkel: new THREE.Color(Math.min(1, r * boden), Math.min(1, g * boden), Math.min(1, b * boden)) };
}
/** CSS-Farbe einer Wellenlänge für Diagramme auf Papier */
export function tinte(nm) { return '#' + lichtfarbe(nm).hell.getHexString(); }
export function leuchtfarbe(nm) { return '#' + lichtfarbe(nm).dunkel.getHexString(); }

const MISCHUNG = {
  transparent: true, depthWrite: false,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
};
const FARB_KOPF = /* glsl */`
  uniform vec3 uHell; uniform vec3 uDunkelF; uniform float uDunkel; uniform float uAlpha; uniform float uLicht;
  vec4 lichtAus(float a, float kern) {
    a = clamp(a * uAlpha, 0.0, 1.0) * uLicht;
    vec3 f = mix(uHell, uDunkelF, uDunkel);
    f = mix(f, mix(f, vec3(1.0), 0.75), kern * uDunkel);
    vec4 o = vec4(f, 1.0);
    #ifdef SRGB_AUS
    o = linearToOutputTexel(o);
    #endif
    return vec4(o.rgb * a, a * (1.0 - 0.88 * uDunkel));
  }`;
const mitAusgabe = (s) => s.replace('KOPF', FARB_KOPF.replace('#ifdef SRGB_AUS', '').replace('#endif', ''));

function lichtUniforms(nm, alpha, extra = {}) {
  const f = lichtfarbe(nm);
  return { uHell: { value: f.hell }, uDunkelF: { value: f.dunkel }, uDunkel: UNI.uDunkel, uLicht: UNI.uLicht, uZeit: UNI.uZeit, uRes: UNI.uRes, uAlpha: { value: alpha }, ...extra };
}
/** Gibt einem Mesh die Eigenschaften nm und alpha, die man jederzeit setzen kann */
function lebendig(m, nm, alpha) {
  let _nm = nm;
  Object.defineProperty(m, 'nm', { get: () => _nm, set: (v) => { if (v === _nm) return; _nm = v; const f = lichtfarbe(v); m.material.uniforms.uHell.value.copy(f.hell); m.material.uniforms.uDunkelF.value.copy(f.dunkel); } });
  Object.defineProperty(m, 'alpha', { get: () => m.material.uniforms.uAlpha.value, set: (v) => { m.material.uniforms.uAlpha.value = v; m.visible = v > 0.003; } });
  m.alpha = alpha;
  return m;
}
/** Bilder und Karten sind blass und grau, solange die Zeichnung liegt */
function ruhend(m) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLicht = UNI.uLicht; sh.uniforms.uPapier = UNI.uPapier;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLicht; uniform vec3 uPapier;')
      .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(mix(uPapier, vec3(dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722))), 0.3), diffuseColor.rgb, uLicht);');
  };
  m.customProgramCacheKey = () => 'ruhend'; return m;
}
const flach = (l, schl) => {
  const p = l.map((q) => (q instanceof THREE.Vector3 ? q : new THREE.Vector3(...q))), a = [];
  for (let i = 0; i < p.length - (schl ? 0 : 1); i++) { const u = p[i], v = p[(i + 1) % p.length]; a.push(u.x, u.y, u.z, v.x, v.y, v.z); }
  return a;
};

export class Licht {
  constructor(wurzel) { this.wurzel = wurzel; }

  /** Lichtstrahl durch Punkte. fluss: Geschwindigkeit der Lichtpakete entlang des Strahls in Einheiten/s, 0 = still */
  strahl(punkte, { nm = 520, px = 3, alpha = 1, fluss = 0, abstand = 2.2, strich = 0 } = {}) {
    const mat = new THREE.ShaderMaterial({
      ...MISCHUNG, side: THREE.DoubleSide,
      uniforms: lichtUniforms(nm, alpha, { uPx: { value: px }, uHand: { value: 0 }, uVor: { value: 0.03 }, uFluss: { value: fluss }, uAbstand: { value: abstand }, uStrich: { value: strich } }),
      vertexShader: STRICH_VERTEX,
      fragmentShader: mitAusgabe(/* glsl */`KOPF
        uniform float uZeit; uniform float uFluss; uniform float uAbstand; uniform float uStrich;
        varying float vQuer; varying float vHalb; varying float vWeg;
        void main() {
          float r = abs(vQuer) / max(vHalb, 0.001);
          float a = 1.0 - smoothstep(vHalb - 0.6, vHalb + 0.8, abs(vQuer));
          if (uStrich > 0.0) a *= step(fract(vWeg / uStrich), 0.55);
          float puls = 1.0;
          if (uFluss != 0.0) { float s = fract((vWeg - uZeit * uFluss) / uAbstand); puls = 0.62 + 0.38 * smoothstep(0.55, 0.8, s) * (1.0 - smoothstep(0.86, 1.0, s)) * 2.0; }
          gl_FragColor = lichtAus(a * min(puls, 1.0), (1.0 - r) * 0.45);
        }`),
    });
    const m = new THREE.Mesh(strichGeometrie(flach(punkte)), mat);
    m.frustumCulled = false; m.renderOrder = 12;
    m.setze = (p) => fuelleStriche(m.geometry, flach(p));
    return lebendig(m, nm, alpha);
  }
  /** Viele Strahlen in einem Objekt: Liste von Punktlisten. Alle haben dieselbe Farbe */
  strahlen(listen, o = {}) {
    const paare = (l) => l.flatMap((p) => flach(p));
    const m = this.strahl([[0, 0, 0], [0, 0, 0]], o);
    m.geometry.dispose(); m.geometry = strichGeometrie(paare(listen));
    m.setze = (l) => fuelleStriche(m.geometry, paare(l));
    return m;
  }

  /**
   * Lichtbündel als Rotationskörper um eine Achse.
   * profil: [[s, radius, dichte?], ...]; s läuft entlang achse ab dem Ursprung des Objekts. dichte 0..1 ist die Deckung.
   */
  buendel(profil, { nm = 520, alpha = 0.5, achse = 'x', teile = 48 } = {}) {
    const n = profil.length, pos = new Float32Array(n * (teile + 1) * 3), nor = new Float32Array(pos.length), di = new Float32Array(n * (teile + 1)), idx = [];
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < teile; j++) { const a = i * (teile + 1) + j, b = a + teile + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('aD', new THREE.BufferAttribute(di, 1));
    geo.setIndex(idx);
    const setze = (pr) => {
      for (let i = 0; i < n; i++) {
        const [s, r, d = 1] = pr[Math.min(i, pr.length - 1)];
        const v = pr[Math.max(i - 1, 0)], w = pr[Math.min(i + 1, pr.length - 1)];
        const ds = w[0] - v[0] || 1e-6, dr = w[1] - v[1], l = Math.hypot(ds, dr);
        for (let j = 0; j <= teile; j++) {
          const q = i * (teile + 1) + j, k = j / teile * Math.PI * 2, cx = Math.cos(k), sx = Math.sin(k);
          pos[q * 3] = cx * r; pos[q * 3 + 1] = s; pos[q * 3 + 2] = sx * r;
          nor[q * 3] = cx * ds / l; nor[q * 3 + 1] = -dr / l; nor[q * 3 + 2] = sx * ds / l;
          di[q] = d;
        }
      }
      geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = geo.attributes.aD.needsUpdate = true;
    };
    setze(profil);
    const mat = new THREE.ShaderMaterial({
      ...MISCHUNG, side: THREE.DoubleSide, uniforms: lichtUniforms(nm, alpha),
      vertexShader: /* glsl */`attribute float aD; varying vec3 vN; varying vec3 vB; varying float vD;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vB = -mv.xyz; vD = aD; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: mitAusgabe(/* glsl */`KOPF
        varying vec3 vN; varying vec3 vB; varying float vD;
        void main() {
          float k = abs(dot(normalize(vN), normalize(vB)));
          gl_FragColor = lichtAus(vD * (0.10 + 0.90 * k) * 0.62, 0.0);
        }`),
    });
    const m = new THREE.Mesh(geo, mat);
    m.frustumCulled = false; m.renderOrder = 10; m.setze = setze;
    richteAus(m, achse);
    return lebendig(m, nm, alpha);
  }
  /** Freies Prisma aus Licht, zum Beispiel ein Lichtblatt: Quader mit weichem Rand */
  blatt(b, h, t, { nm = 488, alpha = 0.6 } = {}) {
    const mat = new THREE.ShaderMaterial({
      ...MISCHUNG, side: THREE.DoubleSide, uniforms: lichtUniforms(nm, alpha),
      vertexShader: /* glsl */`varying vec2 vU; void main() { vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: mitAusgabe(/* glsl */`KOPF varying vec2 vU; void main() { vec2 r = smoothstep(0.0, 0.04, vU) * smoothstep(0.0, 0.04, 1.0 - vU); gl_FragColor = lichtAus(r.x * r.y * 0.45, 0.0); }`),
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(b, h, t), mat); m.renderOrder = 10;
    return lebendig(m, nm, alpha);
  }
  /** Weicher leuchtender Fleck, immer zur Kamera gedreht. groesse in Einheiten (Durchmesser) */
  glut(groesse = 1, { nm = 520, alpha = 1 } = {}) {
    const mat = new THREE.ShaderMaterial({
      ...MISCHUNG, uniforms: lichtUniforms(nm, alpha),
      vertexShader: /* glsl */`varying vec2 vU; void main() { vU = uv * 2.0 - 1.0; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec2 s = vec2(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz)); mv.xy += position.xy * s; mv.xyz *= 0.995; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: mitAusgabe(/* glsl */`KOPF varying vec2 vU; void main() { float r = length(vU); if (r > 1.0) discard; float a = exp(-r * r * 4.5) * (1.0 - r * r); gl_FragColor = lichtAus(a, smoothstep(0.35, 0.0, r)); }`),
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(groesse, groesse), mat); m.renderOrder = 14; m.frustumCulled = false;
    return lebendig(m, nm, alpha);
  }
  /**
   * Wolke aus n Photonen. setze(i, x, y, z, {nm, gr, a}) bewegt eines; nach allen Änderungen fertig() rufen.
   * gr: Durchmesser in Bildschirmpunkten, a: Deckung (0 versteckt)
   */
  photonen(n, { nm = 520, px = 11 } = {}) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3), fh = new Float32Array(n * 3), fd = new Float32Array(n * 3), gr = new Float32Array(n * 2);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aH', new THREE.BufferAttribute(fh, 3));
    geo.setAttribute('aF', new THREE.BufferAttribute(fd, 3)); geo.setAttribute('aG', new THREE.BufferAttribute(gr, 2));
    const mat = new THREE.ShaderMaterial({
      ...MISCHUNG, uniforms: { uDunkel: UNI.uDunkel, uLicht: UNI.uLicht, uDpr: { value: Math.min(globalThis.devicePixelRatio || 1, 2) } },
      vertexShader: /* glsl */`attribute vec3 aH; attribute vec3 aF; attribute vec2 aG; uniform float uDpr; varying vec3 vH; varying vec3 vF; varying float vA;
        void main() { vH = aH; vF = aF; vA = aG.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); mv.xyz *= 0.998; gl_Position = projectionMatrix * mv; gl_PointSize = aG.y > 0.0 ? aG.x * uDpr : 0.0; }`,
      fragmentShader: /* glsl */`uniform float uDunkel; uniform float uLicht; varying vec3 vH; varying vec3 vF; varying float vA;
        void main() { float r = length(gl_PointCoord * 2.0 - 1.0); if (r > 1.0) discard;
          float a = mix(1.0 - smoothstep(0.62, 0.9, r), exp(-r * r * 3.6) * (1.0 - r * r), uDunkel * 0.85) * vA * uLicht;
          vec3 f = mix(vH, vF, uDunkel); f = mix(f, vec3(1.0), (1.0 - smoothstep(0.0, 0.42, r)) * mix(0.0, 0.85, uDunkel));
          vec4 o = linearToOutputTexel(vec4(f, 1.0)); gl_FragColor = vec4(o.rgb * a, a * (1.0 - 0.85 * uDunkel)); }`,
    });
    const m = new THREE.Points(geo, mat); m.frustumCulled = false; m.renderOrder = 16;
    const speicher = new Map();
    const f = (w) => { const k = Math.round(w); if (!speicher.has(k)) speicher.set(k, lichtfarbe(k)); return speicher.get(k); };
    m.anzahl = n;
    m.setze = (i, x, y, z, { nm: w = nm, gr: g = px, a = 1 } = {}) => {
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      const k = f(w); fh.set([k.hell.r, k.hell.g, k.hell.b], i * 3); fd.set([k.dunkel.r, k.dunkel.g, k.dunkel.b], i * 3);
      gr[i * 2] = g; gr[i * 2 + 1] = a;
    };
    m.fertig = () => { for (const k of ['position', 'aH', 'aF', 'aG']) geo.attributes[k].needsUpdate = true; };
    for (let i = 0; i < n; i++) m.setze(i, 0, 0, 0, { a: 0 });
    return m;
  }

  /**
   * Bildschirm oder Kamerabild: schwarze Fläche b x h mit nx x ny Bildpunkten, steht in der xy-Ebene.
   * male((u, v, i, j) => wert, {nm}) setzt Helligkeiten 0..1 (u, v von -1 bis 1); maleRGB liefert [r,g,b] 0..1 in sRGB.
   */
  schirm(b, h, { nx = 96, ny = 96, nm = 520, glatt = true } = {}) {
    const daten = new Uint8Array(nx * ny * 4).fill(255);
    const tex = new THREE.DataTexture(daten, nx, ny, THREE.RGBAFormat); tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = glatt ? THREE.LinearFilter : THREE.NearestFilter; tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), ruhend(new THREE.MeshBasicMaterial({ map: tex, fog: false, side: THREE.DoubleSide })));
    m.maleRGB = (fn) => {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const [r, g, bl] = fn((i + 0.5) / nx * 2 - 1, (j + 0.5) / ny * 2 - 1, i, j), q = (j * nx + i) * 4;
        daten[q] = klemm(r, 0, 1) * 255; daten[q + 1] = klemm(g, 0, 1) * 255; daten[q + 2] = klemm(bl, 0, 1) * 255;
      }
      tex.needsUpdate = true;
    };
    m.male = (fn, { nm: w = nm, weiss = false } = {}) => {
      const f = weiss ? [1, 1, 1] : farbe(w);
      m.maleRGB((u, v, i, j) => {
        const I = klemm(fn(u, v, i, j), 0, 1), k = I ** (1 / 2.2), kern = weiss ? 0 : Math.max(0, I - 0.75) * 1.6;
        return [(f[0] + (1 - f[0]) * kern) * k, (f[1] + (1 - f[1]) * kern) * k, (f[2] + (1 - f[2]) * kern) * k];
      });
    };
    m.male(() => 0);
    return m;
  }

  /** Höhenfläche für Intensitäten: Grundfläche b x t in der xz-Ebene. setze((x, z) => hoehe 0..1), x und z von -1 bis 1 */
  gebirge(b, t, hoehe, { nx = 96, nz = 64, nm = 520, linien = 24 } = {}) {
    const geo = new THREE.PlaneGeometry(b, t, nx, nz); geo.rotateX(-Math.PI / 2);
    const wert = new Float32Array((nx + 1) * (nz + 1)); geo.setAttribute('aW', new THREE.BufferAttribute(wert, 1));
    const mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
      uniforms: { ...lichtUniforms(nm, 1), uTusche: UNI.uTusche, uPapier: UNI.uPapier, uLinien: { value: new THREE.Vector2(linien, Math.round(linien * t / b)) } },
      vertexShader: /* glsl */`attribute float aW; varying float vW; varying vec2 vU; varying vec3 vN; void main() { vW = aW; vU = uv; vN = normalMatrix * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */`uniform vec3 uHell; uniform vec3 uDunkelF; uniform float uDunkel; uniform vec3 uTusche; uniform vec3 uPapier; uniform float uLicht; uniform vec2 uLinien; varying float vW; varying vec2 vU; varying vec3 vN;
        void main() {
          vec3 f = mix(uHell, uDunkelF, uDunkel); float n = 0.72 + 0.28 * abs(normalize(vN).z);
          vec3 k = mix(uPapier * n, f * mix(1.0, n, 0.5), clamp(pow(vW, 0.7) * 1.05, 0.0, 1.0) * uLicht);
          vec2 g = vU * uLinien; vec2 w = fwidth(g); vec2 d = abs(fract(g - 0.5) - 0.5) / max(w, vec2(1e-5));
          float l = 1.0 - smoothstep(0.35, 1.25, min(d.x, d.y));
          gl_FragColor = vec4(mix(k, uTusche, l * 0.6), 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const m = new THREE.Mesh(geo, mat);
    m.setze = (fn) => {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const w = fn(p.getX(i) / b * 2, p.getZ(i) / t * 2); wert[i] = w; p.setY(i, w * hoehe); }
      p.needsUpdate = true; geo.attributes.aW.needsUpdate = true; geo.computeVertexNormals();
    };
    let _nm = nm;
    Object.defineProperty(m, 'nm', { get: () => _nm, set: (v) => { _nm = v; const f = lichtfarbe(v); mat.uniforms.uHell.value.copy(f.hell); mat.uniforms.uDunkelF.value.copy(f.dunkel); } });
    return m;
  }

  /** Karte aus Papier, auf die man mit Canvas 2D zeichnet: zeichne(g, B, H, stil). neu() zeichnet erneut. Steht in der xy-Ebene */
  karte(b, h, zeichne, { dichte = 64 } = {}) {
    const cv = document.createElement('canvas'); cv.width = Math.round(b * dichte); cv.height = Math.round(h * dichte);
    const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h), ruhend(new THREE.MeshBasicMaterial({ map: tex, fog: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })));
    m.neu = () => {
      const d = UNI.uDunkel.value > 0.5;
      const stil = { papier: d ? '#20242f' : '#fffefb', tusche: d ? '#ece9df' : '#12141b', blass: d ? 'rgba(236,233,223,.35)' : 'rgba(18,20,27,.3)', licht: d ? leuchtfarbe : tinte, dunkel: d };
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = stil.papier; g.fillRect(0, 0, cv.width, cv.height);
      g.strokeStyle = g.fillStyle = stil.tusche; g.lineWidth = Math.max(2, dichte * 0.035); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, cv.width - g.lineWidth, cv.height - g.lineWidth);
      g.lineJoin = g.lineCap = 'round';
      zeichne(g, cv.width, cv.height, stil); g.restore(); tex.needsUpdate = true;
    };
    m.istKarte = true; m.neu();
    return m;
  }
}
