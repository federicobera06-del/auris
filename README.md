# AURIS — Atlante di psicoacustica

Sito web **statico** in italiano dedicato alla psicoacustica e alla percezione uditiva: storia come libro illustrato, artisti del suono, biblioteca di testi liberi, laboratorio audio interattivo, glossario, metodo critico e un aggregatore di notizie scientifiche aggiornato ogni ora da GitHub Actions.

Nessun build step, nessuna dipendenza, nessun account, nessun cookie e nessun tracciamento: solo file HTML, CSS e JavaScript.

**Sito online:** https://federicobera06-del.github.io/auris/ · **Repository:** https://github.com/federicobera06-del/auris

---

## Apertura

- **Da disco (offline):** apri `index.html` in un browser moderno (Chrome, Edge, Firefox). Tutti i contenuti didattici e il Laboratorio funzionano da `file://`; senza rete le Notizie mostrano l'ultima cache disponibile o alcune voci di riferimento verificate.
- **Da server statico (opzionale):** servi la cartella con qualunque server HTTP (es. `python -m http.server` o l'estensione Live Server di VS Code) e apri `http://localhost:8000`.
- **Audio:** il motore Web Audio parte al primo gesto dell'utente (un clic o un tasto): drone di fondo wavetable attivo di default, transizioni in FM, filtro master in alto a destra e mixer nel pannello audio. Drone e suoni dell'interfaccia si accendono e spengono separatamente dal pannello; il pulsante audio spegne tutto. Tutto è sintetizzato in tempo reale: nessun file audio esterno, con un profilo più leggero sui dispositivi mobili.

## Struttura del progetto

```
auris/
├─ index.html            guscio della pagina, barra superiore, palette, pannello audio
├─ css/style.css         tema scuro, componenti, animazioni, responsive
├─ .github/workflows/
│  └─ update-news.yml    workflow orario: esegue lo script e committa il feed
├─ scripts/
│  └─ update-news.js     generatore del feed notizie (Node 20, lanciato da GitHub Actions)
└─ js/
   ├─ boot.js            avvio
   ├─ core.js            router hash (#/…), impostazioni, progressi, palette (Ctrl/⌘+K o /), toast
   ├─ views-shared.js    helper condivisi + stato del motore notizie (feed, cache, sottoscrizioni)
   ├─ views-home.js      pagina Atlante
   ├─ views-news.js      pagina Notizie (filtri, schede, dettaglio in modale, fonti)
   ├─ views-storia.js    Storia (libro a capitoli)
   ├─ views-artisti.js   Artisti del suono
   ├─ views-biblioteca.js Biblioteca, video dimostrativi, percorso di studio
   ├─ views-laboratorio.js Laboratorio audio
   ├─ views-glossario.js Glossario e miti
   ├─ views-metodo.js    Metodo scientifico, checklist, punteggi, aggregatore, FAQ
   ├─ news.js            aggregatore (query, filtri, punteggi; usato dal browser e da Node)
   ├─ news-feed.js       snapshot delle notizie generato dal workflow (non modificare a mano)
   ├─ audio.js           motore Web Audio (drone wavetable, sintesi FM, filtro master, mixer, effetti plate/tape, LFO, API per il Laboratorio)
   ├─ lab.js             esperimenti del Laboratorio
   ├─ data-history.js    timeline, capitoli, persone
   ├─ data-library.js    libri, articoli, artisti, video, ricerche video, percorso, fonti
   ├─ data-glossary.js   voci di glossario, miti e bufale
   └─ data-method.js     gerarchia delle evidenze, lettura critica, punteggi, aggregatore, FAQ
```

### Contenuti statici

| Area | Contenuto |
|---|---|
| Atlante (`#/home`) | mappa dell'atlante, stato sintetico delle notizie, accessi rapidi |
| Notizie (`#/news`) | aggregatore scientifico con filtri, ricerca, salvataggi locali, dettaglio in modale, fonti |
| Storia (`#/storia`) | 11 capitoli in stile libro, 25 tappe cronologiche, 26 protagonisti |
| Artisti (`#/artisti`) | 41 compositori, interpreti e sound artist che hanno lavorato sulla percezione |
| Biblioteca (`#/biblioteca`) | 37 libri, 30 articoli, 10 video, 8 ricerche video guidate, 8 moduli di studio |
| Laboratorio (`#/laboratorio`) | 9 esperimenti audio interattivi (battimenti, Shepard, mascheramento, binauralità, ecc.) |
| Glossario (`#/glossario`) | 61 voci con formule e collegamenti; 13 miti passati ai raggi X |
| Metodo (`#/metodo`) | gerarchia delle evidenze, 10 passi di lettura, 12 bandiere rosse, checklist, punteggi, FAQ |

I collegamenti esterni a libri e articoli rimandano a fonti libere, biblioteche digitali o riviste; i paper seminali usano ricerche bibliografiche (Google Scholar) anziché DOI inventati.

---

## Come funziona l'aggregatore delle notizie

Il filtro, le query e i punteggi sono in `js/news.js`; il download delle fonti e la scrittura dello snapshot sono in `scripts/update-news.js`, eseguito ogni ora da GitHub Actions. Il browser carica `js/news-feed.js` (lo stesso per tutti) e lo rifiltra con il codice del sito; solo se lo snapshot manca o è più vecchio di 24 ore torna a interrogare le fonti direttamente dal browser (stesso codice di `news.js`).

### Come funziona l'aggiornamento orario

1. Il workflow `.github/workflows/update-news.yml` parte ogni ora (minuto 17 UTC) o a mano dalla scheda **Actions** della repository (*Aggiorna notizie* → *Run workflow*).
2. `node scripts/update-news.js` scarica OpenAlex, Europe PMC e i feed RSS direttamente dal server (senza proxy), applica lo stesso filtro del sito e scrive `js/news-feed.js` con voci già finalizzate e stato delle fonti.
3. Il workflow committa `js/news-feed.js` su `main`; GitHub Pages ripubblica il sito in circa un minuto.
4. Ogni visitatore, se la cache locale ha più di 20 minuti, carica il nuovo snapshot: stesse notizie per tutti, nessun limite legato al proprio IP, nessun proxy RSS nel browser.

Il workflow può essere lanciato a mano in qualunque momento; GitHub può ritardare l'esecuzione programmata di qualche minuto e **sospende i workflow schedulati dopo 60 giorni senza attività nella repository** (basta un push o un avvio manuale per riattivarli). Se lo snapshot ha più di 24 ore, il sito torna automaticamente alle richieste live dal browser.

### Fonti

1. **OpenAlex** (indice aperto di letteratura scientifica): 12 ricerche tematiche applicate al solo titolo e abstract (`filter=title_and_abstract.search:<q>`), formula breve in AND:
   `psychoacoustics`, `auditory perception`, `pitch perception`, `loudness perception`, `binaural hearing`, `sound localization`, `auditory streaming`, `auditory masking`, `consonance dissonance`, `otoacoustic emissions`, `music perception`, `music cognition`.
   Finestra: ultimi 400 giorni; esclusi alla fonte i lavori ritirati (`is_retracted:false`); 15 risultati per query; `mailto` identificativo per la cortesia d'uso.
2. **Europe PMC** (letteratura biomedica e preprint): 1 ricerca con 20 clausole `TITLE_ABS:"…"` (solo titolo e abstract), combinate in OR, con la stessa finestra temporale.
3. **Feed RSS divulgativi**: ScienceDaily Perception, ScienceDaily Acoustics, Acoustics.org (ASA), Nature News, letti direttamente dal server durante l'aggiornamento orario. Sono opzionali e attivabili dalle impostazioni del sito; se disattivati viene tolto lo snapshot.

### Chiave API OpenAlex (opzionale)

Senza chiave si usa il budget anonimo legato all'IP del runner GitHub. Per un budget dedicato basta aggiungere il secret `OPENALEX_API_KEY` della repository (*Settings → Secrets and variables → Actions → New repository secret*): lo script lo passa come parametro `api_key` a OpenAlex. Non serve modificare il codice e la chiave non compare mai nel sito pubblico.

### Errori e HTTP 429

- Le query OpenAlex vengono inviate **una alla volta** con una breve pausa.
- Dopo un **HTTP 429** la query viene ritentata **una sola volta**, e solo se l'attesa suggerita da `Retry-After` o `X-RateLimit-Reset` è **≤ 45 secondi** (attesa minima 1,4 s). Se l'attesa è più lunga (budget esaurito) non si ritenta: le query successive sono marcate come «non inviate» con l'attesa stimata (es. «riprova tra circa 23 ore») e l'avviso di aggiornamento parziale indica il motivo.
- Se mancano risultati dalle banche dati (OpenAlex/Europe PMC) compare un avviso ben visibile sopra l'elenco; gli errori dei soli feed RSS sono segnalati nel dettaglio delle fonti e nel chip.
- Se il workflow non gira o fallisce per più di 24 ore, il browser torna alle richieste live; se manca anche la rete e non c'è cache, vengono mostrate 3 voci reali di riferimento (marcate come tali, non notizie fresche).

### Deduplica e filtri di esclusione

- Unione per **DOI** o **titolo normalizzato**, con precedenza a OpenAlex, poi Europe PMC, poi RSS; le voci duplicate vengono arricchite (abstract, DOI, OA, parole chiave).
- Esclusi: lavori con `is_retracted`, pubblicazioni con data oltre il giorno successivo, titoli-raccolta di abstract (`Abstract Supplement…`, `Abstracts from the…`, `Meeting abstracts…`), titoli/abstract con affermazioni pseudoscientifiche note (es. «432 Hz guarisce», «ripara il DNA», «frequenza miracolosa» con contesto di guarigione), titoli RSS sensazionalistici.

### Doppio filtro di pertinenza

Per entrare nell'elenco una voce deve soddisfare **entrambe** le condizioni:

1. **Punteggio grezzo di pertinenza ≥ 2,2** (`MIN_REL_SUM`), calcolato con un elenco dichiarato di parole tematiche pesate su titolo (×1,65), abstract (×0,95) e parole chiave (×0,9), più un **bonus di 5** (`ANCHOR_BONUS`) se è presente un'àncora forte.
2. **Almeno un'àncora forte e non ambigua** (`anchorOf`) in titolo/abstract, oppure un'etichetta tematica esplicita tra le parole chiave della banca dati (`KW_ANCHOR`).

Le àncore sono espressioni difficili da usare per sbaglio: `psychoacoustics`, `otoacoustic emissions`, `basilar membrane`, `cochlear mechanics`, `hair cells`, `auditory perception/processing/cortex/…`, `pitch perception`, `perceived/absolute/musical pitch`, `loudness`, `timbre`, `critical bands`, `auditory filters/scene analysis/streaming`, `binaural`, `sound localization`, `HRTF`, `precedence/Haas/Franssen effect`, `speech-in-noise`, `listening effort`, `frequency-following response`, `mismatch negativity`, `hearing loss/aids/thresholds`, `audiogram/audiometry`, `presbycusis`, `tinnitus`, `hyperacusis`, `misophonia`, `music perception/cognition/emotion/expectation`, `musical training`, ecc.

Alcune àncore sono **condizionate al contesto**: per esempio `consonance`/`dissonance` contano solo se nel testo compare un termine musicale/acustico e non si parla di «cognitive dissonance»; `roughness`, `groove`, `masking`, `distance perception` richiedono parole di dominio. Parole generiche come «perception», «hearing», «music» o «pitch» citate di passaggio non bastano.

> Il filtro è **euristico e dichiarato**: lavora su titolo, abstract (troncato a 1500 caratteri), parole chiave e un elenco di espressioni. Può sbagliare per difetto (studi pertinenti con lessico insolito o senza abstract) o per eccesso (lavori di confine). Non capisce il contenuto dell'articolo.

### Punteggio di affidabilità

Ogni voce riceve un punteggio 0–100 (fascia: Solido 80–100, Affidabile 65–79, Da valutare 50–64, Preprint/divulgazione 30–49, Basso 0–29) calcolato con regole esplicite e mostrate nella scheda: indicizzazione in banca dati, peer review, DOI, abstract, accesso aperto, rivista di riferimento o indicizzata, impatto di citazione relativo all'età, tipo di pubblicazione, segnali di allarme. Il punteggio misura la **tracciabilità della fonte**, non la verità delle conclusioni. I dettagli completi sono nella pagina Metodo (`#/metodo`).

### Cache e aggiornamento

- Cache in `localStorage` (`auris.news.cache.v3`), TTL **20 minuti**, massimo **140 voci**; l'abstract in cache è ridotto a 1200 caratteri.
- All'apertura, se la cache è scaduta, il browser adotta l'ultimo snapshot `js/news-feed.js` (accettato fino a 24 ore dalla generazione) e lo rifiltra; se lo snapshot non è disponibile torna alle richieste live senza proxy.
- «Aggiorna ora» forza l'adozione dell'ultimo snapshot disponibile (o una nuova interrogazione live se lo snapshot manca). Se la cache è scaduta viene mostrata subito l'ultima copia e aggiornata in background.
- I filtri predefiniti della vista Notizie mostrano solo peer-reviewed; ricerca, periodo, fascia, open access e salvati sono combinabili.

---

## Audio e Laboratorio

`js/audio.js` usa la Web Audio API senza campioni esterni:

- **drone di fondo wavetable** (attivo di default, con interruttore dedicato nel pannello): tre voci con tabelle d'onda (`PeriodicWave`) che sfumano lentamente tra timbri diversi, filtro che respira, deriva di intonazione e **tre note sempre distinte che circolano** tra i gradi della scala, con glide breve (0,45–0,6 s al cambio pagina o di scala, 0,55–0,9 s a ogni rotazione di nota);
- **due interruttori indipendenti** nel pannello audio: *Suoni dell'interfaccia* spegne solo transizioni, clic, hover e notifiche sonore (drone, Laboratorio e «Prova suono» restano attivi), *Drone di fondo* spegne solo il drone wavetable (i suoni dell'interfaccia restano attivi). Il pulsante audio nella barra resta il master on/off di tutto;
- **scale**: a ogni cambio pagina il drone sceglie una nuova scala a caso tra 16 scale (ionica, dorica, frigia, lidia, misolidia, eolia, locria, pentatoniche maggiore/minore, blues, esatonica, minore armonica/melodica, diminuita, hirajoshi, miyako-bushi). Dalle impostazioni si può forzare una singola scala (default: *Random*);
- **suoni dell'interfaccia in sintesi FM**: carrier + due modulatori con indici alti e rapporti non interi (timbri bellici/metallici con attacco brillante e coda morbida); niente sinusoidi pure; sul profilo mobile il secondo modulatore è omesso per alleggerire i picchi di CPU;
- **filtro master** in alto a destra: passa-basso, passa-alto o passa-banda con taglio regolabile (80 Hz–16 kHz) e risonanza, applicato a drone e transizioni (non agli esperimenti del Laboratorio);
- **mixer** nel pannello audio: livelli separati per drone e generatore di battimenti binaurali (due toni puri separati L/R, frequenza del battito regolabile 1–14 Hz); i battimenti si percepiscono solo in cuffia;
- **effetti** (sezione dedicata del pannello audio, mandata post-filtro su drone, transizioni e suoni dell'interfaccia, non sugli esperimenti del Laboratorio): bit crush leggero (quantizzazione a 7 bit del solo drone), **riverbero plate** (risposta all'impulso densa e luminosa generata al volo, con coda che si scurisce; rete di ritardi sul profilo mobile) e **delay tape** (due testine a 0,88× e 1,18× del tempo scelto tra 120 e 750 ms, ripetizioni passate in un passa-basso con saturazione morbida e feedback, più wow lento e flutter rapido sul tempo di ritardo). Al cambio del tempo (cursore «Tempo tape») il ritardo fa scivolare le testine con una rampa lineare a velocità limitata (0,5 s/s), come un nastro che cambia passo: nessun salto del puntatore di lettura, quindi nessun click, al massimo un breve glissando di intonazione mentre si trascina il cursore;
- **modulazione** (sezione dedicata del pannello audio): due LFO, ciascuno commutabile tra **sinusoidale** e **sample & hold** (valori casuali a gradini), con velocità 0,05–12 Hz e profondità 0–100%. Il **LFO 1** sposta il taglio del filtro in ottave (±3 ottave al 100%), il **LFO 2** modula l'amplificazione di drone, transizioni e suoni dell'interfaccia (tremolo, tra `1 − profondità` e 1); esperimenti del Laboratorio esclusi;
- riverbero sintetico per i suoni FM, compressione di sicurezza, limiti di guadagno; le animazioni CSS rispettano `prefers-reduced-motion`;
- **profilo leggero per dispositivi mobili** (rilevati da user agent o touch su Mac), pensato per azzerare i glitch da CPU:
  - il motore gira a **24 kHz** (il browser ricampiona in uscita), dimezzando il lavoro di oscillatori, filtri, delay e riverberi; la banda utile arriva a 12 kHz, più che sufficiente per altoparlanti e cuffie dei telefoni; se il browser rifiuta la frequenza si usa quella nativa;
  - `latencyHint: 0.4` (400 ms richiesti, per un buffer audio molto più ampio; ripiego su `"playback"` se il browser non accetta il valore numerico);
  - riverberi **algoritmici** (piccole reti di linee di ritardo con feedback e smorzamento) al posto delle convoluzioni FFT, sia per il plate sia per il riverbero dei suoni UI;
  - drone wavetable con morph e deriva condivisi tra le tre voci (9 nodi invece di 13), LFO sample & hold creato solo quando serve, FM dell'interfaccia a un solo modulatore, niente oversampling su bit crush e saturazione del delay, buffer di rumore da 1,2 s;
  - salvataggio delle impostazioni dilazionato durante il trascinamento degli slider, aggiornamenti del filtro mirati, niente suono di hover sui touch (dove il mouseover è sintetico);
  - l'audio si sospende quando la pagina è nascosta e riprende al ritorno o al primo tocco; il drone non ruota mentre la pagina è nascosta;
  - nel pannello audio compare una riga «Profilo audio: mobile leggero · 24 kHz · buffer ampio» (o «completo» su desktop) per verificare il profilo attivo;
