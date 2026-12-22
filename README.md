# AURIS — Atlante di psicoacustica

Sito web **statico** in italiano dedicato alla psicoacustica e alla percezione uditiva: storia come libro illustrato, artisti del suono, biblioteca di testi liberi, laboratorio audio interattivo, glossario, metodo critico e un aggregatore di notizie scientifiche aggiornato a ogni apertura.

Nessun build step, nessuna dipendenza, nessun account, nessun cookie e nessun tracciamento: solo file HTML, CSS e JavaScript.

**Sito online:** https://federicobera06-del.github.io/auris/ · **Repository:** https://github.com/federicobera06-del/auris

---

## Apertura

- **Da disco (offline):** apri `index.html` in un browser moderno (Chrome, Edge, Firefox). Tutti i contenuti didattici e il Laboratorio funzionano da `file://`; senza rete le Notizie mostrano l'ultima cache disponibile o alcune voci di riferimento verificate.
- **Da server statico (opzionale):** servi la cartella con qualunque server HTTP (es. `python -m http.server` o l'estensione Live Server di VS Code) e apri `http://localhost:8000`.
- **Audio:** il motore Web Audio parte al primo gesto dell'utente (un clic o un tasto). Tutto è sintetizzato in tempo reale: nessun file audio esterno.

## Struttura del progetto

```
auris/
├─ index.html            guscio della pagina, barra superiore, palette, pannello audio
├─ css/style.css         tema scuro, componenti, animazioni, responsive
└─ js/
   ├─ boot.js            avvio
   ├─ core.js            router hash (#/…), impostazioni, progressi, palette (Ctrl/⌘+K o /), toast
   ├─ views-shared.js    helper condivisi + stato del motore notizie (cache, sottoscrizioni)
   ├─ views-home.js      pagina Atlante
   ├─ views-news.js      pagina Notizie (filtri, schede, dettaglio in modale, fonti)
   ├─ views-storia.js    Storia (libro a capitoli)
   ├─ views-artisti.js   Artisti del suono
   ├─ views-biblioteca.js Biblioteca, video dimostrativi, percorso di studio
   ├─ views-laboratorio.js Laboratorio audio
   ├─ views-glossario.js Glossario e miti
   ├─ views-metodo.js    Metodo scientifico, checklist, punteggi, aggregatore, FAQ
   ├─ news.js            aggregatore client-side (OpenAlex, Europe PMC, RSS)
   ├─ audio.js           motore Web Audio (sonorizzazione transizioni, tappeto, API per il Laboratorio)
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

Il motore è in `js/news.js` ed è interamente client-side.

### Fonti

1. **OpenAlex** (indice aperto di letteratura scientifica): 12 ricerche tematiche applicate al solo titolo e abstract (`filter=title_and_abstract.search:<q>`), formula breve in AND:
   `psychoacoustics`, `auditory perception`, `pitch perception`, `loudness perception`, `binaural hearing`, `sound localization`, `auditory streaming`, `auditory masking`, `consonance dissonance`, `otoacoustic emissions`, `music perception`, `music cognition`.
   Finestra: ultimi 400 giorni; esclusi alla fonte i lavori ritirati (`is_retracted:false`); 15 risultati per query; `mailto` identificativo per la cortesia d'uso.
2. **Europe PMC** (letteratura biomedica e preprint): 1 ricerca con 20 clausole `TITLE_ABS:"…"` (solo titolo e abstract), combinate in OR, con la stessa finestra temporale.
3. **Feed RSS divulgativi** (opzionali, attivabili dalle impostazioni): ScienceDaily Perception, ScienceDaily Acoustics, Acoustics.org (ASA), Nature News, letti attraverso un proxy pubblico (`api.allorigins.win`).

I risultati delle banche dati vengono pubblicati appena arrivano (aggiornamento progressivo); i feed RSS non bloccano la vista.

### Coda OpenAlex, errori e HTTP 429

- Le query OpenAlex passano da una coda con **3 richieste in parallelo**.
- Dopo un **HTTP 429** la query viene ritentata **una sola volta**, e solo se l'attesa suggerita da `Retry-After` o `X-RateLimit-Reset` è **≤ 45 secondi** (attesa minima 1,4 s). Se l'attesa è più lunga (budget giornaliero anonimo esaurito) non si ritenta: la coda si ferma, le query successive sono marcate come «non inviate» con l'attesa stimata (es. «riprova tra circa 23 ore») e l'avviso di aggiornamento parziale indica il motivo.
- Se mancano risultati dalle banche dati (OpenAlex/Europe PMC) compare un avviso ben visibile sopra l'elenco; gli errori dei soli feed RSS sono segnalati nel dettaglio delle fonti e nel chip.
- Se la rete manca del tutto e non c'è cache, vengono mostrate 3 voci reali di riferimento (marcate come tali, non notizie fresche).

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
- «Aggiorna ora» forza una nuova interrogazione. Se la cache è scaduta viene mostrata subito l'ultima copia e aggiornata in background.
- I filtri predefiniti della vista Notizie mostrano solo peer-reviewed; ricerca, periodo, fascia, open access e salvati sono combinabili.

---

## Audio e Laboratorio

`js/audio.js` usa la Web Audio API senza campioni esterni:

- **sonorizzazione delle transizioni**: ogni sezione ha una nota-radice e un breve motivo sintetizzato quando si cambia vista, si apre un elemento o si usa la palette; i suoni sono brevi e a volume contenuto;
- riverbero sintetico, compressione di sicurezza, limiti di guadagno; le animazioni CSS rispettano `prefers-reduced-motion`;
- **tappeto sonoro** opzionale (drone) e interruttore audio nella barra superiore;
- API di basso livello (`voice`, `noise`, `ctx`) usata dagli esperimenti del Laboratorio.

Il Laboratorio offre 9 esperimenti dimostrativi (battimenti e rugosità, scala di Shepard, glissando di Shepard-Risset, mascheramento, localizzazione binaurale, ecc.). Sono dimostrazioni didattiche non calibrate in dB HL: **non sono test clinici** e non diagnosticano nulla.

---

## Privacy e dati locali

Nessun dato lascia il dispositivo tranne le richieste alle fonti pubbliche (OpenAlex, Europe PMC, proxy RSS). Nel `localStorage` del browser vengono salvati solo:

| Chiave | Contenuto |
|---|---|
| `auris.news.cache.v3` | cache delle notizie (voci + stato delle fonti) |
| `auris.settings.v1` | impostazioni (audio, volume, tappeto sonoro, feed RSS) |
| `auris.progress.v1` | progressi di studio, segnalibri, voci salvate |
| `auris.checklist.v1` | spunte della checklist del Metodo |

Per azzerare tutto basta cancellare i dati del sito dalle impostazioni del browser.

---

## Limiti noti

- **Triage automatico, non certificazione di verità.** Un punteggio alto indica una fonte tracciabile e peer-reviewed, non conclusioni corrette.
- **Filtro di pertinenza euristico** (vedi sopra): possibile escludere studi legittimi o includere lavori di confine.
- **Metadati incompleti o errati** nelle banche dati: abstract mancanti, nomi rivista non standard, ritiri non tempestivi, date di copertina.
- **OpenAlex senza chiave API** ha un budget giornaliero limitato: se esaurito (HTTP 429 con attesa lunga) arrivano solo le voci di Europe PMC finché il budget non si azzera o si cambia rete. L'attesa è indicata nell'avviso.
- **Proxy RSS pubblico** (`api.allorigins.win`): può andare in timeout o essere bloccato; i feed divulgativi sono opzionali e non incidono sulla parte scientifica.
- **Nessuna analisi del full text**, dei dati grezzi o replica. Abstract troncati a 1500 caratteri (1200 in cache).
- **Filtro peer-reviewed** basato sul tipo di pubblicazione dichiarato dalla banca dati.
- **Nessun consiglio medico**: per problemi di udito rivolgersi a un medico ORL o a un audiologo.

---

## Aggiornare i dati e i testi

Tutti i contenuti statici sono in `js/data-*.js`: si modificano direttamente come oggetti/array JavaScript (nessun rebuild).

- **Glossario e miti:** `data-glossary.js` (`AURIS.glossary`, `AURIS.myths`).
- **Storia:** `data-history.js` (`AURIS.timeline`, `AURIS.history`, `AURIS.people`).
- **Biblioteca:** `data-library.js` (`AURIS.books`, `papers`, `artists`, `videos`, `videoQueries`, `curriculum`, `newsSources`).
- **Metodo:** `data-method.js` (`AURIS.method`: gerarchia, lettura, bandiere, checklist, punteggi, `aggregator.how/limits`, FAQ).
- **Query e filtri delle notizie:** costanti in testa a `news.js` (`OA_QUERIES`, `EPMC_QUERY`, `RSS_FEEDS`, `CORE_JOURNALS`, `BLOCK_PATTERNS`, `ANCHORS`, `KW_ANCHOR`, `MIN_REL_SUM`, `ANCHOR_BONUS`). Dopo modifiche al filtro o alle query conviene cambiare `CACHE_KEY` (es. `v4`) per invalidare le cache vecchie nei browser.
- **Nuove àncore:** aggiungere a `ANCHORS` espressioni specifiche (evitando parole generiche); se il contesto è ambiguo usare `{ re, ctx }` o `{ re, not }`.

### Verifica manuale consigliata dopo una modifica

1. Aprire `index.html` e controllare la console (nessun errore).
2. Visitare tutte le 8 sezioni (Atlante, Notizie, Storia, Artisti, Biblioteca, Laboratorio, Glossario, Metodo) da desktop e mobile.
3. In Notizie: aggiornamento, ricerca, filtri, dettaglio, salvataggio, dettaglio delle fonti.
4. In Laboratorio: avviare almeno un esperimento e verificare il suono.
5. Con la rete disattivata: contenuti statici e Laboratorio devono funzionare; Notizie mostra cache o voci di riferimento.

I test end-to-end usati in sviluppo (Chrome headless via CDP: logica del mock `fetch`, regressione del filtro su un corpus di titoli/abstract, UI, overflow mobile) sono strumenti esterni alla cartella del sito e non sono necessari per l'uso.

---

## Note scientifiche

I contenuti seguono la letteratura consolidata di psicoacustica (psicofisica, meccanica cocleare, mascheramento, organizzazione uditiva, percezione musicale, audiologia di base) e citano fonti verificabili. Le affermazioni forti senza supporto (frequenze «terapeutiche», guarigioni, DNA) sono trattate nella sezione Miti e nel Metodo. Il sito è uno strumento didattico: non sostituisce un corso, un medico, un audiologo o la lettura dei lavori originali.
