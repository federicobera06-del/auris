/* AURIS — audio.js
 * Motore audio Web Audio API:
 *  - sfondo: drone wavetable evolutivo a 3 voci che circolano su una scala
 *    (cambia a ogni pagina; random di default, forzabile dalle impostazioni)
 *  - sonorizzazione delle transizioni con sintesi FM a modulazione forte
 *  - catena master: amplificazione (LFO 2) → filtro (LFO 1) → compressore → uscita
 *  - effetti post-filtro: riverbero plate, delay tape (con feedback, saturazione, wow/flutter;
 *    il cambio del tempo fa scivolare il ritardo con una rampa a velocità limitata, senza click)
 *  - mixer: drone, bit crush leggero sul drone, generatore di battimenti binaurali
 *  - due LFO (sinusoidale o sample & hold): uno modula il filtro, l'altro l'amplificazione
 *  - riverbero sintetico e limiti di guadagno
 *  - accensione separata di drone e suoni dell'interfaccia
 *  - bus pulito del Laboratorio: diretto all'uscita, fuori da filtro master, effetti,
 *    bit crush e LFO; segue soltanto il volume generale e l'accensione dell'audio
 *  - profilo leggero per dispositivi mobili (motore a 24 kHz, riverberi
 *    algoritmici senza convoluzione, LFO e drone con meno oscillatori,
 *    FM a un modulatore, buffer molto ampio con latencyHint numerico,
 *    sospensione in background e ripresa al gesto)
 *  - API di basso livello usata dal Laboratorio (ctx, labIn, panNode, noiseBuffer, ui)
 * Nessun campione esterno: tutto è sintetizzato, funziona offline.
 */
