/* ==== DA MODIFICARE ==== */
const INSTAGRAM = "https://www.instagram.com/mypoppylab/";
const CATALOGO = "https://poppylab.netlify.app/";
/* foto in /foto, "id" è il numero del gioiello nel catalogo */
const CREAZIONI = [
  { id: "p78", testo: "Panda" },
  { id: "p19", testo: "Bassotto col maglione" },
  { id: "p17", testo: "Cuori e coccinella" },
  { id: "p30", testo: "Collana con l'ape" },
  { id: "p52", testo: "Anelli a fascia" },
  { id: "p26", testo: "Bracciale con coccinella" },
  { id: "p28", testo: "Cuore origami" },
  { id: "p94", testo: "Cuori neri e oro" },
  { id: "p03", testo: "Orecchini margherita" },
  { id: "p36", testo: "Spilla con ciondoli" },
  { id: "p84", testo: "Natale" },
  { id: "p16", testo: "Anello dorato" }
];
/* ======================= */

const $ = id => document.getElementById(id);
/* ---------- Lingua: i testi italiani sono la chiave, le traduzioni stanno in ja.js ---------- */
const chiede = new URLSearchParams(location.search).get("lang");
let lingua = "it";
try { lingua = localStorage.getItem("mypoppylab-lingua") || (navigator.language.startsWith("ja") ? "ja" : "it"); } catch {}
if (chiede === "ja" || chiede === "it") lingua = chiede;
const t = testo => {
  if (lingua !== "ja") return testo;
  if (testo.startsWith("Parti da: ")) return t(testo.slice(10)) + "から始める";
  return JA[testo] ?? testo;
};
function traduci() {
  document.documentElement.lang = lingua;
  for (const e of document.querySelectorAll("[data-t]")) { e.testoIt ??= e.innerHTML.trim(); e.innerHTML = t(e.testoIt); }
  for (const a of ["aria-label", "alt", "title"]) for (const e of document.querySelectorAll(`[${a}]`)) {
    e.attrIt ??= {}; e.attrIt[a] ??= e.getAttribute(a); e.setAttribute(a, t(e.attrIt[a]));
  }
  traduci.titolo ??= document.title; document.title = t(traduci.titolo);
  const d = document.querySelector("meta[name=description]"); traduci.desc ??= d.content; d.content = t(traduci.desc);
  $("lingua").textContent = lingua === "ja" ? "Italiano" : "日本語"; $("lingua").lang = lingua === "ja" ? "it" : "ja";
}

const fermo = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-ig]").forEach(a => a.href = INSTAGRAM);
document.querySelectorAll("[data-catalogo]").forEach(a => a.href = CATALOGO);

/* ---------- Perline ---------- */
const COL = 13, RIG = 14;
const largo = r => COL - r % 2;            // le righe dispari hanno una perlina in meno: è lo sfalsamento della tessitura
const COLORI = {
  K: ["Nero", "#26221f"], W: ["Bianco", "#f7f2ea"], G: ["Oro galvanizzato", "#d8a530"], R: ["Rosso", "#c8323a"],
  P: ["Rosa", "#ec86ab"], S: ["Salmone", "#ea9a80"], Y: ["Giallo", "#f5c92f"], V: ["Verde", "#2d8055"],
  T: ["Turchese", "#49b7b5"], B: ["Blu", "#2f56a6"], L: ["Lilla", "#a78bd0"]
};
const MOTIVI = {
  Panda: [".KK.......KK.", "KKKWWWWWWKKK", ".KWWWWWWWWWK.", ".WWWWWWWWWW.", ".WKKWWWWWKKW.", "WKWKWWWWKWKW", "WWKKWWWWWKKWW", "WWWWWKKWWWWW", ".WWWWWKWWWWW.", ".WWWWWWWWWW.", "...WWWWWWW..."],
  Cuore: ["..GGG...GGG..", ".GKKG..GKKG.", ".GKKKGGGKKKG.", "GKKKKKKKKKKG", ".GKKKKKKKKKG.", ".GKKKKKKKKG.", "..GKKKKKKKG..", "..GKKKKKKG..", "...GKKKKKG...", "...GKKKKG...", "....GKKKG....", "....GKKG....", ".....GKG.....", ".....GG....."],
  Coccinella: ["....K...K....", "....KKKK....", "...KWKKKWK...", "..RRKKKKRR..", "..RRRRKRRRR..", ".RKKRKKRKKR.", ".RRKRRKRRKRR.", ".RRRRKKRRRR.", ".RKKRRKRRKKR.", "..RRRKKRRR..", "...RRRKRRR...", "....RKKR...."],
  Ape: [".WWW.....WWW.", "WWWWW..WWWWW", "WWWWWYYYWWWWW", ".WWWYKKYWWW.", "..WWKKKKKWW..", "...YYYYYY...", "...YYYYYYY...", "...KKKKKK...", "...KKKKKKK...", "...YYYYYY...", "....YYYYY....", "....KKKK....", ".....KKK.....", ".....KK....."],
  Fiore: ["....PPPPP....", "...PPPPPP...", ".PP.PPPPP.PP.", "PPPPPPPPPPPP", "PPPPPYYYPPPPP", "PPPPYYYYPPPP", ".PPPYYYYYPPP.", "PPPPYYYYPPPP", "PPPPPYYYPPPPP", "PPPPPPPPPPPP", ".PP.PPPPP.PP.", "...PPPPPP...", "....PPPPP...."]
};
const vuota = () => Array.from({ length: RIG }, (_, r) => Array(largo(r)).fill("."));
const griglia = nome => vuota().map((riga, r) => MOTIVI[nome][r] ? [...MOTIVI[nome][r]] : riga);