- API di basso livello usata dagli esperimenti del Laboratorio (`ctx`, `labIn`, `panNode`, `noiseBuffer`, `now`, `ui`, oltre a `setLfo`, `setPlateLevel`, `setDelayLevel`, `setDelayTime`, `setUiSounds`, `lite`).
- **bus pulito del Laboratorio**: l'uscita degli esperimenti entra in `labIn` e va dritta all'uscita (`labIn → labGain → destinazione`), senza passare dalla catena di drone, filtro master, LFO, riverbero plate, delay tape o bit crush: mascheramento, battimenti e soglie restano quelli che gli esperimenti vogliono dimostrare. Segue soltanto il volume generale (con la stessa rampa del master) e l'accensione dell'audio; il drone di fondo continua per conto suo.

Il Laboratorio offre 9 esperimenti dimostrativi (battimenti e rugosità, scala di Shepard, glissando di Shepard-Risset, mascheramento, localizzazione binaurale, ecc.). Sono dimostrazioni didattiche non calibrate in dB HL: **non sono test clinici** e non diagnosticano nulla.

---

## Privacy e dati locali

Nessun dato personale viene raccolto o inviato. Le richieste alle fonti pubbliche (OpenAlex, Europe PMC, feed RSS) le fa normalmente **GitHub Actions** durante l'aggiornamento orario; il browser scarica solo i file statici del sito. Solo se lo snapshot manca o è più vecchio di 24 ore il browser interroga direttamente OpenAlex ed Europe PMC (e i feed RSS se attivati). Nel `localStorage` del browser vengono salvati solo:

| Chiave | Contenuto |
|---|---|
| `auris.news.cache.v3` | cache delle notizie (voci + stato delle fonti) |
| `auris.settings.v1` | impostazioni (audio, volume, drone di fondo, suoni dell'interfaccia, mixer, effetti, LFO, scala, filtro, feed RSS) |
| `auris.progress.v1` | progressi di studio, segnalibri, voci salvate |
| `auris.checklist.v1` | spunte della checklist del Metodo |

Per azzerare tutto basta cancellare i dati del sito dalle impostazioni del browser.

---

## Limiti noti

- **Triage automatico, non certificazione di verità.** Un punteggio alto indica una fonte tracciabile e peer-reviewed, non conclusioni corrette.
- **Filtro di pertinenza euristico** (vedi sopra): possibile escludere studi legittimi o includere lavori di confine.
- **Metadati incompleti o errati** nelle banche dati: abstract mancanti, nomi rivista non standard, ritiri non tempestivi, date di copertina.
- **OpenAlex senza chiave API** ha un budget giornaliero legato all'IP di chi lo interroga (il runner di GitHub Actions, oppure il visitatore nel fallback live): se esaurito (HTTP 429 con attesa lunga) lo snapshot contiene comunque Europe PMC e i feed RSS, e l'avviso indica il motivo. Il gestore della repository può impostare il secret `OPENALEX_API_KEY`.
- **Snapshot orario**: dipende da GitHub Actions. I workflow schedulati possono ritardare di alcuni minuti e GitHub li sospende dopo 60 giorni senza attività nella repository; in tal caso, dopo 24 ore, il sito passa alle richieste live dal browser.
- **Feed RSS divulgativi**: letti dal server durante l'aggiornamento (niente proxy); un feed irraggiungibile viene segnalato nel dettaglio delle fonti e non incide sulla parte scientifica.
- **Nessuna analisi del full text**, dei dati grezzi o replica. Abstract troncati a 1500 caratteri (1200 in cache).
- **Filtro peer-reviewed** basato sul tipo di pubblicazione dichiarato dalla banca dati.
- **Nessun consiglio medico**: per problemi di udito rivolgersi a un medico ORL o a un audiologo.

---

## Modificare il sito online (senza Git)

Il sito live è pubblicato da GitHub Pages a partire dal branch `main` della repository pubblica.

1. Apri https://github.com/federicobera06-del/auris
2. Apri il file da cambiare (es. `index.html`, `css/style.css`, un `js/data-*.js`) e clicca l'icona a matita (**Edit this file**).
3. Clicca **Commit changes** direttamente su `main`: GitHub Pages ricostruisce e pubblica in circa 30–90 secondi.

Per controllare l'aggiornamento orario: scheda **Actions** → *Aggiorna notizie* → *Run workflow*. `js/news-feed.js` viene riscritto dal bot a ogni esecuzione: non modificarlo a mano. Se lavori anche in locale, fai `git pull` prima di modificare, perché le modifiche online non arrivano da sole nella copia locale.

---

## Aggiornare i dati e i testi

Tutti i contenuti statici sono in `js/data-*.js`: si modificano direttamente come oggetti/array JavaScript (nessun rebuild).

- **Glossario e miti:** `data-glossary.js` (`AURIS.glossary`, `AURIS.myths`).
- **Storia:** `data-history.js` (`AURIS.timeline`, `AURIS.history`, `AURIS.people`).
- **Biblioteca:** `data-library.js` (`AURIS.books`, `papers`, `artists`, `videos`, `videoQueries`, `curriculum`, `newsSources`).
- **Metodo:** `data-method.js` (`AURIS.method`: gerarchia, lettura, bandiere, checklist, punteggi, `aggregator.how/limits`, FAQ).
- **Query e filtri delle notizie:** costanti in testa a `news.js` (`OA_QUERIES`, `EPMC_QUERY`, `RSS_FEEDS`, `CORE_JOURNALS`, `BLOCK_PATTERNS`, `ANCHORS`, `KW_ANCHOR`, `MIN_REL_SUM`, `ANCHOR_BONUS`). Dopo modifiche al filtro o alle query conviene cambiare `CACHE_KEY` (es. `v4`) per invalidare le cache vecchie nei browser e avviare a mano il workflow per rigenerare lo snapshot.
- **Feed delle notizie:** `scripts/update-news.js` (Node 20, nessuna dipendenza: usa `fetch` nativo) può essere eseguito anche in locale con `node scripts/update-news.js` per provarlo prima del push; riscrive `js/news-feed.js`.
- **Nuove àncore:** aggiungere a `ANCHORS` espressioni specifiche (evitando parole generiche); se il contesto è ambiguo usare `{ re, ctx }` o `{ re, not }`.

### Verifica manuale consigliata dopo una modifica

1. Aprire `index.html` e controllare la console (nessun errore).
2. Visitare tutte le 8 sezioni (Atlante, Notizie, Storia, Artisti, Biblioteca, Laboratorio, Glossario, Metodo) da desktop e mobile.
3. In Notizie: aggiornamento, ricerca, filtri, dettaglio, salvataggio, dettaglio delle fonti.
4. In Laboratorio: avviare almeno un esperimento e verificare il suono.
5. Con la rete disattivata: contenuti statici e Laboratorio devono funzionare; Notizie mostra cache o voci di riferimento.
6. Dopo una modifica alle notizie: lanciare a mano il workflow *Aggiorna notizie*, controllare nel log di `update-news.js` lo stato di OpenAlex, Europe PMC e RSS e verificare sul sito live data di aggiornamento, numero di voci e avvisi.

I test end-to-end usati in sviluppo (Chrome headless via CDP: logica del mock `fetch`, regressione del filtro su un corpus di titoli/abstract, UI, overflow mobile) sono strumenti esterni alla cartella del sito e non sono necessari per l'uso.

---

## Note scientifiche

I contenuti seguono la letteratura consolidata di psicoacustica (psicofisica, meccanica cocleare, mascheramento, organizzazione uditiva, percezione musicale, audiologia di base) e citano fonti verificabili. Le affermazioni forti senza supporto (frequenze «terapeutiche», guarigioni, DNA) sono trattate nella sezione Miti e nel Metodo. Il sito è uno strumento didattico: non sostituisce un corso, un medico, un audiologo o la lettura dei lavori originali.
