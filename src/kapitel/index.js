// Reihenfolge des Buchs. Jedes Kapitel ist ein eigenes Modul, siehe KAPITEL.md
import titel from './00-titel.js';
import licht from './01-licht.js';
import brechung from './02-brechung.js';
import linse from './03-linse.js';
import mikroskop from './04-mikroskop.js';
import apertur from './05-apertur.js';
import aufloesung from './06-aufloesung.js';
import koehler from './07-koehler.js';
import abbe from './08-abbe.js';
import tiefe from './09-tiefe.js';
import kamera from './10-kamera.js';
import dunkelfeld from './11-dunkelfeld.js';
import phase from './12-phase.js';
import polarisation from './13-polarisation.js';
import fluoreszenz from './14-fluoreszenz.js';
import konfokal from './15-konfokal.js';
import zweiphotonen from './16-zweiphotonen.js';
import lichtblatt from './17-lichtblatt.js';
import lebensdauer from './18-lebensdauer.js';
import bilanz from './19-bilanz.js';

export const TEILE = [['Grundlagen der Abbildung', 'Fundamentals of imaging'], ['Kontrast', 'Contrast'], ['Lasermikroskopie', 'Laser microscopy']];
/** Vorlage für Idee und Format. Der Text dazu steht in sprache.js, keine Verbindung zum Autor behaupten */
export const VORBILD_URL = 'https://iamtechartist.com/every-joule/';
const grund = [licht, brechung, linse, mikroskop, apertur, aufloesung, koehler, abbe, tiefe, kamera];
const kontrast = [dunkelfeld, phase, polarisation, fluoreszenz];
const laser = [konfokal, zweiphotonen, lichtblatt, lebensdauer, bilanz];
export const KAPITEL = [titel, ...grund, ...kontrast, ...laser];
KAPITEL.forEach((k, i) => { k.nr = i; k.seite = 2 + i * 2; if (i) [k.teil, k.teilEn] = TEILE[i <= grund.length ? 0 : i <= grund.length + kontrast.length ? 1 : 2]; });
