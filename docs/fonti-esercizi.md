# Postura e traiettorie degli esercizi

Le 67 voci della scheda corrispondono a 54 esercizi distinti. Nell’app apri la riga dell’esercizio e scegli **Postura e traiettoria · Fonti**.

- **Biomeccanica** indica una ricerca su cinematica, forze o momenti articolari pertinenti al gesto.
- **Protocollo** indica che gli autori descrivono il gesto nel loro protocollo. Le misure di attivazione muscolare o ipertrofia non verificano il percorso della mano.
- **Gesto affine** indica che cambiano attrezzo, appoggio, velocità o posizione. L’applicazione alla variante mostrata resta un’estrapolazione.

La freccia segue un punto dello scheletro digitale proiettato sullo schermo. Nei movimenti ai cavi segue la mano. Per le trazioni a presa fissa segue il collo. Non rappresenta il vettore della forza. Le fonti non certificano la simulazione.

## Verifiche geometriche

Il [test](../tests/biomeccanica.cjs) percorre due cicli per ciascuna delle 67 voci. Campiona 401 pose per i movimenti ordinari e 1.001 per i salti. Controlla che la traccia si muova e che la punta della freccia coincida con la proiezione dell’ultimo campione. Le tolleranze sono scelte di sviluppo.

Per le 12 varianti con cavo, elastico o trazioni assistite controlla anche le mani e gli appoggi pertinenti. Dove presenti verifica il collegamento fra impugnature, barra e rinvii, la lunghezza dei rami della corda e la stabilità dei gomiti nelle extrarotazioni e nel pushdown. Non simula attrito, tensione del cavo o deformazione dell’elastico. Vedi anche [Controlli delle animazioni](biomeccanica.md).

## Riferimenti per esercizio