window.AurisAudio = (function () {
  "use strict";

  /* Dispositivi mobili (o tablet): il DSP va alleggerito e il buffer audio
     allargato, altrimenti CPU e consumi causano dropout e distorsione. */
  var IS_MOBILE = /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|Opera Mini/i.test(navigator.userAgent || "") ||
    (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || ""));
  var LITE = IS_MOBILE;
  /* Mobile: si chiedono 400 ms di latenza di uscita, così il browser allarga
     molto il buffer audio e la CPU ha più tempo per calcolare i campioni
     (meno glitch e distorsioni). In assenza di supporto si ripiega su
     "playback" e poi sul contesto predefinito. */
  var MOBILE_LATENCY = 0.4;
  /* Mobile: il motore gira a 24 kHz e il browser ricampiona in uscita. Si
     dimezza il lavoro di oscillatori, filtri, delay e riverberi; la banda
     utile arriva a 12 kHz, più che sufficiente per altoparlanti e cuffie
     dei telefoni. Se il browser rifiuta la frequenza si usa quella nativa. */
  var MOBILE_SAMPLE_RATE = 24000;

  var A = {
    ctx: null, master: null, ampMod: null, comp: null, wetIn: null, wetGain: null, dry: null,
    filterNode: null, droneDry: null, crushIn: null, crushGain: null, binGain: null,
    plateIn: null, plateConv: null, plateGain: null, delayIn: null, delayGain: null,
    enabled: false, volume: 0.55, ambience: true, uiSounds: true, ready: false, lite: LITE,
    droneLevel: 0.55, crushLevel: 0.12, binauralLevel: 0.25, beatRate: 6,
    plateLevel: 0.16, delayLevel: 0.14, delayTime: 0.36,
    lfo1: { wave: "sine", rate: 0.12, depth: 0.35 },
    lfo2: { wave: "sine", rate: 0.18, depth: 0.25 },
    scaleSetting: "random", currentScale: null, currentScaleLabel: "",
    filterCfg: { enabled: true, type: "lowpass", freq: 1, q: 0.7 },
    _noiseBuf: null, _lastHover: 0, _amb: null, _bin: null, _lfo: null, _tape: null,
    _current: "home", _sceneRoute: "home", _lastUi: 0
  };

  var ROOTS = { home: 50, news: 57, storia: 55, artisti: 52, biblioteca: 53, laboratorio: 60, glossario: 62, metodo: 58 };
  var MASTER_MAX = 0.85;
  var BIN_BASE = 180;            // Hz del generatore di battimenti binaurali
  var CRUSH_BITS = 7;            // bit crush leggero
  var SH_RATE = 8000, SH_STEP = 40, SH_STEP_RATE = SH_RATE / SH_STEP; // sample & hold: 200 passi/s a velocità 1
  var LFO1_CENTS = 3600;         // LFO 1: profondità 100% = ±3 ottave sul taglio del filtro
  var LFO_RATE_MIN = 0.05, LFO_RATE_MAX = 12;
  var FX_PLATE = 0.7, FX_DELAY = 0.75; // coefficienti di mandata dei due effetti
  var TAPE_MAX_DELAY = 1.05;           // ritardo massimo delle testine (s)
  var TAPE_RATE_MAX = 0.5;             // velocità massima di scivolamento del ritardo (s/s)

  /* ------------------------------------------------------------- scale */
  var SCALES = [
    { id: "random", label: "Random (cambia a ogni pagina)", steps: null },
    { id: "ionica", label: "Ionica (maggiore)", steps: [0, 2, 4, 5, 7, 9, 11] },
    { id: "dorica", label: "Dorica", steps: [0, 2, 3, 5, 7, 9, 10] },
    { id: "frigia", label: "Frigia", steps: [0, 1, 3, 5, 7, 8, 10] },
    { id: "lidia", label: "Lidia", steps: [0, 2, 4, 6, 7, 9, 11] },
    { id: "misolidia", label: "Misolidia", steps: [0, 2, 4, 5, 7, 9, 10] },
    { id: "eolia", label: "Eolia (minore naturale)", steps: [0, 2, 3, 5, 7, 8, 10] },
    { id: "locria", label: "Locria", steps: [0, 1, 3, 5, 6, 8, 10] },
    { id: "pentamaggiore", label: "Pentatonica maggiore", steps: [0, 2, 4, 7, 9] },
    { id: "pentaminore", label: "Pentatonica minore", steps: [0, 3, 5, 7, 10] },
    { id: "blues", label: "Blues (esatonica minore)", steps: [0, 3, 5, 6, 7, 10] },
    { id: "esatonica", label: "Esatonica (toni interi)", steps: [0, 2, 4, 6, 8, 10] },
    { id: "armonica", label: "Minore armonica", steps: [0, 2, 3, 5, 7, 8, 11] },
    { id: "melodica", label: "Minore melodica", steps: [0, 2, 3, 5, 7, 9, 11] },
    { id: "diminuita", label: "Diminuita (semitoni-toni)", steps: [0, 2, 3, 5, 6, 8, 9, 11] },
    { id: "hirajoshi", label: "Hirajoshi (giapponese)", steps: [0, 2, 3, 7, 8] },
    { id: "miyakobushi", label: "Miyako-bushi (in)", steps: [0, 1, 5, 7, 8] }
  ];
  var SCALE_BY_ID = {};
  SCALES.forEach(function (s) { SCALE_BY_ID[s.id] = s; });
  var TONAL_SCALE_IDS = SCALES.filter(function (s) { return s.steps; }).map(function (s) { return s.id; });

  var FILTER_TYPES = { lowpass: "Passa-basso", highpass: "Passa-alto", bandpass: "Passa-banda" };

  function midi(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function now() { return A.ctx ? A.ctx.currentTime : 0; }
  function rootMidiOf(route) { return ROOTS[route] != null ? ROOTS[route] : 50; }
  function rootOf(route) { return midi(rootMidiOf(route)); }
  function filterHz(norm) {
    // a 24 kHz (profilo mobile) il taglio massimo effettivo è sotto Nyquist
    var top = A.ctx ? Math.min(16000, A.ctx.sampleRate * 0.49) : 16000;
    return 80 * Math.pow(top / 80, clamp(Number(norm) || 0, 0, 1));
  }

  /* ------------------------------------------------------------- init */
  A.init = function () {
    if (A.ctx) return A.ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (LITE) {
      try { A.ctx = new AC({ latencyHint: MOBILE_LATENCY, sampleRate: MOBILE_SAMPLE_RATE }); }
      catch (e1) {
        try { A.ctx = new AC({ latencyHint: MOBILE_LATENCY }); }
        catch (e2) {
          try { A.ctx = new AC({ latencyHint: "playback" }); }
          catch (e3) { try { A.ctx = new AC(); } catch (e4) { return null; } }
        }
      }
    } else {
      try { A.ctx = new AC({ latencyHint: "interactive" }); }
      catch (e1) { try { A.ctx = new AC(); } catch (e2) { return null; } }
    }
    if (!A.ctx) return null;
    var c = A.ctx;

    A.comp = c.createDynamicsCompressor();
    A.comp.threshold.value = -20; A.comp.knee.value = 22; A.comp.ratio.value = 4;
    A.comp.attack.value = 0.004; A.comp.release.value = 0.25;
    A.comp.connect(c.destination);

    // filtro master: tutto il suono del sito passa di qui
    A.filterNode = c.createBiquadFilter();
    A.filterNode.type = "lowpass"; A.filterNode.frequency.value = 16000; A.filterNode.Q.value = 0.7;
    A.filterNode.connect(A.comp);

    // amplificazione modulata dall'LFO 2 (tra master e filtro)
    A.ampMod = c.createGain(); A.ampMod.gain.value = 1;
    A.ampMod.connect(A.filterNode);

    A.master = c.createGain();
    A.master.gain.value = 0.0001;
    A.master.connect(A.ampMod);

    // bus pulito del Laboratorio: gli esperimenti vanno dritti all'uscita,
    // senza LFO, filtro master, riverbero, delay o bit crush, altrimenti
    // mascheramento, battimenti e soglie non si possono osservare. Segue
    // soltanto il volume generale e l'accensione dell'audio.
    A.labIn = c.createGain(); A.labIn.gain.value = 1;
    A.labGain = c.createGain(); A.labGain.gain.value = 0.0001;
    A.labIn.connect(A.labGain); A.labGain.connect(c.destination);

    A.dry = c.createGain(); A.dry.gain.value = 0.92; A.dry.connect(A.master);

    // riverbero sintetico per i suoni dell'interfaccia: convoluzione sul
    // desktop, rete di ritardi leggera (senza FFT) sul profilo mobile
    var wetTail;
    if (LITE) {
      wetTail = buildLightVerb(c, {
        times: [0.0191, 0.0257, 0.0313], fb: 0.58, damp: 3600,
        pan: [-0.6, 0.6, 0], level: 0.42, hp: 300
      });
    } else {
      wetTail = c.createConvolver();
      wetTail.buffer = makeIR(c, 2.2);
    }
    A.wetIn = c.createGain(); A.wetIn.gain.value = 1;
    A.wetGain = c.createGain(); A.wetGain.gain.value = LITE ? 0.4 : 0.26;
    A.wetIn.connect(wetTail.input || wetTail);
    (wetTail.output || wetTail).connect(A.wetGain); A.wetGain.connect(A.master);

    // canale del drone: uscita diretta + copia passata nel bit crush
    A.droneDry = c.createGain(); A.droneDry.gain.value = 0.0001; A.droneDry.connect(A.master);
    A.crushIn = c.createWaveShaper();
    A.crushIn.curve = crushCurve(CRUSH_BITS);
    A.crushIn.oversample = LITE ? "none" : "2x";
    A.crushGain = c.createGain(); A.crushGain.gain.value = 0.0001;
    A.crushIn.connect(A.crushGain); A.crushGain.connect(A.master);

    // generatore di battimenti binaurali: due toni puri separati L/R
    A.binGain = c.createGain(); A.binGain.gain.value = 0.0001; A.binGain.connect(A.master);
    var bL = c.createOscillator(); bL.type = "sine"; bL.frequency.value = BIN_BASE;
    var bR = c.createOscillator(); bR.type = "sine"; bR.frequency.value = BIN_BASE + A.beatRate;
    var pL = panNode(-1), pR = panNode(1);
    bL.connect(pL); pL.connect(A.binGain);
    bR.connect(pR); pR.connect(A.binGain);
    bL.start(); bR.start();
    A._bin = { L: bL, R: bR };

    // effetti: mandate dal filtro master (post-filtro) verso il compressore
    A.plateIn = c.createGain(); A.plateIn.gain.value = 1;
    A.plateGain = c.createGain(); A.plateGain.gain.value = 0.0001;
    if (LITE) {
      A.plateConv = buildLightVerb(c, {
        times: [0.0297, 0.0371, 0.0411, 0.0437], fb: 0.72, damp: 3000,
        pan: [-0.75, 0.75, -0.3, 0.3], level: 0.4, hp: 260
      });
    } else {
      A.plateConv = c.createConvolver();
      A.plateConv.buffer = makePlateIR(c, 1.9);
    }
    A.filterNode.connect(A.plateIn); A.plateIn.connect(A.plateConv.input || A.plateConv);
    (A.plateConv.output || A.plateConv).connect(A.plateGain); A.plateGain.connect(A.comp);

    A.delayIn = c.createGain(); A.delayIn.gain.value = 1;
    A.delayGain = c.createGain(); A.delayGain.gain.value = 0.0001;
    A.delayGain.connect(A.comp);
    A.filterNode.connect(A.delayIn);
    var tapeShape = tapeCurve();

    // wow lento e flutter rapido sulle testine
    var wow = c.createOscillator(); wow.type = "sine"; wow.frequency.value = 0.33;
    var wowG = c.createGain(); wowG.gain.value = 0.0024;
    var flut = c.createOscillator(); flut.type = "sine"; flut.frequency.value = 6.3;
    var flutG = c.createGain(); flutG.gain.value = 0.00022;
    wow.connect(wowG); flut.connect(flutG);
    wow.start(); flut.start();
    A._tape = { heads: [], wow: wow, flutter: flut, wowG: wowG, flutG: flutG };

    /* Testine del delay tape: ritardo, anello di feedback filtrato e saturato,
       pan. Il cambio del tempo non salta mai il puntatore di lettura: il
       ritardo scivola al nuovo valore con una rampa lineare a velocità
       limitata (TAPE_RATE_MAX), come un nastro che cambia passo. Così non ci
       sono click: al massimo un breve glissando di intonazione, e la rampa
       resta continua anche trascinando il cursore (una rampa alla volta). */
    function makeTapeLine(spec, d) {
      var dl = c.createDelay(TAPE_MAX_DELAY);
      var nominal = clamp(d * spec.base, 0.01, TAPE_MAX_DELAY - 0.05);
      dl.delayTime.value = nominal;
      var fbLp = c.createBiquadFilter(); fbLp.type = "lowpass"; fbLp.frequency.value = 2300; fbLp.Q.value = 0.4;
      var fbShape = c.createWaveShaper(); fbShape.curve = tapeShape; fbShape.oversample = LITE ? "none" : "2x";
      var fbGain = c.createGain(); fbGain.gain.value = 0.42;
      var p = panNode(spec.pan);
      A.delayIn.connect(dl);
      dl.connect(fbLp); fbLp.connect(fbShape); fbShape.connect(fbGain); fbGain.connect(dl);
      dl.connect(p); p.connect(A.delayGain);
      wowG.connect(dl.delayTime); flutG.connect(dl.delayTime);
      return { delay: dl, base: spec.base, pan: p, nominal: nominal, rampEnd: -1, timer: null };
    }
    function glideTape(ln, target) {
      var cur = ln.nominal;
      if (Math.abs(target - cur) < 0.0005) return;
      var t0 = now() + 0.008;
      var dur = Math.abs(target - cur) / TAPE_RATE_MAX;
      try {
        ln.delay.delayTime.setValueAtTime(cur, t0);
        ln.delay.delayTime.linearRampToValueAtTime(target, t0 + dur);
      } catch (e) { return; }
      ln.nominal = target;
      ln.rampEnd = t0 + dur;
    }
    function retimeTape() {
      A._tape.heads.forEach(function (ln) {
        var target = clamp(A.delayTime * ln.base, 0.01, TAPE_MAX_DELAY - 0.05);
        if (ln.timer) return; // già in coda: al massimo ripartirà con l'ultimo valore
        if (now() >= ln.rampEnd + 0.01) {
          glideTape(ln, target);
        } else {
          ln.timer = setTimeout(function () {
            ln.timer = null;
            if (!A.ready || !A._tape) return;
            glideTape(ln, clamp(A.delayTime * ln.base, 0.01, TAPE_MAX_DELAY - 0.05));
          }, Math.max(20, Math.ceil((ln.rampEnd + 0.02 - now()) * 1000)));
        }
      });
    }
    [{ base: 0.88, pan: -0.72 }, { base: 1.18, pan: 0.72 }].forEach(function (spec) {
      A._tape.heads.push(makeTapeLine(spec, A.delayTime));
    });
    A._tape.retime = retimeTape;

    // due LFO: LFO 1 → taglio del filtro (in cents), LFO 2 → amplificazione.
    // Il generatore sample & hold è creato solo quando serve: sul desktop
    // entrambi i generatori sono sempre pronti, sul mobile si risparmia CPU.
    var shBuf = null;
    function getShBuf() { if (!shBuf) shBuf = makeSHBuffer(c); return shBuf; }
    function buildLfo(target, n) {
      var out = c.createGain(); out.gain.value = 1;
      var depth = c.createGain(); depth.gain.value = 0;
      out.connect(depth); depth.connect(target);
      var l = { out: out, depth: depth, n: n, freq: 0.2, ensureSh: ensureLfoSh };
      var sine = c.createOscillator(); sine.type = "sine"; sine.frequency.value = 0.2;
      var sineG = c.createGain(); sineG.gain.value = 1;
      sine.connect(sineG); sineG.connect(out); sine.start();
      l.sine = sine; l.sineGain = sineG;
      if (!LITE) ensureLfoSh(l);
      return l;
    }
    function ensureLfoSh(l) {
      if (l.sh) return;
      var sh = c.createBufferSource(); sh.buffer = getShBuf(); sh.loop = true;
      sh.playbackRate.value = l.freq / SH_STEP_RATE;
      var smooth = c.createBiquadFilter(); smooth.type = "lowpass"; smooth.frequency.value = 800; smooth.Q.value = 0.4;
      var shG = c.createGain(); shG.gain.value = 0;
      sh.connect(smooth); smooth.connect(shG); shG.connect(l.out); sh.start();
      l.sh = sh; l.shGain = shG; l.smooth = smooth;
    }
    A._lfo = {};
    A._lfo[1] = buildLfo(A.filterNode.detune, 1);
    A._lfo[2] = buildLfo(A.ampMod.gain, 2);

    // Mobile: il sistema operativo sospende l'audio in background o dopo
    // un'interruzione. Si mette in pausa quando la pagina è nascosta e si
    // riprende quando torna visibile o al primo gesto (iOS lo richiede).
    c.onstatechange = function () {
      if (A.enabled && !document.hidden && c.state !== "running" && c.state !== "closed") {
        try { c.resume(); } catch (e) {}
      }
    };
    document.addEventListener("visibilitychange", function () {
      if (!A.ctx || !A.enabled) return;
      try {
        if (document.hidden) A.ctx.suspend();
        else if (A.ctx.state !== "running") A.ctx.resume();
      } catch (e) {}
    });
    document.addEventListener("pointerdown", function () {
      if (!A.ctx || !A.enabled || document.hidden) return;
      if (A.ctx.state !== "running") { try { A.ctx.resume(); } catch (e) {} }
    }, true);

    A.ready = true;
    applyMix();
    applyFilter();
    applyFx();
    applyLfo();
    return c;
  };

  function makeIR(c, seconds) {
    var len = Math.floor(c.sampleRate * seconds);
    var buf = c.createBuffer(2, len, c.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch);
      var lp = 0;
      for (var i = 0; i < len; i++) {
        var t = i / len;
        var env = Math.pow(1 - t, 2.6) * Math.exp(-t * 2.2);
        var n = (Math.random() * 2 - 1);
        lp += (n - lp) * (0.42 - 0.3 * t); // il riverbero si scurisce nel tempo
        d[i] = lp * env;
      }
      // prime riflessioni
      [0.011, 0.019, 0.031, 0.047].forEach(function (ms, k) {
        var idx = Math.floor((ms + ch * 0.004 + k * 0.002) * c.sampleRate);
        if (idx < len) d[idx] += (k % 2 ? -1 : 1) * 0.35 * (1 - k * 0.18);
      });
    }
    return buf;
  }

  function crushCurve(bits) {
    var n = 4096, curve = new Float32Array(n), levels = Math.pow(2, bits - 1);
    for (var i = 0; i < n; i++) {
      var x = (i / (n - 1)) * 2 - 1;
      curve[i] = Math.round(x * levels) / levels;
    }
    return curve;
  }

  /* Riverbero plate: risposta all'impulso densa e luminosa, senza riflessioni
     discrete; i bassi sono tenuti fuori e gli alti si spengono prima della coda. */
  function makePlateIR(c, seconds) {
    var len = Math.floor(c.sampleRate * seconds);
    var buf = c.createBuffer(2, len, c.sampleRate);
    var fadeLen = Math.max(1, Math.floor(c.sampleRate * 0.003));
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch);
      var lp1 = 0, lp2 = 0, hp = 0;
      for (var i = 0; i < len; i++) {
        var t = i / len;
        var n = Math.random() * 2 - 1;
        var cut = 0.9 - 0.76 * t;            // passa-basso che si chiude man mano (damping)
        lp1 += (n - lp1) * cut;
        lp2 += (lp1 - lp2) * cut;
        hp += (lp2 - hp) * 0.03;             // toglie i bassi (≈ 230 Hz a 48 kHz)
        var env = Math.exp(-t * 4.6) * (1 - t); // ~ -45 dB in coda
        var fade = i < fadeLen ? i / fadeLen : 1;
        d[i] = (lp2 - hp) * env * fade;
      }
    }
    return buf;
  }

  /* Riverbero leggero per il profilo mobile: piccola rete di linee di ritardo
     in parallelo con feedback e smorzamento (niente convoluzione FFT), con una
     lieve modulazione dei tempi per evitare risonanze metalliche. Restituisce
     { input, output } da collegare come un normale blocco. */
  function buildLightVerb(c, cfg) {
    var input = c.createGain(); input.gain.value = 1;
    var hp = c.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = cfg.hp || 260; hp.Q.value = 0.5;
    input.connect(hp);
    var sum = c.createGain(); sum.gain.value = cfg.level == null ? 0.4 : cfg.level;
    var mod = c.createOscillator(); mod.type = "sine"; mod.frequency.value = 0.29;
    var modG = c.createGain(); modG.gain.value = 0.0011;
    mod.connect(modG); mod.start();
    cfg.times.forEach(function (t, i) {
      var d = c.createDelay(0.5); d.delayTime.value = t;
      try { modG.connect(d.delayTime); } catch (e) {}
      var fb = c.createGain(); fb.gain.value = cfg.fb;
      var damp = c.createBiquadFilter(); damp.type = "lowpass"; damp.frequency.value = cfg.damp || 3200; damp.Q.value = 0.3;
      hp.connect(d);
      d.connect(damp); damp.connect(fb); fb.connect(d);
      var pan = panNode(cfg.pan && cfg.pan[i] != null ? cfg.pan[i] : 0);
      d.connect(pan); pan.connect(sum);
    });
    return { input: input, output: sum, nodes: [mod] };
  }

  /* Saturazione morbida simile al nastro magnetico: guadagno unitario ai bassi livelli. */
  function tapeCurve() {
    var n = 2048, curve = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var x = (i / (n - 1)) * 2 - 1;
      curve[i] = Math.tanh(x * 3.2) / 3.2;
    }
    return curve;
  }

  /* Buffer per il sample & hold: 128 gradini costanti di 40 campioni a 8 kHz
     (200 passi al secondo a velocità 1), valori casuali in [-1, 1]. */
  function makeSHBuffer(c) {
    var steps = 128, buf = c.createBuffer(1, steps * SH_STEP, SH_RATE), d = buf.getChannelData(0);
    for (var s = 0; s < steps; s++) {
      var v = Math.random() * 2 - 1;
      for (var k = 0; k < SH_STEP; k++) d[s * SH_STEP + k] = v;
    }
    return buf;
  }

  function noiseBuffer() {
    if (A._noiseBuf) return A._noiseBuf;
    var c = A.ctx, len = Math.floor(c.sampleRate * (LITE ? 1.2 : 2.5));
    var buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    A._noiseBuf = buf;
    return buf;
  }

  /* ------------------------------------------------------- accensione */
  A.setEnabled = function (on) {
    A.enabled = !!on;
    if (on) {
      if (!A.init()) { A.enabled = false; return false; }
      if (A.ctx.state !== "running") { try { A.ctx.resume(); } catch (e) {} }
      var t = now();
      var lvl = Math.max(0.0001, A.volume * MASTER_MAX);
      A.master.gain.cancelScheduledValues(t);
      A.master.gain.setValueAtTime(Math.max(0.0001, A.master.gain.value), t);
      A.master.gain.exponentialRampToValueAtTime(lvl, t + 0.25);
      if (A.labGain) {
        A.labGain.gain.cancelScheduledValues(t);
        A.labGain.gain.setValueAtTime(Math.max(0.0001, A.labGain.gain.value), t);
        A.labGain.gain.exponentialRampToValueAtTime(lvl, t + 0.25);
      }
      if (A.ambience) A._startAmb();
      return true;
    } else {
      if (A.ctx) {
        var t2 = now();
        try {
          A.master.gain.cancelScheduledValues(t2);
          A.master.gain.setTargetAtTime(0.0001, t2, 0.05);
        } catch (e) {}
        try {
          if (A.labGain) {
            A.labGain.gain.cancelScheduledValues(t2);
            A.labGain.gain.setTargetAtTime(0.0001, t2, 0.05);
          }
        } catch (e) {}
      }
      A._stopAmb();
    }
    return A.enabled;
  };

  A.setVolume = function (v) {
    A.volume = clamp(Number(v) || 0, 0, 1);
    if (A.ctx && A.enabled) {
      var t = now();
      var lvl = Math.max(0.0001, A.volume * MASTER_MAX);
      A.master.gain.cancelScheduledValues(t);
      A.master.gain.setTargetAtTime(lvl, t, 0.04);
      if (A.labGain) {
        A.labGain.gain.cancelScheduledValues(t);
        A.labGain.gain.setTargetAtTime(lvl, t, 0.04);
      }
    }
  };

  A.setAmbience = function (on) {
    A.ambience = !!on;
    if (A.ambience && A.enabled) A._startAmb(); else A._stopAmb();
  };

  /** Attiva/disattiva solo i suoni dell'interfaccia (transizioni, clic, hover). */
  A.setUiSounds = function (on) { A.uiSounds = !!on; };

  /* ------------------------------------------------------------ mixer */
  function rampParam(node, value, time) {
    if (!node) return;
    try {
      var t = time || now();
      node.gain.cancelScheduledValues(t);
      node.gain.setTargetAtTime(Math.max(0.0001, value), t, 0.06);
    } catch (e) {}
  }

  function applyMix() {
    if (!A.ready) return;
    rampParam(A.droneDry, A.droneLevel * 0.8);
    rampParam(A.crushGain, A.crushLevel * 0.85);
    rampParam(A.binGain, A.binauralLevel * 0.13);
    if (A._bin) {
      try {
        var t = now();
        A._bin.L.frequency.setTargetAtTime(BIN_BASE, t, 0.08);
        A._bin.R.frequency.setTargetAtTime(BIN_BASE + A.beatRate, t, 0.08);
      } catch (e) {}
    }
  }

  A.setDroneLevel = function (v) { A.droneLevel = clamp(Number(v) || 0, 0, 1); applyMix(); };
  A.setCrushLevel = function (v) { A.crushLevel = clamp(Number(v) || 0, 0, 1); applyMix(); };
  A.setBinauralLevel = function (v) { A.binauralLevel = clamp(Number(v) || 0, 0, 1); applyMix(); };
  A.setBeatRate = function (v) { A.beatRate = clamp(Number(v) || 0, 1, 14); applyMix(); };

  /* ------------------------------------------------------------ filtro */
  function applyFilter() {
    if (!A.ready) return;
    var t = now(), cfg = A.filterCfg;
    try {
      A.filterNode.type = cfg.enabled ? cfg.type : "allpass";
      A.filterNode.frequency.setTargetAtTime(cfg.enabled ? filterHz(cfg.freq) : (A.ctx ? Math.min(16000, A.ctx.sampleRate * 0.49) : 16000), t, 0.03);
      A.filterNode.Q.setTargetAtTime(cfg.q, t, 0.03);
    } catch (e) {}
  }

  A.setFilter = function (f) {
    if (f) {
      if (f.enabled != null) A.filterCfg.enabled = !!f.enabled;
      if (f.type && FILTER_TYPES[f.type]) A.filterCfg.type = f.type;
      if (f.freq != null) A.filterCfg.freq = clamp(Number(f.freq) || 0, 0, 1);
      if (f.q != null) A.filterCfg.q = clamp(Number(f.q) || 0.7, 0.3, 12);
    }
    applyFilter();
  };

  /* ------------------------------------------------------------ effetti */
  function applyFx() {
    if (!A.ready) return;
    rampParam(A.plateGain, A.plateLevel * FX_PLATE);
    rampParam(A.delayGain, A.delayLevel * FX_DELAY);
  }
  /* Porta le testine del delay al tempo corrente con una rampa a velocità
     limitata (vedi retimeTape): nessun salto, quindi nessun click. */
  function scheduleTapeTime() {
    if (!A.ready || !A._tape || !A._tape.retime) return;
    A._tape.retime();
  }

  A.setPlateLevel = function (v) { A.plateLevel = clamp(Number(v) || 0, 0, 1); applyFx(); };
  A.setDelayLevel = function (v) { A.delayLevel = clamp(Number(v) || 0, 0, 1); applyFx(); };
  A.setDelayTime = function (v) { A.delayTime = clamp(Number(v) || 0.36, 0.12, 0.8); scheduleTapeTime(); };

  /* --------------------------------------------------------------- LFO */
  function applyLfo() {
    if (!A.ready || !A._lfo) return;
    var t = now();
    [1, 2].forEach(function (n) {
      var cfg = n === 1 ? A.lfo1 : A.lfo2, l = A._lfo[n];
      if (!cfg || !l) return;
      try {
        l.freq = cfg.rate;
        l.sine.frequency.setTargetAtTime(cfg.rate, t, 0.03);
        if (cfg.wave === "sh" && l.ensureSh) l.ensureSh(l);
        if (l.sh) l.sh.playbackRate.setTargetAtTime(cfg.rate / SH_STEP_RATE, t, 0.03);
        l.sineGain.gain.setTargetAtTime(cfg.wave === "sh" ? 0 : 1, t, 0.02);
        if (l.shGain) l.shGain.gain.setTargetAtTime(cfg.wave === "sh" ? 1 : 0, t, 0.02);
        if (n === 1) {
          // il taglio del filtro oscilla in ottave (detune in cents)
          l.depth.gain.setTargetAtTime(cfg.depth * LFO1_CENTS, t, 0.04);
        } else {
          // ampiezza tra (1 - depth) e 1, così non supera mai il livello nominale
          l.depth.gain.setTargetAtTime(cfg.depth * 0.5, t, 0.04);
          A.ampMod.gain.setTargetAtTime(1 - cfg.depth * 0.5, t, 0.04);
        }
      } catch (e) {}
    });
  }

  /** Configura l'LFO 1 (filtro) o 2 (amplificazione): { wave: "sine"|"sh", rate, depth }. */
  A.setLfo = function (which, cfg) {
    var c = which === 2 ? A.lfo2 : A.lfo1;
    if (cfg) {
      if (cfg.wave === "sine" || cfg.wave === "sh") c.wave = cfg.wave;
      if (cfg.rate != null) c.rate = clamp(Number(cfg.rate) || LFO_RATE_MIN, LFO_RATE_MIN, LFO_RATE_MAX);
      if (cfg.depth != null) c.depth = clamp(Number(cfg.depth) || 0, 0, 1);
    }
    applyLfo();
  };

  /* ---------------------------------------------------- drone wavetable */
  /* Ogni voce del drone è un oscillatore a tabella d'onda (PeriodicWave) che
     sfuma lentamente tra due timbri (tilt armonico diverso) e circola tra
     gradi della scala scelta; le tre voci mantengono note sempre distinte. */
  function makeWave(c, tilt, evenAmt) {
    var N = LITE ? 16 : 32, real = new Float32Array(N), imag = new Float32Array(N);
    for (var n = 1; n < N; n++) {
      var amp = Math.pow(n, -tilt) * (n > 1 && n % 2 === 0 ? evenAmt : 1);
      var ph = Math.random() * Math.PI * 2;
      real[n] = amp * Math.sin(ph);
      imag[n] = amp * Math.cos(ph);
    }
    try { return c.createPeriodicWave(real, imag, { disableNormalization: false }); }
    catch (e) { return c.createPeriodicWave(real, imag); }
  }

  function emitDrone() {
    try {
      document.dispatchEvent(new CustomEvent("auris:drone", {
        detail: { scale: A.currentScale, label: A.currentScaleLabel, route: A._sceneRoute }
      }));
    } catch (e) {}
  }

  function chooseScale() {
    var amb = A._amb;
    if (!amb) return;
    var want = A.scaleSetting;
    if (!SCALE_BY_ID[want] || !SCALE_BY_ID[want].steps) {
      var pool = TONAL_SCALE_IDS.filter(function (id) { return id !== amb.scaleId; });
      want = pool[Math.floor(Math.random() * pool.length)];
    }
    amb.scaleId = want;
    amb.steps = SCALE_BY_ID[want].steps;
    A.currentScale = want;
    A.currentScaleLabel = SCALE_BY_ID[want].label;
    emitDrone();
  }

  function droneFreq(amb, deg, mul) {
    var s = amb.steps, len = s.length;
    var oct = Math.floor(deg / len);
    return midi(amb.rootMidi + oct * 12 + s[((deg % len) + len) % len]) * mul;
  }

  function setVoiceFreq(v, f, glide) {
    var t = now(), g = glide == null ? 0.6 : glide;
    [v.oa, v.ob].forEach(function (o) {
      try {
        o.frequency.cancelScheduledValues(t);
        if (g <= 0.05) { o.frequency.setValueAtTime(f, t); }
        else {
          o.frequency.setValueAtTime(Math.max(20, o.frequency.value || f), t);
          o.frequency.exponentialRampToValueAtTime(Math.max(20, f), t + g);
        }
      } catch (e) {}
    });
    v.freq = f;
  }

  function initialDegrees(len) {
    if (len <= 1) return [0, 0, 0];
    var d0 = 0;
    var d1 = clamp(Math.round((len - 1) * 0.4), 1, len - 1);
    var d2 = clamp(Math.round((len - 1) * 0.72), 1, len - 1);
    if (d2 === d1) d2 = d1 === len - 1 ? Math.max(1, d1 - 1) : d1 + 1;
    if (d2 === d0) d2 = len - 1;
    if (d1 === d0) d1 = len > 1 ? 1 : 0;
    return [d0, d1, d2];
  }

  function retuneVoices(glide) {
    var amb = A._amb;
    if (!amb) return;
    amb.rootMidi = rootMidiOf(A._sceneRoute);
    chooseScale();
    amb.degree = initialDegrees(amb.steps.length);
    amb.rot = 0;
    for (var i = 0; i < amb.voices.length; i++) {
      var v = amb.voices[i];
      setVoiceFreq(v, droneFreq(amb, amb.degree[i], v.mul), glide);
    }
  }

  function rotateDrone() {
    var amb = A._amb;
    if (!amb) return;
    var len = amb.steps.length;
    if (len < 2) return;
    var i = amb.rot % amb.voices.length;
    amb.rot++;
    var used = [];
    amb.voices.forEach(function (_, k) { if (k !== i) used.push(amb.degree[k]); });
    var cand = [];
    for (var d = 0; d < len; d++) {
      if (used.indexOf(d) < 0 && d !== amb.degree[i]) cand.push(d);
    }
    if (!cand.length) {
      for (var d2 = 0; d2 < len; d2++) if (d2 !== amb.degree[i]) cand.push(d2);
    }
    if (!cand.length) return;
    var nd = cand[Math.floor(Math.random() * cand.length)];
    amb.degree[i] = nd;
    var v = amb.voices[i];
    setVoiceFreq(v, droneFreq(amb, nd, v.mul), 0.55 + Math.random() * 0.35);
    var pan = (Math.random() * 1.1 - 0.55);
    try { if (v.pan && v.pan.pan) v.pan.pan.setTargetAtTime(pan, now(), 0.6); } catch (e) {}
  }

  function scheduleDrone() {
    if (!A._amb) return;
    A._amb.timer = setTimeout(function () {
      if (!A._amb) return;
      if (!document.hidden) rotateDrone();
      scheduleDrone();
    }, 3400 + Math.random() * 3200);
  }

  A._startAmb = function () {
    if (A._amb || !A.ctx) return;
    var c = A.ctx, t = now();
    var out = c.createGain(); out.gain.value = 0.0001;
    out.connect(A.droneDry);
    out.connect(A.crushIn);
    out.gain.exponentialRampToValueAtTime(1, t + 3.2);

    var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 1150; lp.Q.value = 0.8;
    lp.connect(out);

    var nodes = [];
    // filtro che respira lentamente
    var flfo = c.createOscillator(); flfo.frequency.value = 0.017;
    var flg = c.createGain(); flg.gain.value = 640;
    flfo.connect(flg); flg.connect(lp.frequency); flfo.start(); nodes.push(flfo);

    A._sceneRoute = A._current;
    var amb = {
      out: out, lp: lp, voices: [], nodes: nodes, timer: null,
      rootMidi: rootMidiOf(A._sceneRoute), scaleId: null, steps: null,
      degree: [0, 0, 0], rot: 0
    };
    A._amb = amb;
    amb.rootMidi = rootMidiOf(A._sceneRoute);
    chooseScale();
    amb.degree = initialDegrees(amb.steps.length);

    var vGain = [0.17, 0.15, 0.13];
    var vMul = [1, 2, 2];
    var vPan = [-0.28, 0.3, 0];
    // Mobile: un solo morph e una sola deriva condivisi tra le tre voci
    // (stessi movimenti lenti, quattro oscillatori in meno).
    var shMorph = null, shDrift = null;
    if (LITE) {
      shMorph = c.createOscillator(); shMorph.frequency.value = 0.026;
      shDrift = c.createOscillator(); shDrift.frequency.value = 0.052;
      shMorph.start(t); shDrift.start(t);
      nodes.push(shMorph, shDrift);
    }
    for (var i = 0; i < 3; i++) {
      var f0 = droneFreq(amb, amb.degree[i], vMul[i]);
      var oa = c.createOscillator(); oa.setPeriodicWave(makeWave(c, 1.18 + i * 0.17, 0.55));
      var ob = c.createOscillator(); ob.setPeriodicWave(makeWave(c, 2.05 + i * 0.14, 0.3));
      oa.frequency.value = f0; ob.frequency.value = f0 * 1.0015;

      var ga = c.createGain(); ga.gain.value = 0.5;
      var gb = c.createGain(); gb.gain.value = 0.5;
      var pan = panNode(vPan[i]);
      var vg = c.createGain(); vg.gain.value = vGain[i];

      oa.connect(ga); ob.connect(gb); ga.connect(pan); gb.connect(pan); pan.connect(vg); vg.connect(lp);

      // morph lento tra i due timbri (wavetable crossfade)
      var morph = shMorph, drift = shDrift;
      if (!LITE) {
        morph = c.createOscillator(); morph.frequency.value = 0.019 + i * 0.011;
        drift = c.createOscillator(); drift.frequency.value = 0.041 + i * 0.017;
        nodes.push(morph, drift);
      }
      var mgA = c.createGain(); mgA.gain.value = 0.5; morph.connect(mgA); mgA.connect(ga.gain);
      var mgB = c.createGain(); mgB.gain.value = -0.5; morph.connect(mgB); mgB.connect(gb.gain);

      // leggera deriva di intonazione
      var dg = c.createGain(); dg.gain.value = 6; drift.connect(dg); dg.connect(oa.detune); dg.connect(ob.detune);

      oa.start(t); ob.start(t);
      if (!LITE) { morph.start(t); drift.start(t); }
      nodes.push(oa, ob);
      amb.voices.push({ oa: oa, ob: ob, pan: pan, gain: vg, mul: vMul[i], freq: f0 });
    }

    scheduleDrone();
  };

  A._stopAmb = function () {
    if (!A._amb || !A.ctx) { A._amb = null; return; }
    var a = A._amb, t = now();
    A._amb = null;
    if (a.timer) clearTimeout(a.timer);
    try {
      a.out.gain.cancelScheduledValues(t);
      a.out.gain.setTargetAtTime(0.0001, t, 0.25);
      setTimeout(function () {
        a.nodes.forEach(function (n) { try { n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
        try { a.out.disconnect(); } catch (e) {}
      }, 1400);
    } catch (e) {}
  };

  /* ---------------------------------------------------------- scene/scale */
  /** Cambia la scena (pagina): il drone cambia radice e, se la scala è
      random, ne sceglie una nuova. Sicuro anche se l'audio è spento. */
  A.setScene = function (route) {
    if (ROOTS[route] == null) route = "home";
    var changed = route !== A._sceneRoute;
    A._current = route;
    A._sceneRoute = route;
    if (changed && A._amb) retuneVoices(0.6);
  };

  A.setScaleSetting = function (id) {
    if (!SCALE_BY_ID[id]) id = "random";
    var prev = A.scaleSetting;
    A.scaleSetting = id;
    if (A._amb && (id !== "random" || prev !== "random")) retuneVoices(0.45);
  };

  /* ------------------------------------------------------- primitives */
  function panNode(pan) {
    if (A.ctx.createStereoPanner) {
      var p = A.ctx.createStereoPanner();
      p.pan.value = clamp(pan || 0, -1, 1);
      return p;
    }
    return A.ctx.createGain();
  }

  /* ------------------------------------------------------------ FM */
  var FM_PRESETS = {
    sine:     { ratio: 2.01,  index: 4.4, ratio2: 3.53, idx2: 1.7 },
    triangle: { ratio: 3.17,  index: 3.8, ratio2: 1.41, idx2: 1.5 },
    square:   { ratio: 1.414, index: 6.4, ratio2: 2.76, idx2: 2.6 },
    saw:      { ratio: 2.76,  index: 5.6, ratio2: 4.07, idx2: 2.2 },
    bell:     { ratio: 3.53,  index: 5.8, ratio2: 1.99, idx2: 2.1 },
    metal:    { ratio: 4.73,  index: 7.2, ratio2: 2.37, idx2: 3.0 },
    wood:     { ratio: 0.5,   index: 5.2, ratio2: 1.41, idx2: 2.6 },
    bass:     { ratio: 0.5,   index: 6.2, ratio2: 1.5,  idx2: 2.2 }
  };

  /**
   * Voce sintetica FM (carrier + due modulatori, indice di modulazione con
   * inviluppo: attacco brillante e coda più morbida).
   * opts: freq, glideTo, type (preset), dur, gain, attack, pan, space, delay,
   *       detune, filter{type,freq,to,q}, ratio, index, ratio2, index2
   */
  A.voice = function (opts) {
    if (!A.enabled || !A.ctx) return null;
    var c = A.ctx, t0 = now() + (opts.delay || 0);
    var dur = Math.max(0.03, opts.dur || 0.4);
    var peak = clamp(opts.gain == null ? 0.1 : opts.gain, 0.0002, 0.3);
    var attack = Math.min(opts.attack == null ? 0.008 : opts.attack, dur * 0.5);
    var f0 = Math.max(20, opts.freq || 220);
    var f1 = opts.glideTo ? Math.max(20, opts.glideTo) : 0;
    var pre = FM_PRESETS[opts.type] || FM_PRESETS.sine;
    var ratio = opts.ratio || pre.ratio;
    var index = opts.index == null ? pre.index : opts.index;
    var ratio2 = opts.ratio2 || pre.ratio2;
    var index2 = opts.index2 == null ? pre.idx2 : opts.index2;

    var carrier = c.createOscillator();
    carrier.type = "sine";
    carrier.frequency.setValueAtTime(f0, t0);
    if (f1) carrier.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    if (opts.detune) carrier.detune.value = opts.detune;

    var mods = [];
    function addMod(r, idx, decay) {
      if (!(idx > 0) || !(r > 0)) return;
      var m = c.createOscillator(); m.type = "sine";
      var mf0 = f0 * r;
      m.frequency.setValueAtTime(mf0, t0);
      if (f1) m.frequency.exponentialRampToValueAtTime(f1 * r, t0 + dur);
      var depth = Math.max(1, idx * mf0);
      var mg = c.createGain();
      mg.gain.setValueAtTime(depth, t0);
      mg.gain.exponentialRampToValueAtTime(Math.max(1, depth * 0.14), t0 + dur * decay);
      mg.gain.exponentialRampToValueAtTime(0.01, t0 + Math.max(dur, attack + 0.03));
      m.connect(mg); mg.connect(carrier.frequency);
      m.start(t0); m.stop(t0 + dur + 0.08);
      mods.push(m, mg);
    }
    addMod(ratio, index, 0.42);
    if (!LITE) addMod(ratio2, index2, 0.6);

    var vca = c.createGain();
    vca.gain.setValueAtTime(0.0001, t0);
    vca.gain.exponentialRampToValueAtTime(peak, t0 + attack);
    vca.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * 0.35), t0 + attack + (dur - attack) * 0.35);
    vca.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

    var tail = vca;
    if (opts.filter) {
      var f = c.createBiquadFilter();
      f.type = opts.filter.type || "lowpass";
      f.frequency.setValueAtTime(opts.filter.freq || 800, t0);
      if (opts.filter.to) f.frequency.exponentialRampToValueAtTime(opts.filter.to, t0 + dur);
      f.Q.value = opts.filter.q == null ? 0.7 : opts.filter.q;
      vca.connect(f); tail = f;
    }
    var p = panNode(opts.pan || 0);
    tail.connect(p);
    if (opts.space) {
      var dg = c.createGain(); dg.gain.value = 0.9; p.connect(dg); dg.connect(A.dry);
      var wg = c.createGain(); wg.gain.value = opts.space === true ? 0.7 : opts.space; p.connect(wg); wg.connect(A.wetIn);
    } else {
      p.connect(A.dry);
    }

    carrier.connect(vca);
    carrier.start(t0);
    carrier.stop(t0 + dur + 0.08);
    carrier.onended = function () {
      try {
        carrier.disconnect(); mods.forEach(function (n) { n.disconnect(); });
        vca.disconnect(); if (tail !== vca) tail.disconnect(); p.disconnect();
      } catch (e) {}
    };
    return { osc: carrier, gain: vca, pan: p };
  };

  /**
   * Rumore filtrato. opts: dur, gain, type (bandpass|highpass|lowpass), freq, to, q, attack, pan, space, delay, rate
   */
  A.noise = function (opts) {
    if (!A.enabled || !A.ctx) return null;
    var c = A.ctx, t0 = now() + (opts.delay || 0);
    var dur = Math.max(0.03, opts.dur || 0.25), peak = clamp(opts.gain == null ? 0.06 : opts.gain, 0.0002, 0.2);
    var src = c.createBufferSource(); src.buffer = noiseBuffer();
    src.loop = true; src.loopStart = 0; src.loopEnd = src.buffer.duration * (0.5 + Math.random() * 0.5);
    var f = c.createBiquadFilter(); f.type = opts.type || "bandpass";
    f.frequency.setValueAtTime(opts.freq || 1000, t0);
    if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur);
    f.Q.value = opts.q == null ? 0.9 : opts.q;
    var vca = c.createGain();
    var a = Math.min(opts.attack == null ? 0.01 : opts.attack, dur * 0.5);
    vca.gain.setValueAtTime(0.0001, t0);
    vca.gain.exponentialRampToValueAtTime(peak, t0 + a);
    vca.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var p = panNode(opts.pan || 0);
    src.connect(f); f.connect(vca); vca.connect(p); p.connect(A.dry);
    if (opts.space) { var w = c.createGain(); w.gain.value = opts.space === true ? 0.6 : opts.space; p.connect(w); w.connect(A.wetIn); }
    src.start(t0, Math.random() * src.buffer.duration * 0.6);
    src.stop(t0 + dur + 0.05);
    src.onended = function () { try { src.disconnect(); f.disconnect(); vca.disconnect(); p.disconnect(); } catch (e) {} };
    return src;
  };

  /* ------------------------------------------------------- UI sounds */
  /* Tutti i motivi dell'interfaccia sono FM con indici di modulazione alti e
     rapporti non interi: timbri metallici/bellici, mai sinusoidi pure. */
  function motif(root, steps, opts) {
    opts = opts || {};
    steps.forEach(function (st, i) {
      A.voice({
        freq: root * Math.pow(2, st.semi / 12),
        glideTo: st.glide ? root * Math.pow(2, st.glide / 12) : 0,
        type: st.type || opts.type || "bell",
        ratio: st.ratio, index: st.index, ratio2: st.ratio2, index2: st.index2,
        dur: st.dur || opts.dur || 0.9,
        gain: (st.gain || 0.07) * (opts.gain == null ? 1 : opts.gain),
        attack: st.attack == null ? 0.006 : st.attack,
        pan: (st.pan == null ? (i - (steps.length - 1) / 2) * 0.22 : st.pan),
        space: st.space == null ? 0.7 : st.space,
        delay: (st.at || 0) + (opts.delay || 0)
      });
    });
  }

  A.ui = function (kind, data) {
    if (!A.enabled || !A.ctx || !A.uiSounds) return;
    var t = now();
    if (kind === "hover") {
      if (t - A._lastHover < 0.09) return;
      A._lastHover = t;
      A.voice({ freq: rootOf(A._current) * 4, dur: 0.06, gain: 0.012, type: "bell", ratio: 3.01, index: 2.6, index2: 0, pan: 0.15 });
      return;
    }
    data = data || {};
    var from = rootOf(data.from || A._current), to = rootOf(data.to || A._current);
    switch (kind) {
      case "nav":
        A._current = data.to || A._current;
        A.setScene(A._current);
        motif(to, [
          { semi: 12, gain: 0.07, dur: 1.2, ratio: 3.53, index: 6.8, type: "bell", pan: -0.18 },
          { semi: 19, gain: 0.05, at: 0.075, dur: 1.05, ratio: 1.414, index: 8.2, type: "metal", pan: 0.22 },
          { semi: 24, gain: 0.032, at: 0.16, dur: 0.9, ratio: 2.76, index: 5.6, type: "metal", pan: 0.38 }
        ]);
        A.voice({ freq: to * 2.4, glideTo: to * 0.6, dur: 0.26, gain: 0.04, ratio: 1.5, index: 11, idx2: 4, ratio2: 3.1, type: "metal", space: 0.6, pan: 0.1 });
        A.noise({ dur: 0.3, gain: 0.022, type: "bandpass", freq: 620, to: 2300, q: 0.7, attack: 0.08, space: 0.5, pan: -0.2 });
        break;
      case "back":
        A._current = data.to || A._current;
        A.setScene(A._current);
        A.voice({ freq: from * 2, glideTo: to, dur: 0.34, gain: 0.055, ratio: 1.41, index: 9.5, idx2: 3.4, ratio2: 3.17, type: "metal", space: 0.6 });
        motif(to, [{ semi: 12, gain: 0.05, dur: 0.8, ratio: 2.37, index: 6.4, type: "bell", at: 0.05 }]);
        break;
      case "click":
        A.voice({ freq: 1174, glideTo: 880, dur: 0.055, gain: 0.032, ratio: 3.53, index: 8.5, idx2: 2.8, ratio2: 5.2, type: "metal", pan: 0.1 });
        break;
      case "open":
        motif(to, [
          { semi: 12, gain: 0.052, dur: 0.45, ratio: 1.414, index: 7.4, type: "metal", pan: -0.1 },
          { semi: 19, gain: 0.042, at: 0.055, dur: 0.55, ratio: 3.17, index: 8.6, type: "bell", pan: 0.15 }
        ]);
        break;
      case "close":
        motif(to, [
          { semi: 24, gain: 0.04, dur: 0.32, ratio: 2.37, index: 8.0, type: "metal", pan: 0.12 },
          { semi: 12, gain: 0.046, at: 0.05, dur: 0.5, ratio: 1.414, index: 6.6, type: "bell", pan: -0.1 }
        ]);
        break;
      case "select":
        motif(to, [
          { semi: 12, gain: 0.05, dur: 0.18, ratio: 4.73, index: 7.8, type: "metal", pan: -0.08 },
          { semi: 17, gain: 0.042, at: 0.045, dur: 0.34, ratio: 2.76, index: 9.0, type: "metal", pan: 0.12 }
        ]);
        break;
      case "success":
        motif(to, [
          { semi: 12, gain: 0.055, dur: 0.45, ratio: 3.53, index: 7.2, type: "bell", pan: -0.15 },
          { semi: 16, gain: 0.05, at: 0.085, dur: 0.5, ratio: 1.414, index: 8.8, type: "metal", pan: 0.05 },
          { semi: 19, gain: 0.045, at: 0.17, dur: 0.85, ratio: 2.37, index: 7.6, type: "bell", pan: 0.2 },
          { semi: 24, gain: 0.03, at: 0.25, dur: 1.0, ratio: 4.73, index: 6.0, type: "metal", pan: 0.3 }
        ]);
        break;
      case "error":
        A.voice({ freq: to * 1.5, glideTo: to * 1.2, dur: 0.17, gain: 0.05, ratio: 0.5, index: 9.5, idx2: 3.2, ratio2: 1.41, type: "wood" });
        A.voice({ freq: to * 1.5 * Math.pow(2, 1 / 12), glideTo: to * 1.05, dur: 0.24, gain: 0.05, ratio: 0.5, index: 11, idx2: 4, ratio2: 2.76, type: "wood", delay: 0.025 });
        break;
      case "toggleOn":
        motif(to, [
          { semi: 0, gain: 0.05, dur: 0.24, ratio: 2.76, index: 6.8, type: "metal", pan: -0.12 },
          { semi: 7, gain: 0.05, at: 0.065, dur: 0.24, ratio: 1.99, index: 8.0, type: "bell", pan: 0 },
          { semi: 12, gain: 0.055, at: 0.13, dur: 0.55, ratio: 3.53, index: 7.4, type: "bell", pan: 0.15 }
        ]);
        break;
      case "toggleOff":
        motif(from, [
          { semi: 12, gain: 0.045, dur: 0.24, ratio: 3.17, index: 7.6, type: "metal", pan: 0.15 },
          { semi: 7, gain: 0.045, at: 0.065, dur: 0.24, ratio: 1.41, index: 8.0, type: "bell", pan: 0 },
          { semi: 0, gain: 0.05, at: 0.13, dur: 0.5, ratio: 0.5, index: 7.0, type: "wood", pan: -0.12 }
        ]);
        break;
      case "book":
        // fruscio di pagina + tonfo sordo FM + campanella modulata
        A.noise({ dur: 0.42, gain: 0.05, type: "bandpass", freq: 700, to: 2400, q: 0.7, attack: 0.12, space: 0.35, pan: 0.25 });
        A.voice({ freq: 98, glideTo: 56, dur: 0.24, gain: 0.075, ratio: 0.5, index: 8.5, idx2: 2.6, ratio2: 1.41, type: "wood", delay: 0.27, pan: 0, space: 0.2 });
        motif(to, [{ semi: 0, gain: 0.03, dur: 1.2, at: 0.3, ratio: 3.17, index: 5.8, type: "bell" }]);
        break;
      case "bookBack":
        A.noise({ dur: 0.38, gain: 0.045, type: "bandpass", freq: 2200, to: 600, q: 0.7, attack: 0.1, space: 0.3, pan: -0.25 });
        A.voice({ freq: 84, glideTo: 60, dur: 0.22, gain: 0.065, ratio: 0.5, index: 7.8, idx2: 2.4, ratio2: 1.5, type: "wood", delay: 0.23 });
        break;
      case "notify":
        motif(to, [
          { semi: 24, gain: 0.04, dur: 1.0, ratio: 3.53, index: 7.4, type: "bell", pan: -0.1 },
          { semi: 31, gain: 0.028, at: 0.095, dur: 1.2, ratio: 4.73, index: 8.2, type: "metal", pan: 0.15 }
        ]);
        break;
      case "labStart":
        A.voice({ freq: to, dur: 0.5, gain: 0.055, ratio: 2.01, index: 6.4, idx2: 2.2, ratio2: 3.53, type: "bell", space: 0.7 });
        A.voice({ freq: to * 1.5, dur: 0.7, gain: 0.04, ratio: 3.17, index: 7.8, idx2: 2.6, ratio2: 1.41, type: "metal", space: 0.8, delay: 0.05 });
        break;
      case "labStop":
        A.voice({ freq: to * 1.5, dur: 0.28, gain: 0.05, ratio: 1.414, index: 8.4, idx2: 2.8, ratio2: 2.76, type: "metal", space: 0.4 });
        A.voice({ freq: to, dur: 0.4, gain: 0.052, ratio: 2.01, index: 6.8, idx2: 2.0, ratio2: 3.53, type: "bell", space: 0.4, delay: 0.06 });
        break;
      default:
        break;
    }
  };

  A.test = function () {
    if (!A.enabled) return;
    var r = rootOf(A._current);
    motif(r, [
      { semi: 0, gain: 0.065, dur: 0.3, ratio: 1.41, index: 7.5, type: "metal", pan: -0.2 },
      { semi: 4, gain: 0.065, at: 0.11, dur: 0.3, ratio: 3.17, index: 6.8, type: "bell", pan: -0.08 },
      { semi: 7, gain: 0.065, at: 0.22, dur: 0.45, ratio: 2.37, index: 8.6, type: "metal", pan: 0.08 },
      { semi: 12, gain: 0.072, at: 0.35, dur: 0.9, ratio: 3.53, index: 7.2, type: "bell", pan: 0.2 }
    ]);
  };

  /* helper per il Laboratorio */
  A.midi = midi;
  A.now = now;
  A.panNode = panNode;
  A.noiseBuffer = noiseBuffer;
  A.rootOf = rootOf;
  A.filterHz = filterHz;
  A.SCALES = SCALES;
  A.FILTER_TYPES = FILTER_TYPES;

  /** Crea un bus dedicato al laboratorio, con guadagno controllabile e stop di sicurezza. */
  A.createLabBus = function () {
    if (!A.ctx) return null;
    var g = A.ctx.createGain(); g.gain.value = 1; g.connect(A.dry);
    return g;
  };

  /** Fade pulito di una serie di nodi (per fermare un esperimento senza click). */
  A.fadeStop = function (nodes, gainNode, time) {
    if (!A.ctx) return;
    var t = now() + (time || 0.04);
    try {
      if (gainNode) {
        gainNode.gain.cancelScheduledValues(t);
        gainNode.gain.setValueAtTime(Math.max(0.0001, gainNode.gain.value), t);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      }
    } catch (e) {}
    setTimeout(function () {
      (nodes || []).forEach(function (n) { try { if (n.stop) n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
    }, 120);
  };

  return A;
})();
