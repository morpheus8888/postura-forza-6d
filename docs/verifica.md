# Verifica di TygerGym

**Esito** — I percorsi provati in Chromium sono passati. Restano aperte la prova su telefono con cuffie, la validazione dei movimenti e la misurazione delle prestazioni mobili.

| Obiettivo | Verifica eseguita | Esito |
|---|---|---|
| Ordine settimanale | Selezione da Impostazioni, ricarica e backup. Verificati giorno, seduta, riscaldamento, attrezzo, zone e riposo domenicale nelle due rotazioni. | Superata |
| Play e guida automatica | 2 rotazioni × 4 settimane × 7 giorni con timer accelerati. Otto minuti di riscaldamento nei giorni di forza, cardio di 20 minuti e riepilogo. Prova separata di solo cardio. | Superata |
| Orologio | Confronto della stima iniziale e residua con la somma delle fasi nelle 48 sedute. Controllo degli effetti della pausa e dei pulsanti ±15. | Superata |
| Riscaldamento guidato | Testo e sintesi simulata dei cambi di fase a 300, 360 e 420 secondi nelle 48 sedute di forza. | Superata |
| Tempi e istruzioni | Ritmo salvato, annuncio del minimo, preavviso di dieci secondi, blocco e ripresa automatica della pausa. Controllo della riduzione delle zone in scarico. | Superata con sintesi simulata |
| Risultati | Dettatura simulata, chili con decimali, correzione delle serie, conferma, inserimento manuale e recupero di una bozza. | Superata con risposte simulate |
| Dati | Esportazione di 55 riepiloghi di prova, rifiuto di un file incompatibile senza sovrascrittura, ripristino valido e ricarica della pagina. | Superata |
| Anatomia | 177 strutture caricate. Per 67 opzioni sono state campionate le trasformazioni delle articolazioni in sei istanti e verificato lo spostamento del punto tracciato. | Superata sul piano tecnico |
| Leggibilità | Timer, nome e comandi di pausa, avanzamento e arresto entro lo schermo in pausa a 320×568, 390×844, 844×390 e 1280×800. | Superata nelle dimensioni simulate |
| Dipendenze | Prova con Three.js e modello GLB locali. Altra prova con richieste esterne bloccate e 3D assente. | La seduta e la registrazione manuale funzionano anche senza le risorse esterne, se la pagina è già disponibile |

## Correzioni apportate

- Le etichette, la voce e la barra delle zone ora seguono la stessa riduzione in quarta settimana. La domenica è di riposo e non avvia il timer.
- Il ripristino controlla la struttura del backup prima di sostituire i dati. Completare una vecchia bozza non deve sostituire un carico più recente della stessa variante.
- La dettatura richiede chiarimenti per serie frazionarie o risposte che indicano sia un peso sia corpo libero.
- Nella pressa unilaterale la traccia segue un segmento in movimento. Il cambio di esercizio indica il tempo fino alla preparazione, che dura altri 12 secondi.

## Cosa resta da verificare

- **Telefono e cuffie.** La simulazione non misura il riconoscimento del parlato in palestra, la latenza Bluetooth, il comportamento della tastiera su dispositivi reali o la continuità con lo schermo bloccato. Tenere la pagina in primo piano.
- **Modelli.** Il [test di cinematica](biomeccanica.md) verifica anche la continuità e alcuni appoggi su campioni delle animazioni. Non certifica la tecnica, la precisione degli appoggi o il coinvolgimento dei singoli fasci. Alcune varianti condividono animazioni e attrezzi semplificati.
- **Leggerezza.** L’HTML pesa circa 222 kB e il modello 5,62 MB, oltre alle librerie. In una singola prova online su Chromium desktop il comando Play era disponibile dopo circa 0,1 s e la vista 3D dopo circa 2,3 s. Mancano misure di fluidità, memoria e consumo energetico sul telefono.
- **Obiettivi fisici.** La scheda riflette le priorità personali. I dati registrano il lavoro svolto e non misurano direttamente postura o definizione corporea.

Per ripetere i controlli locali consultare la [guida ai test](../README.md#verifica-e-installazione) e lo [script](../tests/seduta.cjs). Il controllo online è stato eseguito separatamente.
