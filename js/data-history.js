/* AURIS — data-history.js
 * La storia della psicoacustica come "libro": capitoli, marginalia, fonti.
 * Ogni capitolo cita fonti primarie o ricostruzioni storiche verificabili.
 */
window.AURIS = window.AURIS || {};

AURIS.timeline = [
  { y: "VI sec. a.C.", t: "Pitagora e la scuola pitagorica", d: "Rapporti numerici tra lunghezze di corda e intervalli (ottava 2:1, quinta 3:2, quarta 4:3). La leggenda dei martelli è tarda." },
  { y: "IV sec. a.C.", t: "Aristosseno", d: "Gli Elementa harmonica spostano l'accento dall'astrazione numerica all'ascolto e alla memoria uditiva." },
  { y: "c. 300 a.C.", t: "Euclide (attr.), Sectio canonis", d: "Trattazione matematica degli intervalli musicali." },
  { y: "II sec. d.C.", t: "Tolomeo, Harmonics", d: "Sintesi di teoria matematica e percezione; sistemi di accordatura." },
  { y: "c. 500", t: "Boezio, De institutione musica", d: "Tramanda la teoria greca al Medioevo latino; la musica nel quadrivio." },
  { y: "c. 1025", t: "Guido d'Arezzo, Micrologus", d: "Notazione sul rigo e solmisazione (ut re mi fa sol la)." },
  { y: "1558", t: "Zarlino, Le istitutioni harmoniche", d: "Il senario (1–6) come fondamento degli intervalli consonanti." },
  { y: "1636–1638", t: "Mersenne e Galileo", d: "Misura delle frequenze e studio sperimentale delle corde vibranti." },
  { y: "1701", t: "Joseph Sauveur", d: "Conia il termine «acoustique»; armoniche e nodi delle corde." },
  { y: "1722", t: "Rameau, Traité de l'harmonie", d: "Il corps sonore e i fondamenti naturali dell'armonia." },
  { y: "1754", t: "Tartini, Trattato di musica", d: "Il «terzo suono»: i toni di combinazione." },
  { y: "1843", t: "G. S. Ohm", d: "Legge acustica: l'orecchio analizza un suono complesso nelle sue componenti sinusoidali." },
  { y: "1860", t: "Fechner, Elemente der Psychophysik", d: "Nasce la psicofisica come misurazione quantitativa del rapporto mente–stimolo." },
  { y: "1863", t: "Helmholtz, Die Lehre von den Tonempfindungen", d: "Fondazione fisiologica e psicologica della consonanza, del timbro e dell'udito." },
  { y: "1885", t: "Ellis", d: "Sistema dei cents e relativismo degli intervalli musicali." },
  { y: "1933", t: "Fletcher & Munson", d: "Curve isofoniche: il volume percepito dipende da frequenza e livello." },
  { y: "1948", t: "Jeffress", d: "Modello a linea di ritardo per la localizzazione binaurale." },
  { y: "1953", t: "Cherry", d: "Ascolto dicotico e «cocktail party»." },
  { y: "1960", t: "Békésy, Experiments in Hearing", d: "Onda viaggiante e meccanica cocleare (Nobel 1961)." },
  { y: "1961", t: "Zwicker", d: "Suddivisione in bande critiche (scala Bark)." },
  { y: "1964–1965", t: "Shepard; Plomp & Levelt", d: "Circolarità dell'altezza; modello della dissonanza sensoriale." },
  { y: "1973–1974", t: "Chowning; Terhardt", d: "Sintesi FM; pitch virtuale e apprendimento dell'altezza." },
  { y: "1990", t: "Bregman, Auditory Scene Analysis", d: "La percezione uditiva come ricostruzione di scene ed eventi." },
  { y: "2003", t: "ISO 226:2003", d: "Standardizzazione delle curve isofoniche." },
  { y: "Oggi", t: "Neuroscienze e modelli computazionali", d: "Neuroimaging, elettrofisiologia, reti neurali, open science e replicabilità." }
];

