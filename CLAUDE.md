# Scadenze — istruzioni per chi lavora al progetto (anche gli agenti notturni)

App web (PWA) per tenere traccia di tutto ciò che scade: documenti, auto, bollette, garanzie, abbonamenti, farmaci, cibo.
Pubblico: chiunque in Italia, non tecnico, quasi sempre da telefono. Interfaccia in italiano.

## Principi da non tradire
- **Privata**: i dati restano nel localStorage del dispositivo. Niente server, niente account, niente tracker o analytics, niente chiamate a servizi esterni.
- **Zero dipendenze e zero build**: HTML, CSS e JS moderni (moduli ES). Niente npm install, framework o CDN.
- **Offline**: tutto deve funzionare senza rete (sw.js). Se aggiungi un file servito, aggiungilo a `FILES` in sw.js e alza il numero di `CACHE`.
- **Semplice**: una persona di 70 anni deve capirla al primo colpo. Meglio una funzione fatta bene che tre a metà.
- **Accessibile**: etichette sui controlli, contrasto sufficiente, tasti utilizzabili da tastiera, tema scuro.
- **Compatibilità dati**: lo schema in localStorage (`scadenze.v1`) non si rompe mai. Campi nuovi = opzionali, gestiti in `sanitize()`.

## File
- `index.html`: interfaccia e stili.
- `logic.js`: logica pura (date, stati, ricorrenze, .ics, validazione). Niente DOM qui.
- `test.mjs`: test della logica, `node test.mjs`. Devono passare SEMPRE prima di un commit.
- `sw.js`, `manifest.webmanifest`, `icon.svg`: PWA.
- `ROADMAP.md`: idee in ordine di priorità. `CHANGELOG.md`: cosa è cambiato, una riga per sessione.

## Come si prova
`python3 -m http.server 8765` nella cartella, poi apri http://localhost:8765. Se hai un browser headless, controlla che la pagina carichi senza errori in console.
