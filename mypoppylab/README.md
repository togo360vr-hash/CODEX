# My Poppy Lab — sito hobbistico

Sito statico, nessun cookie né tracker. È una vetrina separata: il catalogo resta dov'è (https://poppylab.netlify.app/) e la home ci rimanda con i link.

## Pubblicare su Netlify come sito nuovo
- app.netlify.com → Add new project → Deploy manually → trascina la cartella `mypoppylab`.
- Poi Project configuration → Change project name (es. `mypoppylab` → mypoppylab.netlify.app).
- Da GitHub invece: nuovo progetto, Base directory `mypoppylab`, build command vuoto.

L'indirizzo del catalogo si cambia nella costante `CATALOGO` in `index.html`.

## Personalizzare
- `sito.js`, blocco in alto: link Instagram e catalogo, elenco `CREAZIONI` (foto `foto/<id>.jpg`, id = numero nel catalogo).
- `sito.js`, `MOTIVI`: schemi dei ciondoli. Ogni lettera è una perlina (vedi `COLORI`), le righe si alternano da 13 e 12.
- `ja.js`: traduzione giapponese (chiave = testo italiano). Link diretto: `?lang=ja`. I font `noto-jp-*` contengono solo i caratteri usati.
- `index.html` testi, `stile.css` colori. Font Poppins in locale (`font/`, licenza OFL): nessuna richiesta a Google.

## Perché non sembra un sito business
- Nessun prezzo, carrello, "acquista", "ordina", "preventivo" o modulo contatti: si comunica solo via direct Instagram.
- Footer esplicito: progetto amatoriale senza finalità commerciali, nessuna vendita.
- Nessuna P.IVA, ragione sociale, indirizzo o recapito commerciale.
- Nessun cookie/analytics: non serve cookie banner.

Attenzione: se in futuro si vende con continuità (anche su Instagram), serve valutare la posizione fiscale con un commercialista; il sito da solo non cambia l'inquadramento.
