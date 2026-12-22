/* AURIS — Atlante di Psicoacustica
 * data-glossary.js : glossario, miti e pseudoscienza
 * Le definizioni sono formulate per uso didattico. Le fonti primarie sono indicate in "ref".
 */
window.AURIS = window.AURIS || {};

AURIS.glossary = [
  { t: "Acustica", en: "Acoustics", tags: ["fondamenti"], def: "Branca della fisica che studia la generazione, la propagazione e gli effetti del suono nei mezzi materiali. La psicoacustica ne è il ponte verso la percezione: studia come il sistema uditivo trasforma le onde sonore in esperienza.", ref: "Rayleigh, The Theory of Sound (1877); ISO 80000-8." },
  { t: "Psicoacustica", en: "Psychoacoustics", tags: ["fondamenti"], def: "Studio scientifico della percezione uditiva: relazioni tra le proprietà fisiche del suono (frequenza, livello, spettro, tempo, posizione) e le grandezze percettive (altezza, volume, timbro, rugosità, localizzazione). Si avvale di psicofisica, fisiologia, modelli computazionali e neuroscienze.", ref: "Zwicker & Fastl, Psychoacoustics: Facts and Models; Moore, An Introduction to the Psychology of Hearing." },
  { t: "Psicofisica", en: "Psychophysics", tags: ["metodo"], def: "Disciplina che misura quantitativamente il rapporto tra stimolo fisico e risposta percettiva. Metodi classici: limiti, aggiustamento, costanti dello stimolo; metodi moderni: scelta forzata a due alternative (2AFC), scale psicometriche, teoria della detezione del segnale (SDT).", ref: "Fechner, Elemente der Psychophysik (1860); Green & Swets, Signal Detection Theory and Psychophysics (1966)." },
  { t: "Decibel (dB)", en: "Decibel", tags: ["unità", "livello"], def: "Rapporto logaritmico tra due grandezze. Per pressioni o tensioni: L = 20·log10(p/p₀). Per potenze o intensità: L = 10·log10(I/I₀). Un raddoppio di pressione corrisponde a +6 dB; un raddoppio di potenza a +3 dB.", math: "L_p = 20 log10(p / p₀),  p₀ = 20 µPa (in aria)", ref: "ISO 80000-8." },
  { t: "dB SPL", en: "Sound Pressure Level", tags: ["unità", "livello"], def: "Livello di pressione sonora in aria, riferito a 20 µPa (soglia media di udibilità a 1 kHz). È la grandezza fisica di riferimento in psicoacustica; non coincide con il volume percepito.", math: "L_p = 20 log10(p / 20 µPa)", ref: "ISO 226:2003." },
  { t: "dB HL", en: "Hearing Level", tags: ["unità", "clinica"], def: "Livello in decibel riferito alla soglia uditiva media normale per ciascuna frequenza (0 dB HL = soglia media). Usato in audiometria clinica: consente di confrontare frequenze diverse.", ref: "ISO 8253-1 (audiometria)." },
  { t: "Soglia assoluta di udibilità", en: "Absolute threshold", tags: ["soglie"], def: "Livello minimo di uno stimolo percepibile in condizioni di quiete. Per l'orecchio umano giovane si estende da circa 20 Hz a 20 kHz; la massima sensibilità è tra 2 e 5 kHz, dove la soglia scende sotto 0 dB SPL. La curva di soglia è espressa dalla curva isofonica di 0 phon (ISO 226:2003).", ref: "ISO 226:2003; Moore (2012)." },
  { t: "Curve isofoniche", en: "Equal-loudness contours", tags: ["volume", "psicofisica"], def: "Curve che collegano, nel piano frequenza–livello, i suoni giudicati ugualmente forti da ascoltatori umani. Il livello in dB SPL necessario per una stessa sensazione di volume dipende fortemente dalla frequenza, soprattutto alle basse frequenze. La versione normalizzata è la ISO 226:2003.", ref: "Fletcher & Munson (1933), JASA 5, 82; ISO 226:2003." },
  { t: "Phon", en: "Phon", tags: ["unità", "volume"], def: "Unità di livello di volume: il livello in phon di un suono è il livello in dB SPL di un tono puro a 1 kHz giudicato igualmente forte. Per definizione a 1 kHz phon e dB SPL coincidono (curve isofoniche).", ref: "ISO 226:2003." },
  { t: "Sone", en: "Sone", tags: ["unità", "volume"], def: "Unità di volume percepito con scala di rapporto: 1 sone corrisponde a un tono di 1 kHz a 40 dB SPL (40 phon). Un suono giudicato due volte più forte vale 2 sone: il volume raddoppia ogni +10 phon circa.", ref: "Stevens (1957), Psychological Review 64, 153." },
  { t: "Legge di Stevens", en: "Stevens' power law", tags: ["volume", "psicofisica"], def: "Relazione psicofisica ψ = k·φ^β, dove ψ è l'intensità percepita e φ l'intensità fisica. Per il volume di un tono puro a 1 kHz l'esponente è circa 0,3 (β ≈ 0,3): la sensazione cresce più lentamente dello stimolo.", math: "ψ = k · φ^β   (volume: β ≈ 0,3)", ref: "Stevens (1957)." },
  { t: "Banda critica", en: "Critical band", tags: ["mascheratura", "fisiologia"], def: "Larghezza di banda attorno a una componente sonora entro cui le componenti interagiscono nel sistema uditivo (battimenti, rugosità, mascheramento). A 1 kHz è circa 160 Hz (Zwicker); sotto i 500 Hz è circa 100 Hz, sopra cresce come frazione della frequenza.", ref: "Zwicker (1961), JASA 33, 248; Zwicker & Fastl." },
  { t: "Bark", en: "Bark scale", tags: ["unità", "fisiologia"], def: "Scala psicofisica dell'altezza tonale basata sulle bande critiche: 1 Bark ≈ una banda critica; l'intero campo uditivo copre circa 24 Bark (fino a ~15,5 kHz). Non va confusa con l'ERB scale.", ref: "Zwicker (1961); Traunmüller (1990)." },
  { t: "ERB", en: "Equivalent Rectangular Bandwidth", tags: ["mascheratura", "fisiologia"], def: "Banda equivalente rettangolare: larghezza di un filtro rettangolare ideale con la stessa potenza e lo stesso picco del filtro uditivo reale. Stima di Moore & Glasberg: ERB(f) = 24,7·(4,37·f/1000 + 1) Hz; a 1 kHz vale circa 132 Hz.", math: "ERB(f) = 24,7 (4,37 f/1000 + 1) Hz", ref: "Moore & Glasberg (1983), JASA 74, 750." },
  { t: "Mascheramento", en: "Masking", tags: ["mascheratura"], def: "Aumento della soglia di udibilità di un suono (segnale) causato dalla presenza di un altro suono (mascherante). Può essere simultaneo, anterogrado (forward masking: il mascherante precede, effetto fino a ~100–200 ms) o retrogrado (backward masking, ~5–20 ms).", ref: "Zwicker & Fastl, cap. 4; Moore (2012), cap. 3." },
  { t: "Propagazione verso l'alto del mascheramento", en: "Upward spread of masking", tags: ["mascheratura"], def: "Un mascherante a bassa frequenza maschera efficacemente frequenze più alte, ma non viceversa. Il fenomeno riflette la propagazione dell'energia lungo la membrana basilare verso la base (alte frequenze).", ref: "Zwicker & Fastl; Moore (2012)." },
  { t: "Mascheramento informazionale", en: "Informational masking", tags: ["mascheratura", "attenzione"], def: "Riduzione dell'udibilità di un segnale non spiegabile con l'interferenza periferica (energetica) entro le stesse fibre uditive, ma legata a incertezza, attenzione e somiglianza percettiva tra segnale e maschera. Tipico della «cocktail party».", ref: "Durlach et al. (2003), JASA 113, 2984." },
  { t: "Altezza tonale (pitch)", en: "Pitch", tags: ["altezza"], def: "Attributo percettivo che ordina i suoni su una scala dal grave all'acuto. Non è una semplice grandezza fisica: dipende da periodicità, spettro, durata e contesto; può essere evocata anche da suoni privi della frequenza fondamentale (pitch virtuale).", ref: "ANSI S1.1; Moore (2012), cap. 5–6." },
  { t: "Tono mancante / pitch virtuale", en: "Missing fundamental / virtual pitch", tags: ["altezza"], def: "Sensazione di un'altezza corrispondente a una frequenza assente dallo spettro, evocata da una serie di armoniche (es. 800, 1000, 1200 Hz → percezione di ~200 Hz). Favorisce la teoria temporale della codifica dell'altezza ma non la dimostra in modo esclusivo.", ref: "Schouten (1940); Terhardt (1974), JASA 55, 1061; Moore (2012)." },
  { t: "Teoria place", en: "Place theory", tags: ["altezza", "fisiologia"], def: "La frequenza viene codificata dal punto di massima eccitazione lungo la membrana basilare (tonotopia). Spiega bene le alte frequenze; da sola non rende conto della discriminazione fine alle basse frequenze né del pitch virtuale.", ref: "Békésy (1960), Experiments in Hearing." },
  { t: "Principio del volley", en: "Volley principle", tags: ["altezza", "fisiologia"], def: "Le fibre uditive, pur non potendo scaricare più velocemente del proprio limite refrattario, possono sincronizzarsi a fasi diverse dello stesso ciclo e «a staffetta» codificare frequenze superiori al limite di una singola fibra. Richiede bloccaggio di fase (phase locking), efficace fino a circa 4–5 kHz.", ref: "Wever & Bray (1930), J. Exp. Psychol. 13, 373; Palmer & Shackleton in Moore (a cura di)." },
  { t: "Tono di combinazione", en: "Combination tone", tags: ["altezza", "non linearità"], def: "Componente percepita a una frequenza che non è presente nello stimolo, generata dalla non linearità della coclea. Il tono differenza (f₂ − f₁) fu descritto da Tartini (1754); il prodotto di distorsione cubico (2f₁ − f₂) è il più studiato.", ref: "Tartini (1754); Goldstein (1967), JASA 41, 676." },
  { t: "Battimenti", en: "Beats", tags: ["consonanza"], def: "Fluttuazione periodica dell'ampiezza percepita quando due componenti hanno frequenze vicine (Δf di pochi Hz). La frequenza dei battimenti è |f₂ − f₁|. Con Δf maggiore si passa a rugosità e poi a due suoni distinti.", ref: "Helmholtz (1863); Plomp & Levelt (1965)." },
  { t: "Rugosità", en: "Roughness", tags: ["consonanza"], def: "Sensazione di asprezza legata a fluttuazioni rapide dell'inviluppo (circa 15–300 Hz) o all'interazione di parziali entro poche bande critiche. Nel modello di Plomp & Levelt la dissonanza sensoriale cresce con la rugosità tra parziali adiacenti.", ref: "Plomp & Levelt (1965), JASA 38, 548; Zwicker & Fastl, cap. 11; Sethares (2005)." },
  { t: "Consonanza e dissonanza", en: "Consonance / dissonance", tags: ["consonanza", "cultura"], def: "Giudizio di gradevolezza o di tensione tra suoni simultanei. Ha una componente sensoriale (battimenti, rugosità, armonicità) e una componente culturale-appresa (aspettative, stile, contesto). Non esiste una spiegazione unica valida per tutte le musiche.", ref: "Helmholtz (1863); Stumpf (1883); Plomp & Levelt (1965); Terhardt (1974); Huron (2006)." },
  { t: "Timbro", en: "Timbre", tags: ["timbro"], def: "Insieme di attributi che permettono di distinguere due suoni di pari altezza, volume e durata. Dipende da spettro, inviluppo temporale, rumore, inarmonicità e risonanze; è multidimensionale (brillantezza, asprezza, calore...).", ref: "ANSI S1.1; Grey (1977); McAdams (1999)." },
  { t: "Inviluppo temporale", en: "Temporal envelope", tags: ["timbro", "tempo"], def: "Andamento dell'ampiezza del suono nel tempo (attacco, decadimento, sostegno, rilascio). L'attacco è cruciale per il riconoscimento degli strumenti e per l'integrazione percettiva di eventi sonori.", ref: "Grey (1977); Moore (2012)." },
  { t: "Integrazione temporale", en: "Temporal integration", tags: ["soglie", "tempo"], def: "La soglia di udibilità migliora man mano che la durata dello stimolo aumenta, fino a circa 200–300 ms; oltre tale durata l'energia in eccesso non riduce più la soglia. Circa 3 dB di miglioramento per ogni raddoppio della durata.", ref: "Zwicker & Fastl, cap. 6; Moore (2012)." },
  { t: "Gap detection", en: "Gap detection", tags: ["tempo", "soglie"], def: "Capacità di rilevare una breve interruzione (silenzio) in un suono. Per rumore a banda larga la soglia è di pochi millisecondi (≈ 2–5 ms); peggiora alle basse frequenze, con l'età e in alcune patologie uditive.", ref: "Moore (2012); Shailer & Moore (1983)." },
  { t: "JND / DL", en: "Just noticeable difference", tags: ["psicofisica"], def: "Differenza minima rilevabile tra due stimoli lungo una dimensione. Per la frequenza di toni puri lunghi attorno a 1 kHz è dell'ordine di 1–3 Hz; per il livello di un tono puro circa 0,5–1 dB. Dipende da frequenza, durata, livello e addestramento.", ref: "Moore (2012); Zwicker & Fastl." },
  { t: "Legge di Weber–Fechner", en: "Weber–Fechner law", tags: ["psicofisica"], def: "La soglia differenziale cresce in proporzione allo stimolo (ΔI/I = costante, Weber) e la sensazione cresce come logaritmo dello stimolo (Fechner). Approssimazione utile per il livello sonoro; non vale per il volume, che segue meglio una legge di potenza.", ref: "Fechner (1860); Stevens (1957)." },
  { t: "Teoria della detezione del segnale (SDT)", en: "Signal Detection Theory", tags: ["metodo"], def: "Modello che separa la sensibilità percettiva (d′) dal criterio di risposta (β) dell'osservatore. Fondamentale per misurare soglie senza confondere la prestazione con la propensione a dire «sì».", ref: "Green & Swets (1966); Macmillan & Creelman (2005)." },
  { t: "Head-related transfer function (HRTF)", en: "HRTF", tags: ["spaziale"], def: "Risposta in frequenza che descrive come testa, orecchie e tronco filtrano il suono che arriva da una data direzione. Codifica indizi spettrali di elevazione e direzione anteriore/posteriore; è individuale e rende la resa binaurale con HRTF non personalizzate meno precisa.", ref: "Blauert (1997), Spatial Hearing; Algazi et al. (2001)." },
  { t: "ITD", en: "Interaural Time Difference", tags: ["spaziale"], def: "Differenza di tempo di arrivo del suono tra le due orecchie, massima circa 0,6–0,7 ms per suoni laterali. Dominante per la localizzazione in azimuth alle basse frequenze (sotto ~1,5 kHz).", ref: "Rayleigh (1907); Blauert (1997)." },
  { t: "ILD / ILD", en: "Interaural Level Difference", tags: ["spaziale"], def: "Differenza di livello tra le due orecchie prodotta dall'ombra acustica della testa. Dominante per la localizzazione alle alte frequenze (sopra ~1,5–2 kHz), dove la lunghezza d'onda è piccola rispetto alla testa.", ref: "Rayleigh (1907); Blauert (1997)." },
  { t: "Teoria duplex", en: "Duplex theory", tags: ["spaziale"], def: "La localizzazione orizzontale si basa su ITD alle basse frequenze e ILD alle alte frequenze. Formulata da Lord Rayleigh (1907); integrata dalla precisione (vedi MAA) e dai modelli di cross-correlazione (Jeffress 1948).", ref: "Rayleigh (1907); Jeffress (1948), J. Comp. Physiol. Psychol. 41, 35." },
  { t: "MAA", en: "Minimum Audible Angle", tags: ["spaziale"], def: "Angolo minimo discriminabile tra due sorgenti nel piano orizzontale: circa 1° per suoni frontali, peggiora lateralmente e alle basse frequenze. Valori tipici 1–3° in condizioni ottimali.", ref: "Mills (1958), JASA 30, 237; Blauert (1997)." },
  { t: "Effetto di precedenza (Haas)", en: "Precedence effect / Haas effect", tags: ["spaziale"], def: "Quando due repliche dello stesso suono arrivano entro alcune decine di millisecondi, si percepisce un unico evento localizzato sulla prima arrivata; la seconda influenza volume e timbro. Per segnali impulsivi l'eco diventa udibile attorno a 5–10 ms, per la parola il limite è maggiore (fino a ~30–40 ms).", ref: "Wallach, Newman & Rosenzweig (1949); Haas (1951), Acustica 1, 49." },
  { t: "Battiti binaurali", en: "Binaural beats", tags: ["spaziale", "miti"], def: "Percezione di una pulsazione quando due toni di frequenza leggermente diversa sono presentati separatamente alle due orecchie (es. 200 Hz a sinistra, 205 Hz a destra). Richiede cuffie e differenze di pochi Hz. Non è dimostrato che «sincronizzino gli emisferi» o migliorino stabilmente cognizione o ansia: la letteratura è debole e incoerente.", ref: "Oster (1973), Scientific American 229(4); Garcia-Argibay et al. (2019), Psychol Res (meta-analisi con forti limiti)." },
  { t: "Mascheramento binaurale (BMLD)", en: "Binaural Masking Level Difference", tags: ["spaziale", "mascheratura"], def: "Vantaggio di soglia (fino a ~15 dB) che si ottiene quando le relazioni di fase o ampiezza tra segnale e rumore differiscono tra le orecchie: dimostra che il sistema uditivo combina le informazioni binaurali prima di decidere.", ref: "Hirsh (1948); Moore (2012)." },
  { t: "Analisi della scena uditiva", en: "Auditory Scene Analysis", tags: ["organizzazione"], def: "Processo con cui il sistema uditivo segmenta il flusso sonoro in eventi e sorgenti separate. Si basa su principi di raggruppamento (prossimità, somiglianza, buona continuazione, destino comune, chiusura) e su vincoli di tipo «vecchio/nuovo» e «sequenziale/simultaneo».", ref: "Bregman (1990), Auditory Scene Analysis, MIT Press." },
  { t: "Streaming uditivo", en: "Auditory streaming", tags: ["organizzazione"], def: "Segregazione di una sequenza alternata di suoni in uno o più flussi percepiti. Dipende da differenze di frequenza, tempo, timbro, posizione e da processi attentivi; è il paradigma classico di van Noorden e Bregman.", ref: "van Noorden (1975); Bregman (1990); Moore & Gockel (2002)." },
  { t: "Cocktail party effect", en: "Cocktail party effect", tags: ["attenzione"], def: "Capacità di seguire un parlante tra molti e di notare informazioni rilevanti (es. il proprio nome) in un canale non attentato. Coinvolge indizi spaziali, voce, contenuto e mascheramento informazionale.", ref: "Cherry (1953), JASA 25, 975; Bronkhorst (2000)." },
  { t: "Restauro fonemico", en: "Phonemic restoration", tags: ["organizzazione"], def: "Illusione per cui un fonema sostituito da rumore viene comunque «udito» grazie al contesto linguistico. Dimostra che la percezione del parlato è attivamente costruttiva.", ref: "Warren (1970), Science 167, 392." },
  { t: "Effetto McGurk", en: "McGurk effect", tags: ["organizzazione", "multisensoriale"], def: "Illusione multisensoriale: un video in cui le labbra articolano una sillaba diversa da quella udita cambia ciò che si percepisce (es. audio /ba/ + video /ga/ → /da/). Mostra l'integrazione automatica tra vista e udito.", ref: "McGurk & MacDonald (1976), Nature 264, 746." },
  { t: "Illusione dell'ottava", en: "Octave illusion", tags: ["illusione"], def: "Con due toni separati di un'ottava presentati alternatamente alle due orecchie (es. 400 Hz a destra e 800 Hz a sinistra), molti ascoltatori riferiscono un tono che sale e scende mentre l'immagine si sposta. Scoperta da Diana Deutsch.", ref: "Deutsch (1974), Nature 251, 307." },
  { t: "Paradosso del tritono", en: "Tritone paradox", tags: ["illusione", "cultura"], def: "Coppie di toni complessi che formano un tritono vengono giudicate in modo opposto (ascendenti o discendenti) da ascoltatori diversi, in relazione con l'ambiente linguistico-culturale di origine. Mette in luce l'interazione tra elaborazione dell'altezza e apprendimento.", ref: "Deutsch (1986); Deutsch, North & Ray (1990)." },
  { t: "Speech-to-song illusion", en: "Speech-to-song illusion", tags: ["illusione"], def: "Una frase parlata ripetuta più volte inizia a essere percepita come cantata. Descritta da Deutsch, Lapidis e Henthorn: mostra la continuità percettiva tra parlato e musica.", ref: "Deutsch, Lapidis & Henthorn (2011), JASA 129." },
  { t: "Tono di Shepard", en: "Shepard tone", tags: ["illusione"], def: "Suono composto da parziali separate da un'ottava con inviluppo spettrale gaussiano: spostandosi in frequenza si ha l'illusione di un'altezza che sale (o scende) senza mai raggiungere una meta. Scoperto da Roger Shepard (1964).", ref: "Shepard (1964), JASA 36, 2346." },
  { t: "Glissando di Shepard–Risset", en: "Shepard–Risset glissando", tags: ["illusione"], def: "Estensione continua del tono di Shepard: un glissando multioctave che sale o scende all'infinito. Realizzato per la prima volta da Jean-Claude Risset con sintesi digitale al Bell Labs.", ref: "Risset (1969), JASA (abstract); Risset (1971), in Music by Computers." },
  { t: "Otoemissioni acustiche", en: "Otoacoustic emissions", tags: ["fisiologia"], def: "Suoni generati dalla coclea (amplificatore delle cellule ciliate esterne) che fuoriescono nell'orecchio e sono misurabili con un microfono. Scoperte da David Kemp (1978); usate nella diagnosi uditiva e nella ricerca sulle sorgenti di emissione (es. Maryanne Amacher).", ref: "Kemp (1978), JASA 64, 1386; Probst, Lonsbury-Martin & Martin (1991)." },
  { t: "Tonotopia", en: "Tonotopy", tags: ["fisiologia"], def: "Organizzazione spaziale delle risposte in frequenza lungo la via uditiva: frequenze alte alla base della coclea, basse verso l'apice (mappa che si mantiene fino alla corteccia uditiva).", ref: "Békésy (1960); Moore (2012)." },
  { t: "Onda viaggiante", en: "Traveling wave", tags: ["fisiologia"], def: "Movimento dell'onda lungo la membrana basilare che culmina in un picco di ampiezza in una posizione dipendente dalla frequenza. Misurata da Georg von Békésy (Premio Nobel 1961).", ref: "Békésy (1960), Experiments in Hearing." },
  { t: "Presbiacusia", en: "Presbycusis", tags: ["clinica"], def: "Perdita uditiva progressiva legata all'età, tipicamente alle alte frequenze, con componenti cocleari e neurali. Spiega perché la percezione dell'estensione in frequenza (20–20.000 Hz) si riduce con gli anni.", ref: "ISO 7029; Moore (2012)." },
  { t: "Tinnito", en: "Tinnitus", tags: ["clinica"], def: "Percezione di un suono (ronzio, fischio) in assenza di stimolo esterno; associata a perdita uditiva ma non spiegata da una singola causa. Trattamenti basati sull'evidenza: terapia del suono/riabilitazione uditiva, CBT; nessuna «cura» universale.", ref: "Baguley et al. (2013), Lancet 382, 1600." },
  { t: "Ponderazione A", en: "A-weighting", tags: ["unità", "livello"], def: "Curva di pesatura che imita l'attenuazione delle basse frequenze alle basse intensità (approssima il contorno di 40 phon). Espressa in dB(A); utile per confronti ambientali, inadeguata per misurare il volume percepito di suoni complessi o forti.", ref: "IEC 61672-1; ISO 226:2003." },
  { t: "LUFS / LKFS", en: "Loudness Units Full Scale", tags: ["unità", "audio"], def: "Unità di volume programmatico introdotta da ITU-R BS.1770 e ripresa da EBU R128, con pesatura K e gating. Standard di trasmissione: −23 LUFS (EBU); molte piattaforme di streaming adottano circa −14 LUFS senza che sia uno standard vincolante.", ref: "ITU-R BS.1770-5; EBU Tech 3341 (2011)." },
  { t: "Modello di Zwicker", en: "Zwicker's loudness model", tags: ["modelli"], def: "Modello di calcolo del volume percepito a partire dallo spettro in bande critiche (Bark), con eccitazione, soglia in quiete, integrazione ed esponente di Stevens. Implementato in ISO 532-1.", ref: "Zwicker, Flottorp & Stevens (1957); ISO 532-1:2017." },
  { t: "Modello Moore–Glasberg", en: "Moore–Glasberg loudness model", tags: ["modelli"], def: "Modello di volume e di soglie basato su filtri uditivi con banda ERB e su una trasformazione della membrana basilare; usato per prevedere il volume di suoni complessi e la perdita uditiva cocleare.", ref: "Moore, Glasberg & Baer (1997), JASA 100, 1362; Moore & Glasberg (2007)." },
  { t: "Sonificazione", en: "Sonification", tags: ["applicazioni"], def: "Uso del suono non vocale per trasmettere dati o informazioni (es. dati scientifici, stato di un sistema, grafici). La psicoacustica fornisce i criteri per mappare i dati su altezza, volume, timbro e spazio.", ref: "Kramer et al. (1999), Sonification Report; Hermann, Hunt & Neuhoff (2011)." },
  { t: "Ambisonics", en: "Ambisonics", tags: ["spaziale", "applicazioni"], def: "Tecnica di registrazione e riproduzione spaziale basata sulla scomposizione del campo sonoro in armoniche sferiche (B-format), con ordini crescenti che aumentano la precisione spaziale. Introdotta da Michael Gerzon.", ref: "Gerzon (1973), J. Audio Eng. Soc. 21, 2; Zotter & Frank (2019), Ambisonics, Springer (open access)." }
];

