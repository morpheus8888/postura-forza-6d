# Funzionalità completate · TygerGym 14

## Scheda personale · Parametri per esercizio e settimana

- [x] Nell’editor permettere di scegliere serie, ripetizioni e recupero tra le serie per ciascun esercizio del giorno.
- [x] Rendere i tre valori indipendenti per le settimane 1, 2, 3 e 4. Per esercizi a tempo o per lato conservare unità e indicazioni pertinenti.
- [x] Lasciare come valori iniziali quelli del ciclo automatico e consentire il ripristino dei valori automatici.
- [x] Usare i valori scelti in Oggi, Piano, guida vocale, timer, stima di fine seduta e registrazione dei risultati.
- [x] Salvare le scelte nel backup JSON e mantenere compatibili i backup precedenti.

**Prova di accettazione** — Cambiare solo la settimana 2 di un esercizio. Verificare che gli altri giorni, le altre settimane e il programma TygerGym restino invariati anche dopo la riapertura e il ripristino del backup.


## Ritmo libero

- [x] Conferma manuale di fine serie e cambio lato per gli esercizi a ripetizioni, senza conteggio a voce.
- [x] Cronometro attivo per esercizi a secondi, pause, recuperi, riscaldamento e cardio.
- [x] Salvataggio della preferenza e ripristino del ritmo guidato per i backup precedenti.

Il [test](../tests/settimane.cjs) verifica le due modalità, inclusi il superamento del tempo stimato e il ripristino delle impostazioni da JSON.
