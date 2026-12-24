// Prüft Bewegung und Bedienung mit laufender Animation: node tests/bewegung.mjs <zielordner> <bilder|bedienung|lesen|start>
// Gezeichnet wird nur für Fotos, das hält den Test auch ohne Grafikkarte kurz
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { diene, ladePlaywright, STARTE } from './bild.mjs';
const ziel = process.argv[2], teil = process.argv[3] || 'bedienung'; await mkdir(ziel, { recursive: true });
const { s, url } = await diene(), { chromium } = ladePlaywright(), b = await chromium.launch(STARTE), meld = [];
const p = await (await b.newContext({ locale: 'de-DE', viewport: { width: 900, height: 600 } })).newPage();
p.on('pageerror', (e) => meld.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') meld.push(m.text().slice(0, 300)); });
// Eigene Uhr: Bilder werden von Hand weitergeschaltet, damit das Ergebnis nicht von der Rechnerlast abhängt
await p.addInitScript(() => { const r = []; window.requestAnimationFrame = (f) => r.push(f); let t = 1000; const st = window.setTimeout; window.setTimeout = (f, ms, ...a) => (ms === 1500 ? st(f, 0, ...a) : st(f, ms, ...a)); window.__takt = async (n, ms = 40) => { for (let i = 0; i < n; i++) { t += ms; const q = r.splice(0); for (const f of q) f(t); await Promise.resolve(); await new Promise((g) => st(g, 0)); } }; });
const foto = async (n) => { if (teil !== 'bilder') return; await p.evaluate(() => { const b = window.photon.buch; Object.getPrototypeOf(b).zeichne.call(b); }); await p.waitForTimeout(150); await p.screenshot({ path: join(ziel, n + '.png') }); }, takt = (n) => p.evaluate((k) => window.__takt(k), n);
await p.goto(url); await p.waitForFunction(() => window.photon?.buch && !document.getElementById('laden')?.matches(':not(.weg)') || window.photon?.buch?.gr, null, { timeout: 20000 }); await p.waitForTimeout(400); await p.evaluate(() => { window.photon.buch.zeichne = () => {}; });
const pruefe = async (name, fn, arg) => { const r = await p.evaluate(fn, arg); console.log(r ? 'ok  ' : 'FEHL', name); if (!r) process.exitCode = 1; };
if (teil === 'start') { await takt(20); await p.click('#bWeiter'); await takt(260); await pruefe('Weiter während des Öffnens geht nicht verloren', () => window.photon.z.nr === 1); console.log(meld.join('\n')); await b.close(); s.close(); process.exit(); }
await takt(2); await foto('1-einband'); await takt(16); await foto('2-oeffnen'); await takt(30); await foto('3-aufrichten'); await takt(50); await foto('4-titel');
await pruefe('Buch ist bereit', () => window.photon.bereit);
await p.click('#bWeiter'); await takt(20); await foto('5-blaettern'); await takt(90); await pruefe('Kapitel 1 nach Weiter', () => window.photon.z.nr === 1 && !window.photon.z.beschaeftigt && location.hash.length > 1);
if (teil === 'bedienung') {
await p.evaluate(() => { const f = window.photon; f.gehe(5); }); await takt(120); await pruefe('Sprung zu Kapitel 5', () => window.photon.z.nr === 5 && !window.photon.z.beschaeftigt);
await p.fill('#r-alpha', '960'); await takt(4); await pruefe('Regler wirkt', () => window.photon.p.alpha > 60);
await p.click('#r-medium-oel', { force: true }); await takt(8); await pruefe('Aufgabe gelöst', () => document.getElementById('aufgabe').className === 'geschafft');
await p.click('#bZurueck'); await takt(20); await takt(100); await pruefe('Zurückblättern', () => window.photon.z.nr === 4);
await p.click('#bDemo'); await takt(40); await pruefe('Vorführung läuft', () => window.photon.z.demo || !window.photon.KAPITEL[4].demo.length); await p.keyboard.press('Escape'); await takt(30); await pruefe('Vorführung beendet', () => !window.photon.z.demo);
await pruefe('Text steht auf schmalem Bildschirm von selbst da', () => !document.getElementById('blatt').hidden); await p.click('.antwort'); await takt(40); await pruefe('Antwort öffnet Klappe', () => window.photon.buch.kl.offen === 1 && document.querySelector('#artikel details').open);
await p.click('#blatt .zu'); await p.click('#bInhalt'); await pruefe('Inhalt offen', () => !document.getElementById('inhalt').hidden); await p.click('[data-nr="3"]'); await takt(120); await pruefe('Inhalt springt', () => window.photon.z.nr === 3);
await p.click('#bLicht'); await takt(30); await pruefe('Dunkelraum', () => window.photon.buch.dunkel === 1);
const g = await p.evaluate(() => { const r = document.querySelector('#griffe button').getBoundingClientRect(); return { x: r.x + 22, y: r.y + 22, v: window.photon.p.g }; });
await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.mouse.move(g.x + 60, g.y, { steps: 4 }); await p.mouse.up(); await takt(3); await pruefe('Ziehgriff ändert den Regler', (v) => window.photon.p.g < v - 0.5, g.v);
await p.keyboard.press('ArrowRight'); await takt(120); await pruefe('Pfeiltaste blättert', () => window.photon.z.nr === 4);
// Breiter Bildschirm: erst der Text, die Zeichnung liegt und steht auf, wenn man zu ihr geht
await p.setViewportSize({ width: 1280, height: 800 }); await p.waitForTimeout(150); await takt(40); const stand = () => { const b = window.photon.buch; return `${b.modus} ${b.hebung}`; };
await p.keyboard.press('ArrowRight'); await takt(120); await p.keyboard.press('ArrowLeft'); await takt(120); await pruefe('Kapitel beginnt mit dem Text, Zeichnung liegt', (s) => s === 'lesen 0' && !document.getElementById('sprung').hidden, await p.evaluate(stand));
await p.click('#sprung'); await takt(40); await pruefe('Lasche führt zur Zeichnung, sie steht auf', (s) => s === 'figur 1', await p.evaluate(stand));
await p.click('#sprung'); await takt(40); await pruefe('Lasche führt zurück zum Text', (s) => s === 'lesen 0', await p.evaluate(stand));
{ const w = await p.evaluate(() => { const b = window.photon.buch, f = b.felder.find((q) => q.id.startsWith('schild:')), V = b.buehne.position.constructor, o = b.punkt(new V(f.x + f.b / 2 - 24, 0, f.y + f.h / 2 - 9), new V()); return { x: o.x, y: o.y, name: f.id.slice(7) }; }); await p.mouse.click(w.x, w.y); await takt(40); await pruefe(`Wort „${w.name}“ hebt sein Schild hervor`, (n) => window.photon.buch.modus === 'figur' && document.querySelector('#schilder .hier')?.textContent === n, w.name); }
await p.click('#sprung'); await takt(40); await p.fill('#r-okular', '700'); await takt(40); await pruefe('Regler holt die Zeichnung nach vorn', (s) => s === 'figur 1', await p.evaluate(stand));
await p.setViewportSize({ width: 900, height: 600 }); await p.waitForTimeout(150); await takt(40);
await p.click('#bSprache'); await takt(4); await pruefe('Umschalten auf Englisch', () => document.documentElement.lang === 'en' && location.search === '?lang=en' && location.hash === '#mikroskop' && document.getElementById('bDemo').innerText.trim() === 'Watch');
await p.click('#bSprache'); await takt(4); await pruefe('Zurück auf Deutsch', () => document.documentElement.lang === 'de' && document.getElementById('bDemo').innerText.trim() === 'Vorführen');
}
if (teil === 'lesen') { // Zusammenspiel von Text und Zeichnung bei jeder Größe
const f = (fn, ...a) => p.evaluate(fn, ...a), groesse = async (width, height) => { await p.setViewportSize({ width, height }); await p.waitForTimeout(150); await takt(40); }, stand = () => f(() => { const b = window.photon.buch; return `${b.modus} ${b.hebung}`; }), offen = () => f(() => !document.getElementById('blatt').hidden);
const treffbar = (sel) => f((q) => [...document.querySelectorAll(q)].filter((e) => e.checkVisibility()).every((e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return t && (t === e || e.contains(t)); }), sel), gut = async (name, ok) => pruefe(name, (v) => v, !!ok);
const gehe = async (i) => { await f((n) => { window.photon.gehe(n); }, i); await takt(120); };
await groesse(390, 844); await gehe(4); await gut('Handy: Text steht von selbst da', await offen());
await f(() => { document.getElementById('blatt').scrollTop = 900; }); await p.click('#bWeiter'); await takt(120); await gut('Handy: neues Kapitel beginnt oben', await f(() => window.photon.z.nr === 5 && document.getElementById('blatt').scrollTop === 0));
await gut('Handy: Kreuz und Leiste treffbar', await treffbar('#blatt .zu, #leiste button')); await p.click('.probier'); await takt(30); await gut('Handy: Selbst ausprobieren zeigt die Regler', !(await offen()) && await treffbar('#regler input[type=range]'));
await p.click('#bWeiter'); await takt(120); await gut('Handy: geschlossener Text bleibt nach „Selbst ausprobieren“ nur für dieses Kapitel zu', await offen());
await groesse(844, 390); await gut('Handy quer: Kreuz treffbar', await treffbar('#blatt .zu')); await f(() => document.querySelector('.probier').scrollIntoView({ block: 'center' })); await gut('Handy quer: Selbst ausprobieren treffbar', await treffbar('.probier')); await f(() => { document.getElementById('blatt').scrollTop = 0; }); await p.mouse.move(650, 200); await p.mouse.wheel(0, 200); await p.waitForTimeout(150); await gut('Handy quer: Text rollt', await f(() => document.getElementById('blatt').scrollTop > 50));
await p.keyboard.press('Escape'); await takt(30); await p.keyboard.press('ArrowRight'); await takt(120); await gut('Esc merkt sich: Text bleibt zu', !(await offen()));
await p.click('#bText'); await takt(30); await groesse(950, 700); await gut('950 Pixel: alle Knöpfe treffbar', await treffbar('#leiste button, #blatt .zu')); await groesse(900, 700); await gut('900 Pixel: alle Knöpfe treffbar', await treffbar('#leiste button, #blatt .zu'));
await p.click('#blatt .zu'); await f(() => { window.photon.z.lies = true; }); await groesse(820, 1180); await gehe(4); await gut('Tablet: Text steht von selbst da', await offen()); await groesse(1180, 820); await gut('Tablet gedreht: Leseansicht, alles treffbar', !(await offen()) && (await stand()) === 'lesen 0' && await treffbar('#leiste button, #sprung')); await groesse(820, 1180); await gut('Tablet zurück: Text ist wieder da', await offen());
await groesse(1280, 800); await gut('Rechner: Wörter noch markiert', await f(() => window.photon.buch.felder.some((q) => q.id.startsWith('schild:')))); await p.click('#sprung'); await takt(40); await groesse(1290, 800); await gut('Fenster ziehen behält die Zeichnung', (await stand()) === 'figur 1');
await p.click('#bDemo'); await takt(20); await groesse(1280, 800); await gut('Fenster ziehen stört die Vorführung nicht', (await stand()) === 'figur 1' && await f(() => !!window.photon.z.demo)); await p.keyboard.press('Escape'); await takt(40);
for (const n of [38, 45, 52]) { await f(() => { const w = window.photon; w.z.wunsch = 'figur'; w.gehe(w.z.nr === 4 ? 5 : 4); }); await takt(n); await f(() => window.photon.ansicht('lesen')); await takt(140); await gut(`Zum Text während des Aufstehens (${n})`, (await stand()) === 'lesen 0'); } await f(() => { window.photon.z.wunsch = null; });
await gehe(5); await f(() => window.photon.setze('medium', 'oel')); await takt(10); await p.waitForTimeout(80); await takt(4); await gut('Markierung folgt dem Regler', await f(() => { const w = window.photon.buch.felder.filter((q) => q.id.startsWith('schild:')).map((q) => q.id.slice(7)); return w.every((n) => window.photon.texte.namen.includes(n)); }));
}
await pruefe('keine Fehler', () => window.photon.fehler.length === 0); console.log(meld.join('\n')); await b.close(); s.close();