const tinta = (hex, q) => {                // q<0 scurisce, q>0 schiarisce
  const n = parseInt(hex.slice(1), 16), m = q < 0 ? 0 : 255, a = Math.abs(q);
  return "rgb(" + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (m - v) * a)) + ")";
};
const timbri = new Map();
function timbro(k, u) {                    // una perlina cilindrica, disegnata una volta per colore e misura
  const px = Math.max(4, Math.round(u)), chiave = k + px;
  if (timbri.has(chiave)) return timbri.get(chiave);
  const c = document.createElement("canvas"); c.width = c.height = px;
  const g = c.getContext("2d"), b = COLORI[k][1], oro = k === "G", s = px * .035;
  const lucido = g.createLinearGradient(0, 0, px, 0);
  [[0, -.5], [.16, -.12], [.3, oro ? .7 : .42], [.42, .06], [.72, -.1], [.88, oro ? .3 : -.2], [1, -.55]].forEach(([p, q]) => lucido.addColorStop(p, tinta(b, q)));
  g.fillStyle = lucido;
  g.beginPath(); g.roundRect(s, s, px - 2 * s, px - 2 * s, px * .2); g.fill();
  const capo = g.createLinearGradient(0, 0, 0, px);
  capo.addColorStop(0, "rgba(255,255,255,.35)"); capo.addColorStop(.14, "rgba(255,255,255,0)");
  capo.addColorStop(.84, "rgba(0,0,0,0)"); capo.addColorStop(1, "rgba(0,0,0,.34)");
  g.fillStyle = capo; g.fill();
  timbri.set(chiave, c);
  return c;
}
const posX = (r, c) => c + (r % 2) / 2;
function tela(cv) {                        // adatta il canvas ai pixel dello schermo
  const d = Math.min(devicePixelRatio || 1, 2.5), w = cv.clientWidth, h = cv.clientHeight;
  cv.width = Math.round(w * d); cv.height = Math.round(h * d);
  const g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0);
  return { g, w, h, d };
}
function miniatura(cv, gr) {
  cv.width = cv.height = 140;
  const g = cv.getContext("2d"), u = 10;
  const piene = gr.map((q, r) => q.some(k => k !== ".") ? r : -1).filter(r => r >= 0);
  const dy = (140 - (piene.at(-1) - piene[0] + 1) * u) / 2 - piene[0] * u;
  gr.forEach((q, r) => q.forEach((k, c) => k !== "." && g.drawImage(timbro(k, u), 5 + posX(r, c) * u, dy + r * u, u, u)));
}

