/* AURIS — lab.js
 * Laboratorio interattivo di psicoacustica.
 * Ogni esperimento è una dimostrazione qualitativa: non è calibrato in dB SPL
 * e non ha valore diagnostico. I livelli sono limitati per proteggere l'udito.
 */
window.AurisLab = (function () {
  "use strict";
  var A = window.AurisAudio;

  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function db(x) { return Math.pow(10, x / 20); }

  /* ------------------------------------------------------------ utils audio */
  function blip(api, freq, t, dur, gain, pan, type) {
    var c = api.ctx;
    var o = c.createOscillator();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.009, dur * 0.35));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    if (pan && c.createStereoPanner) {
      var p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(api.out);
    } else { g.connect(api.out); }
    o.start(t); o.stop(t + dur + 0.02);
    api.track(o);
    return o;
  }

  function noiseSource(api, buffer) {
    var s = api.ctx.createBufferSource();
    s.buffer = buffer || A.noiseBuffer();
    s.loop = true;
    return s;
  }

  function noiseBurst(api, t, dur, gain, filter) {
    var c = api.ctx, s = noiseSource(api);
    var f = c.createBiquadFilter();
    f.type = filter.type || "bandpass"; f.frequency.setValueAtTime(filter.freq || 1500, t); f.Q.value = filter.q == null ? 0.6 : filter.q;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.004);
    g.gain.setValueAtTime(gain, t + Math.max(0.01, dur - 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(api.out);
    s.start(t, Math.random() * 0.8);
    s.stop(t + dur + 0.03);
    api.track(s);
    return s;
  }

  /* ============================================================== EXPERIMENTI */
  var defs = [];

  /* 1 — Battimenti ------------------------------------------------------- */
  defs.push({
    id: "battimenti", tag: "Consonanza", title: "Battimenti e rugosità",
    aim: "Due toni puri vicini in frequenza: quando la differenza è piccola si sentono pulsazioni, quando cresce si passa alla rugosità e poi a due suoni distinti.",
    hear: "Parti da Δf = 4 Hz: sentirai circa 4 pulsazioni al secondo. Porta Δf a 15–30 Hz: le pulsazioni diventano asprezza. Con Δf oltre 40–60 Hz sentirai due suoni separati. A 440 Hz la banda critica è circa 100 Hz.",
    controls: [
      { k: "f1", label: "Tono A", min: 220, max: 880, step: 1, val: 440, unit: "Hz" },
      { k: "df", label: "Differenza Δf (tono B = A + Δf)", min: 0, max: 80, step: 0.5, val: 4, unit: "Hz" }
    ],
    readout: function (v) {
      var f2 = v.f1 + v.df;
      var zone = v.df < 0.5 ? "un solo tono" : v.df <= 12 ? "battimenti · " + v.df.toFixed(1) + " al secondo" : v.df <= 40 ? "rugosità (fluttuazioni rapide)" : v.df <= 80 ? "due componenti che iniziano a separarsi" : "due suoni distinti";
      return "A = " + v.f1 + " Hz · B = " + f2.toFixed(1) + " Hz · " + zone;
    },
    steps: [
      "Imposta Δf = 4 Hz e ascolta: è il battimento classico.",
      "Aumenta Δf a 10, 20, 35, 60 Hz e descrivi come cambia la qualità (pulsazione → asprezza → separazione).",
      "Cambia il tono A (220 → 880 Hz): la zona di rugosità si sposta con la banda critica."
    ],
    cite: ["Helmholtz (1863)", "Plomp & Levelt (1965), JASA 38, 548", "Zwicker & Fastl, cap. 11"],
    start: function (api) {
      var c = api.ctx, f = api.v.f1, df = api.v.df;
      [f, f + df].forEach(function (fr) {
        var o = c.createOscillator(); o.type = "sine"; o.frequency.value = fr;
        var g = c.createGain(); g.gain.value = 0.19;
        o.connect(g); g.connect(api.out); o.start(); api.track(o);
      });
    }
  });

  /* 2 — Tono mancante ---------------------------------------------------- */
  defs.push({
    id: "virtuale", tag: "Altezza", title: "Tono mancante (pitch virtuale)",
    aim: "Una serie di armoniche fa percepire un'altezza corrispondente alla fondamentale, anche quando la fondamentale non c'è.",
    hear: "Con «fondamentale assente» e f₀ = 200 Hz sentirai un suono grave di circa 200 Hz, benché lo spettro contenga solo 400, 600, 800… Hz. Attiva la fondamentale: il timbro cambia, l'altezza no.",
    controls: [
      { k: "f0", label: "Frequenza fondamentale virtuale f₀", min: 80, max: 400, step: 1, val: 200, unit: "Hz" },
      { k: "n", label: "Numero di armoniche (da 2f₀ in su)", min: 2, max: 8, step: 1, val: 6, unit: "" },
      { k: "fund", label: "Aggiungi la fondamentale f₀ (fuori banda)", type: "toggle", val: 0 }
    ],
    readout: function (v) {
      var parts = []; for (var k = 2; k <= v.n; k++) parts.push(k + "f₀");
      return "f₀ = " + v.f0 + " Hz · parziali: " + parts.join(", ") + " (" + v.f0 * 2 + "–" + v.f0 * v.n + " Hz) · fondamentale " + (v.fund ? "PRESENTE" : "ASSENTE");
    },
    steps: [
      "Ascolta con la fondamentale assente e prova a «canticchiare» la nota che senti.",
      "Attiva la fondamentale: l'altezza percepita non cambia, cambia il timbro.",
      "Abbassa f₀ a 100 Hz: serviranno più armoniche perché il pitch virtuale sia chiaro."
    ],
    cite: ["Schouten (1940)", "Terhardt (1974), JASA 55, 1061", "Moore (2012), cap. 6"],
    start: function (api) {
      var c = api.ctx, f0 = api.v.f0;
      if (Number(api.v.fund) === 1) {
        var o0 = c.createOscillator(); o0.type = "sine"; o0.frequency.value = f0;
        var g0 = c.createGain(); g0.gain.value = 0.13;
        o0.connect(g0); g0.connect(api.out); o0.start(); api.track(o0);
      }
      for (var k = 2; k <= api.v.n; k++) {
        var o = c.createOscillator(); o.type = "sine"; o.frequency.value = f0 * k;
        var g = c.createGain(); g.gain.value = 0.085;
        o.connect(g); g.connect(api.out); o.start(); api.track(o);
      }
    }
  });

  /* 3 — Tono di Shepard / glissando infinito ----------------------------- */
  defs.push({
    id: "shepard", tag: "Illusione", title: "Tono di Shepard e glissando infinito",
    aim: "Otto sinusoidi separate da un'ottava, con un inviluppo a campana in frequenza, salgono all'infinito senza mai salire davvero: l'altezza è relazionale e circolare.",
    hear: "Ascolta per 10–20 secondi senza interruzione: sentirai un tono che sale (o scende) e «si avvolge» su se stesso, senza un salto percepibile. Fermati quando vuoi: il ciclo è continuo.",
    controls: [
      { k: "speed", label: "Velocità (ottave al secondo)", min: 0.04, max: 0.8, step: 0.01, val: 0.2, unit: "oct/s" },
      { k: "dir", label: "Direzione", type: "select", val: "up", options: [{ v: "up", l: "Sale ↑" }, { v: "down", l: "Scende ↓" }] }
    ],
    readout: function (v) { return "Una componente attraversa la zona udibile (≈ 700 Hz) ogni " + (1 / v.speed).toFixed(1) + " s · direzione: " + (v.dir === "up" ? "ascendente" : "discendente"); },
    steps: [
      "Avvia con velocità 0,2 oct/s: segui il tono con l'orecchio finché «salta».",
      "Aumenta la velocità: l'illusione diventa più fluida e circolare.",
      "Confronta con il tono di Shepard del Laboratorio e con la voce di enciclopedia: non c'è un'altezza assoluta di riferimento."
    ],
    cite: ["Shepard (1964), JASA 36, 2346", "Risset (1969), JASA", "Deutsch (a cura di), The Psychology of Music"],
    start: function (api) {
      var c = api.ctx, def = api.def;
      def._p = def._p == null ? 0 : def._p;
      var N = 8, fLo = 55, center = 3.6, sigma = 1.15;
      var oscs = [], gains = [], last = performance.now();
      for (var i = 0; i < N; i++) {
        var o = c.createOscillator(); o.type = "sine";
        var g = c.createGain(); g.gain.value = 0.0001;
        o.connect(g); g.connect(api.out); o.start(); api.track(o);
        oscs.push(o); gains.push(g);
      }
      function circDist(x) { return ((x - center + 4) % 8 + 8) % 8 - 4; }
      function apply(p, immediate) {
        var t = c.currentTime;
        for (var i = 0; i < N; i++) {
          var pos = i + p;
          var m = ((pos % 8) + 8) % 8;
          var f = fLo * Math.pow(2, m);
          var d = circDist(pos);
          var g = 0.1 * Math.exp(-0.5 * Math.pow(d / sigma, 2));
          if (immediate) { oscs[i].frequency.value = f; gains[i].gain.value = g; }
          else {
            oscs[i].frequency.setTargetAtTime(f, t, 0.025);
            gains[i].gain.setTargetAtTime(g, t, 0.03);
          }
        }
      }
      apply(def._p, true);
      var dir = api.v.dir === "down" ? -1 : 1, speed = api.v.speed;
      api.every(function () {
        var n = performance.now(); var dt = Math.min(0.2, (n - last) / 1000); last = n;
        def._p += dir * speed * dt;
        apply(def._p, false);
      }, 45);
    }
  });

  /* 4 — Mascheramento e banda critica ------------------------------------ */
  defs.push({
    id: "mascheramento", tag: "Mascheramento", title: "Banda critica e mascheramento",
    aim: "Un rumore in banda attorno a 1 kHz maschera un tono di 1 kHz. Allargando la banda da 20 a ~160 Hz il mascheramento cresce; oltre la banda critica aggiungere rumore lontano non maschera molto di più.",
    hear: "Mantieni il tono a circa −25 dB. Con banda 20–40 Hz il tono si sente; porta la banda a 100–160 Hz e il tono sparisce o diventa molto più difficile. Oltre ~300 Hz il mascheramento non cresce più di molto: il rumore in eccesso cade fuori dal filtro uditivo centrato su 1 kHz.",
    controls: [
      { k: "bw", label: "Larghezza di banda del rumore (centrata a 1 kHz)", min: 20, max: 1500, step: 10, val: 80, unit: "Hz" },
      { k: "tone", label: "Livello del tono (relativo)", min: -45, max: 0, step: 1, val: -25, unit: "dB" }
    ],
    readout: function (v) { return "Banda " + v.bw + " Hz (≈ " + (v.bw / 160).toFixed(2) + " × banda critica a 1 kHz, ≈ 160 Hz) · tono a " + v.tone + " dB"; },
    steps: [
      "Con banda stretta (20–40 Hz) il tono si sente chiaramente.",
      "Allarga a 80, 120, 160 Hz: il tono diventa via via più difficile da udire.",
      "Continua fino a 1000–1500 Hz: il mascheramento extra è modesto, perché il filtro uditivo a 1 kHz «vede» solo ~160 Hz di rumore."
    ],
    cite: ["Zwicker (1961), JASA 33, 248", "Zwicker & Fastl, cap. 4", "Moore & Glasberg (1983), JASA 74, 750"],
    start: function (api) {
      var c = api.ctx, bw = api.v.bw;
      var n = noiseSource(api);
      var f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1000; f.Q.value = clamp(1000 / bw, 0.35, 45);
      var ng = c.createGain(); ng.gain.value = 0.5;
      n.connect(f); f.connect(ng); ng.connect(api.out); n.start(0, 0.2); api.track(n);
      var o = c.createOscillator(); o.type = "sine"; o.frequency.value = 1000;
      var og = c.createGain(); og.gain.value = 0.22 * db(api.v.tone);
      o.connect(og); og.connect(api.out); o.start(); api.track(o);
    }
  });

  /* 5 — Effetto di precedenza (Haas) ------------------------------------- */
  defs.push({
    id: "precedenza", tag: "Spazio", title: "Effetto di precedenza (Haas)",
    aim: "Due copie identiche di un suono, separate da pochi millisecondi: il sistema uditivo le fonde in un solo evento, localizzato sulla prima arrivata. È il principio che rende possibile la stereofonia e l'audio spaziale.",
    hear: "Con ritardo 0 ms senti un solo suono al centro. Porta il ritardo a 5–25 ms: il suono resta uno solo ma si «sposta» verso il diffusore/cuffia che arriva prima, e diventa più pieno. Oltre 30–40 ms (per questo tipo di burst) inizi a sentire un'eco separata.",
    controls: [
      { k: "delay", label: "Ritardo della seconda copia", min: 0, max: 50, step: 0.5, val: 0, unit: "ms" },
      { k: "echo", label: "Livello della seconda copia", min: -18, max: 0, step: 1, val: 0, unit: "dB" }
    ],
    readout: function (v) {
      var d = v.delay;
      var txt = d < 0.5 ? "copie sovrapposte: un solo evento, più forte (centrato)" : d <= 30 ? "fusione: un solo evento, localizzato sulla prima copia" : d <= 50 ? "zona di transizione: l'eco può diventare udibile" : "";
      return "Ritardo " + d.toFixed(1) + " ms · " + txt + " · seconda copia a " + v.echo + " dB";
    },
    steps: [
      "Ritardo 0 ms: un solo burst al centro.",
      "Ritardo 5–20 ms: il burst resta uno, ma l'immagine si sposta verso la prima copia. Abbassa il livello della seconda copia: la localizzazione non cambia.",
      "Ritardo 35–50 ms: ascolta se compare un'eco distinta. Il limite dipende dal tipo di suono (per la parola è più alto)."
    ],
    cite: ["Wallach, Newman & Rosenzweig (1949)", "Haas (1951), Acustica 1, 49", "Blauert (1997), Spatial Hearing"],
    start: function (api) {
      var c = api.ctx, delayS = api.v.delay / 1000, echoG = db(api.v.echo);
      var next = c.currentTime + 0.08;
      function schedule() {
        while (next < c.currentTime + 0.35) {
          var t = next, off = Math.random() * 1.0;
          [0, 1].forEach(function (copy) {
            var tt = t + (copy ? delayS : 0);
            var g = copy ? echoG : 1;
            var s = noiseSource(api);
            var f = c.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1400; f.Q.value = 0.55;
            var env = c.createGain();
            env.gain.setValueAtTime(0.0001, tt);
            env.gain.exponentialRampToValueAtTime(0.22 * g, tt + 0.004);
            env.gain.setValueAtTime(0.22 * g, tt + 0.045);
            env.gain.exponentialRampToValueAtTime(0.0001, tt + 0.07);
            s.connect(f); f.connect(env); env.connect(api.out);
            s.start(tt, off); s.stop(tt + 0.1);
            api.track(s);
          });
          next += 0.8;
        }
      }
      schedule();
      api.every(schedule, 60);
    }
  });

  /* 6 — Battiti binaurali ------------------------------------------------- */
  defs.push({
    id: "binaural", tag: "Spazio", title: "Battiti binaurali (con cautela)",
    aim: "Due toni con frequenze leggermente diverse, uno per orecchio. Il battimento viene «costruito» nel sistema uditivo e non esiste fisicamente nell'aria.",
    hear: "Indossa cuffie stereo. Sentirai una pulsazione lenta al centro della testa, la cui velocità è Δf. Con altoparlanti sentiresti invece battimenti acustici reali. Serve un volume basso e comodo.",
    note: "La ricerca sugli effetti cognitivi o ansiolitici è debole e incoerente: vedi la sezione Miti. Questo esperimento dimostra solo il fenomeno percettivo.",
    controls: [
      { k: "carrier", label: "Frequenza portante (orecchio sinistro)", min: 150, max: 450, step: 5, val: 220, unit: "Hz" },
      { k: "delta", label: "Differenza tra le orecchie", min: 0.5, max: 15, step: 0.5, val: 6, unit: "Hz" }
    ],
    readout: function (v) { return "Sinistra " + v.carrier + " Hz · Destra " + (v.carrier + v.delta) + " Hz · battimento " + v.delta + " Hz · cuffie necessarie"; },
    steps: [
      "Cuffie, volume basso. Trova la differenza che produce la pulsazione più chiara (di solito 4–8 Hz).",
      "Nota che il battimento non si sposta tra le orecchie: è centrale.",
      "Prova senza cuffie: sentirai un battimento acustico reale nell'aria (se i due altoparlanti sono vicini)."
    ],
    cite: ["Oster (1973), Scientific American 229(4)", "Moore (2012), cap. 7", "Garcia-Argibay et al. (2019) — per i limiti della ricerca sugli effetti"],
    start: function (api) {
      var c = api.ctx, f = api.v.carrier, d = api.v.delta;
      [[f, -1], [f + d, 1]].forEach(function (pair) {
        var o = c.createOscillator(); o.type = "sine"; o.frequency.value = pair[0];
        var g = c.createGain(); g.gain.value = 0.15;
        var p = A.panNode(pair[1]);
        o.connect(g); g.connect(p); p.connect(api.out); o.start(); api.track(o);
      });
    }
  });

  /* 7 — Localizzazione: ITD e ILD ---------------------------------------- */
  defs.push({
    id: "localizzazione", tag: "Spazio", title: "Localizzazione: ITD e ILD",
    aim: "Il cervello localizza i suoni confrontando tempo di arrivo (ITD) e livello (ILD) tra le due orecchie. Il peso dei due indizi dipende dalla frequenza: la teoria duplex (Rayleigh, 1907).",
    hear: "Cuffie. Con «ITD» a 0,4–0,6 ms e contenuto a bassa frequenza il suono arriva da sinistra (la copia destra è in ritardo). Con contenuto ad alta frequenza, sposta l'ILD: il suono si sposta verso l'orecchio più forte. Con rumore a banda larga i due indizi collaborano.",
    controls: [
      { k: "itd", label: "ITD — ritardo dell'orecchio destro", min: 0, max: 0.7, step: 0.01, val: 0.3, unit: "ms" },
      { k: "ild", label: "ILD — livello dell'orecchio destro", min: -9, max: 9, step: 1, val: 0, unit: "dB" },
      { k: "content", label: "Contenuto", type: "select", val: "noise", options: [{ v: "noise", l: "Rumore a banda larga" }, { v: "low", l: "Solo basse frequenze (< 1,2 kHz)" }, { v: "high", l: "Solo alte frequenze (> 2,5 kHz)" }] }
    ],
    readout: function (v) {
      var side = v.itd > 0.02 ? "la copia destra arriva dopo → immagine verso sinistra" : "nessun ritardo interaurale";
      return "ITD " + v.itd.toFixed(2) + " ms (≈ " + (v.itd * 0.343).toFixed(1) + " cm di percorso) · ILD " + (v.ild > 0 ? "+" : "") + v.ild + " dB (destra) · " + side;
    },
    steps: [
      "ITD 0,5 ms, contenuto «basse frequenze»: localizzi a sinistra?",
      "Azzera l'ITD e alza l'ILD +6 dB: con «alte frequenze» il suono va a destra.",
      "Con «rumore a banda larga» prova a compensare ITD e ILD: i due indizi si sommano o si contraddicono."
    ],
    cite: ["Rayleigh (1907)", "Blauert (1997), Spatial Hearing", "Wightman & Kistler (1992), JASA 91, 1624"],
    start: function (api) {
      var c = api.ctx, itdS = api.v.itd / 1000, ildLin = db(api.v.ild), content = api.v.content;
      var next = c.currentTime + 0.08;
      function schedule() {
        while (next < c.currentTime + 0.4) {
          var t0 = next;
          var s = noiseSource(api);
          var f = c.createBiquadFilter();
          if (content === "low") { f.type = "lowpass"; f.frequency.value = 1100; f.Q.value = 0.5; }
          else if (content === "high") { f.type = "highpass"; f.frequency.value = 2400; f.Q.value = 0.5; }
          else { f.type = "bandpass"; f.frequency.value = 1100; f.Q.value = 0.3; }
          var env = c.createGain();
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.exponentialRampToValueAtTime(0.2, t0 + 0.012);
          env.gain.setValueAtTime(0.2, t0 + 0.13);
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.17);
          s.connect(f); f.connect(env);
          var merger = c.createChannelMerger(2);
          var lg = c.createGain(); lg.gain.value = 0.85;
          var dly = c.createDelay(0.01); dly.delayTime.value = itdS;
          var rg = c.createGain(); rg.gain.value = 0.85 * clamp(ildLin, 0.25, 3);
          env.connect(lg); lg.connect(merger, 0, 0);
          env.connect(dly); dly.connect(rg); rg.connect(merger, 0, 1);
          merger.connect(api.out);
          s.start(t0, Math.random() * 0.8); s.stop(t0 + 0.2);
          api.track(s);
          next += 0.75;
        }
      }
      schedule();
      api.every(schedule, 80);
    }
  });

  /* 8 — Streaming uditivo ------------------------------------------------- */
  defs.push({
    id: "streaming", tag: "Organizzazione", title: "Streaming uditivo: uno o due flussi?",
    aim: "Una sequenza alternata di due toni può essere udita come un'unica linea che oscilla oppure come due flussi separati, ciascuno con il proprio ritmo. Dipende da separazione in frequenza e velocità (Bregman; van Noorden).",
    hear: "Con separazione piccola (1–3 semitoni) e velocità bassa senti un'unica linea «su-giù». Aumenta separazione (12–24 semitoni) e velocità (10–16 toni/s): sentirai due melodie separate, una acuta e una grave, ciascuna a metà velocità.",
    controls: [
      { k: "sep", label: "Separazione tra i due toni", min: 1, max: 24, step: 1, val: 12, unit: "semitoni" },
      { k: "rate", label: "Velocità (toni al secondo)", min: 3, max: 20, step: 0.5, val: 8, unit: "toni/s" }
    ],
    readout: function (v) { return "Tono A 440 Hz · Tono B " + (440 * Math.pow(2, v.sep / 12)).toFixed(0) + " Hz (" + v.sep + " semitoni) · " + v.rate + " toni/s → ogni flusso, se separato, va a " + (v.rate / 2).toFixed(1) + " toni/s"; },
    steps: [
      "Parti da separazione 2 semitoni, velocità 6 toni/s: è un trillo.",
      "Porta separazione a 12 e velocità a 12: prova a sentire due flussi distinti.",
      "Torna indietro: nota come l'organizzazione percettiva sia bistabile e dipenda da parametri fisici semplici."
    ],
    cite: ["Bregman (1990), Auditory Scene Analysis", "van Noorden (1975)", "Moore & Gockel (2002), Acta Acustica 88, 320"],
    start: function (api) {
      var c = api.ctx, fA = 440, fB = 440 * Math.pow(2, api.v.sep / 12);
      var rate = api.v.rate, next = c.currentTime + 0.08, idx = 0;
      var dur = 0.9 / rate;
      function schedule() {
        while (next < c.currentTime + 0.25) {
          var t = next, f = idx === 0 ? fA : fB;
          var o = c.createOscillator(); o.type = "sine"; o.frequency.value = f;
          var g = c.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(0.16, t + 0.006);
          g.gain.setValueAtTime(0.16, t + dur * 0.35);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          o.connect(g); g.connect(api.out);
          o.start(t); o.stop(t + dur + 0.02);
          api.track(o);
          next += 1 / rate; idx = 1 - idx;
        }
      }
      schedule();
      api.every(schedule, 50);
    }
  });

  /* 9 — Quiz JND ---------------------------------------------------------- */
  var jnd = {
    id: "jnd", tag: "Metodo", title: "Quiz: quanto è fine il tuo orecchio? (JND in frequenza)",
    mode: "quiz",
    aim: "Misurare (giocando) la soglia differenziale in frequenza: due toni di 1000 Hz, uguali o leggermente diversi. Ascolta la coppia e decidi: sono uguali o diversi?",
    hear: "I toni sono presentati in cuffia o altoparlanti, a volume comodo. La differenza può essere 0, 1, 2, 4, 8 o 15 Hz, in aumento o in diminuzione. Non c'è un tempo limite, ma rispondi in base alla prima impressione.",
    note: "Dimostrazione didattica non calibrata: i risultati dipendono da cuffie, volume, rumore ambientale e allenamento. I valori tipici in letteratura per toni lunghi a 1 kHz sono intorno a 1–3 Hz in condizioni ottimali.",
    controls: [],
    readout: function () { return "Prova pratica di psicofisica: metodo della scelta forzata a due alternative (2AFC) semplificato."; },
    steps: [
      "Clicca «Ascolta la coppia» e attendi i due toni (circa 180 ms ciascuno, separati da ~0,35 s).",
      "Rispondi «Uguale» o «Diverso». Riceverai un riscontro e il conteggio delle risposte corrette.",
      "Ripeti almeno 10–15 prove. Se sbagli spesso le differenze piccole, è normale: la soglia è individuale."
    ],
    cite: ["Moore (2012), cap. 5", "Green & Swets (1966)", "Kingdom & Prins (2016)"]
  };

  /* ================================================================= FRAMEWORK */
  var current = null;      // {def, api}
  var restartTimer = null;

  function values(def) {
    var v = {};
    (def.controls || []).forEach(function (c) { v[c.k] = c.val; });
    return v;
  }

  function ensureAudio() {
    if (!A.enabled || !A.ctx) {
      var ok = A.setEnabled(true);
      try { document.dispatchEvent(new CustomEvent("auris:audiochange")); } catch (e) {}
      if (!ok || !A.ctx) return false;
    }
    if (A.ctx.state === "suspended") { try { A.ctx.resume(); } catch (e) {} }
    return true;
  }

  function makeSession(def) {
    var ctx = A.ctx;
    var out = ctx.createGain();
    out.gain.value = 0.0001;
    // gli esperimenti escono dal bus pulito: niente effetti né modulazione,
    // così i fenomeni restano quelli che si vogliono dimostrare
    out.connect(A.labIn || A.dry);
    var t = ctx.currentTime;
    try { out.gain.exponentialRampToValueAtTime(1, t + 0.04); } catch (e) { out.gain.value = 1; }
    var api = {
      ctx: ctx, out: out, def: def, v: def._v ? Object.assign({}, def._v) : values(def), timers: [], srcs: [],
      track: function (n) {
        api.srcs.push(n);
        try {
          n.addEventListener("ended", function () {
            var i = api.srcs.indexOf(n); if (i >= 0) api.srcs.splice(i, 1);
          });
        } catch (e) {}
      },
      every: function (fn, ms) { var id = setInterval(fn, ms); api.timers.push(id); return id; },
      later: function (fn, ms) { var id = setTimeout(fn, ms); api.timers.push(id); return id; },
      db: db
    };
    return api;
  }

  function stopApi(api) {
    if (!api) return;
    api.timers.forEach(function (id) { clearInterval(id); clearTimeout(id); });
    api.timers.length = 0;
    var t = A.now();
    try { api.out.gain.cancelScheduledValues(t); api.out.gain.setTargetAtTime(0.0001, t, 0.012); } catch (e) {}
    var srcs = api.srcs.slice();
    api.srcs.length = 0;
    setTimeout(function () {
      srcs.forEach(function (n) { try { n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} });
      try { api.out.disconnect(); } catch (e) {}
    }, 100);
  }

  function stopAll() {
    if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
    if (current) { stopApi(current.api); current = null; }
    document.querySelectorAll(".lab-play").forEach(function (b) {
      if (b.dataset.mode !== "quiz") { b.textContent = "▶ Avvia"; b.classList.remove("is-on"); b.setAttribute("aria-pressed", "false"); }
    });
  }

  function retune(def) {
    if (!current || current.def !== def) return;
    var api = current.api;
    stopApi(api);
    current.api = null;
    if (restartTimer) clearTimeout(restartTimer);
    restartTimer = setTimeout(function () {
      restartTimer = null;
      if (!current || current.def !== def) return;
      current.api = makeSession(def);
      try { def.start(current.api); } catch (e) { console.error("AURIS lab:", e); }
    }, 60);
  }

  function startDef(def, btn, card) {
    stopAll();
    if (!ensureAudio()) { setMsg(card, "Audio non disponibile in questo browser."); return; }
    current = { def: def, api: makeSession(def) };
    try { def.start(current.api); } catch (e) {
      console.error("AURIS lab:", e); setMsg(card, "Errore nell'avvio dell'esperimento."); stopAll(); return;
    }
    if (btn) { btn.textContent = "■ Ferma"; btn.classList.add("is-on"); btn.setAttribute("aria-pressed", "true"); }
    A.ui("labStart");
  }

  function setMsg(card, text) { var m = card.querySelector(".lab-msg"); if (m) m.textContent = text; }

  function mountControls(def, card) {
    var host = card.querySelector(".lab-controls");
    if (!def.controls || !def.controls.length) { host.innerHTML = ""; return; }
    var html = "";
    def.controls.forEach(function (c) {
      var id = "ctl-" + def.id + "-" + c.k;
      if (c.type === "toggle") {
        html += '<label class="ctl ctl-toggle" for="' + id + '"><input type="checkbox" id="' + id + '" data-k="' + c.k + '" data-type="toggle"' + (Number(c.val) ? " checked" : "") + '><span>' + esc(c.label) + "</span></label>";
      } else if (c.type === "select") {
        html += '<label class="ctl ctl-select" for="' + id + '"><span class="ctl-label">' + esc(c.label) + '</span><select id="' + id + '" data-k="' + c.k + '" data-type="select">';
        c.options.forEach(function (o) { html += '<option value="' + esc(o.v) + '"' + (String(o.v) === String(c.val) ? " selected" : "") + ">" + esc(o.l) + "</option>"; });
        html += "</select></label>";
      } else {
        html += '<label class="ctl ctl-range" for="' + id + '"><span class="ctl-label">' + esc(c.label) + '</span><span class="ctl-row"><input type="range" id="' + id + '" data-k="' + c.k + '" data-type="range" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.val + '"><output class="ctl-out" for="' + id + '">' + fmt(c.val, c.unit) + "</output></span></label>";
      }
    });
    host.innerHTML = html;
    host.addEventListener("input", function (ev) {
      var el = ev.target; if (!el || !el.dataset || !el.dataset.k) return;
      var k = el.dataset.k, type = el.dataset.type;
      var ctl = (def.controls || []).filter(function (x) { return x.k === k; })[0] || {};
      var val = type === "toggle" ? (el.checked ? 1 : 0) : type === "range" ? Number(el.value) : el.value;
      if (!def._v) def._v = values(def);
      def._v[k] = val;
      var out = el.closest(".ctl-row") && el.closest(".ctl-row").querySelector("output");
      if (out) out.textContent = fmt(val, ctl.unit || "");
      updateReadout(def, card);
      if (current && current.def === def) {
        if (current.api) current.api.v[k] = val;
        retune(def);
      }
    });
  }

  function fmt(v, unit) {
    if (typeof v === "number") {
      var s = (Math.round(v * 100) / 100).toString().replace(".", ",");
      return unit ? s + " " + unit : s;
    }
    return String(v == null ? "" : v);
  }

  function updateReadout(def, card) {
    var el = card.querySelector(".lab-readout");
    if (el && def.readout) el.textContent = def.readout(def._v || values(def));
  }

  function cardHtml(def) {
    var h = '<article class="lab-card" data-id="' + def.id + '">';
    h += '<header class="lab-head"><span class="lab-tag">' + esc(def.tag) + "</span><h3>" + esc(def.title) + '</h3><p class="lab-aim">' + esc(def.aim) + "</p></header>";
    h += '<div class="lab-grid"><div class="lab-controls"></div><div class="lab-side">';
    if (def.mode === "quiz") {
      h += '<div class="lab-quiz"></div>';
    } else {
      h += '<button type="button" class="btn btn-gold lab-play" data-id="' + def.id + '" aria-pressed="false">▶ Avvia</button>';
    }
    h += '<div class="lab-readout" aria-live="polite"></div><div class="lab-msg" aria-live="polite"></div></div></div>';
    h += '<details class="lab-more"><summary>Che cosa ascoltare, perché e le fonti</summary>';
    h += '<div class="lab-more-body"><p class="lab-hear"><strong>Che cosa ascoltare.</strong> ' + esc(def.hear) + "</p>";
    if (def.note) h += '<p class="lab-note">' + esc(def.note) + "</p>";
    h += "<ol>" + (def.steps || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>";
    h += '<p class="lab-cite"><strong>Fonti:</strong> ' + esc((def.cite || []).join(" · ")) + "</p></div></details>";
    return h + "</article>";
  }

  /* ------------------------------------------------------------- quiz JND */
  function mountQuiz(def, card) {
    var host = card.querySelector(".lab-quiz");
    host.innerHTML = '<div class="quiz-row"><button type="button" class="btn btn-gold q-play">▶ Ascolta la coppia</button></div>' +
      '<div class="quiz-row"><button type="button" class="btn q-same" disabled>Uguale</button><button type="button" class="btn q-diff" disabled>Diverso</button></div>' +
      '<div class="quiz-feedback" aria-live="polite">Premi «Ascolta la coppia» per iniziare.</div>' +
      '<div class="quiz-score">Punteggio: 0 / 0</div>';
    var bPlay = host.querySelector(".q-play"), bSame = host.querySelector(".q-same"), bDiff = host.querySelector(".q-diff");
    var fb = host.querySelector(".quiz-feedback"), scoreEl = host.querySelector(".quiz-score");
    var st = { trial: null, total: 0, correct: 0, answered: false };
    bPlay.addEventListener("click", function () {
      if (!ensureAudio()) { fb.textContent = "Audio non disponibile."; return; }
      if (!current || current.def !== def || !current.api) {
        stopAll();
        current = { def: def, api: makeSession(def) };
      }
      var api = current.api;
      api.v = values(def);
      var deltas = [0, 0, 1, 2, 4, 8, 15];
      var d = deltas[Math.floor(Math.random() * deltas.length)];
      if (Math.random() < 0.5) d = -d;
      st.trial = { d: d }; st.answered = false;
      bSame.disabled = false; bDiff.disabled = false;
      fb.textContent = "Ascolta…"; fb.className = "quiz-feedback";
      var t = api.ctx.currentTime + 0.06;
      blip(api, 1000, t, 0.2, 0.2);
      blip(api, 1000 + d, t + 0.58, 0.2, 0.2);
      bPlay.textContent = "↻ Riascolta la coppia";
      A.ui("select");
    });
    function answer(saysDiff) {
      if (!st.trial || st.answered) return;
      st.answered = true; st.total++;
      var trulyDiff = st.trial.d !== 0;
      var ok = saysDiff === trulyDiff;
      if (ok) st.correct++;
      scoreEl.textContent = "Punteggio: " + st.correct + " / " + st.total;
      fb.className = "quiz-feedback " + (ok ? "ok" : "ko");
      if (st.trial.d === 0) {
        fb.textContent = (ok ? "✔ Corretto. " : "✘ Non corretto. ") + "I due toni erano identici (Δ = 0 Hz).";
      } else {
        fb.textContent = (ok ? "✔ Corretto. " : "✘ Non corretto. ") + "Differenza: " + Math.abs(st.trial.d) + " Hz (" + (Math.abs(st.trial.d) / 10).toFixed(1) + "%). " + (Math.abs(st.trial.d) <= 2 ? "Sotto la soglia tipica: è normale sbagliare." : "Sopra la soglia tipica: dovrebbe essere udibile.");
      }
      A.ui(ok ? "success" : "error");
      bSame.disabled = true; bDiff.disabled = true;
      bPlay.textContent = "▶ Nuova coppia";
    }
    bSame.addEventListener("click", function () { answer(false); });
    bDiff.addEventListener("click", function () { answer(true); });
  }

  /* ------------------------------------------------------------- render */
  function render(host) {
    if (!host) return;
    stopAll();
    var html = "";
    defs.forEach(function (d) { html += cardHtml(d); });
    html += cardHtml(jnd);
    host.innerHTML = html;

    defs.forEach(function (def) {
      def._v = values(def);
      var card = host.querySelector('.lab-card[data-id="' + def.id + '"]');
      mountControls(def, card);
      updateReadout(def, card);
      var btn = card.querySelector(".lab-play");
      if (btn) btn.addEventListener("click", function () {
        if (current && current.def === def) { stopAll(); A.ui("labStop"); return; }
        startDef(def, btn, card);
      });
    });

    var jcard = host.querySelector('.lab-card[data-id="' + jnd.id + '"]');
    if (jcard) { mountQuiz(jnd, jcard); updateReadout(jnd, jcard); }
  }

  return { render: render, stopAll: stopAll, defs: defs, jnd: jnd };
})();
