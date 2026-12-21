# My Poppy Lab — sito hobbistico

Sito statico, nessun cookie né tracker. Home in `index.html`, catalogo in `catalogo/` (servito su `/catalogo/`).

## Pubblicare su Netlify (sito poppylab)
- Drag & drop: trascina l'intera cartella `mypoppylab` in Deploys.
- Da GitHub: Base directory `mypoppylab`, build command vuoto, publish `.` (già in `netlify.toml`).

Catalogo: prodotti in `catalogo/prodotti.js`, foto in `catalogo/img/` (grandi) e `catalogo/th/` (miniature), stesso id.

## Personalizzare
1. Metti le foto in `foto/` (`chi-sono.jpg`, `01.jpg`…`06.jpg`, quadrate, ~1200px, <300 KB).
2. In `index.html`, blocco `CONFIGURAZIONE`: didascalie ed eventuale `post:` con il link al singolo post Instagram.
3. Adatta i testi di "Chi sono" alla tecnica reale (uncinetto, resina, ecc.).

## Perché non sembra un sito business
- Nessun prezzo, carrello, "acquista", "ordina", "preventivo" o modulo contatti: si comunica solo via direct Instagram.
- Footer esplicito: progetto amatoriale senza finalità commerciali, nessuna vendita.
- Nessuna P.IVA, ragione sociale, indirizzo o recapito commerciale.
- Nessun cookie/analytics: non serve cookie banner.

Attenzione: se in futuro si vende con continuità (anche su Instagram), serve valutare la posizione fiscale con un commercialista; il sito da solo non cambia l'inquadramento.