/* ---------- Ciondolo appeso: si tesse, dondola, si trascina ---------- */
class Ciondolo {
  constructor(cv, passo = 26) {
    Object.assign(this, { cv, passo, a: 0, v: 0, perle: [], cadono: [], t: 0, visibile: false, preso: null });
    new ResizeObserver(() => { this.misura(); this.sveglia(); }).observe(cv);
    new IntersectionObserver(e => { this.visibile = e.at(-1).isIntersecting; this.sveglia(); }).observe(cv);
    cv.addEventListener("pointerdown", e => { this.preso = { x: e.clientX, a: this.a }; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", e => {
      if (this.preso) {
        const n = Math.max(-this.max, Math.min(this.max, this.preso.a - (e.clientX - this.preso.x) / this.leva));
        this.v = (n - this.a) * 20; this.a = n;
      } else if (e.pointerType === "mouse") this.v -= e.movementX * .0016;
      this.sveglia();
    });
    for (const x of ["pointerup", "pointercancel"]) cv.addEventListener(x, () => { this.preso = null; this.sveglia(); });
  }
  misura() {
    Object.assign(this, tela(this.cv));
    this.u = Math.min(this.w * .66 / COL, this.h * .5 / RIG);
    this.gancio = this.h * .27;
    this.leva = this.gancio + this.h * .5;   // il perno sta sopra il bordo, come una catenina lunga
    this.max = Math.max(.03, Math.min(.4, (this.w / 2 - this.u * 7.4) / (this.leva + this.u * 7)));   // non deve uscire dal riquadro
  }
  mostra(gr, tessi) {
    if (!this.g) this.misura();
    if (tessi && !fermo) for (const p of this.perle.slice(0, this.messe())) this.cadono.push({ ...p, vx: (Math.random() - .5) * 160, vy: -Math.random() * 190, dx: 0, dy: 0, g: 0, vg: (Math.random() - .5) * 9 });
    this.perle = [];
    gr.forEach((q, r) => {
      const riga = q.map((k, c) => ({ k, r, x: posX(r, c) - COL / 2 })).filter(p => p.k !== ".");
      this.perle.push(...(r % 2 ? riga.reverse() : riga));
    });
    const centrali = this.perle.filter(p => Math.abs(p.x + .5) < .6);
    this.su = Math.min(...(centrali.length ? centrali : this.perle).map(p => p.r), RIG);
    this.t = tessi && !fermo ? 0 : 1e9;
    if (!tessi) this.spinta(.5);
    this.sveglia();
  }
  spinta(q) { this.v += (this.v < 0 ? -1 : 1) * q * this.max * 3.6; this.sveglia(); }
  messe() { return Math.min(this.perle.length, Math.floor(this.t / this.passo)); }
  sveglia() {
    if (this.raf || !this.visibile || !this.g) return;
    this.prima = performance.now();
    this.raf = requestAnimationFrame(t => this.giro(t));
  }
  giro(ora) {
    this.raf = 0;
    const dt = Math.min(.04, Math.max(0, (ora - this.prima) / 1000));
    this.t += dt * 1000;
    if (fermo) { if (!this.preso) this.a = 0; this.v = 0; }
    else if (!this.preso) { this.v += (-13 * this.a - .75 * this.v) * dt; this.a += this.v * dt; const m = this.max * 3.4; this.v = Math.max(-m, Math.min(m, this.v)); if (Math.abs(this.a) > this.max) { this.a = Math.sign(this.a) * this.max; this.v *= -.2; } }
    for (const p of this.cadono) { p.vy += 1500 * dt; p.dx += p.vx * dt; p.dy += p.vy * dt; p.g += p.vg * dt; }
    this.cadono = this.cadono.filter(p => p.dy < this.h);
    this.disegna();
    const vivo = this.preso || this.cadono.length || this.t < this.perle.length * this.passo + 400 || Math.abs(this.a) + Math.abs(this.v) > .002;
    if (vivo && this.visibile) { this.prima = ora; this.raf = requestAnimationFrame(t => this.giro(t)); }
  }
  luogo(p) { return [p.x * this.u, this.gancio + (p.r - this.su) * this.u + this.u * .5]; }
  disegna() {
    const { g, w, h, u } = this, perno = this.gancio - this.leva;
    g.clearRect(0, 0, w, h);
    g.save(); g.translate(w / 2, perno); g.rotate(this.a); g.translate(0, -perno);
    // catenina
    const apri = Math.min(w * .42, this.gancio * (w < 500 ? .42 : 1.1)), alto = -h * .3, k = (this.gancio - alto) / this.gancio;
    for (const s of [-1, 1]) for (const [colore, sp, dash] of [["#8a6212", 3.4, [4.500, 3]], ["#f0cb68", 1.7, [4, 3.5]]]) {
      g.strokeStyle = colore; g.lineWidth = sp; g.setLineDash(dash);
      g.beginPath(); g.moveTo(s * apri * k, alto); g.lineTo(0, this.gancio - u * .25); g.stroke();
    }
    g.setLineDash([]);
    g.shadowColor = "rgba(70,20,10,.33)"; g.shadowBlur = 0;
    const n = this.messe();
    // ombra unica dietro la tessitura
    g.shadowColor = "transparent"; g.fillStyle = "rgba(90,35,20,.22)";
    for (let i = 0; i < n; i++) { const [x, y] = this.luogo(this.perle[i]); g.fillRect(x + u * .55, y + u * .75, u, u); }
    for (let i = 0; i < n; i++) {
      const p = this.perle[i], [x, y] = this.luogo(p), e = Math.min(1, (this.t - i * this.passo) / 260), z = 1 + (1 - e) ** 2 * .9;
      g.globalAlpha = Math.min(1, e * 2 + .2);
      g.drawImage(timbro(p.k, u * this.d), x - u * (z - 1) / 2, y - u * (z - 1) / 2 - (1 - e) ** 2 * u, u * z, u * z);
    }
    g.globalAlpha = 1;
    // anellino
    g.lineWidth = Math.max(2, u * .16); g.strokeStyle = "#a87a1c";
    g.beginPath(); g.ellipse(0, this.gancio + u * .15, u * .24, u * .42, 0, 0, 7); g.stroke();
    // ago e filo mentre tesse
    if (n && n < this.perle.length) {
      const [x, y] = this.luogo(this.perle[n]), cx = x + u / 2, cy = y + u / 2, onda = Math.sin(this.t / 70) * u * .5, l = u * 5.2;
      const ax = cx + l * .72, ay = cy + l * .55 + onda;
      g.strokeStyle = "#fff"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx, cy);
      g.bezierCurveTo(cx - u * 3, cy + u * 5, ax - u, ay + u * 4, ax, ay); g.stroke();
      g.strokeStyle = "#4a4643"; g.lineCap = "round"; g.lineWidth = Math.max(2, u * .13); g.beginPath(); g.moveTo(cx, cy); g.lineTo(ax, ay); g.stroke(); g.lineCap = "butt";
    }
    for (const p of this.cadono) {
      const [x, y] = this.luogo(p);
      g.save(); g.translate(x + u / 2 + p.dx, y + u / 2 + p.dy); g.rotate(p.g); g.drawImage(timbro(p.k, u * this.d), -u / 2, -u / 2, u, u); g.restore();
    }
    g.restore();
  }
}