AURIS.history = [
  {
    id: "cap-1",
    num: "I",
    kicker: "Le origini",
    title: "Il numero che suona",
    years: "VI–V secolo a.C.",
    place: "Crotone, Magna Grecia",
    epigraph: { text: "La musica è un'arte, ma la sua prima teoria è un teorema.", by: "proverbio degli scribi" },
    lead: "Prima che esistesse un fonometro, esistevano corde tese, pesi e orecchie. I Pitagorici scoprirono che alcuni rapporti tra lunghezze producono gli intervalli che l'orecchio riconosce come «giusti»: l'ottava, la quinta, la quarta. Nasceva l'idea, potente e insidiosa, che il suono sia numero reso udibile.",
    body: [
      "La tradizione attribuisce a Pitagora di Samo (c. 570–495 a.C.) e alla sua scuola lo studio dei rapporti numerici tra suoni. Su un monocordo, dimezzando la corda si ottiene l'ottava (rapporto 2:1); ai due terzi si ottiene la quinta (3:2); ai tre quarti la quarta (4:3). Questi rapporti, semplici e interi, divennero il simbolo di un ordine cosmico insieme matematico e musicale: i Pitagorici li raccolsero nella tetractide (1+2+3+4 = 10) e li usarono per spiegare la scala e l'armonia delle sfere.",
      { h: "La leggenda dei martelli" },
      "Una delle storie più celebri — Pitagora che passa davanti a una fucina e intuisce i rapporti dagli accordi prodotti da martelli di peso diverso — è quasi certamente apocrifa. È raccontata secoli dopo da Nicomaco di Gerasa (II secolo d.C.) e da Gaudenzio, ed è fisicamente insensata: il suono di un martello non dipende linearmente dal suo peso come quello di una corda dalla sua lunghezza. La leggenda, però, dice qualcosa di vero sulla storia delle idee: la teoria musicale greca nacque come matematica degli intervalli, e solo più tardi si pose il problema di che cosa l'orecchio realmente percepisca.",
      { h: "Che cosa sappiamo davvero" },
      "I frammenti di Filolao e Archita, e i resoconti posteriori, indicano che i rapporti 2:1, 3:2 e 4:3 erano il nucleo della teoria pitagorica. Il contributo decisivo non fu tanto un esperimento quanto un programma di ricerca: cercare nella struttura numerica del suono la ragione della sua intelligibilità. Questo programma avrebbe dominato la teoria musicale occidentale per duemila anni, fino a Zarlino e oltre, e avrebbe posto una domanda ancora oggi centrale: quanto della consonanza è natura del sistema uditivo e quanto è matematica o cultura?",
      { q: "L'orecchio giudica ciò che il numero prescrive: da questa tensione nascerà la psicologia della musica." }
    ],
    marginalia: [
      "Nota bene: la leggenda dei martelli compare solo secoli dopo. Non è una fonte contemporanea a Pitagora.",
      "I termini «ottava», «quinta», «quarta» sono nomi di intervalli, non grandezze fisiche: la loro misura in frequenza arriverà solo nel XVII secolo."
    ],
    myth: { claim: "Pitagora scoprì le leggi dell'acustica con dei martelli in una fucina.", truth: "Racconto tardo e fisicamente inesatto. La scuola pitagorica studiò i rapporti tra lunghezze di corda; la misura delle frequenze arriva con Mersenne e Sauveur." },
    keyIdea: "La teoria musicale nasce come aritmetica degli intervalli: la domanda percettiva non è ancora formulata.",
    terms: ["Psicoacustica", "Acustica"],
    sources: [
      { label: "Aristoxenus, Elementa harmonica (trad. Macran, 1902)", url: "https://archive.org/search?query=Aristoxenus+Elements+of+Harmony+Macran", kind: "fonte primaria (edizione libera)" },
      { label: "Nicomachus, Manual of Harmonics (II sec. d.C.)", url: "https://archive.org/search?query=Nicomachus+Manual+of+Harmonics", kind: "fonte tardiva sulla leggenda" },
      { label: "Burkert, Lore and Science in Ancient Pythagoreanism (1972)", url: "https://scholar.google.com/scholar?q=Burkert+Lore+and+Science+in+Ancient+Pythagoreanism", kind: "storiografia" },
      { label: "Tenney, A History of 'Consonance' and 'Dissonance' (1988) — PDF", url: "https://www.plainsound.org/pdfs/HCD.pdf", kind: "monografia (PDF libero)" }
    ]
  },
  {
    id: "cap-2",
    num: "II",
    kicker: "La svolta empirica",
    title: "L'orecchio contro il numero",
    years: "IV sec. a.C. – II sec. d.C.",
    place: "Atene, Alessandria, Roma",
    epigraph: { text: "La melodia è un continuo, non una somma di rapporti fissi.", by: "Aristosseno, parafrasi" },
    lead: "Aristosseno di Taranto, allievo di Aristotele, fece una mossa sorprendente: studiò la musica partendo dall'ascolto. La sua critica all'astrazione numerica è il primo grande gesto «psicologico» nella storia del suono.",
    body: [
      "Negli Elementa harmonica (IV secolo a.C.) Aristosseno rifiuta di fondare la teoria musicale su rapporti numerici astratti e la fonda invece sulla percezione: l'orecchio distingue altezze e gradi, e la memoria uditiva riconosce i rapporti tra le note. Egli osserva che i tetracordi reali non corrispondono affatto ai soli rapporti pitagorici, e che la musica è un fenomeno in movimento, non una geometria immobile. Per questo molti storici vedono in lui un antesignano di un atteggiamento empirico e percettivo.",
      { h: "Due scuole, un problema" },
      "Accanto ad Aristosseno, la tradizione matematica continua con Euclide (la Sectio canonis, a lui attribuita) e con Nicomaco. Nel II secolo d.C. Claudio Tolomeo, astronomo e matematico, tenta nella sua Harmonica una sintesi: studia gli intervalli, ma anche la loro udibilità e il ruolo dell'abitudine e del giudizio. Tolomeo propone accordature diverse e discute quali intervalli siano «melodici»: un problema che oggi chiameremmo di riferimento percettivo e culturale.",
      { h: "Perché conta" },
      "Con i Greci nasce una tensione che attraversa tutta la storia della psicoacustica: da un lato la ricerca di leggi matematiche e fisiologiche oggettive, dall'altro la constatazione che il suono esiste come esperienza di un ascoltatore. La psicoacustica moderna nascerà proprio quando questa seconda istanza troverà metodi di misura quantitativa (la psicofisica del XIX secolo) e strumenti fisiologici (l'otorinolaringoiatria e l'elettrofisiologia)."
    ],
    marginalia: [
      "Aristosseno non era «irrazionalista»: era un empirista musicale. La sua opera è tecnica e sistematica.",
      "La Sectio canonis è attribuita a Euclide ma la paternità è discussa dagli studiosi."
    ],
    keyIdea: "Con Aristosseno nasce l'idea che la musica vada studiata anche come fenomeno dell'ascolto, non solo come aritmetica.",
    terms: ["Psicofisica", "Altezza tonale (pitch)"],
    sources: [
      { label: "Aristoxenus, Elementa harmonica (trad. Macran, 1902)", url: "https://archive.org/search?query=Aristoxenus+Elements+of+Harmony+Macran", kind: "fonte primaria" },
      { label: "Ptolemy, Harmonics (trad. Solomon, 2000)", url: "https://scholar.google.com/scholar?q=Ptolemy+Harmonics+Solomon+translation", kind: "fonte primaria (edizione moderna)" },
      { label: "Euclid (attr.), Sectio canonis", url: "https://scholar.google.com/scholar?q=Euclid+Sectio+canonis+Barker+Greek+Musical+Writings", kind: "fonte primaria" },
      { label: "Barker, Greek Musical Writings (1989)", url: "https://scholar.google.com/scholar?q=Barker+Greek+Musical+Writings", kind: "raccolta commentata" }
    ]
  },
  {
    id: "cap-3",
    num: "III",
    kicker: "Medioevo",
    title: "Boezio, lo scriptorium e la voce scritta",
    years: "c. 500 – XI secolo",
    place: "Ravenna, Montecassino, Arezzo",
    epigraph: { text: "La musica è il numero reso sensibile.", by: "Boezio, De institutione musica" },
    lead: "Per mille anni il sapere sul suono passa attraverso una manciata di manoscritti copiati a mano. Il libro di Boezio fissa il posto della musica nella cattedrale del sapere medievale; Guido d'Arezzo inventa un modo per scriverla e insegnarla.",
    body: [
      "Anicio Manlio Severino Boezio (c. 480–524) scrive il De institutione musica, un trattato latino che tramanda la teoria greca ai monasteri e alle università del Medioevo. La musica entra nel quadrivio, accanto all'aritmetica, alla geometria e all'astronomia: è una scienza del numero. Boezio distingue la musica mundana (l'armonia del cosmo), la musica humana (l'ordine dell'anima e del corpo) e la musica instrumentalis (quella degli strumenti e della voce). Per secoli il «libro» di Boezio sarà il manuale di riferimento.",
      { h: "Codici, pergamene, annotazioni" },
      "Nei secoli successivi la musica si studia sui manoscritti: il Cantor che annota ai margini, il copista che corregga, la glossa che si deposita secolo dopo secolo. In questo humus si sviluppano due innovazioni decisive per la percezione musicale. La prima è la notazione: segni che fissano l'altezza e consentono di «vedere» la musica, di confrontarla e di ricordarla. La seconda è l'organizzazione dell'insegnamento del canto.",
      { h: "Guido d'Arezzo" },
      "Attorno al 1025 Guido d'Arezzo scrive il Micrologus. Systematizza l'uso del rigo e, soprattutto, la solmisazione: le sillabe ut, re, mi, fa, sol, la tratte dall'inno Ut queant laxis (a sua volta dell'VIII secolo) per insegnare a cantare i gradi della scala. È un metodo di codifica percettiva, non di fisica: allena l'orecchio a riconoscere relazioni. La notazione e la solmisazione sono, in un certo senso, i primi strumenti «di laboratorio» della psicologia musicale.",
      { q: "Prima di misurare il suono, il Medioevo imparò a scriverlo: e a scriverlo significa già classificarlo." }
    ],
    marginalia: [
      "Boezio non faceva esperimenti: la sua auctoritas era filosofica e matematica.",
      "«Ut» diventerà «do» solo nel XVI–XVII secolo (con l'uso di Bocedizzazione e poi nella tradizione italiana).",
      "Le immagini del mito pitagorico dei martelli compaiono anche in miniature medievali: la leggenda viaggia con i codici."
    ],
    keyIdea: "Il Medioevo trasmette la teoria antica e inventa strumenti per rappresentare e insegnare l'altezza: notazione, rigo, solmisazione.",
    terms: ["Altezza tonale (pitch)"],
    sources: [
      { label: "Boethius, Fundamentals of Music (trad. Bower, 1989)", url: "https://archive.org/search?query=Boethius+Fundamentals+of+Music+Bower", kind: "fonte primaria (traduzione)" },
      { label: "Guido d'Arezzo, Micrologus", url: "https://scholar.google.com/scholar?q=Guido+d%27Arezzo+Micrologus+translation", kind: "fonte primaria" },
      { label: "Christensen (a cura di), The Cambridge History of Western Music Theory (2002)", url: "https://scholar.google.com/scholar?q=Cambridge+History+of+Western+Music+Theory", kind: "storia della teoria" }
    ]
  },
  {
    id: "cap-4",
    num: "IV",
    kicker: "Rinascimento e Seicento",
    title: "La corda misurata",
    years: "1558 – 1701",
    place: "Venezia, Pisa, Parigi",
    epigraph: { text: "La consonanza non è che la coincidenza dei colpi.", by: "Galileo Galilei, Discorsi, 1638 (parafrasi)" },
    lead: "Zarlino elegge il numero sei a fondamento dell'armonia. Poi arrivano gli strumenti, le misure, gli esperimenti: Mersenne conta le vibrazioni, Galileo spiegava la consonanza con i colpi coincidenti delle corde, Sauveur battezza l'«acustica».",
    body: [
      "Gioseffo Zarlino, maestro di cappella a San Marco, pubblica nel 1558 Le istitutioni harmoniche. La sua idea del senario (i numeri 1, 2, 3, 4, 5, 6 generano gli intervalli consonanti) è l'ultima grande sintesi del programma pitagorico rinascimentale. Ma accanto a essa, nel Cinquecento, matura anche un saper pratico degli strumenti: liutai, organari e cantori conoscono per esperienza corde, canne e proporzioni.",
      { h: "Galileo e i colpi delle corde" },
      "Vincenzo Galilei, padre di Galileo e musicista, studiò sperimentalmente corde di lunghezza e tensione diverse. Galileo, nei Discorsi e dimostrazioni matematiche (1638), discute la vibrazione dei corpi e propone una spiegazione della consonanza basata sulla coincidenza dei colpi: due corde che vibrino in rapporti semplici producono «colpi» che spesso cadono insieme, e ciò rende l'intervallo gradevole. È una spiegazione che oggi diremmo percettiva e fisica insieme; anticipa l'idea che la consonanza dipenda dalla periodicità e dal modo in cui il sistema uditivo risponde alle componenti.",
      { h: "Mersenne: numeri per il suono" },
      "Marin Mersenne, frate minimo, pubblica nel 1636 l'Harmonie universelle. Mette a punto un metodo per misurare la frequenza di una corda (per esempio contando e confrontando le vibrazioni) e stabilisce relazioni quantitative tra lunghezza, tensione e altezza. Le sue misure, per quanto imprecise, fondano l'acustica come scienza fisica del suono. In parallelo Cartesio, nel Compendium musicae (1618), cerca un fondamento della consonanza nella sensazione.",
      { h: "Sauveur e il nome della disciplina" },
      "Nel 1701 Joseph Sauveur presenta all'Accademia reale delle scienze di Parigi un «Système général des intervalles des sons» e propone il termine acoustique per la scienza dei suoni. Studia le armoniche delle corde e i loro «nodi», e osserva che un suono musicale è composto da più componenti. Il terreno è pronto per il Settecento: l'armonia diventerà un problema di fisica della risonanza e, più tardi, di percezione."
    ],
    marginalia: [
      "«Senario»: da 1 a 6. Zarlino lo considera il fondamento naturale degli intervalli.",
      "Mersenne misura le frequenze molto prima che esista un'unità chiamata hertz (che arriverà con Hertz, 1887).",
      "La parola «acustica» entra ufficialmente nella scienza nel 1701."
    ],
    keyIdea: "Tra Cinquecento e Seicento il suono diventa misurabile: la teoria degli intervalli incontra corde, nodi e frequenze.",
    terms: ["Acustica", "Consonanza e dissonanza"],
    sources: [
      { label: "Zarlino, Le istitutioni harmoniche (1558)", url: "https://archive.org/search?query=Zarlino+istitutioni+harmoniche", kind: "fonte primaria" },
      { label: "Galilei, Discorsi e dimostrazioni matematiche (1638)", url: "https://archive.org/search?query=Galileo+Discorsi+matematiche", kind: "fonte primaria" },
      { label: "Mersenne, Harmonie universelle (1636)", url: "https://archive.org/search?query=Mersenne+Harmonie+universelle", kind: "fonte primaria" },
      { label: "Sauveur, Système général des intervalles des sons (1701)", url: "https://scholar.google.com/scholar?q=Sauveur+Systeme+general+des+intervalles+des+sons", kind: "fonte primaria" }
    ]
  },
  {
    id: "cap-5",
    num: "V",
    kicker: "Settecento",
    title: "Il corpo sonoro e il terzo suono",
    years: "1701 – 1800",
    place: "Parigi, Padova, Berlino",
    epigraph: { text: "Ogni suono è accompagnato da una famiglia di suoni più deboli.", by: "Jean-Philippe Rameau (idea del corps sonore)" },
    lead: "Nel Settecento la musica viene pensata come natura: Rameau cerca nel «corpo sonoro» l'origine dell'armonia, Tartini sente un suono che non c'è, Euler e Bernoulli spiegano le corde con le equazioni. La percezione entra nella teoria non invitata.",
    body: [
      "Jean-Philippe Rameau, compositore e teorico, pubblica nel 1722 il Traité de l'harmonie. La sua tesi: esiste un «corpo sonoro» naturale — la risonanza armonica di una corda — che contiene in sé i rapporti fondamentali dell'armonia (ottava, quinta, terza maggiore). L'armonia tonale sarebbe dunque fondata sulla natura fisica del suono. La tesi avrà enorme influenza, ma susciterà anche reazioni: la musica reale, notano gli avversari (Rousseau in testa), è fatta di convenzione, gusto e ascolto, non solo di fisica.",
      { h: "Tartini e il suono fantasma" },
      "Giuseppe Tartini, violinista e compositore, nel Trattato di musica (1754) descrive il «terzo suono»: suonando due note contemporaneamente su uno strumento, si sente una terza nota più grave, la cui frequenza corrisponde alla differenza delle due. È il primo resoconto sistematico di un tono di combinazione. Tartini ne fa anche uno strumento compositivo. Oggi sappiamo che i toni di combinazione derivano in buona parte dalla non linearità della coclea, ma il dibattito settecentesco tra chi li attribuiva all'aria, allo strumento o all'orecchio è un primo esempio di discussione su che cosa «aggiunga» il sistema uditivo allo stimolo.",
      { h: "Matematica e fisiologia" },
      "Nel frattempo Daniel Bernoulli, Euler e D'Alembert formulano l'equazione della corda vibrante e ne discutono le soluzioni: la corda può vibrare in modi diversi e sovrapporsi. È la base matematica di tutte le armoniche. Alla fine del secolo, con la nascita della fisiologia sperimentale, si comincia a chiedersi non solo come vibri la corda, ma come l'orecchio trasformi quelle vibrazioni in sensazione.",
      { q: "Il Settecento scopre che l'orecchio aggiunge qualcosa a ciò che suona: il terzo suono è il primo indizio." }
    ],
    marginalia: [
      "Rameau: la natura fonda l'armonia. Rousseau: la melodia e il costume contano più della fisica. Il dibattito è ancora attuale.",
      "Vecchi e nuovi dibattiti sulla «naturalezza» della scala: il Settecento è pieno di sistemi di accordatura (mesotonica, «buon temperamento», ecc.)."
    ],
    keyIdea: "Rameau naturalizza l'armonia, Tartini scopre un suono percepito ma non presente: la percezione comincia a essere un oggetto di studio autonomo.",
    terms: ["Tono di combinazione", "Consonanza e dissonanza"],
    sources: [
      { label: "Rameau, Traité de l'harmonie réduite à ses principes naturels (1722)", url: "https://archive.org/search?query=Rameau+Trait%C3%A9+de+l%27harmonie", kind: "fonte primaria" },
      { label: "Tartini, Trattato di musica secondo la vera scienza dell'armonia (1754)", url: "https://archive.org/search?query=Tartini+Trattato+di+musica+1754", kind: "fonte primaria" },
      { label: "Euler, Tentamen novae theoriae musicae (1739)", url: "https://scholar.google.com/scholar?q=Euler+Tentamen+novae+theoriae+musicae", kind: "fonte primaria" },
      { label: "Christensen, Rameau and Musical Thought in the Enlightenment (1993)", url: "https://scholar.google.com/scholar?q=Christensen+Rameau+and+Musical+Thought+in+the+Enlightenment", kind: "storiografia" }
    ]
  },
  {
    id: "cap-6",
    num: "VI",
    kicker: "Ottocento",
    title: "Helmholtz: l'orecchio come strumento",
    years: "1841 – 1885",
    place: "Berlino, Heidelberg, Londra",
    epigraph: { text: "L'orecchio è un analizzatore di suoni: ma la sua analisi non è quella del matematico.", by: "parafrasi da Helmholtz" },
    lead: "Nel 1863 Hermann von Helmholtz pubblica Die Lehre von den Tonempfindungen, il libro che fonda la psicoacustica moderna. Prima di lui Ohm aveva detto che l'orecchio scompone i suoni in sinusoidi; Seebeck aveva risposto con la sirena. Helmholtz mise insieme fisica, fisiologia e psicologia in un programma di ricerca ancora oggi riconoscibile.",
    body: [
      "Georg Simon Ohm, nel 1843, formula la «legge acustica»: l'orecchio è capace di scomporre un suono complesso nelle sue componenti sinusoidali, e ogni componente è percepita separatamente con la propria altezza. La tesi è elegante e matematica, ma non teneva conto di un fatto imbarazzante: suoni complessi privi di energia alle basse frequenze possono comunque evocare un'altezza grave (il futuro «pitch virtuale»).",
      { h: "La sirena di Seebeck" },
      "August Seebeck, negli anni 1840, costruì una sirena a ruota dentata per generare suoni con spettri controllati e condusse esperimenti che sembravano contraddire Ohm: i suoni periodici complessi vengono uditi con un'altezza legata al periodo, non alla sola componente sinusoidale presente. La contesa tra «analisi» e «periodicità» attraverserà tutta la psicoacustica del Novecento (e ancora oggi place coding e temporal coding convivono).",
      { h: "Il libro di Helmholtz" },
      "Helmholtz, fisiologo e fisico, aveva inventato l'oftalmoscopio e studiato la percezione visiva. Con Die Lehre von den Tonempfindungen (1863) — tradotto in inglese da Alexander Ellis nel 1885 come On the Sensations of Tone — affronta l'udito: analizza la funzione dell'orecchio medio e interno, la risonanza della coclea, la percezione del timbro e dell'armonia. La sua «teoria della risonanza» dell'udito (che oggi sappiamo insufficiente nella forma originaria, ma che aprì la strada alla meccanica cocleare) gli consente di spiegare i battimenti e la dissonanza come fenomeni di interferenza tra parziali vicine.",
      { h: "Ellis, i cents e la relatività degli intervalli" },
      "Alexander John Ellis, traduttore e studioso, accompagna il libro con note e nel 1885 pubblica «On the Musical Scales of Various Nations». Propone di misurare gli intervalli in cents (1200 per ottava, 100 per semitono) e mostra che le scale musicali del mondo sono molteplici e non riducibili a un unico modello naturale. È un colpo decisivo per il dibattito natura/cultura: la percezione uditiva ha vincoli fisiologici, ma la musica è anche storia e convenzione.",
      { q: "Helmholtz fonda la psicoacustica: l'orecchio diventa un oggetto di studio fisiologico e psicologico insieme." }
    ],
    marginalia: [
      "Ohm 1843: l'orecchio «analizza» come un matematico. Seebeck: no, l'orecchio sente il periodo.",
      "La teoria della risonanza di Helmholtz verrà superata da Békésy, ma il programma di ricerca resta suo.",
      "I cents di Ellis (1200 per ottava) sono ancora oggi l'unità di misura standard degli intervalli musicali."
    ],
    myth: { claim: "Helmholtz ha «dimostrato» che la consonanza è pura fisica delle armoniche.", truth: "Helmholtz legò la dissonanza ai battimenti tra parziali, ma la ricerca successiva (Plomp & Levelt 1965, Terhardt 1974) mostrò che la percezione dipende da bande critiche e processi centrali, e che la cultura conta (Ellis 1885)." },
    keyIdea: "Helmholtz dà alla psicoacustica un metodo e un programma: fisiologia dell'orecchio + psicologia della percezione + fisica del suono.",
    terms: ["Battimenti", "Rugosità", "Mascheramento", "Banda critica"],
    sources: [
      { label: "Helmholtz, On the Sensations of Tone (trad. Ellis, 1885) — testo completo", url: "https://archive.org/details/onsensationston00unkngoog", kind: "fonte primaria (scansione libera)" },
      { label: "Ohm (1843), Über die Definition des Tones", url: "https://scholar.google.com/scholar?q=Ohm+1843+Uber+die+Definition+des+Tones", kind: "fonte primaria" },
      { label: "Seebeck (1841), Annalen der Physik", url: "https://scholar.google.com/scholar?q=Seebeck+1841+siren+Annalen+der+Physik", kind: "fonte primaria" },
      { label: "Ellis (1885), On the Musical Scales of Various Nations", url: "https://archive.org/search?query=Ellis+On+the+Musical+Scales+of+Various+Nations", kind: "fonte primaria" }
    ]
  },
  {
    id: "cap-7",
    num: "VII",
    kicker: "Psicofisica",
    title: "Misurare la sensazione",
    years: "1860 – 1900",
    place: "Lipsia, Berlino, Praga, Monaco",
    epigraph: { text: "La sensazione cresce come il logaritmo dello stimolo.", by: "Gustav Theodor Fechner" },
    lead: "Per studiare l'udito come fenomeno psicologico serviva una scienza della misura della sensazione. La psicofisica di Fechner, i metodi di laboratorio di Wundt e la Tonpsychologie di Stumpf costruirono gli strumenti che la psicoacustica usa ancora oggi.",
    body: [
      "Gustav Theodor Fechner, fisico e filosofo, pubblica nel 1860 gli Elemente der Psychophysik. La sua idea: esiste una relazione matematica tra l'intensità dello stimolo fisico e l'intensità della sensazione. Sulla base degli studi di Ernst Heinrich Weber sulle soglie differenziali (ΔI/I costante), Fechner propone la legge S = k·log(I). La psiche diventa misurabile; e il suono, con la sua gamma continua di frequenze e livelli, diventa il dominio ideale per i metodi psicofisici.",
      { h: "I metodi" },
      "La psicofisica classica mette a punto procedure standard: il metodo dei limiti (lo stimolo viene aumentato o diminuito fino alla soglia), il metodo degli stimoli costanti (serie pseudo-casuali per stimare la soglia e la variabilità), il metodo dell'aggiustamento (l'osservatore regola lo stimolo). Nasce anche la distinzione tra soglia assoluta e soglia differenziale, e il problema dei «criteri di risposta», che sarà risolto solo dalla teoria della detezione del segnale (Green & Swets, 1966).",
      { h: "Stumpf e la tonpsicologia" },
      "Carl Stumpf, allievo di Brentano e poi collega di Wundt, pubblica nel 1883 il primo volume della Tonpsychologie. Studia la percezione delle altezze, la fusione dei suoni (Verschmelzung) e la consonanza, e forma una generazione di ricercatori. La sua opera contiene anche osservazioni musicali ed etnografiche (la sua scuola lavorerà sulla musica dei popoli non europei). La psicologia del suono diventa così un campo con metodi, riviste e laboratori.",
      { q: "Con la psicofisica la domanda cambia: non «che cos'è il suono?», ma «come, e con quale precisione, lo percepiamo?»." }
    ],
    marginalia: [
      "Fechner: S = k·log(I). La psicoacustica moderna userà leggi di potenza (Stevens) per il volume, ma il metodo resta.",
      "Stumpf, fondatore della scuola di Berlino, ebbe tra i suoi allievi anche Wolfgang Köhler e Kurt Koffka (Gestalt).",
      "La soglia non è una linea: è una probabilità di risposta. La SDT lo formalizzerà."
    ],
    keyIdea: "La psicofisica fornisce alla psicoacustica i metodi per misurare la reazione dell'ascoltatore a stimoli controllati.",
    terms: ["Psicofisica", "Legge di Weber–Fechner", "Teoria della detezione del segnale (SDT)", "Soglia assoluta di udibilità", "JND / DL"],
    sources: [
      { label: "Fechner, Elemente der Psychophysik (1860) — vol. 2 (scansione libera)", url: "https://archive.org/details/elementederpsych02fech", kind: "fonte primaria" },
      { label: "Stumpf, Tonpsychologie, vol. 1 (1883) — scansione libera", url: "https://archive.org/details/tonpsychologie01stum", kind: "fonte primaria" },
      { label: "Green & Swets, Signal Detection Theory and Psychophysics (1966)", url: "https://scholar.google.com/scholar?q=Green+Swets+Signal+Detection+Theory+and+Psychophysics", kind: "manuale" },
      { label: "Boring, A History of Experimental Psychology (1950)", url: "https://archive.org/search?query=Boring+History+of+Experimental+Psychology", kind: "storiografia" }
    ]
  },
  {
    id: "cap-8",
    num: "VIII",
    kicker: "Novecento I",
    title: "Loudness, coclea, localizzazione",
    years: "1929 – 1953",
    place: "New York, Cambridge (MA), Boston, Budapest",
    epigraph: { text: "Il volume non è l'intensità: è ciò che l'orecchio ne fa.", by: "S. S. Stevens (parafrasi)" },
    lead: "Tra gli anni Venti e Cinquanta nasce la psicoacustica quantitativa: curve isofoniche, scale di volume, meccanica cocleare, localizzazione binaurale, ascolto selettivo. È il periodo in cui la disciplina prende la forma che ha ancora oggi.",
    body: [
      "Harvey Fletcher, fisico dei Bell Laboratories, pubblica nel 1929 Speech and Hearing. Con Wilden A. Munson misura nel 1933 le curve isofoniche: per ogni frequenza, il livello necessario a eguagliare il volume di un tono di riferimento a 1 kHz. Il risultato è sorprendente: a bassa frequenza serve molto più livello per ottenere lo stesso volume. La curva di 40 phon, ripresa e standardizzata (ISO 226:2003), mostra che «volume» e «intensità» non sono la stessa cosa.",
      { h: "Stevens e la scala sone" },
      "Stanley Smith Stevens propone una scala di volume con rapporto: il sone. Un tono di 1 kHz a 40 dB SPL vale 1 sone; raddoppiando il volume percepito si raddoppia il numero di sone. La relazione tra livello e volume segue una legge di potenza (Stevens, 1957). La psicofisica diventa quantitativa e applicabile: misure di volume serviranno a standardizzare apparecchiature, telecomunicazioni e, più tardi, codec audio.",
      { h: "Békésy e l'onda viaggiante" },
      "Georg von Békésy, lavorando su preparati meccanici di coclea, mostra come il suono produca un'onda viaggiante lungo la membrana basilare, con un picco di ampiezza in una posizione dipendente dalla frequenza. Tonotopia e luogo di massima eccitazione diventano fatti fisiologici misurati. Nel 1961 Békésy riceve il Premio Nobel per la medicina. Il quadro si completa con il principio del volley di Wever e Bray (1930) per il codice temporale e con il modello a linea di ritardo di Jeffress (1948) per la localizzazione binaurale.",
      { h: "Cherry e l'ascolto selettivo" },
      "Colin Cherry, nel 1953, studia l'ascolto dicotico: quando due messaggi sono presentati simultaneamente alle due orecchie, il soggetto riesce a riferire pochissimo del messaggio non attentato. Nasce il problema del «cocktail party», che ancora oggi è un banco di prova per i modelli dell'attenzione uditiva. Nello stesso periodo Miller (1956) quantifica i limiti della memoria di lavoro, tema che influenzerà anche la percezione musicale."
    ],
    marginalia: [
      "Fletcher & Munson 1933: il livello «uguale» non è uguale in volume. Da qui nasce l'equalizzazione fisiologica.",
      "Békésy: il luogo dell'onda conta, ma non spiega da solo la finezza dell'udito alle basse frequenze.",
      "Cherry 1953: l'orecchio riceve tutto, ma l'attenzione sceglie. Quanto sceglie e quando, è ancora oggetto di ricerca."
    ],
    keyIdea: "La psicoacustica diventa quantitativa: curve di volume, meccanica cocleare, teorie della localizzazione e dell'attenzione.",
    terms: ["dB SPL", "Curve isofoniche", "Phon", "Sone", "Legge di Stevens", "Onda viaggiante", "Principio del volley", "Cocktail party effect", "ITD"],
    sources: [
      { label: "Fletcher & Munson (1933), Loudness, its definition, measurement and calculation, JASA 5, 82", url: "https://scholar.google.com/scholar?q=Fletcher+Munson+Loudness+its+definition+measurement+and+calculation", kind: "articolo fondativo" },
      { label: "Stevens (1957), On the psychophysical law, Psychological Review 64, 153", url: "https://scholar.google.com/scholar?q=Stevens+1957+On+the+psychophysical+law", kind: "articolo fondativo" },
      { label: "Békésy, Experiments in Hearing (1960)", url: "https://archive.org/search?query=Bekesy+Experiments+in+Hearing", kind: "monografia" },
      { label: "Cherry (1953), JASA 25, 975", url: "https://scholar.google.com/scholar?q=Cherry+1953+Some+experiments+on+the+recognition+of+speech", kind: "articolo fondativo" },
      { label: "Jeffress (1948), A place theory of sound localization", url: "https://scholar.google.com/scholar?q=Jeffress+1948+A+place+theory+of+sound+localization", kind: "articolo fondativo" }
    ]
  },
  {
    id: "cap-9",
    num: "IX",
    kicker: "Novecento II",
    title: "Bande critiche, altezza, consonanza",
    years: "1960 – 1990",
    place: "Monaco, Eindhoven, Boston, San Diego, Stony Brook",
    epigraph: { text: "L'orecchio non è un microfono: è un analizzatore con bande, soglie e memoria.", by: "nota di laboratorio" },
    lead: "Nella seconda metà del Novecento la psicoacustica diventa una scienza matura: modelli quantitativi di mascheratura, bande critiche, altezza tonale e consonanza. Nascono anche la sintesi digitale e la computer music: la psicoacustica esce dal laboratorio e entra nello studio di registrazione.",
    body: [
      "Eberhard Zwicker, all'Università tecnica di Monaco, pubblica nel 1961 la suddivisione del campo uditivo in bande critiche (la scala Bark). Con Fastl scriverà il manuale Psychoacoustics: Facts and Models, ancora oggi un riferimento. Le bande critiche spiegano il mascheramento, la loudness summation e la percezione della rugosità: il sistema uditivo tratta l'energia entro certe bande come un'unica eccitazione. Brian C. J. Moore e Brian Glasberg svilupperanno i filtri uditivi in scala ERB (1983) e i modelli di loudness.",
      { h: "La consonanza diventa un modello" },
      "Reinier Plomp e Willem Levelt (1965) propongono un modello della consonanza basato sulla banda critica: la dissonanza sensoriale cresce con la rugosità prodotta dalle parziali che cadono vicine entro la stessa banda. Ernst Terhardt (1974) sviluppa un modello dell'altezza che combina spettro e apprendimento, e spiega il pitch virtuale tramite componenti spettrali virtuali. La consonanza non è più solo un fatto di aritmetica o di cultura: è un fenomeno psicoacustico modellabile e misurabile.",
      { h: "Shepard, Risset, Chowning: il suono si progetta" },
      "Roger Shepard (1964) scopre la circolarità dell'altezza: suoni costruiti con inviluppi gaussiani su più ottave producono l'illusione di un'altezza che sale senza fine. Jean-Claude Risset, al Bell Labs, realizza con il computer il glissando infinito e studia i paradossi dell'altezza. John Chowning (1973) inventa la sintesi FM, che consente spettri complessi con pochi parametri. Sono anni in cui la psicoacustica fornisce i principi della sintesi e del coding, e la musica elettronica diventa un Laboratorio di percezione.",
      { h: "Bregman e la scena uditiva" },
      "Albert Bregman pubblica nel 1990 Auditory Scene Analysis, la sintesi che organizza decenni di ricerche sul raggruppamento dei suoni: come il sistema uditivo separa voci, strumenti, rumori; come si formano «stream» e figure. La percezione uditiva non è più una sequenza di soglie ma una ricostruzione attiva di sorgenti ed eventi. Negli stessi anni Diana Deutsch scopre una serie di illusioni musicali (ottava, scala, tritono, parole fantasma) che mostrano quanto la percezione musicale sia costruita dal cervello e variabile tra individui."
    ],
    marginalia: [
      "Zwicker & Fastl è il «libro sacro» della psicoacustica: dati, modelli, formule.",
      "Plomp & Levelt: la dissonanza non è un peccato, è rugosità entro una banda critica.",
      "Risset e Chowning: la psicoacustica entra nella musica attraverso il computer.",
      "Bregman: l'orecchio non è un analizzatore di frequenze, è un risolutore di scene."
    ],
    keyIdea: "La psicoacustica diventa una scienza di modelli: bande critiche, loudness, pitch, consonanza e scena uditiva. Nasce la musica digitale fondata su questi principi.",
    terms: ["Banda critica", "Bark", "ERB", "Mascheramento", "Tono mancante / pitch virtuale", "Rugosità", "Tono di Shepard", "Glissando di Shepard–Risset", "Analisi della scena uditiva", "Illusione dell'ottava"],
    sources: [
      { label: "Zwicker (1961), Subdivision of the audible frequency range into critical bands, JASA 33, 248", url: "https://scholar.google.com/scholar?q=Zwicker+1961+Subdivision+of+the+audible+frequency+range+into+critical+bands", kind: "articolo fondativo" },
      { label: "Plomp & Levelt (1965), Tonal consonance and critical bandwidth, JASA 38, 548", url: "https://scholar.google.com/scholar?q=Plomp+Levelt+Tonal+consonance+and+critical+bandwidth", kind: "articolo fondativo" },
      { label: "Terhardt (1974), Pitch, consonance, and harmony, JASA 55, 1061", url: "https://scholar.google.com/scholar?q=Terhardt+Pitch+consonance+and+harmony", kind: "articolo fondativo" },
      { label: "Shepard (1964), Circularity in judgments of relative pitch, JASA 36, 2346", url: "https://scholar.google.com/scholar?q=Shepard+1964+Circularity+in+judgments+of+relative+pitch", kind: "articolo fondativo" },
      { label: "Bregman, Auditory Scene Analysis (1990), MIT Press", url: "https://scholar.google.com/scholar?q=Bregman+Auditory+Scene+Analysis+1990", kind: "monografia" },
      { label: "Deutsch, Musical Illusions and Phantom Words (2019); sito con dimostrazioni", url: "https://deutsch.ucsd.edu/", kind: "monografia + demo" },
      { label: "Diana Deutsch — sito ufficiale", url: "https://deutsch.ucsd.edu/", kind: "risorsa" }
    ]
  },
  {
    id: "cap-10",
    num: "X",
    kicker: "Neuroscienze",
    title: "Il cervello che ascolta",
    years: "1990 – oggi",
    place: "Montréal, Toronto, Lipsia, Seattle, Londra",
    epigraph: { text: "La musica accende sistemi di ricompensa, aspettativa ed emozione: non è un semplice piacere sensoriale.", by: "nota di laboratorio" },
    lead: "Negli ultimi trent'anni la psicoacustica incontra le neuroscienze: si studia non solo come l'orecchio percepisce, ma come il cervello costruisce aspettative, emozioni e significati musicali. La disciplina si allarga alla cognizione musicale, alla neuroestetica e alla ricerca sulla plasticità.",
    body: [
      "Con le tecniche di neuroimmagine (PET, fMRI) e l'elettrofisiologia (EEG, MEG) si comincia a osservare il cervello durante l'ascolto musicale. Robert Zatorre e Anne Blood (2001) mostrano che i brividi musicali attivano regioni legate a ricompensa ed emozione; Salimpoor, Benovoy, Larcher, Dagher e Zatorre (2011) misurano il rilascio di dopamina nello striato durante l'anticipazione e il piacere musicale. Stefan Koelsch e altri mostrano che la musica modula sistemi affettivi e che le aspettative violano/rispettano regole sintattiche apprese.",
      { h: "Aspettativa e cultura" },
      "David Huron, in Sweet Anticipation (2006), propone una teoria delle aspettative musicali (ITPRA) che collega psicologia evoluzionistica, apprendimento statistico e emozione. La psicoacustica dialogherà sempre più con lo studio della cultura e della variazione individuale: il paradosso del tritono di Deutsch, le differenze tra ascoltatori, l'effetto della familiarità. La domanda «quanto è natura e quanto è cultura?» torna, ma ora con dati di neuroimmagine e modelli computazionali.",
      { h: "Modelli, machine learning, open science" },
      "Oggi la ricerca usa modelli computazionali dell'udito (banche di filtri, reti profonde addestrate a compiti di percezione), misure di popolazione, open data. La crisi di replicabilità in psicologia ha toccato anche la psicoacustica e la psicologia della musica: la scienza matura si misura dalla trasparenza dei metodi. Nascono iniziative di preregistrazione, dataset aperti, standardizzazione (ISO 226:2003, ISO 532-1:2017, ITU-R BS.1770, EBU R128).",
      { q: "Il suono è un dato fisico; l'esperienza sonora è un evento del cervello. La psicoacustica contemporanea studia il passaggio tra i due." }
    ],
    marginalia: [
      "Zatorre & Blood 2001 / Salimpoor et al. 2011: neurochimica del piacere musicale.",
      "Huron 2006: l'emozione musicale come gioco di aspettative, ricompensa e sorpresa.",
      "La parola d'ordine oggi è replicabilità: pre-registrazione, dataset aperti, campioni ampi."
    ],
    keyIdea: "La psicoacustica si integra con neuroscienze, scienza cognitiva e modelli computazionali: dal suono all'esperienza, con metodi sempre più trasparenti.",
    terms: ["Modello Moore–Glasberg", "Sonificazione", "Ambisonics", "LUFS / LKFS"],
    sources: [
      { label: "Blood & Zatorre (2001), PNAS 98, 11818", url: "https://scholar.google.com/scholar?q=Blood+Zatorre+Intensely+pleasurable+responses+to+music", kind: "articolo" },
      { label: "Salimpoor et al. (2011), Nature Neuroscience 14, 257", url: "https://scholar.google.com/scholar?q=Salimpoor+Anatomically+distinct+dopamine+release+during+anticipation", kind: "articolo" },
      { label: "Huron, Sweet Anticipation (2006), MIT Press", url: "https://scholar.google.com/scholar?q=Huron+Sweet+Anticipation+2006", kind: "monografia" },
      { label: "Koelsch (2014), Brain correlates of music-evoked emotions, Nature Reviews Neuroscience 15, 170", url: "https://scholar.google.com/scholar?q=Koelsch+Brain+correlates+of+music-evoked+emotions", kind: "rassegna" },
      { label: "Oxenham (2018), How We Hear, Annual Review of Psychology 69, 27", url: "https://scholar.google.com/scholar?q=Oxenham+How+We+Hear+Perception+and+Neural+Coding+of+Sound", kind: "rassegna" }
    ]
  },
  {
    id: "cap-11",
    num: "XI",
    kicker: "Frontiere",
    title: "Il cantiere aperto",
    years: "Oggi",
    place: "Ovunque",
    epigraph: { text: "La domanda non è più «che cosa sentiamo?», ma «come possiamo saperlo con affidabilità?».", by: "nota di metodo" },
    lead: "La psicoacustica contemporanea è un cantiere: modelli predittivi, reti neurali, riabilitazione uditiva, audio immersivo, etica della ricerca. Studiarla oggi significa anche imparare a distinguere la scienza dalla sua messa in scena.",
    body: [
      "Tre frontiere sembrano particolarmente promettenti. La prima è la comprensione del codice neurale dell'udito: come le popolazioni di neuroni rappresentano frequenza, tempo, spazio e oggetti sonori, e quanto i modelli di deep learning addestrati su compiti percettivi assomiglino al cervello. La seconda è la traduzione clinica: impianti cocleari, protesi acustiche e riabilitazione possono essere progettati a partire da modelli psicoacustici; la ricerca su tinnito e iperacusia ha bisogno di misurazioni oneste e riproducibili.",
      "La terza frontiera è sociale: audio immersivo, sonificazione dei dati, ambienti sonori, benessere acustico. Qui la psicoacustica incontra l'ingegneria, il design, la medicina del lavoro e le politiche pubbliche. Ma è anche il terreno dove fiorisce la pseudoscienza: frequenze «miracolose», «battiti binaurali» venduti come terapie, suoni che «guariscono». Uno degli obiettivi di questo atlante è fornire gli strumenti per riconoscerla.",
      { h: "Come si riconosce la buona scienza" },
      "Non basta che una notizia parli di «scienza»: servono domande verificabili. Lo studio è pubblicato su una rivista peer-reviewed? Ha un campione adeguato, un gruppo di controllo, misure oggettive? È stato replicato? Gli autori dichiarano i conflitti di interesse? La notizia riporta la fonte primaria o solo un comunicato stampa? Chi promette una «cura» o un «segreto» sta vendendo qualcosa. La scienza è un metodo, non un elenco di risultati: la sua autorità viene dalla possibilità di essere controllata, non dalla parola «scienza».",
      { q: "Studiare la psicoacustica con cognizione di causa significa imparare a fare domande migliori, non a ripetere risposte." }
    ],
    marginalia: [
      "Le «tre frontiere» sono un'interpretazione didattica, non una lista chiusa.",
      "La sezione «Metodo» di questo atlante spiega come valutare uno studio e una notizia.",
      "Le fonti primarie vanno sempre lette: gli abstract non bastano."
    ],
    keyIdea: "La psicoacustica di oggi è interdisciplinare e deve essere letta con metodo: modelli, clinica, tecnologia e senso critico.",
    terms: ["Sonificazione", "Ambisonics", "HRTF"],
    sources: [
      { label: "Oxenham (2018), How We Hear, Annual Review of Psychology", url: "https://scholar.google.com/scholar?q=Oxenham+2018+How+We+Hear+Annual+Review+of+Psychology", kind: "rassegna" },
      { label: "McDermott (2009), Auditory preferences and aesthetics, in Psychology of Music", url: "https://scholar.google.com/scholar?q=McDermott+Auditory+preferences+and+aesthetics", kind: "rassegna" },
      { label: "Open Science Framework — pratiche di preregistrazione", url: "https://osf.io/", kind: "risorsa" },
      { label: "OpenAlex — indice aperto della ricerca scientifica", url: "https://openalex.org/", kind: "strumento di ricerca" }
    ]
  }
];

