# Nihongo – Dialoghi

PWA offline per esercitare pronuncia e dialoghi giapponesi. HTML, CSS e JS vanilla, nessun backend.

## Pubblicazione (GitHub Pages)
Settings → Pages → Source: "Deploy from a branch", branch con i file, cartella `/ (root)`. Serve HTTPS per service worker e microfono.

## Voce giapponese su Android
Impostazioni → Sintesi vocale → Motore Google → Installa dati vocali → Giapponese. Se manca, l'app mostra un avviso sotto i pulsanti.

## Aggiungere dialoghi
Modificare `dialoghi.json` (`titolo`, `battute` con `jp`, `romaji`, `it`, opzionale `chi`), poi incrementare `CACHE` in `sw.js` (`nihongo-v2`, ...).

## Verifica
`node scripts/verifica.js` controlla: file in `ASSETS` di `sw.js` esistenti e completi, riferimenti di `index.html`, icone del manifest (dimensioni reali), struttura di `dialoghi.json`, versione `CACHE` cambiata se un asset è modificato rispetto all'ultimo commit.

Icone rigenerabili con `python3 scripts/genera-icone.py` (richiede Pillow).