const bottoneMotivo = nome => {
  const b = document.createElement("button"), c = document.createElement("canvas");
  b.type = "button"; b.title = nome; b.setAttribute("aria-label", nome);
  miniatura(c, griglia(nome)); b.append(c);
  return b;
};

const eroe = new Ciondolo($("ciondolo"));
for (const nome in MOTIVI) {
  const b = bottoneMotivo(nome);
  b.onclick = () => {
    for (const x of $("motivi").children) x.setAttribute("aria-pressed", x === b);
    eroe.mostra(griglia(nome), true); eroe.spinta(.9);
  };
  $("motivi").append(b);
}
$("motivi").firstChild.click();

/* ---------- Nastro di foto ---------- */
const nastro = $("nastro"), cat = $("cat");
for (const c of CREAZIONI) {
  const a = document.createElement("a"), s = document.createElement("span"), i = new Image(), b = document.createElement("b");
  a.href = CATALOGO + "#" + c.id; a.target = "_blank"; a.rel = "noopener"; a.draggable = false;
  i.src = "foto/" + c.id + ".jpg"; i.alt = c.testo; i.draggable = false;
  b.textContent = c.testo; b.dataset.t = ""; s.append(i); a.append(s, b); nastro.append(a);
  a.onclick = e => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (trascinato) return;
    cat.src = a.href;
    $("catalogo").scrollIntoView();
  };
}
cat.src = CATALOGO;
let trascinato = false, presa = null;
nastro.addEventListener("pointerdown", e => { trascinato = false; if (e.pointerType === "mouse" && !e.button) presa = { x: e.clientX, s: nastro.scrollLeft }; });
addEventListener("pointermove", e => {
  if (!presa) return;
  const d = e.clientX - presa.x;
  if (Math.abs(d) > 5) { trascinato = true; nastro.style.scrollSnapType = "none"; nastro.scrollLeft = presa.s - d; }
});
addEventListener("pointerup", () => { if (presa) { presa = null; nastro.style.scrollSnapType = ""; } });
const passoNastro = v => nastro.scrollBy({ left: v * nastro.clientWidth * .7, behavior: fermo ? "auto" : "smooth" });
$("indietro").onclick = () => passoNastro(-1);
$("avanti").onclick = () => passoNastro(1);
nastro.addEventListener("keydown", e => { if (e.target === nastro && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); passoNastro(e.key === "ArrowLeft" ? -1 : 1); } });
const frecce = () => {
  $("indietro").disabled = nastro.scrollLeft < 5;
  $("avanti").disabled = nastro.scrollLeft > nastro.scrollWidth - nastro.clientWidth - 5;
};
nastro.addEventListener("scroll", frecce, { passive: true });
new ResizeObserver(frecce).observe(nastro);