/* Schede storiche brevi (persone): usate nel timeline / sezione "Chi ha portato avanti la scienza". */
AURIS.people = [
  { name: "Pitagora", years: "c. 570–495 a.C.", role: "Filosofo e matematico", note: "Rapporti numerici degli intervalli; la tradizione sulla teoria musicale è però successiva e in parte leggendaria." },
  { name: "Aristosseno", years: "IV sec. a.C.", role: "Teorico della musica", note: "Elementa harmonica: approccio empirico e percettivo alla melodia e ai gradi." },
  { name: "Boezio", years: "c. 480–524", role: "Filosofo e statista", note: "De institutione musica: tramanda la teoria greca al Medioevo." },
  { name: "Guido d'Arezzo", years: "c. 991–1033", role: "Teorico e monaco", note: "Notazione sul rigo, solmisazione: strumenti che rendono la musica «visibile» e insegnabile." },
  { name: "Gioseffo Zarlino", years: "1517–1590", role: "Teorico", note: "Le istitutioni harmoniche (1558): il senario e la consonanza." },
  { name: "Galileo Galilei", years: "1564–1642", role: "Fisico", note: "Nei Discorsi (1638) spiega la consonanza con i colpi coincidenti delle corde." },
  { name: "Marin Mersenne", years: "1588–1648", role: "Fisico e matematico", note: "Harmonie universelle (1636): prime misure quantitative delle frequenze." },
  { name: "Jean-Philippe Rameau", years: "1683–1764", role: "Compositore e teorico", note: "Traité de l'harmonie (1722): il corps sonore e l'armonia naturale." },
  { name: "Giuseppe Tartini", years: "1692–1770", role: "Violinista e compositore", note: "Scopre e descrive il «terzo suono» (1754)." },
  { name: "Georg Simon Ohm", years: "1789–1854", role: "Fisico", note: "Legge acustica (1843): l'orecchio analizzerebbe i suoni in componenti sinusoidali." },
  { name: "Hermann von Helmholtz", years: "1821–1894", role: "Fisiologo e fisico", note: "Die Lehre von den Tonempfindungen (1863): fonda la psicoacustica moderna." },
  { name: "Alexander John Ellis", years: "1814–1890", role: "Filologo e musicologo", note: "Cents e relativismo delle scale (1885)." },
  { name: "Gustav Theodor Fechner", years: "1801–1887", role: "Fisico e filosofo", note: "Elemente der Psychophysik (1860): misurare la sensazione." },
  { name: "Carl Stumpf", years: "1848–1936", role: "Psicologo", note: "Tonpsychologie (1883): la psicologia del suono come disciplina." },
  { name: "Harvey Fletcher", years: "1884–1981", role: "Fisico", note: "Bell Labs; Speech and Hearing (1929); curve isofoniche con Munson (1933)." },
  { name: "S. S. Stevens", years: "1906–1973", role: "Psicologo", note: "Scala sone e legge di potenza (1957)." },
  { name: "Georg von Békésy", years: "1899–1972", role: "Biofisico", note: "Onda viaggiante e meccanica cocleare; Nobel 1961." },
  { name: "Eberhard Zwicker", years: "1924–1990", role: "Fisico e psicoacustico", note: "Bande critiche, scala Bark, modello di loudness; Psychoacoustics con Fastl." },
  { name: "Roger Shepard", years: "1929–2018", role: "Psicologo cognitivo", note: "Circolarità dell'altezza (1964); illusioni musicali." },
  { name: "Jean-Claude Risset", years: "1938–2016", role: "Compositore e informatico musicale", note: "Glissando infinito, sintesi digitale, paradossi dell'altezza." },
  { name: "John Chowning", years: "1934", role: "Compositore e informatico musicale", note: "Sintesi FM (1973), CCRMA a Stanford." },
  { name: "Albert Bregman", years: "1936", role: "Psicologo", note: "Auditory Scene Analysis (1990)." },
  { name: "Diana Deutsch", years: "1938", role: "Psicologa della musica", note: "Illusioni uditive musicali: ottava, scala, tritono, parole fantasma, speech-to-song." },
  { name: "Brian C. J. Moore", years: "1946", role: "Psicologo sperimentale", note: "Filtri uditivi (ERB), modelli di loudness e perdita uditiva; manuale di riferimento." },
  { name: "Robert Zatorre", years: "1959", role: "Neuroscienziato", note: "Neurobiologia della musica, piacere e ricompensa." },
  { name: "David Huron", years: "1954", role: "Psicologo della musica", note: "Sweet Anticipation (2006), teoria delle aspettative musicali." }
];