Esercizio | Evidenza | Applicazione e limiti | Studi
--- | --- | --- | ---
Salto verticale con slancio | Biomeccanica | Contromovimento con slancio delle braccia. La freccia segue il bacino, non il centro di massa. | [PubMed 18674837](https://pubmed.ncbi.nlm.nih.gov/18674837/)
Salto verticale mani ai fianchi | Biomeccanica | Salto senza slancio. Il confronto riguarda il contributo delle braccia. | [PubMed 15487286](https://pubmed.ncbi.nlm.nih.gov/15487286/)
Goblet Squat con manubrio | Protocollo | Goblet squat con carico davanti al tronco. Lo studio misura forze e attività muscolare. | [PubMed 34341315](https://pubmed.ncbi.nlm.nih.gov/34341315/)
Squat a corpo libero | Biomeccanica | Squat a corpo libero. Lo studio esamina la posizione delle braccia e la cinematica degli arti inferiori. | [PubMed 22158095](https://pubmed.ncbi.nlm.nih.gov/22158095/)
Pressa orizzontale | Biomeccanica | Pressa con appoggio dei piedi. La geometria della slitta dipende dalla macchina. | [PubMed 11528346](https://pubmed.ncbi.nlm.nih.gov/11528346/)
Hip Thrust Bilanciere | Biomeccanica | Estensione dell’anca con appoggio dorsale e bilanciere. La freccia segue il bacino. | [PubMed 33780488](https://pubmed.ncbi.nlm.nih.gov/33780488/)
Glute Bridge Bilanciere | Protocollo | Ponte da terra con bilanciere, confrontato con hip thrust tramite elettromiografia. | [PubMed 35586943](https://pubmed.ncbi.nlm.nih.gov/35586943/)
Calf Raise Manubri | Protocollo | Sollevamento dei talloni in piedi. L’attrezzo e il carico sono illustrativi. | [PubMed 38156065](https://pubmed.ncbi.nlm.nih.gov/38156065/)
Calf Raise a corpo libero | Protocollo | Flessione plantare a ginocchio esteso. Il protocollo studiato usa un carico. | [PubMed 38156065](https://pubmed.ncbi.nlm.nih.gov/38156065/)
Ab wheel in ginocchio | Protocollo | Rotolamento in avanti con ruota da appoggio sulle ginocchia. Lo studio misura l’attività muscolare. | [PubMed 16649890](https://pubmed.ncbi.nlm.nih.gov/16649890/)
Ab wheel · corsa corta | Gesto affine | Stesso gesto con ruota, con escursione ridotta per la dimostrazione. | [PubMed 16649890](https://pubmed.ncbi.nlm.nih.gov/16649890/)
Trazioni Assistite | Gesto affine | Trazione a mani fisse. Lo studio analizza la scapola nelle trazioni senza assistenza. | [PubMed 26383875](https://pubmed.ncbi.nlm.nih.gov/26383875/)
Lat Machine Presa Neutra | Protocollo | Tirata verticale davanti al busto con impugnature parallele. Il confronto tra prese riguarda l’attività muscolare. | [PubMed 40981044](https://pubmed.ncbi.nlm.nih.gov/40981044/) · [PubMed 24245055](https://pubmed.ncbi.nlm.nih.gov/24245055/)
Rematore Petto in Appoggio | Gesto affine | Remata con torace sostenuto. L’inclinazione di 40° è quella del modello, non una soglia sperimentale. | [PubMed 23900903](https://pubmed.ncbi.nlm.nih.gov/23900903/) · [PubMed 41964926](https://pubmed.ncbi.nlm.nih.gov/41964926/)
Pulley Cavo Basso | Biomeccanica | Remata seduta al cavo. La mano si avvicina al tronco con presa stretta e gomiti bassi. | [PubMed 18076253](https://pubmed.ncbi.nlm.nih.gov/18076253/) · [PubMed 43081124](https://pubmed.ncbi.nlm.nih.gov/43081124/)
Pulley Presa Ampia | Biomeccanica | Remata seduta con mani distanti e gomiti più aperti. Il confronto tra prese è elettromiografico. | [PubMed 18076253](https://pubmed.ncbi.nlm.nih.gov/18076253/) · [PubMed 43081124](https://pubmed.ncbi.nlm.nih.gov/43081124/)
Alzate Laterali al cavo | Protocollo | Alzata laterale fino alla linea delle spalle. La puleggia è all’altezza iniziale della mano. Il modello mostra due lati insieme. | [PubMed 40692697](https://pubmed.ncbi.nlm.nih.gov/40692697/)
Alzate Laterali Manubri | Protocollo | Abduzione della spalla con manubrio. Il confronto sperimentale include anche il cavo. | [PubMed 40692697](https://pubmed.ncbi.nlm.nih.gov/40692697/)
Alzate Laterali Seduto | Gesto affine | Alzata con manubri. L’esecuzione da seduti è un adattamento del modello. | [PubMed 40692697](https://pubmed.ncbi.nlm.nih.gov/40692697/)
Rear Delt Macchina Matrix | Protocollo | Apertura orizzontale alla macchina. Lo studio confronta le impugnature, senza vincolare il modello di macchina. | [PubMed 23302754](https://pubmed.ncbi.nlm.nih.gov/23302754/)
Cavi Incrociati Alti | Gesto affine | Apertura posteriore con partenza alta e mani che si separano. I riferimenti riguardano aperture a macchina e con manubri, non l’incrocio dei cavi. | [PubMed 23302754](https://pubmed.ncbi.nlm.nih.gov/23302754/) · [PubMed 41964926](https://pubmed.ncbi.nlm.nih.gov/41964926/)
Alzate 90° Manubri | Biomeccanica | Apertura delle braccia a busto flesso con manubri. Il riferimento analizza la cinematica del gesto. | [PubMed 41964926](https://pubmed.ncbi.nlm.nih.gov/41964926/)
Face Pull al cavo | Biomeccanica | Tirata verso il viso in piedi con mani che si separano. La curva è calcolata sul modello, non importata dallo studio. | [PubMed 41964926](https://pubmed.ncbi.nlm.nih.gov/41964926/)
Face Pull con elastico | Gesto affine | Tirata al viso con elastico. La resistenza varia con l’allungamento e non è simulata. | [PubMed 41964926](https://pubmed.ncbi.nlm.nih.gov/41964926/)
Hammer Curl Manubri | Protocollo | Flessione del gomito con avambraccio in presa neutra. Lo studio confronta tre prese. | [PubMed 36976950](https://pubmed.ncbi.nlm.nih.gov/36976950/)
Stacco Rumeno Manubri Presa Neutra | Gesto affine | Cerniera d’anca nello stacco rumeno. Il modello sostituisce il bilanciere con manubri. | [PubMed 30662500](https://pubmed.ncbi.nlm.nih.gov/30662500/)
Stacco Rumeno Bilanciere | Biomeccanica | Stacco rumeno con bilanciere. Il confronto riguarda le forze e i momenti articolari. | [PubMed 30662500](https://pubmed.ncbi.nlm.nih.gov/30662500/)
Affondi Indietro Manubri | Gesto affine | Passo indietro e ritorno in appoggio. I manubri sono una variante di carico. | [PubMed 26418958](https://pubmed.ncbi.nlm.nih.gov/26418958/)
Affondi Indietro a corpo libero | Biomeccanica | Affondo inverso con il piede anteriore fermo. Lo studio comprende analisi tridimensionale. | [PubMed 26418958](https://pubmed.ncbi.nlm.nih.gov/26418958/)
Leg Curl seduto | Protocollo | Flessione del ginocchio da seduti con anca flessa. Confronto con la posizione prona. | [PubMed 33009197](https://pubmed.ncbi.nlm.nih.gov/33009197/)
Leg Curl sdraiato | Protocollo | Flessione del ginocchio in posizione prona. Confronto con la posizione seduta. | [PubMed 33009197](https://pubmed.ncbi.nlm.nih.gov/33009197/)
Estensioni busto su panca 45° | Protocollo | Estensioni su panca romana. Gli studi esaminano stabilizzazione del bacino e inclinazione variabile. I 45° descrivono l’attrezzo. | [PubMed 19229445](https://pubmed.ncbi.nlm.nih.gov/19229445/) · [PubMed 12195070](https://pubmed.ncbi.nlm.nih.gov/12195070/)
Calf Raise Seduto | Protocollo | Sollevamento del tallone con ginocchio flesso da seduti. | [PubMed 38156065](https://pubmed.ncbi.nlm.nih.gov/38156065/)
Suitcase Carry Unilaterale | Biomeccanica | Cammino con carico da un lato. La traccia mostra il passo, non la forza sul tronco. | [PubMed 34051700](https://pubmed.ncbi.nlm.nih.gov/34051700/) · [PubMed 38665162](https://pubmed.ncbi.nlm.nih.gov/38665162/)
Shoulder Press Manubri | Protocollo | Spinta sopra la testa con manubri. Lo studio confronta attrezzi e attivazione muscolare. | [PubMed 29997723](https://pubmed.ncbi.nlm.nih.gov/29997723/)
Alzate laterali alla macchina | Gesto affine | Abduzione della spalla. La macchina è illustrativa, il riferimento riguarda carichi esterni durante l’elevazione. | [PubMed 38501436](https://pubmed.ncbi.nlm.nih.gov/38501436/)
Spinte Manubri Panca 30° Leggere | Protocollo | Spinta su panca a 30°. Lo studio confronta cinque inclinazioni, senza determinare la traiettoria individuale dei manubri. | [PubMed 33049982](https://pubmed.ncbi.nlm.nih.gov/33049982/)
Extrarotazioni al cavo | Biomeccanica | Rotazione esterna contro resistenza con gomito vicino al fianco. La vista bilaterale è una semplificazione. | [PubMed 4059885](https://pubmed.ncbi.nlm.nih.gov/4059885/) · [PubMed 30534381](https://pubmed.ncbi.nlm.nih.gov/30534381/)
Farmer’s Walk | Protocollo | Cammino con pesi su entrambi i lati. Il modello mostra il ciclo del passo sul posto. | [PubMed 38665162](https://pubmed.ncbi.nlm.nih.gov/38665162/) · [PubMed 31820223](https://pubmed.ncbi.nlm.nih.gov/31820223/)
Pushdown corda | Protocollo | Estensione del gomito con braccio vicino al busto. La separazione dei capi della corda è illustrativa. | [PubMed 35819335](https://pubmed.ncbi.nlm.nih.gov/35819335/) · [PubMed 26694502](https://pubmed.ncbi.nlm.nih.gov/26694502/)
Salto con rincorsa · due piedi | Biomeccanica | Rincorsa e stacco bipodalico. Il modello abbrevia la rincorsa. | [PubMed 30429900](https://pubmed.ncbi.nlm.nih.gov/30429900/)
Salto con rincorsa · un piede | Biomeccanica | Rincorsa e stacco monopodalico. La traccia segue il bacino durante il salto. | [PubMed 30429900](https://pubmed.ncbi.nlm.nih.gov/30429900/)
Pogo jump basso | Biomeccanica | Saltelli ripetuti. Lo studio esamina la meccanica articolare a diverse frequenze, non prescrive il ritmo della scheda. | [PubMed 33975280](https://pubmed.ncbi.nlm.nih.gov/33975280/)
Step-Up rapido su rialzo basso | Gesto affine | Salita sul rialzo. La velocità rapida e l’altezza del modello sono illustrative. | [PubMed 20178285](https://pubmed.ncbi.nlm.nih.gov/20178285/)
Step-Up controllato su rialzo basso | Biomeccanica | Salita su un singolo gradino. La cinematica dipende anche dall’altezza del rialzo. | [PubMed 16146326](https://pubmed.ncbi.nlm.nih.gov/16146326/)
Goblet Squat dinamico | Gesto affine | Squat con carico frontale. La velocità di risalita è una scelta della scheda. | [PubMed 34341315](https://pubmed.ncbi.nlm.nih.gov/34341315/)
Squat dinamico a corpo libero | Gesto affine | Squat a corpo libero. I riferimenti non definiscono la velocità di risalita della scheda. | [PubMed 22158095](https://pubmed.ncbi.nlm.nih.gov/22158095/) · [PubMed 32874102](https://pubmed.ncbi.nlm.nih.gov/32874102/)
Stacco Rumeno monopodalico | Biomeccanica | Stacco su una gamba. Il riferimento esamina forze muscolari e comportamento dei fascicoli. | [PubMed 35307884](https://pubmed.ncbi.nlm.nih.gov/35307884/)
Stacco Rumeno B-Stance | Gesto affine | Stacco rumeno con appoggio sfalsato. Il riferimento riguarda il gesto bilaterale, non la ripartizione del peso. | [PubMed 30662500](https://pubmed.ncbi.nlm.nih.gov/30662500/)
Lat Machine presa prona | Biomeccanica | Tirata verticale anteriore con presa prona. Le fonti distinguono cinematica del gesto e attività con prese diverse. | [PubMed 24245055](https://pubmed.ncbi.nlm.nih.gov/24245055/) · [PubMed 20543740](https://pubmed.ncbi.nlm.nih.gov/20543740/)
Rematore alto in Appoggio | Gesto affine | Remata alta con torace sostenuto. Il modello combina appoggio e gomiti più aperti rispetto alla remata stretta. | [PubMed 23900903](https://pubmed.ncbi.nlm.nih.gov/23900903/) · [PubMed 32940548](https://pubmed.ncbi.nlm.nih.gov/32940548/)
Pullover al cavo | Protocollo | Estensione della spalla al cavo alto con gomito quasi esteso. Il riferimento confronta pulldown a braccia tese e pullover. | [DOI 10.3390/app122111138](https://doi.org/10.3390/app122111138)
Alzate a 90° su Panca | Gesto affine | Apertura posteriore con torace sostenuto. L’appoggio su panca è una variante del gesto a busto flesso. | [PubMed 41964926](https://pubmed.ncbi.nlm.nih.gov/41964926/)
Y-Raise su Panca inclinata | Protocollo | Elevazione delle braccia a Y. Lo studio analizza i segnali di movimento scapolare, senza fissare l’angolo della panca. | [PubMed 37458020](https://pubmed.ncbi.nlm.nih.gov/37458020/)