/* ---------- Disegna il tuo ---------- */
const schema = $("schema"), prova = new Ciondolo($("prova"));
const MEMORIA = "mypoppylab-schema";
let disegno = griglia("Cuore"), colore = "R", storia = [], cursore = null, dipinge = null;
try {
  const s = JSON.parse(localStorage.getItem(MEMORIA));
  if (Array.isArray(s) && s.length === RIG && s.every((q, r) => Array.isArray(q) && q.length === largo(r) && q.every(k => k === "." || Object.hasOwn(COLORI, k)))) disegno = s;
} catch {}
const copia = () => disegno.map(q => [...q]);

function disegnaSchema() {
  const { g, w } = tela(schema), u = w / COL;
  const d = w ? schema.width / w : 1;
  disegno.forEach((q, r) => q.forEach((k, c) => {
    const x = posX(r, c) * u, y = r * u;
    if (k !== ".") g.drawImage(timbro(k, u * d), x, y, u, u);
    else { g.strokeStyle = "#c9c4c0"; g.lineWidth = 1; g.beginPath(); g.roundRect(x + u * .1, y + u * .1, u * .8, u * .8, u * .18); g.stroke(); }
  }));
  if (cursore && document.activeElement === schema) {
    g.strokeStyle = "#1d1a19"; g.lineWidth = 3; g.strokeRect(posX(cursore.r, cursore.c) * u + 1.5, cursore.r * u + 1.5, u - 3, u - 3);
  }
}
function aggiorna() {
  disegnaSchema(); prova.mostra(disegno, false);
  const n = disegno.flat().filter(k => k !== ".").length;
  $("conta").textContent = lingua === "ja" ? `ビーズ ${n}粒` : n === 1 ? "1 perlina" : n + " perline";
  $("annulla").disabled = !storia.length;
  $("svuota").disabled = $("salva").disabled = !n;
  try { localStorage.setItem(MEMORIA, JSON.stringify(disegno)); } catch {}
}
function metti(r, c, k) {
  const celle = [c]; if ($("specchio").checked) celle.push(largo(r) - 1 - c);
  if (celle.every(x => disegno[r][x] === k)) return;
  celle.forEach(x => disegno[r][x] = k);
  aggiorna();
}
const ricorda = () => { storia.push(copia()); if (storia.length > 60) storia.shift(); };
const cella = e => {
  const b = schema.getBoundingClientRect(), u = b.width / COL, r = Math.floor((e.clientY - b.top) / u);
  const c = Math.floor((e.clientX - b.left) / u - (r % 2) / 2);
  return r >= 0 && r < RIG && c >= 0 && c < largo(r) ? { r, c } : null;
};
schema.addEventListener("pointerdown", e => {
  const p = cella(e); if (!p || e.button) return;
  schema.setPointerCapture(e.pointerId);
  ricorda(); cursore = null;
  dipinge = colore === "." || disegno[p.r][p.c] === colore ? "." : colore;   // ritoccare lo stesso colore toglie la perlina
  metti(p.r, p.c, dipinge);
});
schema.addEventListener("pointermove", e => { if (dipinge) { const p = cella(e); if (p) metti(p.r, p.c, dipinge); } });
for (const x of ["pointerup", "pointercancel"]) schema.addEventListener(x, () => dipinge = null);
schema.addEventListener("keydown", e => {
  const m = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
  cursore ??= { r: 6, c: 6 };
  if (m) { cursore.r = Math.max(0, Math.min(RIG - 1, cursore.r + m[0])); cursore.c = Math.max(0, Math.min(largo(cursore.r) - 1, cursore.c + m[1])); disegnaSchema(); }
  else if (e.key === " " || e.key === "Enter") { ricorda(); metti(cursore.r, cursore.c, colore); }
  else if (e.key === "Delete" || e.key === "Backspace") { ricorda(); metti(cursore.r, cursore.c, "."); }
  else return;
  e.preventDefault();
});
schema.addEventListener("blur", disegnaSchema);
new ResizeObserver(disegnaSchema).observe(schema);