/* Miti, bufale e affermazioni da maneggiare con cura.
 * status: "smentito" | "non dimostrato" | "esagerato" | "dibattuto"
 */
AURIS.myths = [
  {
    claim: "I battiti binaurali sincronizzano gli emisferi cerebrali e migliorano memoria, ansia e sonno.",
    status: "non dimostrato",
    badge: "evidenza debole",
    what: "Il fenomeno percettivo esiste: due toni con piccola differenza di frequenza presentati separatamente alle orecchie producono una pulsazione. Le affermazioni su «sincronizzazione emisferica» e effetti terapeutici rilevanti non sono sostenute da prove solide.",
    evidence: "Oster (1973) descrisse il fenomeno e fu cauto sulle applicazioni. Meta-analisi recenti (es. Garcia-Argibay et al., 2019) riportano effetti piccoli su ansia e memoria ma con studi di qualità bassa, campioni ridotti e forte eterogeneità. I potenziali evocati «a frequenza di battimento» sono stati osservati in alcuni lavori, ma non implicano uno stato cerebrale benefico.",
    refs: ["Oster (1973), Scientific American 229(4)", "Garcia-Argibay, Santed & Reales (2019), Psychological Research 83, 357", "Moore (2012), cap. 7"]
  },
  {
    claim: "L'effetto Mozart: ascoltare Mozart aumenta l'intelligenza.",
    status: "esagerato",
    badge: "mito mediatico",
    what: "Lo studio originale (Rauscher, Shaw & Ky, 1993) misurava un piccolo miglioramento in un compito di ragionamento spaziale dopo 10 minuti di ascolto, limitato a pochi minuti e non a un aumento di intelligenza.",
    evidence: "Meta-analisi e tentativi di replica mostrano effetti piccoli, transitori e non specifici della musica di Mozart (alcuni li attribuiscono ad arousal e preferenze). Non esiste evidenza di aumento duraturo di capacità cognitive.",
    refs: ["Rauscher, Shaw & Ky (1993), Nature 365, 611", "Chabris (1999), Nature 400, 826", "Pietschnig, Voracek & Formann (2010), Intelligence 38, 314"]
  },
  {
    claim: "L'intonazione a 432 Hz «risuona con la Natura» e guarisce l'organismo; il la a 440 Hz sarebbe stato imposto per danneggiarci.",
    status: "smentito",
    badge: "pseudoscienza",
    what: "Non esiste alcuna base fisica o biologica per cui 432 Hz sarebbe «più naturale» di 440 Hz. Il riferimento a 440 Hz fu standardizzato internazionalmente (ISO 16) per esigenze di pratica musicale e accordatura, non per ragioni sanitarie.",
    evidence: "Le differenze tra 432 e 440 Hz (circa 32 cent) sono piccole variazioni di accordatura: influenzano il carattere espressivo ma non producono effetti terapeutici dimostrati. Le affermazioni su «DNA», «acqua» o «resonanza cosmica» non hanno riscontro in fisica o biologia.",
    refs: ["ISO 16:1975 (Standard tuning frequency)", "Journal of the Acoustical Society of America — letteratura su tuning e percepito (nessuno studio clinico a supporto)", "Verifica: la frequenza di 432 Hz non ha proprietà fisiche speciali"]
  },
  {
    claim: "Le «frequenze solfeggio» (396, 417, 528, 639, 741, 852 Hz) guariscono malattie e riparano il DNA.",
    status: "smentito",
    badge: "pseudoscienza",
    what: "Le frequenze solfeggio provengono da un'interpretazione esoterica di inni medievali; non esistono studi clinici controllati che ne dimostrino effetti terapeutici.",
    evidence: "Nessuna pubblicazione peer-reviewed ne dimostra l'efficacia. Il richiamo al «suono sacro» medievale è storicamente arbitrario. La ricerca sul suono in ambito clinico riguarda musicoterapia, rumore bianco e riabilitazione uditiva, con esiti specifici e modesti.",
    refs: ["Nessuna fonte scientifica primaria", "Baguley et al. (2013), Lancet 382, 1600 (tinnito: opzioni basate sull'evidenza)"]
  },
  {
    claim: "Esiste una «nota marrone» capace di far perdere il controllo delle funzioni intestinali.",
    status: "non dimostrato",
    badge: "leggenda",
    what: "Non esiste una frequenza singola con questo effetto. Suoni a bassa frequenza molto intensi (sub-bassi) possono causare vibrazione corporea, nausea o disagio, ma non un effetto intestinale specifico.",
    evidence: "La storia circola come leggenda metropolitana dagli anni '50–'70 senza pubblicazioni a supporto. L'esposizione a infrasuoni e sub-bassi intensi è studiata per effetti su equilibrio e benessere, non per la «nota marrone».",
    refs: ["Nessuno studio peer-reviewed identifica una tale frequenza", "ISO 226:2003 (a basse frequenze servono livelli molto alti per udire)"]
  },
  {
    claim: "La cimatica dimostra che il suono guarisce il corpo e «plasma l'acqua».",
    status: "esagerato",
    badge: "fraintendimento",
    what: "Le figure di Chladni e la cimatica mostrano correttamente i modi di vibrazione di una superficie o di una membrana. Da qui non segue nulla su terapie mediche.",
    evidence: "La formazione di pattern in sabbia su una piastra vibrante è un fenomeno di meccanica delle onde. Le estensioni a «memoria dell'acqua» o «guarigione» non sono supportate da evidenza. L'idea che l'acqua «ricordi» un suono non ha basi fisiche accettate.",
    refs: ["Chladni (1787), Entdeckungen über die Theorie des Klanges", "Letteratura di meccanica delle vibrazioni; nessuna evidenza clinica per usi terapeutici"]
  },
  {
    claim: "Il tritono è «l'intervallo del diavolo» e provoca paura e disagio per ragioni innate.",
    status: "dibattuto",
    badge: "mezza verità",
    what: "Il tritono è stato storicamente evitato in certa teoria contrappuntistica, ma le spiegazioni sono culturali e contestuali; la ricerca psicologica non mostra un'innata risposta di paura universale.",
    evidence: "Studi su consonanza e dissonanza mostrano che la preferenza per intervalli consonanti ha basi percettive (battimenti, rugosità) ma è modellata da esposizione e cultura. La «paura del tritono» è un tropo storico-culturale, non un fatto psicofisico dimostrato.",
    refs: ["Tenney (1988), A History of 'Consonance' and 'Dissonance'", "McDermott, Lehr & Oxenham (2010), Current Biology 20, 1035"]
  },
  {
    claim: "Gli audiofili sentono differenze enormi tra cavi, formati «hi-res» e lettori; chi non le sente ha l'orecchio «non allenato».",
    status: "dibattuto",
    badge: "cautela",
    what: "Esistono differenze fisiche misurabili tra formati, ma la loro udibilità dipende da contenuto, livello, apparecchiature e condizioni di ascolto. In test controllati in cieco molte differenze dichiarate non vengono rilevate.",
    evidence: "La ricerca su codec percettivi e limiti dell'udito (banda, mascheramento, soglie) mostra che formati ad alta risoluzione possono essere udibili in condizioni particolari ma spesso non lo sono in ascolto normale. L'aspettativa (bias) gioca un ruolo potente. Servono test in doppio cieco per distinguere percezione reale e suggestione.",
    refs: ["ITU-R BS.1770 (livello); letteratura AES su listening test", "Zwicker & Fastl (limiti di banda e mascheramento)", "Meyer & Moran (2007), JAES 55, 775 (test su lettori CD)"]
  },
  {
    claim: "Con l'allenamento chiunque può sviluppare l'orecchio assoluto.",
    status: "dibattuto",
    badge: "dipendente dall'età",
    what: "L'orecchio assoluto (riconoscere il nome di una nota senza riferimento) è più comune in musicisti con inizio precoce dello studio; l'apprendimento in età adulta è possibile in misura limitata e con metodi intensivi, ma non è garantito.",
    evidence: "Studi su gemelli e su musicisti suggeriscono una componente genetica oltre all'esposizione precoce. L'addestramento adulto mostra miglioramenti in compiti di categorizzazione, ma raramente produce un'orecchio assoluto stabile e generale.",
    refs: ["Deutsch (a cura di), The Psychology of Music, 3ª ed. (2013)", "Drayna et al. (2001), Science 291, 1969 (studi su gemelli)"]
  },
  {
    claim: "Il volume percepito è proporzionale ai dB: +10 dB = suono più forte di 10 volte.",
    status: "smentito",
    badge: "errore comune",
    what: "+10 dB corrisponde a circa il doppio del volume percepito, non a dieci volte. I dB misurano un rapporto di energia/pressione, non una sensazione.",
    evidence: "La scala sone (Stevens) mostra che 40 phon = 1 sone e 50 phon = 2 sone. Il volume cresce con legge di potenza (β ≈ 0,3 per il tono a 1 kHz). Inoltre il volume dipende dalla frequenza (curve isofoniche).",
    refs: ["Stevens (1957), Psychological Review 64, 153", "ISO 226:2003"]
  },
  {
    claim: "Sentire una musica «in 8D» o «binaurale» attiva meccanismi cerebrali speciali di guarigione.",
    status: "non dimostrato",
    badge: "marketing",
    what: "L'audio «8D» è una combinazione di panning, riverbero, ritardi e filtri HRTF generici: può essere suggestivo ma non ha effetti neurologici speciali dimostrati.",
    evidence: "La spazializzazione influenza localizzazione e immersione percepita (studi su HRTF, precedence effect, reverb), ma le affermazioni su «attivazione cerebrale» o «guarigione» sono marketing. Con cuffie, HRTF non individualizzate e riverbero possono risultare artificiosi o stancanti.",
    refs: ["Blauert (1997), Spatial Hearing", "Begault (1994), 3-D Sound for Virtual Reality and Multimedia"]
  },
  {
    claim: "La musica ad alto volume «aiuta a studiare» e migliora sempre la concentrazione.",
    status: "esagerato",
    badge: "dipende dal contesto",
    what: "La musica può influenzare arousal e umore; gli effetti sulla prestazione cognitiva sono piccoli, variabili e dipendono da personalità, tipo di compito, familiarità del brano e presenza di testo.",
    evidence: "La ricerca mostra effetti misti: musica con testo e brani molto familiari possono interferire con la lettura; la musica di sottofondo può aiutare in compiti ripetitivi ma danneggiare l'apprendimento di materiale nuovo. Gli studi sull'effetto «arousal e umore» spiegano gran parte dei risultati.",
    refs: ["Kämpfe, Sedlmeier & Renkewitz (2011), Psychology of Music 39, 424 (meta-analisi)", "Jäncke (2008), Journal of Biology 7, 15 (rassegna su musica e cognizione)"]
  },
  {
    claim: "Un «test dell'udito» online con cuffie economiche può misurare la soglia clinica in dB HL.",
    status: "fraintendimento",
    badge: "limite pratico",
    what: "Senza calibrazione, cuffie note e ambiente silenzioso, non si può misurare la soglia in dB HL. I nostri esperimenti interattivi sono dimostrativi e non diagnostici.",
    evidence: "La misura audiometrica richiede calibrazione della catena di trasduzione e condizioni controllate (ISO 8253-1). Questo sito utilizza il livello digitale e mostra differenze qualitative, non valori clinici.",
    refs: ["ISO 8253-1", "ISO 226:2003"]
  }
];

AURIS.updateGlossary = function () {
  // indice normalizzato per la ricerca
  var strip = function (s) { return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
  AURIS.glossary.forEach(function (g, i) {
    g.id = "term-" + i;
    g._s = strip(g.t + " " + (g.en || "") + " " + g.tags.join(" ") + " " + g.def);
  });
  AURIS.myths.forEach(function (m, i) { m.id = "myth-" + i; });
};
AURIS.updateGlossary();
