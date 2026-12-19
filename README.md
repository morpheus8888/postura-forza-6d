# TygerGym

**[Apri l’app sul telefono](https://morpheus8888.github.io/postura-forza-6d/)** · [Installazione](#installazione) · [Scheda settimanale](#scheda-settimanale) · [Dati e backup](#dati-e-backup)

TygerGym è una web app gratuita in italiano per seguire una seduta in palestra con il telefono in vista o le cuffie. Premi **Play** per avviare il riscaldamento. La voce annuncia esercizio, ripetizioni, recuperi e cambi di lato. Il timer mostra il tempo rimanente e l’ora di fine prevista. Al termine di ogni esercizio puoi dettare i risultati, confermarli o inserirli a mano.

<p>
  <img src="docs/scheda.png" width="30%" alt="Scheda con dimostrazione 3D del goblet squat">
  <img src="docs/piano.png" width="30%" alt="Riepilogo di serie e recuperi">
  <img src="docs/cardio.png" width="30%" alt="Timer durante la corsa sul tapis roulant">
</p>

## A chi è rivolta

È pensata per chi ha già familiarità con i pesi e vuole seguire una scheda **Upper/Lower di sei giorni** con una giornata di riposo. Puoi scegliere se iniziare dalla parte alta o bassa, cambiare le varianti disponibili e personalizzare il ritmo delle ripetizioni. Il ciclo dura quattro settimane. Seleziona la settimana in **Piano**.

Le dimostrazioni 3D e le tracce del movimento aiutano a visualizzare gli esercizi. L’app scandisce il ritmo programmato e stima le zone cardiache. Non usa la fotocamera per valutare la tecnica, non misura il battito e non prescrive trattamenti per la cifosi o altri disturbi. Chi inizia o ha dolori dovrebbe valutare la scheda con un professionista.

## Installazione

Apri [TygerGym](https://morpheus8888.github.io/postura-forza-6d/) nel browser del telefono. Non occorre un account GitHub.

- **Android con Chrome** — Apri il menu ⋮, scegli **Aggiungi a schermata Home** e **Installa**. Su alcune versioni compare direttamente **Installa app**.
- **iPhone con Safari** — Tocca **Condividi**, poi **Aggiungi alla schermata Home**. Attiva **Apri come app web** se presente e tocca **Aggiungi**.

Apri l’icona dalla Home e configura la voce. Il microfono è facoltativo. Dopo il primo caricamento online la cache conserva l’interfaccia, il piano e i timer. Per il 3D, le foto e alcuni servizi vocali può servire la rete.

**Privacy.** Il codice è pubblico. Lo storico e i carichi sono salvati nel browser, senza invio al repository. Il sito usa GitHub Pages e scarica risorse da fornitori esterni. Se attivi la dettatura, il browser può elaborare il parlato online. Per trasferire i dati dalla versione locale esporta il JSON e importalo dall’app installata. Conserva il backup in privato.

## Obiettivi della scheda

Le priorità sono **salto verticale, postura e forza**, con particolare attenzione a **gambe, glutei e spalle**. Sul piano estetico conta soprattutto la **definizione del corpo**. L’aumento della massa muscolare è secondario.

| Obiettivo | Come lo sostiene la scheda | Cosa si può verificare nell’app |
|---|---|---|
| Salto verticale e schiacciata | Salti da fermo e con rincorsa prima dei pesi | In **Progressi → Registra un salto** inserisci statura, tocco in piedi e tocco in salto in cm. Confronta tentativi con lo stesso stacco. Il ferro a 305 cm è un riferimento, toccarlo non garantisce la schiacciata. |
| Postura e controllo del movimento | Lavoro sulla catena posteriore, apertura toracica e stabilità del tronco | Indicazioni tecniche, muscoli coinvolti e distribuzione delle serie di tirata e spinta |
| Forza | Quattro settimane con variazioni di serie, ripetizioni, recuperi e sforzo previsto | Carichi, ripetizioni e sforzo delle ultime serie registrate |
| Estetica e definizione | Lavoro mirato sui distretti prioritari e cardio a fine seduta | Frequenza e durata delle sedute. Mancano misure corporee e confronti fotografici personali |

Le animazioni mostrano un movimento di riferimento. L’app non osserva l’esecuzione dell’utente. Il rapporto tirata/spinta descrive il lavoro registrato e da solo non misura la postura. Le foto disponibili illustrano gli esercizi.

## Come usare l’app

Dalla cartella del progetto avvia `python3 -m http.server 8000 --bind 127.0.0.1` e apri [TygerGym sul computer](http://127.0.0.1:8000/index.html). Sul telefono usa un indirizzo HTTPS per il microfono. Per ritrovare i dati torna sullo stesso browser e indirizzo, porta inclusa.

### Crea una scheda da zero

Apri **Impostazioni → Crea scheda da zero** oppure tocca **+ Scheda** nella barra superiore. Il calendario nella stessa barra apre le quattro settimane. Il microfono apre i comandi vocali.

1. Scegli il giorno. Cerca per esercizio o muscolo tra 54 movimenti, varianti incluse.
2. Usa **+** per inserire tutti i movimenti diversi che desideri dal catalogo, le frecce per ordinarli e **×** sulla riga per rimuoverli. I giorni vuoti sono di riposo.
3. Tocca **Imposta 4 settimane** sull’esercizio. Nella [tabella settimanale](docs/settimane.png) cambia solo i campi che desideri personalizzare. Inserisci ripetizioni singole o un intervallo come 8–10. Per le tenute inserisci una durata in secondi. Il recupero tra le serie è in secondi, con 0 per ripartire subito. Il cambio tra esercizi diversi resta quello previsto dal programma.
4. Premi **Applica alla scheda**. Svuota un campo per tornare al valore automatico in grigio, usa ↺ per ripristinare una settimana o **Ripristina le 4 settimane** per tutto l’esercizio.
5. Ripeti per gli altri giorni e premi **Salva e attiva**. La chiusura senza salvataggio scarta le modifiche.

La [scheda personale](docs/editor.png) ha giorni fissi. Ogni modifica riguarda solo quel giorno, movimento e settimana e rimane associata al movimento quando lo riordini. I campi automatici seguono il ciclo base, con una serie in più per il primo esercizio di forza nella seconda settimana. Le modifiche manuali prevalgono anche in scarico. La settimana attiva si sceglie in **Piano**. Il riscaldamento segue il primo movimento. Il cardio usa la cyclette per salti e gambe, lo stepper per le altre sedute. In Impostazioni puoi tornare al programma TygerGym e riattivare la tua scheda in seguito. Il backup JSON comprende entrambi i programmi e lo storico.

### Ordine delle sedute

In **Impostazioni → Inizio della settimana** scegli **Parte bassa** (predefinita) oppure **Parte alta**. [Vedi la schermata](docs/impostazioni.png). La modifica vale subito per tutte le settimane, anche se la settimana in corso è già iniziata. Prima di premere Play controlla le sedute già svolte nello storico.

Con Parte alta le sedute Upper A, B e C passano a lunedì, mercoledì e venerdì. Le Lower A, B e C passano a martedì, giovedì e sabato. La domenica resta libera. Ogni seduta mantiene esercizi, varianti, ritmi, riscaldamento e cardio. Il cambio non modifica lo storico o la settimana attiva. Il backup include questa preferenza. Nei backup precedenti si usa Parte bassa.

In **Piano** trovi la [scheda di oggi](docs/piano.png) sopra le quattro settimane. Il riepilogo segue la data locale, la rotazione e la settimana attiva, anche quando stai consultando un altro giorno. La domenica puoi aprire la scheda del lunedì.

### Prima della seduta

1. Collega le cuffie al telefono. Dal **microfono in alto** scegli **Prova cuffie**. La voce usa l’uscita audio selezionata dal sistema. In Impostazioni puoi anche modificare età, segnali acustici, avvisi RPE e vibrazione.
2. Per rispondere a mani libere scegli **Attiva dettatura** e concedi il permesso del microfono. Il browser può elaborare il parlato tramite un servizio remoto. L’app salva i dati inseriti senza archiviare registrazioni audio. Se il servizio manca o non riceve la risposta, usa i campi manuali.
3. In **Piano** scegli la settimana. Al primo avvio viene stimata dal giorno del mese, fino alla quarta settimana. In seguito rimane quella salvata. All’apertura l’app seleziona il giorno corrente.
4. In **Oggi** controlla il programma. Tocca una riga per cambiare variante o modificare, negli esercizi compatibili, il ritmo da 2 a 12 secondi per ripetizione. La scelta resta memorizzata per esercizio. I comandi di velocità nel riquadro 3D regolano solo l’anteprima.

### Ritmo delle ripetizioni

La scelta in **Impostazioni → Ritmo delle ripetizioni** si applica al programma TygerGym e alla scheda personale. È inclusa nel backup. Le installazioni precedenti mantengono il ritmo guidato.

- **Guidato** scandisce le ripetizioni al ritmo salvato e avvia il recupero al limite superiore. Puoi terminare prima.
- **[Libero](docs/ritmo-libero.png)** mostra l’obiettivo e lo annuncia se la voce è attiva. Decidi tu il ritmo. Tocca **Cambia lato** per avviare i sei secondi di cambio oppure **Fine serie** per passare al recupero o alla registrazione. Anche dopo il tempo stimato, l’app attende la conferma. La dimostrazione 3D continua come riferimento. Il simbolo ≈ indica che l’ora di fine usa il ritmo salvato come stima e si aggiorna durante la seduta.

In entrambe le modalità continuano automaticamente le tenute a tempo, i recuperi, il riscaldamento e il cardio. Nei risultati puoi confrontare l’obiettivo con i valori effettivi inseriti.

### Premi Play

| Fase | Come funziona |
|---|---|
| Riscaldamento | Quattro fasi guidate in otto minuti. Espandi **Riscaldamento guidato** nella scheda per vederle prima di partire. Premi **Salta** se hai già fatto riscaldamento. La modalità **Solo cardio** inizia direttamente con il cardio. |
| Preparazione | Hai 12 secondi per prepararti. La voce indica l’esercizio, le serie e il numero o intervallo di ripetizioni. Puoi anticipare con **Inizia ora**. |
| Serie guidate | Timer, conteggio e animazione usano lo stesso tempo di riferimento. Per 10–12 ripetizioni, la voce segnala il minimo a 10. Puoi premere **Fine serie** a 10 o 11. Alla fine della dodicesima parte il recupero automatico. Il conteggio indica il ritmo previsto, senza rilevare il movimento reale. |
| Lati e durata | Per gli esercizi contrassegnati per lato il conteggio riparte dopo 6 secondi per il cambio. Per quelli a tempo vedi il conto alla rovescia. |
| Recupero | La voce avvisa a dieci secondi dalla ripartenza. Puoi aggiungere o togliere 15 secondi, saltare il recupero o mettere in pausa fino a 60 secondi. Fra esercizi diversi segue la preparazione del movimento successivo. |
| Risultati | Alla fine dell’esercizio si apre il riquadro di registrazione. Il timer prosegue. Fra due serie dello stesso esercizio il riquadro resta chiuso. |
| Cardio | Il programma guida gli intervalli e salva la seduta alla fine. Per salvare prima usa **Termina cardio e salva**. **Ferma** interrompe senza salvare il riepilogo. |

Scegli **Solo tempi** o **Ritmo 3D** prima di premere Play oppure durante la serie. La scelta resta memorizzata. Il riscaldamento e il cardio mantengono il quadrante. Nelle serie guidate entrambe le viste mantengono il conteggio vocale. Con **Libero** nelle impostazioni decidi tu il ritmo. L’altoparlante in alto a destra attiva la voce o silenzia la seduta. Il quadrato rosso apre la conferma di interruzione.

Durante il cambio esercizio, chiudi i risultati con **Più tardi** oppure confermali per vedere le varianti disponibili. Se cambi variante nei 12 secondi di preparazione, il conto alla rovescia riparte.

Ricaricando la stessa scheda del browser riprendi dall’ultimo istante salvato, comprese le bozze. Chiudere la scheda può cancellare la seduta in corso. Se autorizzi le notifiche, quando passi a un’altra app puoi tornare alla seduta toccando l’avviso. La sua permanenza e il funzionamento in secondo piano dipendono dal dispositivo e dal browser.

**Tempo attivo** esclude la pausa manuale. **Fine prevista** indica l’ora locale di conclusione, cardio incluso. La stima utilizza il limite superiore delle ripetizioni, i ritmi salvati, i cambi lato e i recuperi. Si aggiorna quando anticipi una fase, modifichi il recupero con **−15** o **+15** oppure avvii o interrompi una pausa.

### Riscaldamento dei giorni di forza

Il riscaldamento dura otto minuti. Il timer principale mostra la fase corrente, la barra il totale.

1. Cinque minuti di cyclette a resistenza leggera.
2. Un minuto per provare il movimento del giorno senza pesi, oppure regolare la pressa alla resistenza minima.
3. Un minuto per poche ripetizioni leggere della prima variante selezionata e riposo.
4. Un minuto di recupero e preparazione. Seguono i 12 secondi di avvio della serie.

La progressione graduale segue il principio generale illustrato dall’[American Heart Association](https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/warm-up-cool-down). La sequenza e i tempi sono scelte dell’app. [Riscaldamento](docs/riscaldamento.png) · [Recupero](docs/recupero.png)

Tieni l’app in primo piano. Quando possibile richiede al dispositivo di mantenere acceso lo schermo. Ricaricando la pagina si perde lo stato della seduta in corso.

### Dialogo e risultati

> **App** — Che peso hai usato e quante serie hai fatto?  
> **Tu** — Dodici chili e mezzo, tre serie.  
> **App** — Dodici virgola cinque chili, tre serie. Confermi?  
> **Tu** — No, erano quattro serie.  
> **App** — Dodici virgola cinque chili, quattro serie. Confermi?  
> **Tu** — Sì.

Parla quando leggi **Ti ascolto**. Pronuncia le unità, per esempio «venti chili, quattro serie» oppure «tre serie a corpo libero». Se il microfono si chiude, tocca **Detta**. Con **Più tardi** o «Annulla» lasci una bozza. Il riepilogo e **Progressi** permettono di completarla. I totali contano le serie confermate.

Per scrivere a mano, inserisci peso e serie e premi **Salva risultati**. Un peso vuoto indica corpo libero. Apri **Ripetizioni e sforzo per serie** per specificare carichi diversi, ripetizioni effettive o secondi e RPE. Per gli esercizi contrassegnati con `spinal`, se abilitato, compare un avviso da RPE 9,5.

### Come leggere il 3D

[Schermata della seduta](docs/stacco-rumeno.png) · [Tavola dei 36 esercizi principali](docs/pose-3d.png), un fotogramma per esercizio in ordine di scheda.
 
[Sequenze di nove movimenti](docs/movimenti.png) · [Controlli biomeccanici e test ripetibili](docs/biomeccanica.md)

- **Movimento** anima le superfici di BodyParts3D. Il rosso indica i muscoli primari della scheda e l’ambra i secondari. La freccia segue un punto del modello, come mano, bacino o piede. Consulta [le fonti e i limiti per ciascun esercizio](docs/fonti-esercizi.md). Ruota trascinando e usa due dita per lo zoom.
- **Muscoli** mostra l’atlante statico. Tocca una struttura per leggerne il nome, scegli un gruppo oppure usa **Isola** per nascondere le altre strutture.
- **Foto** mostra le posizioni disponibili in Free Exercise DB. Alcune varianti non hanno fotografie specifiche. I comandi per clip GLB locali e OpenGym3D sono nelle opzioni di anteprima.

Le animazioni sono simulazioni costruite sul modello anatomico. I colori derivano dalla scheda e non esprimono una misurazione di attivazione. Alcune varianti condividono movimenti e attrezzi semplificati. Le traiettorie non hanno validazione biomeccanica.

## Scheda settimanale

[Anteprima del lunedì](docs/scheda.png). La tabella mostra la partenza con Parte bassa. Le sei giornate alternano parte inferiore e superiore. Sei esercizi al giorno, 67 scelte complessive incluse quelle ripetute. Le voci con un solo movimento non presentano il selettore. Le sedute durano circa 66–74 minuti nelle prime tre settimane e 53–57 nello scarico, ai ritmi di base e con tutte le ripetizioni. Ritmi personalizzati, pause e recuperi aggiunti possono allungarle.

| Giorno | Esercizi predefiniti, in ordine | Cardio |
|---|---|---|
| Lun · Lower A | Salto da fermo, goblet squat, pressa, hip thrust, calf raise, ab wheel | Cyclette |
| Mar · Upper A | Trazioni neutre, rematore con appoggio, alzate laterali al cavo, reverse pec deck, face pull, hammer curl | Stepper |
| Mer · Lower B | Stacco rumeno con manubri, affondo indietro, leg curl, estensioni del dorso, calf seduto, suitcase carry | Cyclette |
| Gio · Upper B | Shoulder press, alzate laterali alla macchina, spinte su inclinata, extrarotazioni, farmer’s walk, pushdown | Cyclette |
| Ven · Lower C | Salto con rincorsa, pogo bassi, step-up esplosivo, goblet dinamico, stacco rumeno monopodalico, leg curl | Cyclette leggera |
| Sab · Upper C | Alzate laterali con manubri, lat machine, rematore alto con appoggio, pullover, aperture inverse su panca, Y-raise | Tapis roulant |
| Dom | Riposo | — |

Ogni seduta comprende 8 minuti di riscaldamento e 20 di [cardio](docs/cardio.png), esclusi dalle sei posizioni. Le settimane prevedono rispettivamente **18, 19, 18 e 12 serie** a seduta, contando anche i salti. La quarta settimana alleggerisce il lavoro. Il cardio usa le zone da Z1 a Z3, con cyclette in Z1 dopo la rincorsa. Le zone sono obiettivi stimati.

Le alzate laterali tornano in tutte e tre le sedute Upper. Per il salto la voce dà il via ai tentativi. Interrompi la serie se la qualità cala. Le scelte di programmazione si ispirano alla [sintesi ACSM sul lavoro contro resistenza](https://pubmed.ncbi.nlm.nih.gov/41843416/) e alla [meta-analisi sulla pliometria nel basket](https://pubmed.ncbi.nlm.nih.gov/33359798/). La combinazione specifica di esercizi e volumi è una scelta progettuale.

Il curl è previsto solo martedì e le spinte per il petto alto solo giovedì. I bicipiti partecipano anche alle tirate. La scheda non costituisce un trattamento della cifosi. Non forzare un carico doloroso. Per le gambe il riferimento è RPE 6–7, senza aumenti di carico automatici.

### Ciclo di quattro settimane

| Settimana | RPE previsto | Regola applicata rispetto alla scheda base |
|---|---|---|
| 1 · Adattamento tecnico | 7–7,5 | Serie di base e fascia alta di ripetizioni |
| 2 · Accumulo | 7,5–8 | Una serie in più per gli esercizi con `primary`, ripetizioni intermedie |
| 3 · Intensificazione | 8–8,5 | Fascia bassa di ripetizioni e 15 secondi in più fra le serie per gli esercizi con `main` |
| 4 · Scarico attivo | 6,5–7 | Una serie in meno per esercizio, minimo due. Ripetizioni intermedie e cardio in Z1–Z2 |

La priorità della seconda settimana aggiunge una sola serie al giorno. I salti hanno prescrizioni dedicate. Il carico resta a scelta dell’utente.

## Dati e backup

Gli identificativi della rotazione Upper/Lower iniziano con `ul`. I risultati precedenti restano nello storico. Le impostazioni di ritmo, variante e carico della vecchia scheda non vengono assegnate automaticamente ai nuovi esercizi.

**Impostazioni → Esporta JSON** scarica preferenze, ritmi, varianti, ultimi valori e storico. **Importa JSON** sostituisce i dati locali e disattiva la dettatura fino a nuova attivazione. I dati restano nel browser senza sincronizzazione fra dispositivi.

Gli ultimi carichi sono il massimo delle serie disponibili per la variante selezionata. Lo storico mostra le ultime 12 sedute e le precedenti con bozze aperte. Le vecchie sedute prive di dettagli restano consultabili come riepiloghi.

## Riferimenti tecnici

L’app è un singolo HTML senza compilazione. Voce, timer e registro si avviano indipendentemente dal caricamento 3D. Il modello richiede circa 5,6 MB al primo caricamento. La fluidità su telefoni reali resta da misurare.

| Area | Punti di ingresso | Comportamento |
|---|---|---|
| Scheda | `PLAN`, `WEEKS`, `getExSpec`, `prescription` | Calcolano volume, recuperi, varianti, intervalli e cambi di lato. Conservare gli ID per mantenere i dati collegati. |
| Seduta | `startWorkout`, `phase`, `tickPlayer`, `advance`, `completeSet` | Il tempo deriva da `performance.now()`. La sequenza passa da WARM e READY a WORK, SIDE, REST_SET o REST_EX e infine CARDIO e DONE. |
| Voce | `speakIT`, `ask`, `listen`, `parseAnswer` | Clip italiane incluse, sintesi di sistema per frasi aggiuntive e riconoscimento del browser. Ascolto dopo la domanda, timeout di dieci secondi, conferma o correzione. |
| Dati | `defState`, `draft`, `totals`, `finishWorkout` | Chiave localStorage `postura_6d_live_v5`. `lastLogs` distingue esercizio e variante. Le singole sedute contengono `results` e relative serie. |
| Frequenza cardiaca | `getMaxHR`, `getZoneBPM` | Il programma calcola una stima dall’età, senza letture da sensori. |
| Anatomia | `initThree`, `buildRig`, `reach`, `pose`, `applyAtlasHighlights` | Il modello carica 177 strutture. Una superficie uniforme copre il volto anche nell’atlante, dove le 24 parti facciali sono nascoste. La mesh animata usa cinematica inversa e prese dedicate agli attrezzi. |

### Fonti e riuso

Prima di creare nuovi movimenti, cercare una risorsa esistente con variante, attrezzo e licenza compatibili. Il catalogo OpenGym3D consultato contiene 25 voci e non copre la scheda. L’app propone una clip esterna solo se trova una corrispondenza di nome. Verificare anche la licenza della singola clip prima di ridistribuirla.

- [Three.js r169](https://github.com/mrdoob/three.js/tree/r169) fornisce il motore 3D, OrbitControls e GLTFLoader.
- [BodyParts3D tramite OrganUI](https://organui.com/docs/licences) © The Database Center for Life Science. [Modello di origine](https://github.com/organui/muscles-3d/tree/1c746c36d12a78c5f3fd452dbe5d29ae869cad04). Adattamenti del modello, scheletro, pesi e colori sotto [CC BY-SA 2.1 JP](https://creativecommons.org/licenses/by-sa/2.1/jp/).
- [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) per le foto e [OpenGym3D](https://assiamahs.github.io/opengym3d/) per le clip opzionali.
- Manrope e icone Lucide sono incorporati nell’HTML con i testi di licenza.

### Verifica e installazione
[Esito della verifica generale di TygerGym](docs/verifica.md)

Il [test di regressione](tests/seduta.cjs) richiede Node, `playwright-core` e Chromium. Imposta `CHROMIUM` al percorso del browser e avvia `node tests/seduta.cjs`. Per includere il 3D installa anche `three@0.169.0` e imposta `MUSCLES_GLB` al percorso locale del modello originale. Il test usa un profilo temporaneo, timer accelerati e voce simulata. Verificare separatamente microfono, cuffie e permessi sul telefono.

### Pubblicare una copia

Il progetto è statico. Per usare GitHub Pages seleziona il ramo `main` e la cartella radice nelle impostazioni Pages del repository. Mantieni insieme `index.html`, `manifest.json`, `sw.js` e le tre icone PNG. Aggiorna i link al sito nella tua copia. Per invalidare la cache incrementa la versione in `sw.js`.

## Identità visiva

L’icona adatta il logo del [profilo di Tiger Gym](https://www.instagram.com/tigergym_025/). Il logo e le icone derivate sono esclusi dalla licenza del codice. Per pubblicare una copia usa un logo tuo. Includi anche le icone `tyger-*.png` e `version.json` nella distribuzione.

## Licenza

Il codice originale è distribuito con [licenza MIT](LICENSE). Font, icone, modello anatomico e risorse di terze parti mantengono le rispettive licenze. Le immagini del modello anatomico in `docs/` e gli adattamenti del modello seguono la licenza e l’attribuzione BodyParts3D indicate in [Fonti e riuso](#fonti-e-riuso).

## Aggiornamenti

In fondo a **Impostazioni** trovi la versione installata e **Verifica aggiornamenti**. TygerGym controlla anche all’apertura, quando torna in primo piano e quando torna la connessione. Se c’è una versione nuova puoi scegliere **Aggiorna ora** o **Più tardi**. Durante la seduta l’avviso rimane nascosto. Per pubblicare una nuova versione incrementa insieme il numero in `version.json`, la costante `release` in `index.html` e la versione della cache in `sw.js`.

### Intro di avvio

All’apertura TygerGym riproduce `tyger-bite.webm` e passa al logo al morso del bilanciere. Al termine del video lo shader ricava il primo disegno direttamente dai pixel dell’ultimo fotogramma, isolando la testa e il bilanciere. Una griglia collega orecchie, occhi, muso e bilanciere alle posizioni nel logo. Il programma calcola la distanza dai bordi di strisce, iridi e sagoma e ne trasforma i contorni. Il marchio arretra una volta raggiunta la forma finale. [Anteprima a metà velocità](docs/logo-animato.mp4?v=13). L’intro dura circa 5,8 secondi, con un limite di 5,9 secondi. Senza WebGL viene mostrato il logo con una dissolvenza. Se il browser blocca il suono automatico, il video parte silenzioso. Tocca per saltare. Con movimento ridotto l’app si apre direttamente. Se il filmato tarda o manca, compare il logo. Il video viene memorizzato dopo una riproduzione con il service worker attivo.

[Verifica dei parametri personalizzati](docs/da-fare.md) · [Test delle quattro settimane e del ritmo libero](tests/settimane.cjs)


## Guida vocale italiana

I 489 segmenti MP3 inclusi in `coach-it-v21.json` sono stati sintetizzati con Piper e la voce [Paola medium](https://huggingface.co/rhasspy/piper-voices/blob/main/it/it_IT/paola/medium/MODEL_CARD). Il browser scarica circa 5 MB al primo avvio. Il service worker conserva il file per l’uso offline. L’app usa Web Audio per gli annunci e la sintesi del dispositivo per eventuali frasi non presenti. Non serve autorizzare il microfono per ascoltare la guida.

Esegui `node tests/voce.cjs` per controllare la copertura degli annunci e `node tests/audio.cjs` per provare le clip in Chromium senza sintesi di sistema. Il secondo test richiede Playwright Core e controlla la presenza di un segnale audio. Non misura il volume delle cuffie.
