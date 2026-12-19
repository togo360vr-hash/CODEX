'use strict';

const $ = (id) => document.getElementById(id);
const el = {
  dialogo: $('dialogo'), progresso: $('progresso'), chi: $('chi'), jp: $('jp'),
  romaji: $('romaji'), it: $('it'), ascolta: $('ascolta'), registra: $('registra'),
  riascolta: $('riascolta'), velocita: $('velocita'), stato: $('stato'),
  prec: $('prec'), succ: $('succ')
};

const CHIAVE = 'nihongo-posizione';
let dialoghi = [];
let d = 0; // dialogo corrente
let i = 0; // battuta corrente

// ---------- Contenuti ----------
async function carica() {
  try {
    const res = await fetch('dialoghi.json');
    dialoghi = await res.json();
  } catch (err) {
    stato('Impossibile caricare i dialoghi.');
    return;
  }
  dialoghi.forEach((x, n) => el.dialogo.add(new Option(x.titolo, n)));
  const salvato = JSON.parse(localStorage.getItem(CHIAVE) || '{}');
  d = Math.min(salvato.d ?? 0, dialoghi.length - 1);
  i = Math.min(salvato.i ?? 0, dialoghi[d].battute.length - 1);
  el.dialogo.value = d;
  mostra();
}

function mostra() {
  const b = dialoghi[d].battute[i];
  el.chi.textContent = b.chi || '';
  el.jp.textContent = b.jp;
  el.romaji.textContent = b.romaji;
  el.it.textContent = b.it;
  el.progresso.textContent = `${i + 1} / ${dialoghi[d].battute.length}`;
  el.prec.disabled = i === 0;
  el.succ.disabled = i === dialoghi[d].battute.length - 1;
  azzeraRegistrazione();
  localStorage.setItem(CHIAVE, JSON.stringify({ d, i }));
}

function vai(delta) {
  const n = i + delta;
  if (n < 0 || n >= dialoghi[d].battute.length) return;
  speechSynthesis.cancel();
  i = n;
  mostra();
}

el.dialogo.addEventListener('change', () => { d = Number(el.dialogo.value); i = 0; mostra(); });
el.prec.addEventListener('click', () => vai(-1));
el.succ.addEventListener('click', () => vai(1));

// ---------- Sintesi vocale ----------
let voceJa = null;

function scegliVoce() {
  const voci = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('ja'));
  voceJa = voci.find((v) => /google/i.test(v.name)) || voci[0] || null;
  if (!voceJa && speechSynthesis.getVoices().length) {
    stato('Voce giapponese non trovata: installa il pacchetto vocale giapponese nelle impostazioni di sintesi vocale.');
  }
}

if ('speechSynthesis' in window) {
  scegliVoce();
  speechSynthesis.addEventListener('voiceschanged', scegliVoce);
} else {
  el.ascolta.disabled = true;
  stato('Sintesi vocale non supportata da questo browser.');
}

el.ascolta.addEventListener('click', () => {
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(dialoghi[d].battute[i].jp);
  u.lang = 'ja-JP';
  if (voceJa) u.voice = voceJa;
  u.rate = Number(el.velocita.value);
  u.onerror = (e) => { if (e.error !== 'interrupted' && e.error !== 'canceled') stato(`Errore voce: ${e.error}`); };
  speechSynthesis.speak(u);
});

// ---------- Registrazione ----------
let recorder = null;
let urlAudio = null;
let audio = null;

function azzeraRegistrazione() {
  if (recorder && recorder.state === 'recording') recorder.stop();
  if (audio) audio.pause();
  if (urlAudio) URL.revokeObjectURL(urlAudio);
  urlAudio = null;
  el.riascolta.disabled = true;
}

async function avviaRegistrazione() {
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    stato('Registrazione non supportata (serve HTTPS e un browser recente).');
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch (err) {
    stato('Microfono non disponibile o permesso negato.');
    return;
  }
  azzeraRegistrazione();
  speechSynthesis.cancel();
  const pezzi = [];
  recorder = new MediaRecorder(stream);
  recorder.ondataavailable = (e) => { if (e.data.size) pezzi.push(e.data); };
  recorder.onstop = () => {
    stream.getTracks().forEach((t) => t.stop());
    el.registra.textContent = '🎙️ Registra';
    el.registra.classList.remove('attivo');
    if (!pezzi.length) return;
    urlAudio = URL.createObjectURL(new Blob(pezzi, { type: recorder.mimeType || 'audio/webm' }));
    el.riascolta.disabled = false;
    stato('');
  };
  recorder.start();
  el.registra.textContent = '⏹️ Stop';
  el.registra.classList.add('attivo');
  stato('Registrazione in corso…');
}

el.registra.addEventListener('click', () => {
  if (recorder && recorder.state === 'recording') recorder.stop();
  else avviaRegistrazione();
});

el.riascolta.addEventListener('click', () => {
  if (!urlAudio) return;
  if (audio) audio.pause();
  audio = new Audio(urlAudio);
  audio.play().catch(() => stato('Impossibile riprodurre la registrazione.'));
});

// ---------- Utilità ----------
function stato(msg) { el.stato.textContent = msg; }

// ---------- Offline ----------
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}

carica();
