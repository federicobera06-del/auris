/* AURIS — audio.js
 * Motore audio Web Audio API:
 *  - sonorizzazione discreta delle transizioni dell'interfaccia (tema musicale per sezione)
 *  - riverbero sintetico, compressione di sicurezza, limiti di guadagno
 *  - tappeto sonoro opzionale
 *  - API di basso livello usata dal Laboratorio (voice, noise, ctx)
 * Nessun campione esterno: tutto è sintetizzato, funziona offline.
 */
window.AurisAudio = (function () {
  "use strict";

  var A = {
    ctx: null, master: null, comp: null, wetIn: null, wetGain: null, dry: null,
    enabled: false, volume: 0.55, ambience: false, ready: false,
    _noiseBuf: null, _lastHover: 0, _amb: null, _current: "home", _lastUi: 0
  };

  var ROOTS = { home: 50, news: 57, storia: 55, artisti: 52, biblioteca: 53, laboratorio: 60, glossario: 62, metodo: 58 };
  var MASTER_MAX = 0.85;

  function midi(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function rootOf(route) { return midi(ROOTS[route] != null ? ROOTS[route] : 50); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function now() { return A.ctx ? A.ctx.currentTime : 0; }

  /* ------------------------------------------------------------- init */
  A.init = function () {
    if (A.ctx) return A.ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { A.ctx = new AC({ latencyHint: "interactive" }); } catch (e) { A.ctx = new AC(); }
    var c = A.ctx;

    A.comp = c.createDynamicsCompressor();
    A.comp.threshold.value = -20; A.comp.knee.value = 22; A.comp.ratio.value = 4;
    A.comp.attack.value = 0.004; A.comp.release.value = 0.25;
    A.comp.connect(c.destination);

    A.master = c.createGain();
    A.master.gain.value = 0.0001;
    A.master.connect(A.comp);

    A.dry = c.createGain(); A.dry.gain.value = 0.92; A.dry.connect(A.master);

    // piccolo riverbero sintetico (impulse response generata)
    var conv = c.createConvolver();
    conv.buffer = makeIR(c, 2.2);
    A.wetIn = c.createGain(); A.wetIn.gain.value = 1;
    A.wetGain = c.createGain(); A.wetGain.gain.value = 0.26;
    A.wetIn.connect(conv); conv.connect(A.wetGain); A.wetGain.connect(A.master);

    A.ready = true;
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

  function noiseBuffer() {
    if (A._noiseBuf) return A._noiseBuf;
    var c = A.ctx, len = Math.floor(c.sampleRate * 2.5);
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
      if (A.ctx.state === "suspended") { try { A.ctx.resume(); } catch (e) {} }
      var t = now();
      A.master.gain.cancelScheduledValues(t);
      A.master.gain.setValueAtTime(Math.max(0.0001, A.master.gain.value), t);
      A.master.gain.exponentialRampToValueAtTime(Math.max(0.0001, A.volume * MASTER_MAX), t + 0.25);
      if (A.ambience) A._startAmb();
      return true;
    } else {
      if (A.ctx) {
        var t2 = now();
        try {
          A.master.gain.cancelScheduledValues(t2);
          A.master.gain.setTargetAtTime(0.0001, t2, 0.05);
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
      A.master.gain.cancelScheduledValues(t);
      A.master.gain.setTargetAtTime(Math.max(0.0001, A.volume * MASTER_MAX), t, 0.04);
    }
  };

  A.setAmbience = function (on) {
    A.ambience = !!on;
    if (A.ambience && A.enabled) A._startAmb(); else A._stopAmb();
  };

  A._startAmb = function () {
    if (A._amb || !A.ctx) return;
    var c = A.ctx, t = now();
    var out = c.createGain(); out.gain.value = 0.0001;
    out.connect(A.master);
    out.gain.exponentialRampToValueAtTime(0.035, t + 3.0);

    var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 320; lp.Q.value = 0.4;
    lp.connect(out);

    var freqs = [midi(38), midi(45), midi(50), midi(57)]; // D2, A2, D3, A3
    var oscs = [];
    freqs.forEach(function (f, i) {
      var o = c.createOscillator();
      o.type = i < 2 ? "sine" : "triangle";
      o.frequency.value = f * (1 + (i % 2 ? 0.0015 : -0.0012));
      var g = c.createGain(); g.gain.value = i < 2 ? 0.5 : 0.16;
      o.connect(g); g.connect(lp);
      // lento respiro
      var lfo = c.createOscillator(); lfo.frequency.value = 0.035 + i * 0.017;
      var lg = c.createGain(); lg.gain.value = i < 2 ? 0.22 : 0.08;
      lfo.connect(lg); lg.connect(g.gain);
      o.start(); lfo.start();
      oscs.push(o, lfo);
    });

    // soffio lento
    var ns = c.createBufferSource(); ns.buffer = noiseBuffer(); ns.loop = true;
    var nf = c.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 420; nf.Q.value = 0.7;
    var ng = c.createGain(); ng.gain.value = 0.05;
    var nlfo = c.createOscillator(); nlfo.frequency.value = 0.028;
    var nlg = c.createGain(); nlg.gain.value = 0.035;
    nlfo.connect(nlg); nlg.connect(ng.gain);
    ns.connect(nf); nf.connect(ng); ng.connect(out);
    ns.start(); nlfo.start();
    oscs.push(ns, nlfo);

    // filtro che si muove lentamente
    var flfo = c.createOscillator(); flfo.frequency.value = 0.02;
    var flg = c.createGain(); flg.gain.value = 110;
    flfo.connect(flg); flg.connect(lp.frequency); flfo.start(); oscs.push(flfo);

    A._amb = { out: out, nodes: oscs };
  };

  A._stopAmb = function () {
    if (!A._amb || !A.ctx) { A._amb = null; return; }
    var a = A._amb, t = now();
    A._amb = null;
    try {
      a.out.gain.cancelScheduledValues(t);
      a.out.gain.setTargetAtTime(0.0001, t, 0.25);
      setTimeout(function () {
        a.nodes.forEach(function (n) { try { n.stop(); } catch (e) {} });
        try { a.out.disconnect(); } catch (e) {}
      }, 1400);
    } catch (e) {}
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

  /**
   * Voce sintetica.
   * opts: freq, glideTo, type, dur, gain, attack, release, pan, space, delay, detune, filter{type,freq,q}
   */
  A.voice = function (opts) {
    if (!A.enabled || !A.ctx) return null;
    var c = A.ctx, t0 = now() + (opts.delay || 0);
    var dur = Math.max(0.03, opts.dur || 0.4);
    var peak = clamp(opts.gain == null ? 0.1 : opts.gain, 0.0002, 0.3);
    var attack = Math.min(opts.attack == null ? 0.012 : opts.attack, dur * 0.6);

    var osc = c.createOscillator();
    osc.type = opts.type || "sine";
    osc.frequency.setValueAtTime(Math.max(20, opts.freq), t0);
    if (opts.glideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.glideTo), t0 + dur);
    if (opts.detune) osc.detune.value = opts.detune;

    var vca = c.createGain();
    vca.gain.setValueAtTime(0.0001, t0);
    vca.gain.exponentialRampToValueAtTime(peak, t0 + attack);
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

    osc.connect(vca);
    osc.start(t0);
    osc.stop(t0 + dur + 0.06);
    osc.onended = function () {
      try { osc.disconnect(); vca.disconnect(); if (tail !== vca) tail.disconnect(); p.disconnect(); if (opts.space) { } } catch (e) {}
    };
    return { osc: osc, gain: vca, pan: p };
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
    src.start(t0, Math.random() * 1.5);
    src.stop(t0 + dur + 0.05);
    src.onended = function () { try { src.disconnect(); f.disconnect(); vca.disconnect(); p.disconnect(); } catch (e) {} };
    return src;
  };

  /* ------------------------------------------------------- UI sounds */
  function motif(root, steps, opts) {
    opts = opts || {};
    steps.forEach(function (st, i) {
      A.voice({
        freq: root * Math.pow(2, st.semi / 12), type: st.type || opts.type || "sine",
        dur: st.dur || opts.dur || 0.9, gain: (st.gain || 0.07) * (opts.gain == null ? 1 : opts.gain),
        attack: 0.012, pan: (st.pan == null ? (i - (steps.length - 1) / 2) * 0.18 : st.pan),
        space: 0.75, delay: (st.at || 0) + (opts.delay || 0)
      });
    });
  }

  A.ui = function (kind, data) {
    if (!A.enabled || !A.ctx) return;
    var t = now();
    if (kind === "hover") {
      if (t - A._lastHover < 0.09) return;
      A._lastHover = t;
      A.voice({ freq: rootOf(A._current) * 4, dur: 0.05, gain: 0.012, type: "sine", pan: 0.15 });
      return;
    }
    data = data || {};
    var from = rootOf(data.from || A._current), to = rootOf(data.to || A._current);
    switch (kind) {
      case "nav":
        A._current = data.to || A._current;
        motif(to, [{ semi: 12, gain: 0.075, dur: 1.1 }, { semi: 19, gain: 0.055, at: 0.075, dur: 1.0 }]);
        A.noise({ dur: 0.34, gain: 0.028, type: "bandpass", freq: 520, to: 1900, q: 0.6, attack: 0.09, space: 0.5, pan: -0.2 });
        break;
      case "back":
        A._current = data.to || A._current;
        A.voice({ freq: from, glideTo: to, dur: 0.3, gain: 0.05, type: "sine", space: 0.6 });
        motif(to, [{ semi: 12, gain: 0.05, dur: 0.8 }]);
        break;
      case "click":
        A.voice({ freq: 1760, dur: 0.045, gain: 0.03, type: "sine", pan: 0.1 });
        break;
      case "open":
        motif(to, [{ semi: 12, gain: 0.055, dur: 0.45 }, { semi: 19, gain: 0.045, at: 0.06, dur: 0.55 }]);
        break;
      case "close":
        motif(to, [{ semi: 19, gain: 0.045, dur: 0.35 }, { semi: 12, gain: 0.05, at: 0.055, dur: 0.5 }]);
        break;
      case "select":
        motif(to, [{ semi: 12, gain: 0.05, dur: 0.2 }, { semi: 16, gain: 0.045, at: 0.045, dur: 0.35 }]);
        break;
      case "success":
        motif(to, [{ semi: 12, gain: 0.06, dur: 0.5 }, { semi: 16, gain: 0.055, at: 0.09, dur: 0.5 }, { semi: 19, gain: 0.05, at: 0.18, dur: 0.8 }]);
        break;
      case "error":
        A.voice({ freq: to * 1.5, dur: 0.16, gain: 0.05, type: "triangle" });
        A.voice({ freq: to * 1.5 * Math.pow(2, 1 / 12), dur: 0.22, gain: 0.05, type: "triangle", delay: 0.02 });
        break;
      case "toggleOn":
        motif(to, [{ semi: 0, gain: 0.05, dur: 0.22 }, { semi: 7, gain: 0.05, at: 0.07, dur: 0.22 }, { semi: 12, gain: 0.055, at: 0.14, dur: 0.5 }]);
        break;
      case "toggleOff":
        motif(from, [{ semi: 12, gain: 0.045, dur: 0.22 }, { semi: 7, gain: 0.045, at: 0.07, dur: 0.22 }, { semi: 0, gain: 0.05, at: 0.14, dur: 0.45 }]);
        break;
      case "book":
        // fruscio di pagina + tonfo sordo del volume
        A.noise({ dur: 0.42, gain: 0.055, type: "bandpass", freq: 700, to: 2400, q: 0.7, attack: 0.12, space: 0.35, pan: 0.25 });
        A.voice({ freq: 86, glideTo: 58, dur: 0.22, gain: 0.07, type: "sine", delay: 0.28, pan: 0, space: 0.2 });
        motif(to, [{ semi: 0, gain: 0.035, dur: 1.2, at: 0.3 }]);
        break;
      case "bookBack":
        A.noise({ dur: 0.38, gain: 0.05, type: "bandpass", freq: 2200, to: 600, q: 0.7, attack: 0.1, space: 0.3, pan: -0.25 });
        A.voice({ freq: 78, glideTo: 60, dur: 0.2, gain: 0.06, type: "sine", delay: 0.24 });
        break;
      case "notify":
        motif(to, [{ semi: 24, gain: 0.04, dur: 1.0 }, { semi: 31, gain: 0.03, at: 0.1, dur: 1.2 }]);
        break;
      case "labStart":
        A.voice({ freq: to, dur: 0.5, gain: 0.06, space: 0.7 });
        A.voice({ freq: to * 1.5, dur: 0.7, gain: 0.04, space: 0.8, delay: 0.05 });
        break;
      case "labStop":
        A.voice({ freq: to * 1.5, dur: 0.28, gain: 0.05, space: 0.4 });
        A.voice({ freq: to, dur: 0.4, gain: 0.055, space: 0.4, delay: 0.06 });
        break;
      default:
        break;
    }
  };

  A.test = function () {
    if (!A.enabled) return;
    var r = rootOf(A._current);
    motif(r, [{ semi: 0, gain: 0.07, dur: 0.3 }, { semi: 4, gain: 0.07, at: 0.12, dur: 0.3 }, { semi: 7, gain: 0.07, at: 0.24, dur: 0.45 }, { semi: 12, gain: 0.08, at: 0.38, dur: 0.9 }], { type: "sine" });
  };

  /* helper per il Laboratorio */
  A.midi = midi;
  A.now = now;
  A.panNode = panNode;
  A.noiseBuffer = noiseBuffer;
  A.rootOf = rootOf;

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
