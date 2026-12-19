#!/usr/bin/env node
// Verifica coerenza PWA: node scripts/verifica.js  (nessuna dipendenza)
'use strict';
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const errori = [];
const avvisi = [];
const leggi = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const esiste = (f) => fs.existsSync(path.join(ROOT, f));
const norm = (p) => p.replace(/^\.\//, '').replace(/^\//, '');

// 1. sw.js: CACHE e ASSETS
const sw = leggi('sw.js');
const cache = (sw.match(/const\s+CACHE\s*=\s*['"]([^'"]+)['"]/) || [])[1];
const blocco = (sw.match(/const\s+ASSETS\s*=\s*\[([\s\S]*?)\]/) || [])[1];
if (!cache) errori.push('sw.js: costante CACHE non trovata');
if (!blocco) errori.push('sw.js: array ASSETS non trovato');
const assets = blocco ? [...blocco.matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]) : [];
const elencati = new Set(assets.map(norm).filter(Boolean));

for (const a of elencati) if (!esiste(a)) errori.push(`sw.js elenca "${a}" ma il file non esiste`);
if (!assets.includes('./')) avvisi.push('sw.js: manca "./" in ASSETS (avvio offline dalla home)');

// 2. File dell'app non elencati in ASSETS
const ESCLUSI = new Set(['sw.js', 'README.md']);
const DIR_ESCLUSE = new Set(['.git', 'scripts', 'node_modules', '.github']);
const EST = /\.(html|css|js|json|png|svg|jpg|webp|mp3|ogg|woff2?)$/i;
(function scan(dir) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, e.name);
    if (e.isDirectory()) { if (!DIR_ESCLUSE.has(e.name)) scan(rel); continue; }
    if (EST.test(e.name) && !ESCLUSI.has(rel) && !elencati.has(rel)) errori.push(`"${rel}" non è in ASSETS di sw.js`);
  }
})('');

// 3. Riferimenti locali in index.html presenti in ASSETS
const html = leggi('index.html');
for (const m of html.matchAll(/(?:src|href)=["']([^"'#?]+)["']/g)) {
  const r = norm(m[1]);
  if (/^[a-z]+:/i.test(r)) continue;
  if (!esiste(r)) errori.push(`index.html riferisce "${r}" inesistente`);
  else if (!elencati.has(r)) errori.push(`index.html riferisce "${r}" non presente in ASSETS`);
}

// 4. manifest.json e icone (dimensioni lette dall'header PNG)
let manifest;
try { manifest = JSON.parse(leggi('manifest.json')); } catch (e) { errori.push(`manifest.json non valido: ${e.message}`); }
if (manifest) {
  const icons = manifest.icons || [];
  if (!icons.length) errori.push('manifest.json: "icons" vuoto');
  const taglie = new Set();
  for (const ic of icons) {
    const f = norm(ic.src);
    if (!esiste(f)) { errori.push(`icona "${f}" inesistente`); continue; }
    if (!elencati.has(f)) errori.push(`icona "${f}" non presente in ASSETS`);
    const buf = fs.readFileSync(path.join(ROOT, f));
    if (buf.toString('ascii', 1, 4) === 'PNG') {
      const reale = `${buf.readUInt32BE(16)}x${buf.readUInt32BE(20)}`;
      if (ic.sizes !== reale) errori.push(`icona "${f}": sizes "${ic.sizes}" ma il PNG è ${reale}`);
      taglie.add(reale);
    }
  }
  for (const t of ['192x192', '512x512']) if (!taglie.has(t)) errori.push(`manifest.json: manca icona ${t}`);
}

// 5. dialoghi.json
let dialoghi;
try { dialoghi = JSON.parse(leggi('dialoghi.json')); } catch (e) { errori.push(`dialoghi.json non valido: ${e.message}`); }
if (dialoghi) {
  if (!Array.isArray(dialoghi) || !dialoghi.length) errori.push('dialoghi.json: deve essere un array non vuoto');
  else dialoghi.forEach((dl, n) => {
    if (!dl.titolo) errori.push(`dialogo ${n + 1}: manca "titolo"`);
    if (!Array.isArray(dl.battute) || !dl.battute.length) { errori.push(`dialogo ${n + 1}: "battute" vuoto`); return; }
    dl.battute.forEach((b, k) => {
      for (const c of ['jp', 'romaji', 'it']) if (typeof b[c] !== 'string' || !b[c].trim()) errori.push(`dialogo ${n + 1}, battuta ${k + 1}: manca "${c}"`);
      if (b.jp && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(b.jp)) avvisi.push(`dialogo ${n + 1}, battuta ${k + 1}: "jp" senza caratteri giapponesi`);
    });
  });
}

// 6. Versione cache: se un asset è cambiato rispetto all'ultimo commit, CACHE deve cambiare
try {
  const vecchioSw = execSync('git show HEAD:sw.js', { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
  const vecchiaCache = (vecchioSw.match(/const\s+CACHE\s*=\s*['"]([^'"]+)['"]/) || [])[1];
  const cambiati = execSync('git diff --name-only HEAD', { cwd: ROOT }).toString().split('\n').filter((f) => elencati.has(f));
  if (cambiati.length && vecchiaCache === cache) {
    errori.push(`file modificati (${cambiati.join(', ')}) ma CACHE è ancora "${cache}": incrementa la versione in sw.js`);
  }
} catch { /* nessun commit precedente o git assente: controllo saltato */ }

for (const a of avvisi) console.log(`AVVISO  ${a}`);
for (const e of errori) console.log(`ERRORE  ${e}`);
console.log(errori.length ? `\n${errori.length} errori.` : `OK: ${elencati.size} asset, cache "${cache}".`);
process.exit(errori.length ? 1 : 0);
