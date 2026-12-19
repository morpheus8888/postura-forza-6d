# Controlli delle animazioni 3D

[Confronta quattro istanti di nove esercizi](movimenti.png) · [Vedi la scheda completa](pose-3d.png)

Il modello usa le lunghezze dei segmenti dello scheletro per calcolare la flessione di ginocchia e gomiti a partire dai punti di appoggio. La durata del ciclo segue il ritmo impostato durante la seduta. Nell’anteprima di riferimento un ciclo dura 7,2 secondi. Le colonne della tavola mostrano 0, 1,58, 3,55 e 5,75 secondi.

## Cosa controllare nella tavola

- Nel goblet squat e nello stacco rumeno le caviglie mantengono l’appoggio. Nella pressa si sposta la pedana.
- Nell’[hip thrust](https://pmc.ncbi.nlm.nih.gov/articles/PMC8006986/) il centro delle spalle resta in posizione durante la salita del bacino.
- Nel rematore e nelle spinte inclinate il tronco resta in appoggio. Nel leg curl si muove la parte inferiore della gamba.
- Nelle spinte sopra la testa e nelle alzate laterali i manubri seguono le mani.

## Prova ripetibile

Con Node e `three@0.169.0` installato, eseguire dalla cartella del progetto

```sh
node tests/biomeccanica.cjs
MUSCLES_GLB=/percorso/muscles.glb node tests/biomeccanica.cjs
```

- Lo [script](../tests/biomeccanica.cjs) campiona due cicli in anteprima per 67 voci della scheda, comprese quelle ripetute. Controlla da 401 a 1001 pose per voce.
- Per gli appoggi selezionati la deriva deve restare sotto 1 mm. Per pressa e curl il tracciato segue il piede in movimento.
- Con il file GLB si controllano il pavimento e i cuscini delle panche piane e inclinate. Per questi ultimi il test trasforma i vertici animati nello spazio del cuscino e verifica un punto ogni sette in 17 istanti con tolleranza di 5 mm. Il controllo riguarda rematore in appoggio, hip thrust, leg curl sdraiato e spinte inclinate.

I test verificano la continuità del modello e alcuni vincoli geometrici. Non coprono ogni collisione fra corpo e attrezzi. Dita, movimento scapolare e macchinari rimangono semplificati. Le pose non derivano da acquisizioni del movimento dell’utente. Mancano una validazione biomeccanica indipendente e misure di forze, carichi articolari e attivazione muscolare. Per modello e licenze consultare il [README](../README.md).

## Volto e presa

[Dettagli delle prese e del volto dal catalogo precedente](prese.png). La superficie del volto segue il collo. I dettagli muscolari facciali sono nascosti nelle viste Movimento e Muscoli.

Per gli attrezzi impugnati la mano distesa viene sostituita da una presa modellata con quattro dita curve e pollice opposto. Il polso collega la presa all’avambraccio. Nei goblet squat le mani appoggiano sul disco superiore. Il test confronta asse e posizione della presa con manubri e bilancieri e verifica il raccordo con l’avambraccio. Per le impugnature cilindriche si campionano le quattro dita della presa rigida. Su ciascun dito il test cerca punti entro 1 mm dalla superficie nominale in almeno tre quadranti. Controlla anche la rotazione della mano durante il ciclo e il cambio di lato nel suitcase carry. Le dita hanno una posa fissa per tipo di presa. Non vengono calcolate pressione delle dita, attrito o deformazioni della pelle.

## Lettura del movimento

La linea verde segue l’intera escursione del punto tracciato, campionata in 65 istanti del ciclo. La punta indica il verso del movimento. Il tratteggio azzurro collega punti del modello e mostra la postura corrente. La prospettiva può accorciare il percorso sullo schermo.

Il [registro delle fonti](fonti-esercizi.md) distingue studi biomeccanici, protocolli e protocolli adattati. Per controllare le citazioni esegui `node tests/fonti.cjs` con Playwright e Chromium. Il test apre le schede e controlla i riferimenti associati senza contattare gli editori.

## Ruota addominale

Nella corsa lunga la partenza e il ritorno in quadrupedia, con circa 90° di flessione di anche e spalle, seguono il protocollo Power Wheel di [Escamilla et al., figura 3C](https://pubmed.ncbi.nlm.nih.gov/16649890/). Il busto resta rigido mentre l’anca si estende. Per la corsa lunga il modello usa come riferimento finale la posizione statica a 150° tra omero e tronco della [figura 1 di Marchetti et al.](https://highfit.com.br/wp-content/uploads/2017/03/MARCHETTI2015-ABwheel.pdf#page=3).

Per la corsa corta si usano le posizioni A e B della stessa figura. In partenza le mani si trovano sotto le spalle. In chiusura dell’andata il braccio forma un angolo di 90° con il tronco. La presa si allarga fino alla larghezza delle spalle. L’inclinazione iniziale dell’anca è calcolata per le dimensioni dello scheletro e della ruota. Marchetti misura contrazioni statiche. La simulazione collega le due pose con un rotolamento rettilineo secondo la direzione descritta da Escamilla, senza attribuire agli studi una misura della curva intermedia.

Il test misura le due anche e le spalle, le ginocchia ferme, i gomiti estesi oltre 175° e il percorso rettilineo dell’asse a 11 cm dal pavimento. A ogni intervallo confronta lo spostamento con il raggio moltiplicato per l’angolo di rotazione in radianti. Su 65 pose della variante breve verifica inoltre che la ruota avanzi senza inversioni durante l’apertura e che torni sulle stesse posizioni al rientro.

## Cavi, corde e barre

Con `MUSCLES_GLB` impostato, il test campiona 33 istanti per ciascuna delle 12 varianti e ripete il controllo sul lato opposto per le alzate laterali e le extrarotazioni al cavo. Confronta gli assi dei tratti visibili con i triangoli della superficie anatomica e della testa. Sul tratto libero verifica anche lo spessore con un cilindro a estremità arrotondate. Dove il segmento termina nel pugno, gli ultimi 55 mm ricadono nell’area della presa e si verifica solo l’asse. Per le trazioni la barra è suddivisa in tre segmenti alle due impugnature.

- Le alzate in piedi al cavo e con manubrio seguono la [figura 2 di Larsen et al.](https://doi.org/10.3389/fphys.2025.1611468). Un braccio sale nel piano frontale dal fianco fino a 90° con il gomito esteso. Il test controlla la mano ferma, la presa e la traccia durante i cambi di lato. Il ritmo e la dose seguono la scheda. La versione da seduti resta bilaterale.
- Le alzate laterali agganciano il cavo all’estremità anteriore della presa.
- Le extrarotazioni seguono la condizione Elb_ext con carico costante di [Häberle et al., figura 1 e tabella 3](https://doi.org/10.1186/s13102-018-0111-7). La prova controlla entrambi i lati, braccio al fianco, gomito flesso a 90°, cavo orizzontale e aggancio a 8,5 cm davanti al pugno. I due raccordi dell’impugnatura entrano nella prova di collisione. L’angolo dell’avambraccio sul piano orizzontale passa da −42° a +47,8°. Gli estremi sono scelte grafiche. La differenza riprende la media di 89,8° (deviazione standard 22,7°) misurata per la rotazione gleno-omerale. La proiezione dell’avambraccio non misura in modo indipendente il moto della scapola e non determina un obiettivo individuale.
- Per il pushdown il [protocollo di Boehler, figura 6](https://minds.wisconsin.edu/bitstream/handle/1793/53487/BoehlerBrittany2011.pdf#page=13) descrive presa stretta, avambracci orizzontali, gomiti fermi, estensione e ritorno controllato. Si tratta di una tesi di master. La distanza finale tra le mani deriva dall’allineamento di ciascun avambraccio con il braccio. Il test controlla la direzione di ciascuna presa rispetto alla corda, la lunghezza dei rami e il passaggio dei due fermi rispetto al corpo.
- Nelle aperture inverse ai cavi alti gli occhielli delle maniglie sono sfalsati di 22 mm sopra e sotto il centro della presa. Sono misure del disegno. Su ogni posa campionata il test confronta la distanza minima degli assi con la somma dei raggi e richiede oltre 12 mm di spazio residuo. L’altezza delle carrucole resta illustrativa.
- Nel pulley largo la barra si arresta davanti al torace. Nelle trazioni assistite la barra è fissa e il supporto segue le ginocchia. L’altezza del mento è stimata dal profilo della testa.

Le distanze di montaggio sono adattamenti al modello. Il controllo riguarda campioni discreti e non misura le forze alle articolazioni. Per i protocolli e i limiti di ogni esercizio consulta il [registro](fonti-esercizi.md).

## Rematori con petto in appoggio

Per il rematore stretto e quello alto il modello riprende le varianti B/AD e B/AB di [García-Jaén e colleghi, pagina 1873](https://efsupit.ro/index.php/jpes/article/download/1953/1953#page=3). La descrizione generale riporta 45°, il metodo indica una regolazione di 47°. Schermata, appoggio 3D e guida vocale usano quest’ultimo valore. La figura 1 mostra le ginocchia sulla seduta. La larghezza delle imbottiture e la traiettoria intermedia sono adattate al modello.

Il test misura l’orientamento della panca, gli appoggi fissi, la distanza laterale dei manubri dal bordo e l’estensione iniziale dei gomiti. Controlla che nella variante stretta i gomiti rimangano vicini al busto e in quella alta gli omeri raggiungano 90° rispetto all’asse del tronco in chiusura. Con il modello anatomico caricato controlla anche la prossimità di torace e gambe ai due cuscini in 17 pose. La tolleranza di 5 mm è una scelta grafica. Lo studio misura l’attività muscolare e non fornisce coordinate della mano per l’intero ciclo.

## Alzate prone e goblet squat dinamico

Per le alzate a 90° su panca si applica l’apertura prona con manubri della tabella 2 di [Cools et al.](https://pubmed.ncbi.nlm.nih.gov/17606671/). [Lim et al.](https://pubmed.ncbi.nlm.nih.gov/25642047/) includono la posizione a 90° senza carico aggiunto. Il modello mostra la panca a 0° e le braccia che partono verticali e si aprono fino all’orizzontale. L’altezza e la larghezza della panca sono adattate al modello per lasciare spazio ai dischi. Il test misura gli estremi di entrambe le braccia, la costanza del piano di movimento, la distanza dal pavimento e dal bordo della panca e l’appoggio del torace.

Per il goblet squat dinamico il [protocollo di Brandt et al.](https://www.mdpi.com/2411-5142/10/4/395) indica 1,5 s di discesa e meno di 1 s di risalita con kettlebell. La dimostrazione usa la kettlebell e assegna 0,9 s alla risalita. La freccia segue la presa sinistra. La variante con manubrio resta distinta. I restanti 1,6 s del ciclo di 4 s sono una pausa in piedi. Il test confronta le fasi con il movimento del bacino su due ripetizioni e verifica l’invio di un solo comando vocale al cambio di direzione. La latenza acustica dipende dal dispositivo. Per 33 pose il test verifica la distanza della sfera che contiene il corpo della kettlebell dai triangoli del modello anatomico. Il controllo della presa verifica entrambe le mani sul manico.

## Step-up e stacco rumeno B-Stance

Lo step-up rapido usa il rialzo di 20 cm e il carico esterno nullo della prima settimana di [Mair et al., tabella 1](https://doi.org/10.3390/jcm8010041). La sequenza segue lo step-up frontale studiato da [Wang et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC3460801/) su 21 cm. Il piede guida sale per primo e lascia il gradino per ultimo. Entrambi i piedi tornano a terra a ogni ciclo. La freccia segue il bacino. La linea tratteggiata evidenzia la gamba guida. La variante controllata mantiene i manubri e il piede guida sul gradino.

Il ciclo di 5 secondi della scheda assegna 1 secondo al primo appoggio, 1,25 alla salita, 0,35 alla pausa e 2,4 alla discesa. Il comando “Scendi” coincide con il termine della pausa a 2,6 secondi. Questi tempi sono scelte dell’app. Il modello mostra la sequenza di contatti e non misura la spinta di ciascun piede.

Per il B-Stance, la [figura 1 di Mooney et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC13297019/#ejsc70204-fig-0001) descrive l’allineamento della punta arretrata con il tallone anteriore e l’arretramento del bacino. Come nello studio, la dimostrazione usa un bilanciere. Il test esamina il passaggio dell’asta davanti alle gambe in 33 pose per lato e controlla che entrambe le mani rimangano sulla barra. L’app non stima la quota di carico su ciascun piede.

Il controllo con il modello anatomico campiona 40 pose per ciascuna delle tre varianti su entrambi i lati. Misura l’altezza del piano di appoggio, il contatto dei piedi e la distanza dal bordo del gradino. Per il B-Stance confronta le estremità dei piedi vicino al suolo, con tolleranza grafica di 3 mm. Il test di interfaccia segue la gamba annunciata e il lato mostrato dalla preparazione alla serie successiva.

## Percorsi brevi e ingrandimento

Quando il percorso proiettato misura meno di 31 pixel sull’asse più lungo, un riquadro laterale mostra gli stessi punti ingranditi, con indicazione della scala. Rimane visibile la traiettoria originale sul corpo. Il riquadro richiede almeno 245 × 152 pixel e una traccia distinguibile dalla proiezione di un punto. Il test applica le inquadrature iniziali dell’app alle 67 voci in aree di 320 × 185, 390 × 345 e 320 × 510 pixel. Controlla i 65 punti di ogni percorso e confronta le coordinate con il dettaglio ingrandito. La rotazione manuale della camera può alterare la visibilità.

Per le alzate sui polpacci il test verifica l’appoggio dei piedi in 25 pose per variante. La freccia segue un punto posteriore della pianta del piede, vicino al tallone. Il controllo misura la distanza dal vertice di riferimento del flessore breve delle dita nel modello anatomico, con tolleranza di 2 mm. Questa tolleranza verifica il disegno e non misura la precisione anatomica.

Per la variante a corpo libero misura anche la distanza di ciascuna mano dalla barra, l’estensione delle ginocchia e la distanza fra i piedi rispetto alla larghezza delle spalle. La variante da seduti riprende la postura descritta da [Gökaslan et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC12323936/). I controlli verificano bacino fermo, contatto con la seduta, ginocchia flesse circa a 90° e avampiedi a terra. Per stimare l’appoggio di ciascuna mano confrontano le superfici della mano e del quadricipite su una griglia da 1 cm. La durata dello studio non viene applicata alla scheda. [Kinoshita et al.](https://pubmed.ncbi.nlm.nih.gov/38156065/) confrontano il ginocchio flesso e quello esteso. [Ferri-Caruana et al.](https://doi.org/10.3390/app15158731) descrivono l’esecuzione bilaterale da posizione neutra con appoggio leggero delle mani. [Rodrigues et al.](https://pubmed.ncbi.nlm.nih.gov/38535412/) includono la variante in piedi con manubri.

## Face pull e alzate a busto flesso

Le figure 2 e 4 di [Zhu et al.](https://doi.org/10.37190/abb/217836) riportano gli angoli articolari e le posizioni iniziali e finali per dieci partecipanti. Il modello interpola undici letture approssimate della figura 2 a intervalli del 10% della tirata. La flessione del gomito è zero a braccio esteso.

| Movimento | Apertura finale | Flessione finale del gomito |
| --- | ---: | ---: |
| Alzate a busto flesso con manubri | 90° | 35° |
| Face pull al cavo | 74° | 130° |

Per le alzate a busto flesso il modello interpola i due angoli. Per il face pull interpola la flessione del gomito e usa la progressione relativa dell’abduzione per orientare l’omero in tre dimensioni. La rotazione dell’avambraccio lascia spazio alla corda. Il tempo è adattato alla scheda e il ritorno ripercorre la curva in senso inverso. Il test misura su ciascun braccio la flessione al 20%, 40%, 60% e 80% circa della tirata e, per le alzate, anche l’apertura. La tolleranza di 2° tiene conto della lettura grafica e del campionamento temporale.

Il test calcola l’apertura dal segmento spalla–gomito nel piano verticale frontale del modello al termine della tirata. Misura la flessione tra omero e avambraccio su entrambi i lati. La tolleranza numerica di 0,2° controlla la riproduzione dei valori nel software. Non è una precisione clinica né un intervallo raccomandato. Il percorso intermedio è calcolato sullo scheletro digitale e non replica i dati individuali dei partecipanti.

Per il face pull con elastico, la [guida A5 del protocollo AGUEDA, pagina 10](https://raw.githubusercontent.com/aguedaprojectugr/Fernandez_Gamez.B-Resistance-Exercise-Program-in-Cognitively-Normal-Older-Adults/e97eaabdcb99b5d7c6f3d5a915541f14865e37ab/English/File%20A5.%20Resistance%20exercise%20program%20of%20the%20AGUEDA%20trial%20Paper%20guide.pdf#page=10) illustra la partenza in piedi con braccia estese, la presa prona e la tirata verso il viso con gomiti alla quota delle spalle e flessi a 90° in chiusura. Il modello stima l’altezza del naso a 14,6 cm sopra il riferimento del collo. I due rami si allungano dalla spalliera alle mani. La curva intermedia e la rotazione dell’avambraccio sono ricostruite. Il modello non calcola la forza elastica.

### Passaggio sulla carrucola

Nei dieci esercizi con puleggia il cavo segue la gola della ruota. Il modello usa un raggio di 65 mm e un cavo di 7 mm di raggio. Per ogni posa il test verifica il raccordo dell’arco con i due tratti rettilinei, la tangenza in entrata e in uscita e l’allineamento con il piano della ruota. Il controllo delle collisioni dei tratti rettilinei con il corpo comprende anche il tratto di ritorno. L’elastico conserva il proprio ancoraggio fisso.

Queste dimensioni sono scelte grafiche. Il controllo riguarda la geometria del modello e non misura la tensione del cavo o il carico sulle articolazioni.

### Aperture inverse ai cavi alti

Per entrambe le occorrenze di m18 il manuale di [Evans (2007), pp. 26–27](https://books.google.com/books/about/Bodybuilding_Anatomy.html?id=tkBBvgAACAAJ) descrive la presa incrociata, le carrucole alte davanti al corpo e l’apertura ad arco fino alla T. Il collegamento rimanda alla scheda bibliografica. Il test confronta ciascuna mano con la spalla opposta alla partenza e con quella dello stesso lato all’arrivo. Verifica anche raggio costante, separazione delle prese e stabilità del tronco. Le misure del modello, incluso lo sfalsamento verticale necessario a far passare un avambraccio sopra l’altro, sono illustrative. Gli studi riportati nella scheda non misurano queste distanze.
