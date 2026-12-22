/* AURIS — data-method.js
 * Metodo scientifico, lettura critica, trasparenza dell'aggregatore.
 */
window.AURIS = window.AURIS || {};

AURIS.method = {
  intro: "Questo atlante è uno strumento di studio. Per usarlo bene servono due competenze: capire i contenuti e saper valutare le fonti. Questa sezione spiega come si giudica uno studio, come si legge un articolo, come si riconosce una bufala e come funziona — con i suoi limiti — l'aggiornamento automatico delle notizie.",

  hierarchyNote: "Attenzione: la gerarchia classica delle evidenze (meta-analisi → RCT → studi osservazionali → casi → opinione) è pensata per le domande di efficacia clinica. In psicoacustica la maggior parte delle conoscenze viene da esperimenti psicofisici controllati (misure di soglia, d′, tempi di reazione, modelli), che sono il gold standard per le domande percettive anche senza essere RCT. Il punto comune: conta il disegno, non l'etichetta.",

  hierarchy: [
    { level: 1, label: "Revisioni sistematiche e meta-analisi", desc: "Sintesi quantitative di più studi, con valutazione del rischio di bias e dell'eterogeneità. Sono il vertice solo se gli studi inclusi sono buoni: «garbage in, garbage out».", examples: "Garcia-Argibay et al. (2019) sui battiti binaurali; Kämpfe et al. (2011) sulla musica di sottofondo." },
    { level: 2, label: "Studi sperimentali controllati", desc: "Per la percezione: disegni entro-soggetti o tra gruppi, stimoli calibrati, condizioni di controllo, misure psicofisiche obiettive (soglie, d′, curve psicometriche). Per gli interventi: trial randomizzati e controllati (RCT).", examples: "Plomp & Levelt (1965); Moore & Glasberg (1983); Salimpoor et al. (2011)." },
    { level: 3, label: "Studi quasi-sperimentali e osservazionali", desc: "Gruppi non randomizzati, misure correlazionali, studi longitudinali. Utili per generare ipotesi; più esposti a variabili confondenti.", examples: "Studi su musicisti e non musicisti, differenze individuali, indagini cross-culturali." },
    { level: 4, label: "Serie di casi e case report", desc: "Descrizione dettagliata di singoli pazienti (es. amusia, sordità corticale). Ricchi di spunti, ma non generalizzabili senza controlli.", examples: "Casi clinici di amusia e di deficit selettivi dell'elaborazione musicale." },
    { level: 5, label: "Editoriali, opinioni di esperti, libri divulgativi", desc: "Possono essere informati e utili per orientarsi, ma non sono prove: riportano e interpretano dati altrui.", examples: "Editoriali di riviste, saggi divulgativi." },
    { level: 6, label: "Preprint, comunicati stampa, notizie", desc: "Non peer-reviewed (i preprint) o mediazione giornalistica. Utili per sapere che cosa bolle in pentola; da verificare sempre sulla fonte primaria.", examples: "arXiv, bioRxiv, comunicati di università, articoli di giornale." },
    { level: 7, label: "Aneddoti, testimonianze, «me l'ha detto un amico»", desc: "Non sono evidenza scientifica: possono ispirare domande, non rispondervi.", examples: "«Ascolto 432 Hz e sto meglio», recensioni online, video motivazionali." }
  ],

  reading: [
    { title: "1. Chi scrive e con quali interessi", body: "Autori, affiliazioni, finanziamenti, conflitti di interesse. Un articolo finanziato da un'azienda che vende il prodotto studiato non è automaticamente falso, ma va letto con attenzione maggiore." },
    { title: "2. Qual è la domanda e che cosa è stato misurato", body: "Distinguere ipotesi, variabili indipendenti (stimolo) e dipendenti (risposta). In psicoacustica: frequenza, livello, durata, posizione; soglia, d′, percentuale di risposte, tempi di reazione, segnali neurali." },
    { title: "3. Partecipanti e potenza statistica", body: "Quanti soggetti? Come reclutati? Studenti di psicologia o musicisti? Un campione piccolo può produrre effetti instabili o sovrastimati. Cerca analisi di potenza o giustificazione del campione." },
    { title: "4. Disegno e controlli", body: "C'è una condizione di controllo? Il disegno è entro-soggetti o tra gruppi? Randomizzazione, ordine controbilanciato, cieco (almeno per chi analizza)? In psicofisica: procedura adattiva o metodo delle costanti, numero di prove, addestramento." },
    { title: "5. Calibrazione di stimoli e apparecchiature", body: "In psicoacustica la calibrazione (dB SPL reali, cuffie, equalizzazione, riverbero della stanza) è decisiva. Studi senza calibrazione dichiarata vanno letti con cautela, soprattutto se confrontano livelli tra gruppi o frequenze." },
    { title: "6. Statistica: effetto, incertezza, molteplicità", body: "Non basta p < 0,05: servono ampiezza dell'effetto (d, η², r), intervalli di confidenza, correzioni per confronti multipli. «Statisticamente significativo» non significa «grande» né «importante»." },
    { title: "7. Risultati contro abstract", body: "L'abstract è un riassunto di parte e tende a semplificare. Leggi figure, tabelle, metodi e limiti. Verifica se le conclusioni corrispondono ai dati." },
    { title: "8. Limiti e generalizzabilità", body: "Gli autori dichiarano i limiti? Il compito è ecologicamente valido? I risultati su toni puri valgono per la musica? Campioni spesso «WEIRD» (occidentali, istruiti, industrializzati): la generalizzazione va argomentata." },
    { title: "9. Replicazione e convergenza", body: "Lo studio è stato replicato? Ci sono risultati convergenti da metodi indipendenti (psicofisica, EEG/MEG, fMRI, modelli)? Una singola pubblicazione non «dimostra» nulla in modo definitivo." },
    { title: "10. Che cosa dice, e che cosa no", body: "Scrivi con parole tue la conclusione che i dati permettono e una che non permettono. L'ipotesi «i battiti binaurali riducono l'ansia» non è la stessa cosa di «in uno studio pilota con 20 partecipanti, un gruppo ha riferito meno ansia»." }
  ],

  redFlags: [
    { flag: "Promette cura, guarigione o «riparazione» di organi/DNA con suoni", why: "Nessuna frequenza «ripara il DNA». Le affermazioni terapeutiche richiedono trial clinici controllati e replica; nei confronti del suono in medicina si parla di riabilitazione uditiva, musicoterapia e trattamenti sintomatici, non di guarigioni magiche." },
    { flag: "Una singola frequenza «magica» (432 Hz, 528 Hz, «frequenze solfeggio»)", why: "Non esiste una frequenza con proprietà biologiche speciali. Prova a chiedere: quale meccanismo? quale studio peer-reviewed? quale effetto misurabile? La risposta di solito non c'è." },
    { flag: "Mancanza di DOI, rivista o peer review dichiarata", why: "Un risultato scientifico deve essere rintracciabile. Preprint e blog esistono, ma vanno etichettati come tali: non sono equivalenti a un articolo peer-reviewed." },
    { flag: "Rivista «predatoria»", why: "Segnali: accettazione rapidissima, richiesta di APC senza revisione reale, comitato editoriale fantasma o finti indicatori di impatto. Verifica su DOAJ, nel sito della rivista e nella comunità scientifica." },
    { flag: "Conflitto di interesse non dichiarato", why: "Chi vende un corso, un'app o un dispositivo può avere un incentivo a riportare risultati positivi. Il conflitto non squalifica, ma va dichiarato e considerato." },
    { flag: "Correlazione presentata come causalità", why: "«Chi ascolta musica classica ha punteggi più alti» non implica che la musica classica causi punteggi più alti: potrebbe essere il contrario (chi sta meglio studia musica) o una terza variabile (istruzione, reddito)." },
    { flag: "Campione minuscolo e nessun gruppo di controllo", why: "Con 10 persone e nessun controllo, un miglioramento può dipendere da effetto placebo, regressione alla media, pratica, aspettativa. Servono numeri, controlli, repliche." },
    { flag: "p-hacking e risultati selettivi", why: "Misurare molte variabili e riportare solo quella «significativa» gonfia i falsi positivi. Cerca preregistrazione, correzioni per molteplicità, dataset e analisi dichiarate." },
    { flag: "Preprint o stampa presentati come «scoperta consolidata»", why: "Un preprint non è stato revisionato. Un comunicato stampa può esagerare perfino risultati buoni. Risali sempre all'articolo." },
    { flag: "Richiami alla «scienza antica», alla «quantistica» o a «segreti»", why: "Il linguaggio del mistero e della rivelazione è tipico della pseudoscienza. La scienza non ha segreti: ha metodi pubblici e fallibili." },
    { flag: "Cifre e grafici senza unità o senza fonti", why: "«Il 90% delle persone…» senza fonte: chiedi il campione, la domanda, chi ha condotto lo studio. Diffida di percentuali senza numeri assoluti." },
    { flag: "Studi ritirati (retracted) ancora citati", why: "Un articolo ritirato non è evidenza valida. L'aggregatore esclude automaticamente i lavori segnalati come ritirati, ma verifica sempre sul sito dell'editore." }
  ],

  checklist: [
    "La notizia cita uno studio pubblicato e ne riporta il titolo o il DOI?",
    "Lo studio è peer-reviewed o è un preprint? (Se preprint: è dichiarato?)",
    "Chi ha scritto la notizia e chi ha finanziato lo studio?",
    "Quante persone hanno partecipato? C'è un gruppo di controllo?",
    "Che cosa esattamente è stato misurato? La misura è oggettiva o solo autovalutazione?",
    "L'effetto è grande o piccolo? Quanto è incerta la stima (intervallo di confidenza)?",
    "Lo studio è stato replicato? Ci sono risultati convergenti?",
    "Le conclusioni della notizia sono più forti di quelle dell'articolo?",
    "Ci sono conflitti di interesse o parole da vendita («miracoloso», «segreto», «in 5 minuti»)?",
    "Se la notizia parla di una frequenza o di un suono «che cura», qual è il meccanismo proposto e la prova?"
  ],

  scoreExplained: [
    { range: "80–100", label: "Solido", tier: "solid", desc: "Articolo peer-reviewed indicizzato (OpenAlex/Europe PMC), con DOI, rivista riconosciuta, buona impatto relativo o rivista di riferimento, abstract presente, nessun segnale di allarme." },
    { range: "65–79", label: "Affidabile", tier: "good", desc: "Peer-reviewed indicizzato e con DOI, ma con impatto/rilevanza nella media o rivista generica. Resta una fonte primaria da leggere." },
    { range: "50–64", label: "Da valutare", tier: "check", desc: "Peer-reviewed ma con dati incompleti (es. preprint rivisto, venue generica, abstract assente) o studio molto recente senza citazioni: leggi il metodo prima di fidarti." },
    { range: "30–49", label: "Preprint / divulgazione", tier: "warn", desc: "Non peer-reviewed: preprint (di solito con DOI e abstract) oppure notizia di divulgazione via RSS. Utile per orientarsi, ma da verificare sulla fonte primaria." },
    { range: "0–29", label: "Basso", tier: "low", desc: "Dati insufficienti (per esempio preprint senza DOI o abstract, notizia RSS senza abstract o poco pertinente) oppure segnali di allarme. Non usare come fonte di studio." },
    { range: "escluso", label: "Escluso", tier: "out", desc: "Lavoro ritirato, titolo/abstract con affermazioni pseudoscientifiche note (frequenze miracolose, DNA, guarigioni), titolo-raccolta di abstract di convegno, data futura, voce RSS sensazionalistica oppure voce priva di un'àncora tematica forte (vedi «Pertinenza»). Non compare nell'elenco." }
  ],

  aggregator: {
    how: [
      "GitHub Actions esegue ogni ora scripts/update-news.js: interroga OpenAlex, Europe PMC e i feed RSS divulgativi (letti direttamente, senza proxy) e pubblica lo snapshot js/news-feed.js. A ogni apertura del sito, se la cache locale ha più di 20 minuti (o non esiste), il browser carica quello snapshot e lo filtra con il codice del sito: tutti i visitatori vedono le stesse notizie fresche, senza limiti legati al proprio IP. Se lo snapshot manca o ha più di 24 ore, la pagina prova direttamente dal browser.",
      "La finestra di ricerca è di circa 13 mesi (400 giorni).",
      "OpenAlex riceve 12 ricerche tematiche applicate al solo titolo e abstract (title_and_abstract.search): psychoacoustics, auditory perception, pitch perception, loudness perception, binaural hearing, sound localization, auditory streaming, auditory masking, consonance dissonance, otoacoustic emissions, music perception, music cognition. I termini della stessa formula sono in AND; il testo integrale non viene cercato, per non far entrare articoli che nominano una parola tematica di passaggio.",
      "Europe PMC riceve 1 ricerca con 20 clausole TITLE_ABS:\"…\" (psicoacustica, percezione uditiva, pitch, loudness, binauralità, localizzazione, scene e stream uditivi, mascheramento, filtri uditivi, meccanica cocleare, otoemissioni, percezione e cognizione musicale, training musicale, aspettativa musicale, consonanza/dissonanza in contesto musicale).",
      "Le query OpenAlex viaggiano una alla volta con una breve pausa. Se OpenAlex risponde 429 (troppe richieste o budget anonimo esaurito) la query viene ritentata una sola volta solo se l'attesa suggerita (Retry-After o X-RateLimit-Reset) è al massimo 45 secondi; altrimenti la coda si ferma e le query successive sono dichiarate «non inviate» con l'attesa stimata. Chi gestisce la repository può aggiungere il secret OPENALEX_API_KEY per usare un budget dedicato.",
      "I risultati vengono uniti per DOI (o titolo normalizzato), con precedenza alle banche dati sui feed RSS. Titoli-raccolta di abstract («Abstract Supplement…», «Meeting abstracts…»), lavori ritirati, voci con data di pubblicazione futura oltre il giorno successivo e titoli/abstract con affermazioni pseudoscientifiche note vengono scartati.",
      "Ogni voce deve superare un DOPPIO filtro di pertinenza: un punteggio grezzo minimo (2,2) e la presenza di almeno un'àncora forte e non ambigua in titolo/abstract o nelle parole chiave della banca dati. Le àncore sono espressioni come «pitch perception», «binaural», «otoacoustic emissions», «music cognition», «critical bands», «speech-in-noise»; parole generiche come «perception», «hearing», «music» o «pitch» valgono solo dentro queste espressioni o in contesto musicale/uditivo esplicito. Le voci che superano il filtro ricevono un punteggio di RILEVANZA (quanto il tema riguarda la psicoacustica, con un bonus di 5 punti per l'àncora) e un punteggio di AFFIDABILITÀ (qualità e tracciabilità della fonte), calcolati con regole elencate nei dettagli di ogni scheda.",
      "La cache (fino a 140 voci) resta in localStorage e viene mostrata anche se la rete non è disponibile."
    ],
    limits: [
      "È un sistema di TRIAGE automatico, non un certificatore di verità. Un punteggio alto dice che la FONTE è tracciabile e peer-reviewed, non che le sue conclusioni siano corrette in assoluto.",
      "Il filtro di pertinenza è EURISTICO: lavora su titolo e abstract (troncati a 1500 caratteri), parole chiave e un elenco dichiarato di espressioni. Può escludere studi pertinenti con lessico insolito o senza abstract e, più raramente, lasciare passare lavori di confine (per esempio di acustica applicata o musicologia). Non capisce il contenuto dell'articolo.",
      "I metadati delle banche dati possono essere incompleti o errati (abstract mancanti, nome rivista diverso, ritiri non tempestivi).",
      "Le euristiche (riviste di riferimento, parole sensazionalistiche) sono dichiarate e modificabili: non sostituiscono la lettura critica.",
      "Non analizza il full text, non verifica i dati grezzi, non fa replica.",
      "Il filtro «peer-reviewed» si basa sul tipo di pubblicazione segnalato dalla banca dati: può sbagliare su riviste nuove o non indicizzate.",
      "I feed RSS vengono letti dal server durante l'aggiornamento orario (niente proxy nel browser); se un feed non risponde viene segnalato nel dettaglio delle fonti.",
      "OpenAlex senza chiave API ha un budget di richieste legato all'IP: se lo esaurisce (HTTP 429 con attesa lunga) l'aggregatore mostra ciò che arriva da Europe PMC e dichiara l'aggiornamento parziale. Lo snapshot orario evita che il limite del singolo visitatore blocchi le notizie; il gestore della repository può impostare il secret OPENALEX_API_KEY per un budget dedicato.",
      "Lo snapshot è rigenerato da GitHub Actions; se i workflow schedulati sono disattivati (GitHub li sospende dopo 60 giorni senza attività nella repository) o falliscono, dopo 24 ore il sito torna alle richieste live dal browser.",
      "Nessun risultato di questo sito è un consiglio medico: per problemi di udito rivolgersi a un medico otorinolaringoiatra o a un audiologo."
    ],
    blocklistNote: "La lista di espressioni pseudoscientifiche (es. «432 Hz guarisce», «ripara il DNA», «frequenza miracolosa», «solfeggio») serve a escludere titoli/abstract che promettono ciò che la ricerca non sostiene. Non è un giudizio su chi ascolta 432 Hz per gusto: è un filtro su affermazioni di efficacia."
  },

  faq: [
    { q: "Ogni quanto si aggiorna il sito?", a: "Il feed delle notizie viene rigenerato ogni ora da GitHub Actions e caricato a ogni apertura (la cache locale dura 20 minuti). Il pulsante «Aggiorna ora» nella pagina Notizie ricarica subito l'ultimo snapshot disponibile. La data/ora dell'ultimo aggiornamento è sempre visibile." },
    { q: "Da dove arrivano le notizie e gli articoli?", a: "Da OpenAlex (indice aperto di letteratura scientifica) e Europe PMC (letteratura biomedica e preprint). Le fonti RSS di divulgazione sono opzionali. Non usiamo Google News né feed non verificabili per la parte scientifica." },
    { q: "Perché non trovo articoli su 432 Hz o sulle frequenze miracolose?", a: "Perché non esistono studi clinici controllati a supporto delle affermazioni forti, e perché la pertinenza è filtrata su temi di psicoacustica. Nella pagina «Metodo» e nella sezione «Miti» spieghiamo perché." },
    { q: "Che cosa vuol dire il numero di affidabilità?", a: "È un punteggio 0–100 calcolato da regole esplicite: indicizzazione, peer review, DOI, rivista, citazioni, abstract, open access, tipo di pubblicazione, segnali di allarme. Ogni scheda mostra il dettaglio dei punti." },
    { q: "Perché manca un articolo o compare una voce di confine?", a: "La pertinenza è decisa da un filtro automatico euristico: servono un punteggio minimo e un'àncora tematica forte in titolo/abstract o parole chiave. Può sbagliare per difetto (studi pertinenti con lessico diverso o senza abstract) o per eccesso (lavori di confine). Usa la ricerca testuale e, per una rassegna completa, interroga direttamente OpenAlex, Europe PMC o PubMed." },
    { q: "Perché a volte mancano le voci di OpenAlex?", a: "OpenAlex senza chiave API ha un budget di richieste legato all'IP del server che lo interroga: se lo esaurisce, lo snapshot orario contiene comunque Europe PMC e i feed RSS e il motivo è scritto nell'avviso. Il gestore della repository può aggiungere il secret OPENALEX_API_KEY per un budget dedicato." },
    { q: "Il sito può sostituire un medico o un audiologo?", a: "No. Gli esperimenti del Laboratorio sono dimostrazioni didattiche, non test clinici: non sono calibrati in dB HL e non diagnosticano nulla. Per disturbi dell'udito rivolgiti a professionisti sanitari." },
    { q: "Posso usare il sito offline?", a: "Sì: tutto il contenuto (storia, biblioteca, laboratorio) è locale e funziona senza rete. Le notizie si vedono dall'ultima cache disponibile; senza rete non si aggiornano." }
  ],

  studyLoop: [
    { step: "1. Leggi", text: "Un capitolo di storia o un modulo del percorso. Annota i concetti che non ti sono chiari e cercali nel glossario." },
    { step: "2. Ascolta", text: "Esegui l'esperimento del Laboratorio collegato. Prima leggi «Che cosa ascoltare», poi prova e descrivi a parole ciò che senti." },
    { step: "3. Verifica", text: "Rispondi alle domande di autoverifica del modulo senza guardare. Se sbagli, torna al punto 1." },
    { step: "4. Approfondisci", text: "Leggi l'articolo o il capitolo di libro indicato. Prova a riassumere in 5 righe: domanda, metodo, risultato, limite." },
    { step: "5. Metti in dubbio", text: "Cerca una notizia o un'affermazione che contraddice quanto hai studiato e applicale la checklist del Metodo. Annota che cosa manca." }
  ]
};