for (const k of [...Object.keys(COLORI), "."]) {
  const b = document.createElement("button"), c = document.createElement("canvas"), nome = k === "." ? "Togli perlina" : COLORI[k][0];
  c.width = c.height = 96; const g = c.getContext("2d");
  if (k === ".") { g.strokeStyle = "#1d1a19"; g.lineWidth = 6; g.beginPath(); g.roundRect(8, 8, 80, 80, 16); g.moveTo(26, 70); g.lineTo(70, 26); g.stroke(); }
  else g.drawImage(timbro(k, 96), 0, 0);
  b.type = "button"; b.title = nome; b.setAttribute("aria-label", nome); b.append(c);
  b.onclick = () => { colore = k; $("nomeColore").textContent = t(nome); for (const x of $("tavolozza").children) x.setAttribute("aria-pressed", x === b); };
  $("tavolozza").append(b);
  if (k === colore) b.click();
}
for (const nome in MOTIVI) {
  const b = bottoneMotivo(nome);
  b.setAttribute("aria-label", "Parti da: " + nome);
  b.onclick = () => { ricorda(); disegno = griglia(nome); aggiorna(); };
  $("partenze").append(b);
}
$("annulla").onclick = () => { if (storia.length) { disegno = storia.pop(); aggiorna(); } };
$("svuota").onclick = () => { ricorda(); disegno = vuota(); aggiorna(); };

$("salva").onclick = () => {
  const c = document.createElement("canvas"), u = 70, m = 85; c.width = 1080; c.height = 1300;
  const g = c.getContext("2d");
  g.fillStyle = "#eaa792"; g.fillRect(0, 0, 1080, 1300);
  disegno.forEach((q, r) => q.forEach((k, x) => k !== "." && g.drawImage(timbro(k, u), m + posX(r, x) * u, 90 + r * u, u, u)));
  g.fillStyle = "#1d1a19"; g.font = '700 40px Poppins, "Noto JP", sans-serif'; g.fillText(t("Il mio schema per @mypoppylab"), m, 1160);
  const usati = {}; disegno.flat().forEach(k => { if (k !== ".") usati[k] = (usati[k] || 0) + 1; });
  let x = m;
  for (const [k, n] of Object.entries(usati).sort((a, b) => b[1] - a[1])) {
    if (x > 960) break;
    g.drawImage(timbro(k, 36), x, 1195); g.font = '400 28px Poppins, "Noto JP", sans-serif'; g.fillText(n, x + 44, 1223); x += 62 + g.measureText(n).width;
  }
  c.toBlob(async blob => {
    const file = new File([blob], "schema-mypoppylab.png", { type: "image/png" });
    if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    $("esito").textContent = t("Immagine creata: allegala in un direct a @mypoppylab.");
  }, "image/png");
};
aggiorna();

/* ---------- Bustina origami ---------- */
const busta = $("busta");
const gira = stato => {
  busta.classList.toggle("aperta", stato);
  $("apri").setAttribute("aria-expanded", busta.classList.contains("aperta"));
  $("apri").textContent = t(busta.classList.contains("aperta") ? "Chiudi la bustina" : "Apri la bustina");
};
$("apri").onclick = busta.onclick = () => gira();
const guarda = new IntersectionObserver(e => { if (e.at(-1).isIntersecting) { guarda.disconnect(); setTimeout(() => gira(true), 350); } }, { threshold: .9 });
guarda.observe(busta);

/* ---------- Filo di perline in alto ---------- */
const filo = document.querySelector(".filo i");
const scorri = () => {
  const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  filo.style.clipPath = `inset(0 ${100 - Math.min(100, p * 100)}% 0 0)`;
};
addEventListener("scroll", scorri, { passive: true }); scorri();

/* ---------- Cambio lingua ---------- */
function rinfresca() {
  traduci();
  $("nomeColore").textContent = t(colore === "." ? "Togli perlina" : COLORI[colore][0]);
  $("apri").textContent = t(busta.classList.contains("aperta") ? "Chiudi la bustina" : "Apri la bustina");
  $("esito").textContent = "";
}
$("lingua").onclick = () => {
  lingua = lingua === "ja" ? "it" : "ja";
  try { localStorage.setItem("mypoppylab-lingua", lingua); } catch {}
  rinfresca(); aggiorna();
};
rinfresca(); aggiorna();
