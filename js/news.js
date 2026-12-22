/* AURIS — news.js
 * Aggregatore client-side di letteratura scientifica su psicoacustica e udito.
 * Fonti: OpenAlex (indice aperto) + Europe PMC (biomedicina) + RSS divulgativi opzionali.
 * Ogni voce viene deduplicata, filtrata per pertinenza e valutata con regole ESPLICITE
 * (vedi AURIS.method.scoreExplained / aggregator). Non è un certificatore di verità:
 * è un triage automatico e trasparente.
 */
window.AurisNews = (function () {
  "use strict";

  var DAY = 86400000;
  var CACHE_KEY = "auris.news.cache.v3";
  var TTL = 20 * 60 * 1000;
  var MAX_ITEMS = 140;
  var WINDOW_DAYS = 400;
  var MAILTO = "auris-atlas@example.org";

  var OA_URL = "https://api.openalex.org/works";
  var EPMC_URL = "https://www.ebi.ac.uk/europepmc/webservices/rest/search";

  /* Query OpenAlex su titolo e abstract (title_and_abstract.search: i termini
     sono in AND, quindi si usano formule brevi e precise). */
  var OA_QUERIES = [
    "psychoacoustics",
    "auditory perception",
    "pitch perception",
    "loudness perception",
    "binaural hearing",
    "sound localization",
    "auditory streaming",
    "auditory masking",
    "consonance dissonance",
    "otoacoustic emissions",
    "music perception",
    "music cognition"
  ];

  /* Europe PMC: solo titolo e abstract (TITLE_ABS), altrimenti il motore cerca
     anche nel testo integrale degli articoli open access e restituisce voci
     che citano una parola tematica di passaggio. */
  var EPMC_QUERY = '(' + [
    'TITLE_ABS:"psychoacoustic"', 'TITLE_ABS:"psychoacoustics"',
    'TITLE_ABS:"auditory perception"', 'TITLE_ABS:"pitch perception"', 'TITLE_ABS:"loudness perception"',
    'TITLE_ABS:"binaural hearing"', 'TITLE_ABS:"sound localization"', 'TITLE_ABS:"spatial hearing"',
    'TITLE_ABS:"auditory scene analysis"', 'TITLE_ABS:"auditory streaming"', 'TITLE_ABS:"auditory masking"',
    'TITLE_ABS:"auditory filters"', 'TITLE_ABS:"cochlear mechanics"', 'TITLE_ABS:"otoacoustic"',
    'TITLE_ABS:"music perception"', 'TITLE_ABS:"music cognition"', 'TITLE_ABS:"musical training"', 'TITLE_ABS:"musical expectation"',
    '(TITLE_ABS:"consonance" AND TITLE_ABS:"music")', '(TITLE_ABS:"dissonance" AND TITLE_ABS:"music")'
  ].join(' OR ') + ')';

  var RSS_FEEDS = [
    { name: "ScienceDaily · Perception", url: "https://www.sciencedaily.com/rss/mind_brain/perception.xml" },
    { name: "ScienceDaily · Acoustics", url: "https://www.sciencedaily.com/rss/matter_energy/acoustics.xml" },
    { name: "Acoustics.org (ASA)", url: "https://acoustics.org/feed/" },
    { name: "Nature · News", url: "https://www.nature.com/nature.rss" }
  ];

  var DEFAULT_PROXY = "https://api.allorigins.win/raw?url=";

  /* Riviste di riferimento del campo (sottostringhe normalizzate). Euristica dichiarata. */
  var CORE_JOURNALS = [
    "journal of the acoustical society of america", "jasa express letters", "hearing research",
    "journal of the association for research in otolaryngology", "jaro", "trends in hearing",
    "ear and hearing", "international journal of audiology", "acta acustica", "applied acoustics",
    "journal of new music research", "music perception", "psychology of music", "musicae scientiae",
    "journal of cognitive neuroscience", "neuroimage", "human brain mapping", "cerebral cortex",
    "brain and language", "cognition", "journal of neuroscience", "nature neuroscience",
    "nature communications", "proceedings of the national academy of sciences", "pnas", "elife",
    "trends in cognitive sciences", "trends in neurosciences", "nature human behaviour",
    "nature reviews neuroscience", "plos biology", "current biology", "neuron",
    "journal of experimental psychology: human perception and performance",
    "attention, perception, & psychophysics", "perception", "audiology and neurotology",
    "speech communication", "computer speech & language", "ieee/acm transactions on audio, speech, and language processing",
    "ieee transactions on audio, speech, and language processing", "journal of the royal society interface",
    "frontiers in neuroscience", "frontiers in psychology", "scientific reports", "plos one",
    "royal society open science", "brain", "cortex", "neuropsychologia", "psychological bulletin",
    "psychological review", "annual review of psychology", "journal of the audio engineering society",
    "acm transactions on applied perception", "hearing research", "auditory perception & cognition",
    "journal of the acoustical society of america express letters", "jasa express letters"
  ];

  /* Affermazioni pseudoscientifiche forti: la voce viene ESCLUSA se titolo/abstract le contiene. */
  var BLOCK_PATTERNS = [
    /(432|528)\s*hz/i,
    /solfeggio/i,
    /\bmiracle\s+(frequency|sound|tone)/i,
    /frequenz[ae]\s+(miracolos|magic|divin)/i,
    /(guar(?:isce|igione|ire)|cura(?:re)?|heal(?:s|ing)?|cure[sd]?)\s+(?:con|by|with|through|tramite|attraverso)?\s*(?:il\s+|la\s+|the\s+)?(?:suono|sound|music|musica|frequenz)/i,
    /(dna\s+(?:repair|riparazione|activation)|ripara(?:re)?\s+il\s+dna)/i,
    /\bwater memory\b|memoria dell'acqua/i,
    /\bbrown note\b/i,
    /\bquantum\s+(healing|sound|cure)/i,
    /(cancro|tumore|cancer)\s+(guar|curat|cure)/i
  ];
  var BLOCK_CONTEXT = /(432|528)\s*hz|solfeggio/i;

  /* Titoli sensazionalistici / da bufala (usati soprattutto per i feed RSS). */
  var SENSATIONAL = /(miracle|miracol|breakthrough|svolta epocale|secret|segreto|shocking|sconvolt|you won't believe|non crederai|guar(?:isce|igione)|cure[sd]?\b|heal(?:s|ing)?\b|ripara|dna\b|quantum|quantistic|432\s*hz|528\s*hz|solfeggio|superbrain|potenzia il cervello|unlock your brain|mozart effect|effetto mozart|binaural beats (boost|improve)|telepath|mind[- ]reading|detox)/i;

  /* Pertinenza tematica: [regex, peso]. */
  var KEYWORDS = [
    [/psychoacoust\w*/g, 8],
    [/auditory perception/g, 5],
    [/pitch (perception|discrimination|coding|matching|strength|shift)/g, 5],
    [/\bpitch\b/g, 1.6],
    [/\bloudness\b/g, 4],
    [/\bmasking\b/g, 4],
    [/critical band\w*/g, 5],
    [/\bconsonance\b/g, 5],
    [/\bdissonance\b/g, 5],
    [/\broughness\b/g, 3],
    [/\bbinaural\b/g, 4],
    [/spatial hearing/g, 5],
    [/sound locali[sz]ation/g, 5],
    [/auditory scene/g, 6],
    [/(stream|streaming) (segregation|analysis)/g, 5],
    [/cocktail party/g, 4],
    [/\botoacoustic\b/g, 5],
    [/cochlear\b/g, 2.5],
    [/basilar membrane/g, 4],
    [/missing fundamental/g, 6],
    [/virt?ual pitch/g, 6],
    [/\btimbre\b/g, 4],
    [/\bharmonic\w*\b/g, 1.6],
    [/equal[- ]loudness|isoph?onic/g, 4],
    [/\bhearing\b/g, 1.4],
    [/\bauditory\b/g, 2.4],
    [/\baudition\b/g, 3],
    [/music(al)? (perception|cognition|emotion|expectation|training)/g, 4],
    [/\bmusic\b/g, 1.2],
    [/hearing loss/g, 1.6],
    [/\btinnitus\b/g, 2],
    [/cochlear implant/g, 2],
    [/speech perception/g, 2.5],
    [/sound quality/g, 2],
    [/\bsonification\b/g, 4],
    [/auditory (cortex|nerve|filter|stream|threshold|brainstem|evoked|system|processing)/g, 3],
    [/frequency discrimination/g, 4],
    [/intensity discrimination/g, 4],
    [/temporal (integration|resolution|envelope|processing)/g, 3],
    [/psychophysic\w*/g, 2],
    [/signal detection/g, 2],
    [/just noticeable/g, 4],
    [/head[- ]related transfer|\bhrtf\b/g, 5],
    [/ambisonic\w*/g, 3],
    [/frequency[- ]following response/g, 3],
    [/spectral (ripple|contrast|resolution)/g, 3],
    [/gap detection/g, 4],
    [/precedence effect|haas effect/g, 4],
    [/auditory (attention|memory|imagery)/g, 3],
    [/musical (expectation|training|expertise|emotion)/g, 3],
    [/\bperception\b/g, 1.2]
  ];

  /* ------------------------------------------------- àncore di pertinenza
     I termini generici («perception», «music», «pitch», «hearing», «sound»)
     compaiono anche in ambiti lontani dalla psicoacustica: udienze legali,
     percezione sociale, pitch aziendale, mascheramento dei dati, ecc.
     Per questo l'ingresso nell'elenco richiede ALMENO UN'ÀNCORA FORTE in
     titolo/abstract (o nelle parole chiave, solo se non ambigue). Le ancore
     con «ctx» valgono solo se nel testo compare anche una parola di dominio. */
  var AUDIO_CTX = /\b(auditory|hearing|sound|sounds|listeners?|tones?|pitch|loudness|acoustic\w*|music\w*|musical\w*|speech|ear|ears)\b/;

  var ANCHORS = [
    /* Campo dichiarato, meccanica cocleare, cellule ciliate */
    /\bpsychoacoust\w*/,
    /\botoacoustic\w*/,
    /\bbasilar membrane\b/,
    /\borgan of corti\b/,
    /\bcochlear (mechanic\w*|model\w*|nonlinear\w*|dynamic\w*|tonotop\w*|filter\w*|tuning|microphonic\w*|potential\w*|amplif\w*|response\w*|sensitivity|transduc\w*|synaptopathy|function|damage|protection|preservation|restoration)\b/,
    /\bcochlear nucleus\b/,
    /\b(inner|outer|cochlear|auditory) hair cells?\b/,
    /\bcochlear implant\w*/,

    /* Sistema uditivo e processi uditivi */
    /\bauditory (perception|perceptual|processing|processes|cortex|cortical|nerve|brainstem|evoked|responses?|threshold|thresholds|sensitivity|filter|filters|filtering|scene|scenes|stream|streams|streaming|segregation|grouping|attention|memory|imagery|feedback|receptor|receptors|neuron|neurons|neural|pathway|pathways|plasticity|training|rehabilitation|prosthe\w*|implant\w*|discrimination|locali[sz]ation|masking|object|objects|salience|gating|continuity|restoration|mismatch|startle|oddball|stimulus|stimuli|stimulation|task|tasks|system|acuity|degradation|distortion|distortions|aging|ageing|development|experience|expertise|learning|recognition|comprehension|awareness)\b/,
    /\bauditory (temporal|spectral|spatial|binaural|central|peripheral|cortical|subcortical|complex|sequential) (processing|perception|acuity|resolution|sensitivity|threshold|thresholds|function|abilities|tasks?)\b/,
    /\bauditory event[- ]related\b/,
    /\bauditory neuropathy\b/,

    /* Soglie, discriminazione, psicofisica (con contesto uditivo) */
    /\b(hearing|auditory|absolute|masked|pitch|loudness|sound|tone) thresholds?\b/,
    { re: /\b(frequency|intensity|duration|gap|modulation|amplitude[- ]modulation|frequency[- ]modulation) (discrimination|detection|limen)\b/, ctx: AUDIO_CTX },
    { re: /\b(just[- ]noticeable difference\w*|jnds?|difference limen|psychophysic\w*|method of (constant stimuli|limits|adjustment))\b/, ctx: AUDIO_CTX },
    { re: /\b(temporal|spectral|frequency) (resolution|selectivity|acuity)\b/, ctx: AUDIO_CTX },

    /* Altezza, intensità, timbro, consonanza */
    /\bpitch (perception|discrimination|matching|strength|shift|height|chroma|class|constancy|processing|encoding|representation|memory|tracking|salience|probe|pattern|patterns|percept|judg\w*|comparison|comparisons|identification|threshold|thresholds|difference|differences|limen|relation\w*|induction|aftereffect|staining|accuracy|acuity|bias|estimation|mismatch|drift|circularity|direction|reversal|contrast|context|effects?|cues?|information|selectivity|selective|attraction|shifts?|changes?|variation|variability)\b/,
    /\b(perceived|virtual|missing fundamental|residue|absolute|relative|musical|tonal|harmonic|spectral|melodic|fundamental) pitch\b/,
    /\bmissing fundamental\b/,
    /\bpitch (of|in) (a |the )?(sound|sounds|tone|tones|complex|complexes|music|musical|speech|harmonic)/,
    /\bpitch (helix|chroma)\b/,
    /\bloudness\b/,
    { re: /\b(consonance|dissonance|dissonant)\b/, ctx: /\b(music\w*|musical\w*|chords?|harmon\w*|tonal\w*|intervals?|listeners?|sounds?|timbre|timbral|audio|acoustic\w*|melod\w*|tuning|intonation|consonant)\b/, not: /\bcognitive dissonance\b/ },
    { re: /\broughness\b/, ctx: /\b(sounds?|acoustic\w*|auditory|percept\w*|music\w*|musical\w*|chords?|harmon\w*|timbre|timbral|listeners?|psychoacoustic\w*|vocal)\b/ },
    /\btimbre\b|\btimbral\b/,
    { re: /\b(harmonicity|inharmonicity)\b/, ctx: AUDIO_CTX },

    /* Mascheramento, filtri uditivi, organizzazione dei suoni */
    { re: /\bmasking\b/, ctx: /\b(auditory|hearing|sound|sounds|listeners?|tones?|noise|speech|pitch|loudness|acoustic\w*|music\w*|psychoacoustic\w*)\b/ },
    /\b(auditory|simultaneous|forward|backward|informational|energetic|frequency|spectral|temporal|spatial|binaural|contralateral|ipsilateral|tonal|noise|notched|comodulation|central|peripheral|remote) masking\b/,
    /\bmasking (release|level difference|patterns?|effects?|functions?|thresholds?|tuning|protection|experiments?|differences?)\b/,
    /\brelease from masking\b/,
    /\bspeech[- ]in[- ]noise\b/,
    /\bspeech in (noise|babble|competition)\b/,
    /\blistening in noise\b/,
    /\bnoise[- ]mask(ed|ing)\b/,
    /\btone[- ]in[- ]noise\b/,
    /\bcritical bands?\b/,
    /\bauditory filters?\b/,
    /\bfrequency selectivity\b/,
    /\bexcitation patterns?\b/,
    /\bpsychophysical tuning curves?\b/,
    /\bequivalent rectangular bandwidth\b/,
    /\bnotched noise\b/,
    /\bauditory scene analysis\b/,
    /\bauditory streaming\b/,
    /\bstream segregation\b/,
    /\bauditory grouping\b/,
    /\bauditory (object|objects|stream|streams)\b/,
    /\bcocktail party (effect|problem|phenomenon)\b/,
    /\bauditory continuity\b/,
    /\bcontinuity illusion\b/,
    /\bphonemic restoration\b/,
    /\bauditory salience\b/,

    /* Spazio e binauralità */
    /\bbinaural\w*/,
    /\bspatial hearing\b/,
    /\bspatial release from masking\b/,
    /\bspatial unmasking\b/,
    /\bsound[- ]?locali[sz]ation\b/,
    /\bauditory locali[sz]ation\b/,
    /\blocali[sz]ation of sounds?\b/,
    /\bsound[- ]source locali[sz]ation\b/,
    /\bsound[- ]source location\b/,
    /\bsound location\b/,
    /\bminimum audible angle\b/,
    /\bprecedence effect\b/,
    /\bhaas effect\b/,
    /\bfranssen effect\b/,
    /\bhead[- ]related transfer functions?\b/,
    /\bhrtfs?\b/,
    /\binteraural (time|level|phase|coherence|differences?|cross[- ]correlation)\w*/,
    { re: /\b(distance perception|externalization|externalisation)\b/, ctx: AUDIO_CTX },

    /* Musica: percezione, cognizione, emozione */
    /\bmusic (perception|cognition|psychology|emotions?|expectations?|imagery|memory|preferences?|aesthetics?|aesthetic|neuroaesthetic\w*|reward|pleasure|training|expertise|sophistication|aptitude|abilities|syntax|tension|valence|arousal|induced|evoked|listening|engagement)\b/,
    /\bmusical (perception|cognition|emotions?|expectations?|training|expertise|sophistication|memory|imagery|pleasure|reward|chills|frisson|aesthetics?|neuroaesthetic\w*|preferences?|abilities|aptitude|experience|engagement|syntax|tension|valence|arousal|consonance|dissonance|expectancy|ambiguity|context|structure|form)\b/,
    /\bmusic[- ]induced (emotions?|chills|pleasure|reward|frisson|bliss|euphoria|states?)\b/,
    /\bemotion(al)? responses? to music\b/,
    /\bmusic (and|&) emotions?\b/,
    /\btonal (expectation|expectations|hierarchy|hierarchies|organization|context|function|ambiguity|tension|closure)\b/,
    /\b(harmonic|melodic|rhythmic) (expectations?|tension|syntax|processing)\b/,
    /\bbeat perception\b/,
    /\brhythm perception\b/,
    /\bmetrical? (perception|expectations?)\b/,
    /\bamusia\b/,
    { re: /\bgroove\b/, ctx: /\b(music\w*|musical\w*|rhythm\w*|listeners?|sensation|percept\w*|auditory|dance|movement)\b/ },

    /* Parlato (percezione uditiva del linguaggio) */
    /\bspeech perception\b/,
    /\bspeech (recognition|intelligibility|understanding|comprehension|identification) in (noise|babble|competition|complex|adverse)\b/,
    /\blistening effort\b/,
    /\bspeech (masking|unmasking)\b/,
    /\bvoice perception\b/,
    /\bphoneme (perception|restoration|boundaries)\b/,

    /* Elettrofisiologia uditiva */
    /\bfrequency[- ]following responses?\b/,
    /\bauditory brainstem responses?\b/,
    /\bauditory evoked (potentials?|fields?|responses?)\b/,
    /\bcortical auditory evoked\b/,
    /\bmismatch negativity\b/,
    /\bauditory steady[- ]state response\w*/,
    /\benvelope following responses?\b/,

    /* Scienza dell'udito e clinica uditiva di base */
    /\bhearing (loss|impairments?|aids?|thresholds?|sensitivity|rehabilitation|restoration|preservation|screening|acuity|difficulties|difficulty|problems?|handicap|protection|conservation|recovery)\b/,
    /\baudiogram\w*/,
    /\baudiometr\w*/,
    /\baudiolog\w*/,
    /\bpresbycus[ie]s\b/,
    /\btinnitus\b/,
    /\bhyperacusis\b/,
    /\bmisophonia\b/
  ];

  /* Parole chiave della banca dati che, da sole, bastano come àncora forte
     (le parole chiave OpenAlex sono etichette automatiche: si usano solo
     quelle non ambigue). */
  var KW_ANCHOR = /\b(psychoacoust\w*|otoacoustic\w*|auditory perception|pitch perception|loudness perception|binaural( hearing)?|sound locali[sz]ation|auditory (masking|streaming|scene analysis)|music(al)? (perception|cognition|psychology|emotion\w*|training)|speech perception|consonance|dissonance|cochlear implant\w*|hearing loss|timbre|psychophysics)\b/;

  /* ------------------------------------------------------------- utilità */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function isoDate(ms) { return new Date(ms).toISOString().slice(0, 10); }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function decodeEntities(s) {
    return String(s || "")
      .replace(/&#x([0-9a-f]+);/gi, function (m, h) { try { return String.fromCodePoint(parseInt(h, 16)); } catch (e) { return m; } })
      .replace(/&#(\d+);/g, function (m, d) { try { return String.fromCodePoint(Number(d)); } catch (e) { return m; } })
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&ndash;/g, "–").replace(/&mdash;/g, "—").replace(/&rsquo;/g, "’").replace(/&lsquo;/g, "‘").replace(/&ldquo;/g, "“").replace(/&rdquo;/g, "”");
  }
  function stripHtml(s) {
    return decodeEntities(String(s || "").replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
  }
  function cleanTitle(s) {
    return decodeEntities(String(s || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim().replace(/\.$/, "").replace(/\.$/, "");
  }
  function truncate(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; }
  function titleKey(t) { return norm(t).replace(/[^a-z0-9]+/g, "").slice(0, 90); }
  function dateMs(d) {
    if (!d) return NaN;
    var t = Date.parse(d);
    if (!isNaN(t)) return t;
    if (/^\d{4}$/.test(String(d))) return Date.parse(d + "-07-01");
    return NaN;
  }

  function fetchWithTimeout(url, ms) {
    return new Promise(function (resolve, reject) {
      var ctrl = null, timer = null, done = false;
      function finish(fn, arg) { if (done) return; done = true; if (timer) clearTimeout(timer); fn(arg); }
      try { ctrl = new AbortController(); } catch (e) { ctrl = null; }
      timer = setTimeout(function () {
        try { if (ctrl) ctrl.abort(); } catch (e) {}
        finish(reject, new Error("timeout"));
      }, ms || 12000);
      fetch(url, { signal: ctrl ? ctrl.signal : undefined, headers: { "Accept": "application/json, application/atom+xml, application/rss+xml, text/xml, */*" } })
        .then(function (r) { return r; })
        .then(function (r) {
          if (!r.ok) {
            var err = new Error("HTTP " + r.status);
            err.status = r.status;
            try { err.retryAfter = r.headers.get("Retry-After"); } catch (e) {}
            try { err.rateReset = r.headers.get("X-RateLimit-Reset"); } catch (e) {}
            finish(reject, err); return;
          }
          return r.text().then(function (txt) { finish(resolve, txt); }, function (e) { finish(reject, e); });
        }, function (e) { finish(reject, e); });
    });
  }
  function delay(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }
  /* Messaggi d'errore leggibili per l'utente (le eccezioni di rete del browser sono criptiche). */
  function friendlyError(e) {
    var m = String((e && e.message) || e || "");
    if (/\b429\b/.test(m)) return "limite di richieste (HTTP 429)";
    if (/\b5\d\d\b/.test(m)) return "errore del server (" + m + ")";
    if (/timeout|abort/i.test(m)) return "tempo scaduto";
    if (/Failed to fetch|NetworkError|Load failed|network/i.test(m)) return "rete non raggiungibile o richiesta bloccata";
    if (/JSON|token|Unexpected/i.test(m)) return "risposta non interpretabile";
    return m || "errore sconosciuto";
  }

  /* --------------------------------------------------- rilevanza tematica */
  /* Soglia minima del punteggio grezzo di pertinenza: da sola non basta,
     serve anche un'àncora forte (vedi anchorOf). */
  var MIN_REL_SUM = 2.2;

  function relevanceText(text) {
    var t = " " + String(text || "").toLowerCase() + " ";
    var s = 0;
    for (var i = 0; i < KEYWORDS.length; i++) {
      var k = KEYWORDS[i], re = k[0];
      re.lastIndex = 0;
      var m = t.match(re);
      if (m) s += Math.min(3, m.length) * k[1];
    }
    return s;
  }

  /* Un'àncora forte vale da sola come segnale tematico esplicito nel punteggio
     di pertinenza (parole come «speech-in-noise» o «listening effort» non
     stanno nell'elenco dei pesi generici). */
  var ANCHOR_BONUS = 5;

  function relevanceScore(it) {
    var kw = (it.keywords && it.keywords.length) ? relevanceText(it.keywords.join(" ")) * 0.9 : 0;
    var total = relevanceText(it.title) * 1.65 + relevanceText(it.abstract) * 0.95 + kw;
    if (anchorOf(it)) total += ANCHOR_BONUS;
    return { sum: total, score: clamp(Math.round(100 * (1 - Math.exp(-total / 16))), 0, 100) };
  }

  /* Àncora di pertinenza: true se titolo/abstract contiene almeno un segnale
     forte e non ambiguo, o se le parole chiave della banca dati contengono
     un'etichetta tematica esplicita. Il contesto delle ancore condizionate
     (es. «dissonance» + «music») si cerca in titolo + abstract + parole chiave. */
  function anchorOf(it) {
    var ta = norm((it.title || "") + " " + (it.abstract || ""));
    var kw = norm((it.keywords || []).join(" ; "));
    var ctxText = ta + " " + kw;
    for (var i = 0; i < ANCHORS.length; i++) {
      var a = ANCHORS[i];
      var re = a.re || a;
      if (!re.test(ta)) continue;
      if (a.not && a.not.test(ctxText)) continue;
      if (a.ctx && !a.ctx.test(ctxText)) continue;
      return true;
    }
    return !!(kw && KW_ANCHOR.test(kw));
  }

  /* --------------------------------------------------------- affidabilità */
  function venueShort(it) {
    if (!it.journal) return "senza rivista";
    return it.journal.length > 46 ? it.journal.slice(0, 44) + "…" : it.journal;
  }

  function blocked(it) {
    var hay = (it.title || "") + " " + (it.abstract || "");
    for (var i = 0; i < BLOCK_PATTERNS.length; i++) {
      if (BLOCK_PATTERNS[i].test(hay)) {
        // 432/528 Hz: escludi solo se c'è un contesto di guarigione; altrimenti è solo sensazionalismo
        if (BLOCK_PATTERNS[i].source.indexOf("432") >= 0 || BLOCK_PATTERNS[i].source.indexOf("528") >= 0) {
          if (BLOCK_CONTEXT.test(hay) && /\b(guar\w*|cur\w*|heal\w*|cure[sd]?|dna|therap\w*|repair\w*|ripar\w*|miracol\w*|magic\w*)\b/i.test(hay)) return "affermazione pseudoscientifica su frequenze «terapeutiche»";
          continue;
        }
        return "affermazione pseudoscientifica";
      }
    }
    return null;
  }

  function scoreItem(it) {
    var reasons = [], score = 0, flags = [];
    var indexed = it.source === "openalex" || it.source === "europepmc";
    if (indexed) { score += 22; reasons.push([22, "Indicizzato in banca dati bibliografica (OpenAlex / Europe PMC)"]); }
    else { score += 26; reasons.push([26, "Testata di divulgazione via RSS: non è peer-reviewed"]); flags.push("divulgazione"); }

    if (it.peerReviewed) {
      score += 28; reasons.push([28, "Articolo peer-reviewed · " + venueShort(it)]);
    } else if (it.isPreprint) {
      score -= 10; reasons.push([-10, "Preprint: non sottoposto a peer review"]); flags.push("preprint");
    } else if (indexed) {
      reasons.push([0, "Tipo di pubblicazione non dichiarato come articolo peer-reviewed"]); flags.push("tipo incerto");
    }

    if (it.doi) { score += 8; reasons.push([8, "DOI presente: identificatore persistente"]); }
    else if (indexed) { reasons.push([0, "DOI assente"]); flags.push("senza DOI"); }

    if (it.abstract) { score += 6; reasons.push([6, "Abstract disponibile"]); }
    else if (indexed) { reasons.push([0, "Abstract non disponibile: verifica la fonte primaria"]); flags.push("abstract assente"); }

    if (it.openAccess) { score += 4; reasons.push([4, "Accesso aperto: il testo è verificabile"]); }

    var vn = norm(it.journal || "");
    if (indexed && it.journal && CORE_JOURNALS.some(function (x) { return vn.indexOf(x) >= 0; })) {
      score += 10; reasons.push([10, "Rivista di riferimento nel campo"]);
    } else if (indexed && it.journal) {
      score += 4; reasons.push([4, "Rivista indicizzata"]);
    }

    if (indexed && it.cited != null) {
      var ageY = Math.max(0.5, (Date.now() - dateMs(it.date)) / (365.25 * DAY));
      if (isNaN(ageY)) ageY = 1;
      var expected = 2 + ageY * 7;
      var imp = Math.round(clamp(8 * Math.log1p(it.cited) / Math.log1p(it.cited + expected), 0, 8));
      score += imp; reasons.push([imp, "Impatto di citazione relativo all'età (" + it.cited + " citazion" + (it.cited === 1 ? "e" : "i") + ")"]);
    }

    if (it.isRss && SENSATIONAL.test(it.title || "")) {
      score -= 35; reasons.push([-35, "Titolo sensazionalistico o da bufala"]); flags.push("sensazionalistico");
    }
    if (it.isRss) {
      var rel = relevanceScore(it);
      if (rel.score < 22) { score -= 15; reasons.push([-15, "Bassa pertinenza tematica per la psicoacustica"]); flags.push("poco pertinente"); }
    }

    it.trust = { score: clamp(Math.round(score), 0, 100), reasons: reasons };
    it.flags = flags;
    return it;
  }

  function tierOf(it) {
    var s = it.trust.score;
    if (s >= 80) return { k: "solid", label: "Solido" };
    if (s >= 65) return { k: "good", label: "Affidabile" };
    if (s >= 50) return { k: "check", label: "Da valutare" };
    if (s >= 30) return { k: "warn", label: "Preprint / divulgazione" };
    return { k: "low", label: "Basso" };
  }

  /* Titoli-raccolta di abstract (supplementi di convegni, meeting abstracts):
     non sono articoli singoli e sporcano l'elenco con voci senza contenuto. */
  var NOT_RESEARCH = /^(abstract supplement\b|abstracts? (from|of|for) the\b|meeting abstracts?\b|supplement:? abstracts?\b)/i;

  function finalize(it) {
    var b = blocked(it);
    if (b) return null;
    if (it.isRss && SENSATIONAL.test(it.title || "")) return null;
    if (NOT_RESEARCH.test(it.title || "")) return null;
    /* Metadati con data di pubblicazione nel futuro (oltre domani): probabilmente
       bozze o date di copertina; non sono notizie già uscite e altererebbero l'ordine. */
    var dms = dateMs(it.date);
    if (!isNaN(dms) && dms > Date.now() + DAY) return null;
    var rel = relevanceScore(it);
    it.rel = rel.score; it.relSum = rel.sum;
    if (!it.title || it.title.length < 8) return null;
    /* Doppio filtro di pertinenza: punteggio minimo E almeno un'àncora forte.
       Citare «perception», «music», «hearing» o «pitch» di passaggio non basta. */
    if (rel.sum < MIN_REL_SUM || !anchorOf(it)) return null;
    scoreItem(it);
    it.tier = tierOf(it);
    return it;
  }

  /* -------------------------------------------------------- mapper OpenAlex */
  function abstractFromIndex(inv) {
    if (!inv) return "";
    var pairs = [];
    Object.keys(inv).forEach(function (word) {
      (inv[word] || []).forEach(function (pos) { pairs.push([pos, word]); });
    });
    pairs.sort(function (a, b) { return a[0] - b[0]; });
    var out = [], last = -1;
    pairs.forEach(function (p) { if (last >= 0 && p[0] > last + 1) out.push("…"); out.push(p[1]); last = p[0]; });
    return truncate(out.join(" "), 1500);
  }

  function fromOpenAlex(w) {
    if (!w || !w.id) return null;
    if (w.is_retracted) return { _excluded: "ritirato" };
    var src = (w.primary_location && w.primary_location.source) || {};
    var venue = src.display_name || "";
    var issn = src.issn || [];
    var srcType = src.type || "";
    var type = w.type || "";
    var isPreprint = type === "preprint" || srcType === "repository" || /arxiv|biorxiv|medrxiv|psyarxiv|ssrn|research square|preprint|osf/i.test(venue);
    var peer = !isPreprint && (type === "article" || type === "review") && !!venue && ((issn && issn.length > 0) || srcType === "journal");
    var doi = w.doi ? String(w.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//i, "") : "";
    var oa = w.open_access || {};
    var kw = [];
    (w.keywords || []).forEach(function (k) { if (k && k.display_name) kw.push(k.display_name); });
    if (w.primary_topic && w.primary_topic.display_name) kw.push(w.primary_topic.display_name);
    var authors = [];
    (w.authorships || []).slice(0, 8).forEach(function (a) { if (a && a.author && a.author.display_name) authors.push(a.author.display_name); });
    var date = w.publication_date || (w.publication_year ? w.publication_year + "-01-01" : "");
    return {
      uid: "oa:" + String(w.id).split("/").pop(),
      source: "openalex",
      title: cleanTitle(w.title || w.display_name || ""),
      authors: authors,
      authorCount: (w.authorships || []).length,
      date: date,
      year: w.publication_year || null,
      journal: venue,
      doi: doi,
      cited: w.cited_by_count || 0,
      openAccess: !!(oa.is_oa),
      oaUrl: oa.oa_url || (w.primary_location && w.primary_location.pdf_url) || "",
      landing: (w.primary_location && w.primary_location.landing_page_url) || (doi ? "https://doi.org/" + doi : w.id),
      url: doi ? "https://doi.org/" + doi : (w.id || ""),
      abstract: abstractFromIndex(w.abstract_inverted_index),
      type: type,
      peerReviewed: !!peer,
      isPreprint: !!isPreprint,
      retracted: false,
      keywords: kw,
      lang: w.language || "",
      isRss: false
    };
  }

  /* ------------------------------------------------------- mapper EuropePMC */
  function fromEPMC(r) {
    if (!r) return null;
    var isPre = r.source === "PPR" || /preprint/i.test(r.source || "");
    var jInfo = r.journalInfo || {};
    var jTitle = (jInfo.journal && jInfo.journal.title) || r.journalTitle || "";
    var venue = jTitle || (r.bookOrReportDetails && r.bookOrReportDetails.publisher) || "";
    var peer = !isPre && (r.source === "MED" || r.source === "PMC") && !!venue;
    var title = cleanTitle(r.title || "");
    var doi = r.doi ? String(r.doi) : "";
    var id = r.id || "";
    var url = doi ? "https://doi.org/" + doi : (id ? "https://europepmc.org/article/" + (r.source || "MED") + "/" + id : "");
    var oa = r.isOpenAccess === "Y";
    var authors = r.authorString ? String(r.authorString).split(/,\s*/).slice(0, 8) : [];
    return {
      uid: "epmc:" + (r.source || "MED") + ":" + id,
      source: "europepmc",
      title: title,
      authors: authors,
      authorCount: r.authorString ? String(r.authorString).split(/,\s*/).length : 0,
      date: r.firstPublicationDate || r.firstIndexDate || (r.pubYear ? r.pubYear + "-01-01" : ""),
      year: r.pubYear ? Number(r.pubYear) : null,
      journal: venue,
      doi: doi,
      cited: Number(r.citedByCount || 0),
      openAccess: oa,
      oaUrl: oa && r.inPMC === "Y" ? "https://www.ncbi.nlm.nih.gov/pmc/articles/" + (r.pmcid || "") : "",
      landing: url,
      url: url,
      abstract: truncate(stripHtml(r.abstractText || ""), 1500),
      type: isPre ? "preprint" : "article",
      peerReviewed: !!peer,
      isPreprint: !!isPre,
      retracted: false,
      keywords: (r.keywordList && r.keywordList.keyword) ? r.keywordList.keyword : [],
      pmid: r.pmid || "", pmcid: r.pmcid || "",
      lang: r.language || "",
      isRss: false
    };
  }

  /* ------------------------------------------------------------- RSS (opt) */
  function fromRssItem(item, feedName) {
    var title = cleanTitle(item.title || "");
    var desc = stripHtml(item.description || item.content || item.summary || "");
    var link = item.link || item.guid || "";
    var pub = item.pubDate || item.published || item.updated || item.date || "";
    var d = dateMs(pub);
    if (!title || !link) return null;
    return {
      uid: "rss:" + titleKey(title),
      source: "rss", outlet: feedName, isRss: true,
      title: title, authors: [feedName], authorCount: 1,
      date: isNaN(d) ? "" : new Date(d).toISOString(),
      year: isNaN(d) ? null : new Date(d).getFullYear(),
      journal: feedName, doi: "", cited: 0, openAccess: false, oaUrl: "",
      landing: link, url: link,
      abstract: truncate(desc, 1500), type: "news",
      peerReviewed: false, isPreprint: false, retracted: false, keywords: []
    };
  }

  function parseRss(xmlText, feedName) {
    var out = [];
    try {
      var doc = new DOMParser().parseFromString(xmlText, "text/xml");
      if (doc.getElementsByTagName("parsererror").length) return out;
      var nodes = doc.querySelectorAll("item");
      if (!nodes.length) nodes = doc.querySelectorAll("entry");
      Array.prototype.forEach.call(nodes, function (n) {
        function txt(sel) { var e = n.querySelector(sel); return e ? e.textContent : ""; }
        var linkEl = n.querySelector("link");
        var link = "";
        if (linkEl) link = linkEl.getAttribute("href") || linkEl.textContent || "";
        var it = fromRssItem({ title: txt("title"), description: txt("description") || txt("summary") || txt("content"), link: link, pubDate: txt("pubDate") || txt("published") || txt("updated") }, feedName);
        if (it) out.push(it);
      });
    } catch (e) { /* XML malformato: ignora il feed */ }
    return out;
  }

  /* --------------------------------------------------------------- richieste */
  var OA_CONCURRENCY = 3;     // query OpenAlex in parallelo: il resto aspetta in coda
  var OA_RETRY_MS = 1400;     // attesa minima prima dell'unico ritentativo dopo un HTTP 429
  var OA_RETRY_MAX_WAIT = 45; // se Retry-After supera questa soglia (secondi) non si ritenta
  var OA_TIMEOUT_MS = 10000;
  var EPMC_TIMEOUT_MS = 10000;
  var RSS_TIMEOUT_MS = 8000;
  var SOURCE_RANK = { openalex: 0, europepmc: 1, rss: 2 };

  /* Secondi di attesa suggeriti da OpenAlex dopo un 429 (Retry-After o
     X-RateLimit-Reset; 0 se assenti o non interpretabili). */
  function retryAfterSeconds(err) {
    if (!err) return 0;
    var v = err.retryAfter != null ? String(err.retryAfter).trim() : "";
    if (v) {
      if (/^\d+$/.test(v)) return Number(v);
      var t = Date.parse(v);
      if (!isNaN(t)) return Math.max(0, Math.round((t - Date.now()) / 1000));
    }
    var reset = err.rateReset != null ? String(err.rateReset).trim() : "";
    if (/^\d+$/.test(reset)) return Number(reset);
    return 0;
  }
  function waitLabel(sec) {
    if (sec >= 5400) return Math.round(sec / 3600) + " ore";
    if (sec >= 90) return Math.round(sec / 60) + " minuti";
    return Math.max(1, Math.round(sec)) + " secondi";
  }

  function requestOpenAlex(q, since, today, ctx) {
    var name = "OpenAlex · " + q;
    /* Ricerca solo su titolo e abstract: la ricerca generica di OpenAlex
       includerebbe il full text e farebbe entrare articoli che citano una
       parola tematica una sola volta. */
    var filter = "title_and_abstract.search:" + q +
      ",from_publication_date:" + since + ",to_publication_date:" + today + ",is_retracted:false";
    var url = OA_URL + "?filter=" + encodeURIComponent(filter) +
      "&sort=publication_date:desc&per-page=15&mailto=" + encodeURIComponent(MAILTO);
    ctx = ctx || {};
    function parse(txt) {
      var j = JSON.parse(txt);
      var items = [];
      (j.results || []).forEach(function (w) {
        var m = fromOpenAlex(w);
        if (m && !m._excluded) items.push(m);
      });
      return { name: name, items: items };
    }
    function onFail(e, n) {
      if (e && e.status === 429) {
        var wait = retryAfterSeconds(e);
        if (n < 1 && wait <= OA_RETRY_MAX_WAIT) {
          var ms = Math.max(OA_RETRY_MS, Math.round(wait * 1000)) + Math.floor(Math.random() * 500);
          return delay(ms).then(function () {
            if (ctx.blocked) return { name: name, items: [], skipped: true, note: "non ritentata: OpenAlex ha chiesto di rallentare (HTTP 429)" };
            return attempt(n + 1);
          });
        }
        /* Limite o budget esaurito: inutile insistere. La coda si ferma e le
           altre query vengono dichiarate come non inviate. */
        ctx.blocked = true;
        var why = wait > OA_RETRY_MAX_WAIT
          ? "budget o limite di richieste OpenAlex esaurito: riprova tra circa " + waitLabel(wait)
          : "OpenAlex ha chiesto di rallentare (HTTP 429)";
        ctx.blockedNote = why;
        return { name: name, items: [], error: friendlyError(e), note: why };
      }
      if (e && e.status === 429) ctx.blocked = true;
      return { name: name, items: [], error: friendlyError(e) };
    }
    function attempt(n) {
      return fetchWithTimeout(url, OA_TIMEOUT_MS).then(function (txt) {
        try { return parse(txt); } catch (e) { return { name: name, items: [], error: friendlyError(e) }; }
      }, function (e) { return onFail(e, n); });
    }
    return attempt(0);
  }

  function requestEPMC(since, today) {
    var name = "Europe PMC";
    var q = EPMC_QUERY + " AND (FIRST_PDATE:[" + since + " TO " + today + "])";
    var url = EPMC_URL + "?query=" + encodeURIComponent(q) + "&format=json&resultType=core&pageSize=40&sort=" + encodeURIComponent("P_PDATE_D desc");
    return fetchWithTimeout(url, EPMC_TIMEOUT_MS).then(function (txt) {
      try {
        var j = JSON.parse(txt);
        var items = [];
        ((j.resultList && j.resultList.result) || []).forEach(function (r) {
          var m = fromEPMC(r);
          if (m) items.push(m);
        });
        return { name: name, items: items };
      } catch (e) { return { name: name, items: [], error: friendlyError(e) }; }
    }, function (e) {
      return { name: name, items: [], error: friendlyError(e) };
    });
  }

  function requestFeed(feed, proxy) {
    var name = "RSS · " + feed.name;
    if (!proxy) return Promise.resolve({ name: name, items: [], skipped: true, note: "fonti RSS divulgative disattivate nelle impostazioni" });
    var url = proxy + encodeURIComponent(feed.url);
    return fetchWithTimeout(url, RSS_TIMEOUT_MS).then(function (txt) {
      try { return { name: name, items: parseRss(txt, feed.name) }; }
      catch (e) { return { name: name, items: [], error: friendlyError(e) }; }
    }, function (e) {
      return { name: name, items: [], error: friendlyError(e) };
    });
  }

  /* ------------------------------------------------ unione, filtro, punteggio */
  /* Lavora su copie: può essere rieseguita a ogni aggiornamento parziale senza
     mutare le voci grezze (che restano riutilizzabili). */
  function mergeAndFinalize(raw) {
    var ordered = raw.map(function (it, i) { return { it: it, i: i }; }).sort(function (a, b) {
      var ra = SOURCE_RANK[a.it.source], rb = SOURCE_RANK[b.it.source];
      if (ra == null) ra = 1.5; if (rb == null) rb = 1.5;
      return ra - rb || a.i - b.i;
    });
    var byDoi = {}, byTitle = {}, merged = [];
    ordered.forEach(function (o) {
      var it = o.it;
      var dk = it.doi ? String(it.doi).toLowerCase() : "";
      var tk = titleKey(it.title);
      var ex = (dk && byDoi[dk]) || (tk && byTitle[tk]);
      if (ex) {
        // arricchisci la voce esistente senza duplicare parole chiave o fonti
        if (!ex.abstract && it.abstract) ex.abstract = it.abstract;
        if (!ex.doi && it.doi) { ex.doi = it.doi; if (dk) byDoi[dk] = ex; }
        if (!ex.oaUrl && it.oaUrl) ex.oaUrl = it.oaUrl;
        if (!ex.peerReviewed && it.peerReviewed) ex.peerReviewed = true;
        if ((!ex.journal || ex.isRss) && it.journal && !it.isRss) ex.journal = it.journal;
        if ((it.cited || 0) > (ex.cited || 0)) ex.cited = it.cited || 0;
        ex.openAccess = ex.openAccess || it.openAccess;
        if (Array.isArray(it.keywords) && it.keywords.length) {
          var kw = (ex.keywords || []).slice();
          it.keywords.forEach(function (k) { if (kw.indexOf(k) < 0 && kw.length < 12) kw.push(k); });
          ex.keywords = kw;
        }
        return;
      }
      var copy = Object.assign({}, it);
      if (Array.isArray(copy.keywords)) copy.keywords = copy.keywords.slice();
      merged.push(copy);
      if (dk) byDoi[dk] = copy;
      if (tk) byTitle[tk] = copy;
    });
    var items = [];
    merged.forEach(function (it) {
      var f = finalize(it); // finalize azzera e ricalcola trust/flags: è rieseguibile
      if (f) items.push(f);
    });
    items.sort(function (a, b) {
      var da = dateMs(a.date) || 0, db = dateMs(b.date) || 0;
      return db - da;
    });
    return items.slice(0, MAX_ITEMS);
  }

  /* ----------------------------------------------------------------- fetch */
  /*
   * Scarica tutte le fonti. I risultati vengono pubblicati man mano (opts.onPartial)
   * così le banche dati compaiono senza aspettare i feed RSS; la Promise finale
   * arriva quando tutte le richieste si sono concluse.
   * Le query OpenAlex passano da una coda con concorrenza limitata: se OpenAlex
   * risponde 429 (troppe richieste) si ritenta una volta, poi la coda si ferma.
   * Restituisce { items, statuses, fetchedAt, ok, errors }.
   */
  function fetchAll(opts) {
    opts = opts || {};
    var now = Date.now();
    var since = isoDate(now - WINDOW_DAYS * DAY);
    var today = isoDate(now);
    var proxy = opts.rssProxy !== undefined ? opts.rssProxy : DEFAULT_PROXY;
    var ctx = { blocked: false };

    var raw = [], statuses = [], finished = false, emitTimer = null;

    function statusOf(r) {
      var st = { slot: r.slot, name: r.name, count: (r.items || []).length, ok: !r.error && !r.skipped, error: r.error || null, skipped: !!r.skipped };
      if (r.note) st.note = r.note;
      return st;
    }
    function sortedStatuses() { return statuses.slice().sort(function (a, b) { return a.slot - b.slot; }); }
    function snapshot() { return { items: mergeAndFinalize(raw), statuses: sortedStatuses() }; }
    function publish() {
      emitTimer = null;
      if (finished || !opts.onPartial) return;
      var snap = snapshot();
      if (snap.items.length) opts.onPartial(snap);
    }
    function done(r) {
      statuses.push(statusOf(r));
      if (r.items && r.items.length) raw = raw.concat(r.items);
      if (!emitTimer && !finished && opts.onPartial && raw.length) emitTimer = setTimeout(publish, 130);
    }

    /* coda OpenAlex */
    function runOpenAlex() {
      return new Promise(function (resolve) {
        var next = 0, active = 0, settled = 0, total = OA_QUERIES.length;
        if (!total) { resolve(); return; }
        function launch() {
          while (active < OA_CONCURRENCY && next < total) {
            var idx = next++, q = OA_QUERIES[idx], p;
            active++;
            if (ctx.blocked) {
              p = Promise.resolve({ name: "OpenAlex · " + q, items: [], skipped: true, note: "query non inviata: " + (ctx.blockedNote || "OpenAlex ha chiesto di rallentare (HTTP 429)") });
            } else {
              p = requestOpenAlex(q, since, today, ctx).then(function (r) { return r; }, function (e) { return { name: "OpenAlex · " + q, items: [], error: friendlyError(e) }; });
            }
            (function (slot) {
              p.then(function (r) { r.slot = slot; done(r); }).then(function () {
                active--; settled++;
                if (settled === total) resolve(); else launch();
              });
            })(idx);
          }
        }
        launch();
      });
    }

    var jobs = [runOpenAlex()];
    var epmcSlot = OA_QUERIES.length;
    jobs.push(requestEPMC(since, today).then(function (r) { r.slot = epmcSlot; done(r); }));
    RSS_FEEDS.forEach(function (f, i) {
      jobs.push(requestFeed(f, proxy).then(function (r) { r.slot = epmcSlot + 1 + i; done(r); }));
    });

    return Promise.all(jobs).then(function () {
      finished = true;
      if (emitTimer) { clearTimeout(emitTimer); emitTimer = null; }
      var snap = snapshot();
      var anyOk = snap.statuses.some(function (s) { return s.ok && s.count > 0; });
      var core = snap.statuses.filter(function (s) { return !/^RSS · /.test(s.name); });
      var rss = snap.statuses.filter(function (s) { return /^RSS · /.test(s.name) && !s.skipped; });
      var coreErrors = core.filter(function (s) { return !s.ok; }).length;
      var rssErrors = rss.filter(function (s) { return !s.ok; }).length;
      return {
        items: snap.items, statuses: snap.statuses, fetchedAt: Date.now(), ok: anyOk,
        errors: coreErrors + rssErrors, coreErrors: coreErrors, coreTotal: core.length, rssErrors: rssErrors, rssTotal: rss.length
      };
    });
  }

  /* ----------------------------------------------------------------- cache */
  function loadCache() {
    try {
      var raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      var c = JSON.parse(raw);
      if (!c || !Array.isArray(c.items)) return null;
      return c;
    } catch (e) { return null; }
  }
  function saveCache(data) {
    try {
      var slim = {
        fetchedAt: data.fetchedAt, statuses: data.statuses,
        items: data.items.map(function (it) {
          var c = Object.assign({}, it);
          if (c.abstract && c.abstract.length > 1200) c.abstract = c.abstract.slice(0, 1199) + "…";
          c.why = c.trust ? c.trust.reasons : [];
          return c;
        })
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(slim));
      return true;
    } catch (e) { return false; }
  }
  function isStale(cache) { return !cache || !cache.fetchedAt || (Date.now() - cache.fetchedAt) > TTL; }

  /* ------------------------------------------------------ dataset dimostrativo */
  /* Usato solo se non c'è rete e non c'è cache: voci REALI e verificabili,
     marcate come "riferimento" (non sono notizie fresche). */
  function fallbackItems() {
    var seeds = [
      { title: "How We Hear: The Perception and Neural Coding of Sound", authors: ["Andrew J. Oxenham"], date: "2018-01-04", journal: "Annual Review of Psychology", doi: "10.1146/annurev-psych-010416-044022", cited: 420, abstract: "Recent progress in understanding the perception and neural coding of sound, from peripheral filtering to pitch, loudness and spatial hearing.", peerReviewed: true, openAccess: false, source: "openalex", uid: "oa:W2771", keywords: ["auditory perception", "pitch", "loudness"], url: "https://doi.org/10.1146/annurev-psych-010416-044022" },
      { title: "Individual differences reveal the basis of consonance", authors: ["Josh H. McDermott", "Andriana J. Lehr", "Andrew J. Oxenham"], date: "2010-05-27", journal: "Current Biology", doi: "10.1016/j.cub.2010.04.019", cited: 260, abstract: "Listeners vary in their preferences for consonant and dissonant chords; harmonicity and roughness both contribute to consonance, but neither explains all individual differences.", peerReviewed: true, openAccess: false, source: "openalex", uid: "oa:W2103", keywords: ["consonance", "dissonance", "psychoacoustics"], url: "https://doi.org/10.1016/j.cub.2010.04.019" },
      { title: "Anatomically distinct dopamine release during anticipation and experience of peak emotion to music", authors: ["Valorie N. Salimpoor", "Mitchel Benovoy", "Kevin Larcher", "Alain Dagher", "Robert J. Zatorre"], date: "2011-02-20", journal: "Nature Neuroscience", doi: "10.1038/nn.2726", cited: 900, abstract: "Music-induced euphoria recruits striatal dopaminergic pathways, with anticipation and peak experience linked to anatomically distinct phases of release.", peerReviewed: true, openAccess: false, source: "openalex", uid: "oa:W2107", keywords: ["music", "emotion", "auditory perception"], url: "https://doi.org/10.1038/nn.2726" }
    ];
    return seeds.map(function (it) {
      it.uid = it.uid || ("seed:" + titleKey(it.title));
      it.year = Number((it.date || "").slice(0, 4)) || null;
      it.isRss = false; it.isPreprint = false; it.retracted = false;
      it.authorCount = it.authors.length; it.oaUrl = ""; it.landing = it.url;
      it.type = "article";
      var f = finalize(it);
      if (f) f.isFallback = true;
      return f;
    }).filter(Boolean);
  }

  return {
    fetchAll: fetchAll,
    loadCache: loadCache, saveCache: saveCache, isStale: isStale,
    fallbackItems: fallbackItems,
    scoreItem: scoreItem, relevanceScore: relevanceScore, anchorOf: anchorOf,
    finalize: finalize, mergeAndFinalize: mergeAndFinalize,
    fromOpenAlex: fromOpenAlex, fromEPMC: fromEPMC, fromRssItem: fromRssItem,
    config: {
      TTL: TTL, MAX_ITEMS: MAX_ITEMS, WINDOW_DAYS: WINDOW_DAYS, DEFAULT_PROXY: DEFAULT_PROXY,
      CORE_JOURNALS: CORE_JOURNALS, RSS_FEEDS: RSS_FEEDS, OA_QUERIES: OA_QUERIES, EPMC_QUERY: EPMC_QUERY,
      OA_RETRY_MS: OA_RETRY_MS, OA_RETRY_MAX_WAIT: OA_RETRY_MAX_WAIT, CACHE_KEY: CACHE_KEY
    }
  };
})();
