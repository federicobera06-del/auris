/* AURIS — core.js
 * Stato, persistenza, router hash, audio di interfaccia, command palette, modali.
 * Le viste si registrano con App.register(nome, {title, render(query), bind(host, query)}).
 */
(function () {
  "use strict";
  var A = window.AurisAudio, N = window.AurisNews, D = window.AURIS;
  var views = {};
  var NAV = ["home", "news", "storia", "artisti", "biblioteca", "laboratorio", "glossario", "metodo"];

  var ICONS = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M12 4.2c3.2 0 5.8 2.6 5.8 7.8M12 7.4c1.8 0 3 1.6 3 4.6M12 19.8c-3.2 0-5.8-2.6-5.8-7.8M12 16.6c-1.8 0-3-1.6-3-4.6"/></svg>',
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 5h12v14H7a2 2 0 0 1-2-2V5z"/><path d="M17 9h2v8a2 2 0 0 1-2 2M8.5 8.5h5M8.5 11.5h5M8.5 14.5h3"/></svg>',
    storia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 6.5c-2-1.3-4.5-1.6-7-1v12c2.5-.6 5-.3 7 1 2-1.3 4.5-1.6 7-1v-12c-2.5-.6-5-.3-7 1z"/><path d="M12 6.5v12"/></svg>',
    artisti: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 17.5V6.5l8-1.5v10.5"/><circle cx="6.8" cy="17.5" r="2.2"/><circle cx="14.8" cy="15.5" r="2.2"/></svg>',
    biblioteca: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 5.5h4v13H5zM9.5 5.5h4v13h-4zM14.6 6l3.4-.9 2.5 12.4-3.4.9z"/></svg>',
    laboratorio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3.5 12h2l1.8-5 2.6 10 2.2-12 2.4 14 2-8 1.6 3h3.4"/></svg>',
    glossario: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M5 5.5h9a2 2 0 0 1 2 2V19H7a2 2 0 0 1-2-2V5.5z"/><path d="M16.5 8.5H19V17a2 2 0 0 1-2 2M8 9h5M8 12h4"/></svg>',
    metodo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3.5l7 2.8v5.2c0 4.2-2.9 7.3-7 8.8-4.1-1.5-7-4.6-7-8.8V6.3l7-2.8z"/><path d="M8.7 12l2.3 2.3 4.3-4.6"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 12h1.6l1.7-4.5 2.4 9 2.2-11 2.4 13 2-8 1.5 3.5H21"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 5h5v5M19 5l-8 8M11 6H6.5A1.5 1.5 0 0 0 5 7.5v10A1.5 1.5 0 0 0 6.5 19h10a1.5 1.5 0 0 0 1.5-1.5V13"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 6.5c-2-1.3-4.5-1.6-7-1v12c2.5-.6 5-.3 7 1 2-1.3 4.5-1.6 7-1v-12c-2.5-.6-5-.3-7 1z"/><path d="M12 6.5v12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    warn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4.5M12 17.2v.3"/></svg>'
  };

  var LABELS = { home: "Atlante", news: "Notizie", storia: "Storia", artisti: "Artisti", biblioteca: "Biblioteca", laboratorio: "Laboratorio", glossario: "Glossario", metodo: "Metodo" };

  /* ------------------------------------------------------------ storage */
  var SETTINGS_KEY = "auris.settings.v1", PROGRESS_KEY = "auris.progress.v1";
  var AUDIO_VERSION = 2;
  var settings = {
    audio: true, volume: 0.55, ambience: true, uiSounds: true, audioVersion: AUDIO_VERSION,
    droneLevel: 0.55, crushLevel: 0.12, binauralLevel: 0.25, beatRate: 6, scale: "random",
    filterOn: true, filterType: "lowpass", filterFreq: 1, filterQ: 0.7,
    plateLevel: 0.16, delayLevel: 0.14, delayTime: 0.36,
    lfo1Wave: "sine", lfo1Rate: 0.12, lfo1Depth: 0.35,
    lfo2Wave: "sine", lfo2Rate: 0.18, lfo2Depth: 0.25,
    rss: true, proxy: (N.config && N.config.DEFAULT_PROXY) || ""
  };
  var progress = { chapters: {}, modules: {}, saved: {} };
  function loadJSON(key, fallback) {
    try { var raw = localStorage.getItem(key); if (!raw) return fallback; var o = JSON.parse(raw); return o && typeof o === "object" ? o : fallback; } catch (e) { return fallback; }
  }
  function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {} }
  /* Durante il trascinamento degli slider si salva con calma: scrivere in
     localStorage a ogni evento input può creare scatti sul mobile. */
  var saveSettingsSoon = debounce(saveSettings, 180);
  function saveProgress() { try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)); } catch (e) {} }
  function assign(target, src) { if (src) Object.keys(src).forEach(function (k) { target[k] = src[k]; }); }

  /* ------------------------------------------------------------- helpers */
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function safeUrl(u) { u = String(u || ""); return /^https?:\/\//i.test(u) ? u : "#"; }
  function scholar(text) { return "https://scholar.google.com/scholar?q=" + encodeURIComponent(text); }
  function yt(q) { return "https://www.youtube.com/results?search_query=" + encodeURIComponent(q); }
  function debounce(fn, ms) { var t; return function () { var a = arguments, ctx = this; clearTimeout(t); t = setTimeout(function () { fn.apply(ctx, a); }, ms || 120); }; }
  function fmtDate(iso) {
    if (!iso) return "";
    var d = new Date(iso); if (isNaN(d)) return String(iso);
    try { return d.toLocaleDateString("it-IT", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d.toISOString().slice(0, 10); }
  }
  function fmtDateTime(ms) {
    if (!ms) return "—";
    var d = new Date(ms); try { return d.toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" }) + ", " + d.toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }); } catch (e) { return d.toISOString(); }
  }
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function label(route) { return LABELS[route] || route; }
  function icon(name) { return ICONS[name] || ""; }

  /* --------------------------------------------------------------- toasts */
  function toast(msg, kind) {
    var host = qs("#toasts"); if (!host) return;
    var d = document.createElement("div");
    d.className = "toast" + (kind ? " toast-" + kind : "");
    d.setAttribute("role", "status");
    d.textContent = msg;
    host.appendChild(d);
    setTimeout(function () { d.classList.add("out"); }, 2600);
    setTimeout(function () { try { host.removeChild(d); } catch (e) {} }, 3200);
  }

  /* ------------------------------------------------------------- modale */
  var modalEl, paletteEl, lastFocus = null;
  function openModal(html, cls) {
    lastFocus = document.activeElement;
    modalEl = qs("#modal"); qs("#modal-body").innerHTML = html;
    modalEl.querySelector(".modal-card").className = "modal-card" + (cls ? " " + cls : "");
    modalEl.hidden = false;
    document.body.classList.add("modal-open");
    var x = modalEl.querySelector(".modal-x"); if (x) x.focus();
  }
  function closeModal() {
    if (!modalEl) return;
    modalEl.hidden = true; qs("#modal-body").innerHTML = "";
    document.body.classList.remove("modal-open");
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  /* --------------------------------------------------- audio di interfaccia */
  function pct(v) { return Math.round(clamp01(v) * 100) + "%"; }
  function clamp01(v) { return Math.max(0, Math.min(1, Number(v) || 0)); }
  function hzLabel(hz) {
    if (hz >= 1000) return (hz / 1000).toFixed(hz >= 10000 ? 0 : 1).replace(".", ",") + " kHz";
    return Math.round(hz) + " Hz";
  }
  function rateLabel(v) {
    v = Number(v) || 0;
    return (v < 1 ? v.toFixed(2) : v.toFixed(1)).replace(".", ",") + " Hz";
  }
  function msLabel(v) { return Math.round((Number(v) || 0) * 1000) + " ms"; }
  function fillScaleOptions(sel) {
    if (!sel || sel.options.length) return;
    (A.SCALES || []).forEach(function (s) {
      var o = document.createElement("option");
      o.value = s.id; o.textContent = s.label;
      sel.appendChild(o);
    });
  }
  function syncAudioUI() {
    var on = !!(A.enabled && A.ctx);
    var b = qs("#btn-audio"); if (b) { b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }
    var l = qs("#audio-label"); if (l) l.textContent = on ? "Audio attivo" : "Audio spento";
    var s = qs("#opt-sound"); if (s) s.checked = settings.uiSounds !== false;
    var v = qs("#vol"); if (v) v.value = settings.volume;
    var vo = qs("#vol-out"); if (vo) vo.textContent = pct(settings.volume);
    var am = qs("#opt-amb"); if (am) am.checked = !!settings.ambience;

    var prof = qs("#audio-profile");
    if (prof) {
      if (A.ctx) {
        var krate = String(Math.round(A.ctx.sampleRate / 100) / 10).replace(".", ",");
        prof.textContent = "Profilo audio: " + (A.lite ? "mobile leggero" : "completo") + " · " + krate + " kHz" + (A.lite ? " · buffer ampio" : "");
        prof.hidden = false;
      } else {
        prof.hidden = true;
      }
    }

    var md = qs("#mix-drone"); if (md) md.value = settings.droneLevel;
    var mdo = qs("#mix-drone-out"); if (mdo) mdo.textContent = pct(settings.droneLevel);
    var mc = qs("#mix-crush"); if (mc) mc.value = settings.crushLevel;
    var mco = qs("#mix-crush-out"); if (mco) mco.textContent = pct(settings.crushLevel);
    var mb = qs("#mix-binaural"); if (mb) mb.value = settings.binauralLevel;
    var mbo = qs("#mix-binaural-out"); if (mbo) mbo.textContent = pct(settings.binauralLevel);
    var mr = qs("#mix-beat"); if (mr) mr.value = settings.beatRate;
    var mro = qs("#mix-beat-out"); if (mro) mro.textContent = String(settings.beatRate).replace(".", ",") + " Hz";

    var xp = qs("#fx-plate"); if (xp) xp.value = settings.plateLevel;
    var xpo = qs("#fx-plate-out"); if (xpo) xpo.textContent = pct(settings.plateLevel);
    var xd = qs("#fx-delay"); if (xd) xd.value = settings.delayLevel;
    var xdo = qs("#fx-delay-out"); if (xdo) xdo.textContent = pct(settings.delayLevel);
    var xt = qs("#fx-delay-time"); if (xt) xt.value = settings.delayTime;
    var xto = qs("#fx-delay-time-out"); if (xto) xto.textContent = msLabel(settings.delayTime);
    [1, 2].forEach(function (n) {
      var w = qs("#lfo" + n + "-wave"); if (w) w.value = settings["lfo" + n + "Wave"];
      var r = qs("#lfo" + n + "-rate"); if (r) r.value = settings["lfo" + n + "Rate"];
      var ro = qs("#lfo" + n + "-rate-out"); if (ro) ro.textContent = rateLabel(settings["lfo" + n + "Rate"]);
      var d = qs("#lfo" + n + "-depth"); if (d) d.value = settings["lfo" + n + "Depth"];
      var dout = qs("#lfo" + n + "-depth-out"); if (dout) dout.textContent = pct(settings["lfo" + n + "Depth"]);
    });

    var sc = qs("#opt-scale");
    if (sc) { fillScaleOptions(sc); sc.value = settings.scale; }
    var sn = qs("#drone-scale-now");
    if (sn) sn.textContent = "Ora: " + (A.currentScaleLabel || (settings.scale === "random" ? "random" : "—"));

    var fo = qs("#opt-filter"); if (fo) fo.checked = !!settings.filterOn;
    var ff = qs("#filter-freq"); if (ff) ff.value = settings.filterFreq;
    var ffo = qs("#filter-freq-out"); if (ffo) ffo.textContent = hzLabel(A.filterHz ? A.filterHz(settings.filterFreq) : 16000);
    var fq = qs("#filter-q"); if (fq) fq.value = settings.filterQ;
    var fqo = qs("#filter-q-out"); if (fqo) fqo.textContent = String(settings.filterQ).replace(".", ",");
    var ft = qs("#filter-type"); if (ft) ft.value = settings.filterType;
    var fs = qs("#filter-state");
    if (fs) fs.textContent = settings.filterOn ? "Attivo" : "Escluso";
    var fb = qs("#btn-filter");
    if (fb) fb.classList.toggle("is-on", !!settings.filterOn);
  }
  function applyAudioSettings() {
    A.setVolume(settings.volume);
    A.setUiSounds(settings.uiSounds !== false);
    A.setDroneLevel(settings.droneLevel);
    A.setCrushLevel(settings.crushLevel);
    A.setBinauralLevel(settings.binauralLevel);
    A.setBeatRate(settings.beatRate);
    A.setFilter({ enabled: settings.filterOn, type: settings.filterType, freq: settings.filterFreq, q: settings.filterQ });
    A.setPlateLevel(settings.plateLevel);
    A.setDelayLevel(settings.delayLevel);
    A.setDelayTime(settings.delayTime);
    A.setLfo(1, { wave: settings.lfo1Wave, rate: settings.lfo1Rate, depth: settings.lfo1Depth });
    A.setLfo(2, { wave: settings.lfo2Wave, rate: settings.lfo2Rate, depth: settings.lfo2Depth });
  }
  function enableAudio(silent) {
    if (!A.setEnabled(true)) { toast("Questo browser non supporta la Web Audio API.", "err"); return false; }
    A.setScaleSetting(settings.scale);
    applyAudioSettings();
    A.setVolume(settings.volume);
    if (settings.ambience) A.setAmbience(true);
    settings.audio = true; saveSettings(); syncAudioUI();
    if (!silent) A.ui("toggleOn");
    return true;
  }
  function disableAudio() {
    if (A.enabled) A.ui("toggleOff");
    settings.audio = false; saveSettings();
    setTimeout(function () { A.setEnabled(false); syncAudioUI(); }, 260);
  }
  function onFirstGesture(ev) {
    if (!settings.audio) return;
    var t = ev.target;
    if (t && t.closest && t.closest("#btn-audio, #audio-panel, #btn-audio-cfg, #btn-filter, #filter-panel")) return;
    if (A.enabled && A.ctx) return;
    enableAudio(true);
  }
  function bindAudio() {
    A.setVolume(settings.volume);
    A.setScaleSetting(settings.scale);
    A.setAmbience(!!settings.ambience);
    applyAudioSettings();
    syncAudioUI();
    document.addEventListener("pointerdown", onFirstGesture, true);
    document.addEventListener("keydown", onFirstGesture, true);
    document.addEventListener("auris:audiochange", function () { settings.audio = true; saveSettings(); syncAudioUI(); });
    document.addEventListener("auris:drone", function () { syncAudioUI(); });

    var btn = qs("#btn-audio"); if (btn) btn.addEventListener("click", function () {
      if (A.enabled && A.ctx) { disableAudio(); syncAudioUI(); toast("Audio spento: drone e suoni dell'interfaccia disattivati."); }
      else { if (enableAudio(false)) toast("Audio attivo: drone, transizioni FM e mixer. Regola tutto dal pannello."); }
    });
    var cfg = qs("#btn-audio-cfg"), panel = qs("#audio-panel");
    var fbtn = qs("#btn-filter"), fpanel = qs("#filter-panel");
    function closePanels() {
      if (panel) panel.hidden = true;
      if (fpanel) fpanel.hidden = true;
      if (cfg) cfg.setAttribute("aria-expanded", "false");
      if (fbtn) fbtn.setAttribute("aria-expanded", "false");
    }
    if (cfg && panel) {
      cfg.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var show = panel.hidden;
        closePanels();
        panel.hidden = !show; cfg.setAttribute("aria-expanded", show ? "true" : "false");
        A.ui(show ? "open" : "close");
      });
    }
    if (fbtn && fpanel) {
      fbtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var show = fpanel.hidden;
        closePanels();
        fpanel.hidden = !show; fbtn.setAttribute("aria-expanded", show ? "true" : "false");
        A.ui(show ? "open" : "close");
      });
    }
    document.addEventListener("click", function (ev) {
      var inPanel = (panel && panel.contains(ev.target)) || (fpanel && fpanel.contains(ev.target));
      var onBtn = (cfg && (ev.target === cfg || cfg.contains(ev.target))) || (fbtn && (ev.target === fbtn || fbtn.contains(ev.target)));
      if (!inPanel && !onBtn) closePanels();
    });

    var s = qs("#opt-sound"); if (s) s.addEventListener("change", function () {
      /* disattiva/attiva SOLO i suoni dell'interfaccia: il drone resta com'è */
      settings.uiSounds = !!s.checked; saveSettings();
      A.setUiSounds(settings.uiSounds);
      if (settings.uiSounds) {
        if (!(A.enabled && A.ctx)) enableAudio(false);
        else A.ui("toggleOn");
      }
      syncAudioUI();
    });
    var vol = qs("#vol"); if (vol) {
      vol.addEventListener("input", function () {
        settings.volume = clamp01(vol.value); A.setVolume(settings.volume);
        var vo = qs("#vol-out"); if (vo) vo.textContent = pct(settings.volume); saveSettingsSoon();
      });
      vol.addEventListener("change", function () { saveSettings(); });
    }
    var amb = qs("#opt-amb"); if (amb) amb.addEventListener("change", function () {
      /* disattiva/attiva SOLO il drone: gli altri suoni restano com'erano */
      settings.ambience = !!amb.checked; saveSettings();
      if (settings.ambience && !(A.enabled && A.ctx)) { enableAudio(false); A.setAmbience(true); }
      else {
        A.setAmbience(settings.ambience);
        if (A.enabled && A.ctx) A.ui(settings.ambience ? "toggleOn" : "toggleOff");
      }
      syncAudioUI();
    });

    function bindRange(id, outId, key, apply, fmt) {
      var el = qs(id), out = qs(outId);
      if (!el) return;
      el.addEventListener("input", function () {
        settings[key] = Number(el.value);
        if (apply) apply(settings[key]);
        if (out) out.textContent = fmt ? fmt(settings[key]) : pct(settings[key]);
        saveSettingsSoon();
      });
      el.addEventListener("change", function () { saveSettings(); });
    }
    bindRange("#mix-drone", "#mix-drone-out", "droneLevel", function (v) { A.setDroneLevel(v); });
    bindRange("#mix-crush", "#mix-crush-out", "crushLevel", function (v) { A.setCrushLevel(v); });
    bindRange("#mix-binaural", "#mix-binaural-out", "binauralLevel", function (v) { A.setBinauralLevel(v); });
    bindRange("#mix-beat", "#mix-beat-out", "beatRate", function (v) { A.setBeatRate(v); }, function (v) { return String(v).replace(".", ",") + " Hz"; });
    bindRange("#fx-plate", "#fx-plate-out", "plateLevel", function (v) { A.setPlateLevel(v); });
    bindRange("#fx-delay", "#fx-delay-out", "delayLevel", function (v) { A.setDelayLevel(v); });
    bindRange("#fx-delay-time", "#fx-delay-time-out", "delayTime", function (v) { A.setDelayTime(v); }, msLabel);

    [1, 2].forEach(function (n) {
      var wave = qs("#lfo" + n + "-wave");
      if (wave) wave.addEventListener("change", function () {
        settings["lfo" + n + "Wave"] = wave.value === "sh" ? "sh" : "sine";
        A.setLfo(n, { wave: settings["lfo" + n + "Wave"] });
        saveSettings(); A.ui("select");
      });
      bindRange("#lfo" + n + "-rate", "#lfo" + n + "-rate-out", "lfo" + n + "Rate", function (v) { A.setLfo(n, { rate: v }); }, rateLabel);
      bindRange("#lfo" + n + "-depth", "#lfo" + n + "-depth-out", "lfo" + n + "Depth", function (v) { A.setLfo(n, { depth: v }); });
    });

    var scale = qs("#opt-scale"); if (scale) {
      fillScaleOptions(scale);
      scale.value = settings.scale;
      scale.addEventListener("change", function () {
        settings.scale = scale.value;
        A.setScaleSetting(settings.scale);
        saveSettings(); syncAudioUI(); A.ui("select");
      });
    }

    var fOn = qs("#opt-filter"); if (fOn) fOn.addEventListener("change", function () {
      settings.filterOn = fOn.checked; applyAudioSettings(); saveSettings(); syncAudioUI();
    });
    var fFreq = qs("#filter-freq"); if (fFreq) {
      fFreq.addEventListener("input", function () {
        settings.filterFreq = clamp01(fFreq.value);
        A.setFilter({ enabled: settings.filterOn, type: settings.filterType, freq: settings.filterFreq, q: settings.filterQ });
        var o = qs("#filter-freq-out"); if (o) o.textContent = hzLabel(A.filterHz(settings.filterFreq));
        saveSettingsSoon();
      });
      fFreq.addEventListener("change", function () { saveSettings(); });
    }
    var fQ = qs("#filter-q"); if (fQ) {
      fQ.addEventListener("input", function () {
        settings.filterQ = Math.max(0.3, Math.min(12, Number(fQ.value) || 0.7));
        A.setFilter({ enabled: settings.filterOn, type: settings.filterType, freq: settings.filterFreq, q: settings.filterQ });
        var o = qs("#filter-q-out"); if (o) o.textContent = String(settings.filterQ).replace(".", ",");
        saveSettingsSoon();
      });
      fQ.addEventListener("change", function () { saveSettings(); });
    }
    var fType = qs("#filter-type"); if (fType) fType.addEventListener("change", function () {
      settings.filterType = fType.value; applyAudioSettings(); saveSettings(); syncAudioUI();
    });

    var test = qs("#btn-test"); if (test) test.addEventListener("click", function () {
      if (!(A.enabled && A.ctx)) enableAudio(true);
      A.test();
    });
  }

  /* ---------------------------------------------------------------- router */
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, "");
    var qi = h.indexOf("?");
    var path = qi >= 0 ? h.slice(0, qi) : h;
    var query = {};
    if (qi >= 0) h.slice(qi + 1).split("&").forEach(function (p) {
      if (!p) return; var kv = p.split("="); var k = decodeURIComponent(kv[0] || ""); var v = decodeURIComponent((kv[1] || "").replace(/\+/g, " "));
      if (k) query[k] = v;
    });
    var parts = path.split("/").filter(Boolean);
    var route = parts[0] || "home";
    if (!views[route]) route = "home";
    return { route: route, param: parts[1] || null, query: query };
  }
  function go(route, query) {
    var q = "";
    if (query) {
      var pairs = [];
      Object.keys(query).forEach(function (k) { if (query[k] !== undefined && query[k] !== null && query[k] !== "") pairs.push(encodeURIComponent(k) + "=" + encodeURIComponent(query[k])); });
      if (pairs.length) q = "?" + pairs.join("&");
    }
    var target = "#/" + route + q;
    if (location.hash === target) renderRoute(); else location.hash = target;
  }
  var lastRoute = null;
  function renderRoute() {
    var p = parseHash(), def = views[p.route];
    if (!def) return;
    if (lastRoute === "laboratorio" && p.route !== "laboratorio" && window.AurisLab) window.AurisLab.stopAll();
    var host = qs("#view");
    var prev = lastRoute;
    lastRoute = p.route;
    state.route = p.route; state.query = p.query; state.param = p.param;
    document.title = (def.title || label(p.route)) + " · AURIS — Atlante di psicoacustica";
    qsa("#mainnav a").forEach(function (a) { var on = a.getAttribute("data-route") === p.route; a.classList.toggle("is-active", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    /* Su schermi stretti la navigazione scorre in orizzontale: porta in vista la voce attiva. */
    var navEl = qs("#mainnav");
    if (navEl && navEl.scrollWidth > navEl.clientWidth + 1) {
      var curNav = qs('a[aria-current="page"]', navEl);
      if (curNav) {
        var nr = navEl.getBoundingClientRect(), cr = curNav.getBoundingClientRect();
        navEl.scrollLeft += (cr.left + cr.width / 2) - (nr.left + nr.width / 2);
      }
    }
    try {
      host.innerHTML = def.render(p.query || {}, p.param);
      if (def.bind) def.bind(host, p.query || {}, p.param);
    } catch (e) {
      console.error("AURIS view error:", e);
      host.innerHTML = '<section class="view"><div class="empty-state"><h2>Qualcosa è andato storto</h2><p>Ricarica la pagina o torna all\'atlante.</p><a class="btn btn-gold" href="#/home">Torna all\'atlante</a></div></section>';
    }
    qs("#app").classList.remove("menu-open");
    if (A.setScene) A.setScene(p.route);
    if (prev && prev !== p.route && A.enabled) A.ui("nav", { from: prev, to: p.route });
    window.scrollTo(0, 0);
  }
  function register(name, def) { views[name] = def; }

  var state = {
    route: "home", query: {}, param: null,
    news: {
      items: [], fetchedAt: 0, statuses: [], loading: false, error: null, loaded: false, fromFallback: false,
      filters: { q: "", days: "365", tier: "all", peer: true, oa: false, saved: false, sort: "recent" }
    }
  };

  /* ------------------------------------------------------------- palette */
  var searchIndex = null, palActive = 0, palResults = [];
  function buildIndex() {
    var idx = [];
    NAV.forEach(function (r) { idx.push({ type: "Sezione", title: label(r), sub: "Pagina dell'atlante", kw: r, action: function () { go(r); } }); });
    D.history.forEach(function (c) { idx.push({ type: "Capitolo", title: c.num + " · " + c.title, sub: c.years + " — " + c.kicker, kw: "storia " + c.title + " " + c.years, action: function () { go("storia", { cap: c.id }); } }); });
    D.glossary.forEach(function (g) { idx.push({ type: "Glossario", title: g.t, sub: g.en || (g.tags || []).join(", "), kw: (g.en || "") + " " + g.def + " " + (g.tags || []).join(" "), action: function () { go("glossario", { q: g.t }); } }); });
    D.books.forEach(function (b) { idx.push({ type: "Libro", title: b.title, sub: b.author + " · " + b.year, kw: b.why + " " + (b.tags || []).join(" "), action: function () { go("biblioteca", { q: b.title, tab: "libri" }); } }); });
    D.papers.forEach(function (p) { idx.push({ type: "Articolo", title: p.title, sub: p.authors + " · " + p.year, kw: p.why + " " + p.venue, action: function () { go("biblioteca", { q: p.title, tab: "papers" }); } }); });
    D.artists.forEach(function (a) { idx.push({ type: "Artista", title: a.name, sub: a.years + " · " + a.cat, kw: a.why + " " + (a.works || []).join(" "), action: function () { go("artisti", { q: a.name }); } }); });
    D.myths.forEach(function (m) { idx.push({ type: "Mito", title: m.claim, sub: "Verità: " + m.status, kw: m.what + " " + m.evidence, action: function () { go("metodo", { myth: m.id }); } }); });
    (window.AurisLab ? window.AurisLab.defs.concat([window.AurisLab.jnd]) : []).forEach(function (e) { idx.push({ type: "Esperimento", title: e.title, sub: e.tag, kw: e.aim, action: function () { go("laboratorio", { exp: e.id }); } }); });
    return idx;
  }
  function palFind(q) {
    if (!searchIndex) searchIndex = buildIndex();
    q = norm(q).trim();
    if (!q) {
      return [
        { type: "Suggerito", title: "Laboratorio: Battimenti e rugosità", sub: "Ascolta la percezione", action: function () { go("laboratorio", { exp: "battimenti" }); } },
        { type: "Suggerito", title: "Storia: Boezio e il Medioevo", sub: "Capitolo III", action: function () { go("storia", { cap: "cap-3" }); } },
        { type: "Suggerito", title: "Metodo: come riconoscere una bufala", sub: "Checklist e segnali d'allarme", action: function () { go("metodo"); } },
        { type: "Suggerito", title: "Notizie scientifiche aggiornate", sub: "OpenAlex + Europe PMC", action: function () { go("news"); } }
      ];
    }
    var tokens = q.split(/\s+/).filter(Boolean), out = [];
    for (var i = 0; i < searchIndex.length; i++) {
      var it = searchIndex[i], hay = norm(it.title + " " + it.sub + " " + (it.kw || ""));
      var ok = true, sc = 0, t = norm(it.title);
      for (var j = 0; j < tokens.length; j++) { if (hay.indexOf(tokens[j]) < 0) { ok = false; break; } }
      if (!ok) continue;
      if (t.indexOf(q) === 0) sc += 14; else if (t.indexOf(q) >= 0) sc += 9;
      else if (norm(it.sub).indexOf(q) >= 0) sc += 5;
      else sc += 2;
      sc -= Math.min(4, (it.kw || "").length / 400);
      out.push({ it: it, sc: sc });
    }
    out.sort(function (a, b) { return b.sc - a.sc || a.it.title.localeCompare(b.it.title); });
    return out.slice(0, 14).map(function (o) { return o.it; });
  }
  function palRender() {
    var host = qs("#palette-results"); if (!host) return;
    if (!palResults.length) { host.innerHTML = '<div class="pal-empty">Nessun risultato. Prova con «Shepard», «Helmholtz», «mascheramento», «battimenti»…</div>'; return; }
    host.innerHTML = palResults.map(function (r, i) {
      return '<button type="button" class="pal-item' + (i === palActive ? " is-active" : "") + '" data-i="' + i + '" role="option" aria-selected="' + (i === palActive) + '"><span class="pal-type">' + esc(r.type) + '</span><span class="pal-text"><span class="pal-title">' + esc(r.title) + '</span><span class="pal-sub">' + esc(r.sub || "") + "</span></span></button>";
    }).join("");
  }
  function palUpdate() { palResults = palFind(qs("#palette-input").value); palActive = 0; palRender(); }
  function palSelect(i) {
    var r = palResults[i]; if (!r) return;
    closePalette();
    if (A.enabled) A.ui("select");
    r.action();
  }
  function openPalette() {
    paletteEl = qs("#palette"); if (!paletteEl) return;
    paletteEl.hidden = false; document.body.classList.add("modal-open");
    lastFocus = document.activeElement;
    var inp = qs("#palette-input"); inp.value = ""; palUpdate();
    setTimeout(function () { inp.focus(); }, 20);
    if (A.enabled) A.ui("open");
  }
  function closePalette() {
    if (!paletteEl) return;
    paletteEl.hidden = true; document.body.classList.remove("modal-open");
    if (!qs("#modal") || qs("#modal").hidden) document.body.classList.remove("modal-open");
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  /* ------------------------------------------------------------ struttura */
  function renderChrome() {
    var nav = qs("#mainnav");
    if (nav) {
      nav.innerHTML = NAV.map(function (r) {
        return '<a class="nav-item" href="#/' + r + '" data-route="' + r + '"><span class="nav-ico" aria-hidden="true">' + icon(r) + '</span><span class="nav-txt">' + esc(label(r)) + "</span></a>";
      }).join("");
      nav.addEventListener("mouseover", function (ev) {
        // sui touch il mouseover sintetico non deve aggiungere un suono di hover
        if (window.matchMedia && window.matchMedia("(hover: none)").matches) return;
        var a = ev.target.closest && ev.target.closest(".nav-item"); if (a) A.ui("hover");
      });
    }
    var foot = qs("#footer-nav");
    if (foot) {
      foot.innerHTML = NAV.map(function (r) { return '<a href="#/' + r + '">' + esc(label(r)) + "</a>"; }).join("");
    }
    var yr = qs("#year"); if (yr) yr.textContent = String(new Date().getFullYear());
  }

  function bindGlobalKeys() {
    document.addEventListener("keydown", function (ev) {
      var tag = (ev.target && ev.target.tagName) || "";
      var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (ev.target && ev.target.isContentEditable);
      if ((ev.ctrlKey || ev.metaKey) && (ev.key === "k" || ev.key === "K")) { ev.preventDefault(); var p = qs("#palette"); if (p && !p.hidden) closePalette(); else openPalette(); return; }
      if (ev.key === "Escape") {
        var p2 = qs("#palette"); if (p2 && !p2.hidden) { closePalette(); return; }
        var m = qs("#modal"); if (m && !m.hidden) { closeModal(); return; }
        var ap = qs("#audio-panel"); if (ap && !ap.hidden) { ap.hidden = true; return; }
        var fp = qs("#filter-panel"); if (fp && !fp.hidden) { fp.hidden = true; return; }
        return;
      }
      if (typing) return;
      if (ev.key === "/") { ev.preventDefault(); openPalette(); return; }
      // frecce per il libro di storia
      if (state.route === "storia" && (ev.key === "ArrowLeft" || ev.key === "ArrowRight")) {
        var diff = ev.key === "ArrowRight" ? 1 : -1;
        var cur = D.history.findIndex(function (c) { return c.id === state.historyId; });
        if (cur < 0) cur = 0;
        var nx = cur + diff;
        if (nx >= 0 && nx < D.history.length) { ev.preventDefault(); go("storia", { cap: D.history[nx].id }); }
      }
    });
  }
  function bindPalette() {
    paletteEl = qs("#palette"); if (!paletteEl) return;
    var inp = qs("#palette-input");
    inp.addEventListener("input", debounce(palUpdate, 60));
    inp.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") { ev.preventDefault(); palActive = Math.min(palResults.length - 1, palActive + 1); palRender(); var el = qs(".pal-item.is-active"); if (el) el.scrollIntoView({ block: "nearest" }); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); palActive = Math.max(0, palActive - 1); palRender(); var el2 = qs(".pal-item.is-active"); if (el2) el2.scrollIntoView({ block: "nearest" }); }
      else if (ev.key === "Enter") { ev.preventDefault(); palSelect(palActive); }
    });
    paletteEl.addEventListener("click", function (ev) {
      if (ev.target === paletteEl) { closePalette(); return; }
      var b = ev.target.closest && ev.target.closest(".pal-item"); if (b) palSelect(Number(b.getAttribute("data-i")));
    });
    modalEl = qs("#modal");
    if (modalEl) {
      modalEl.addEventListener("click", function (ev) { if (ev.target === modalEl) closeModal(); });
      var x = modalEl.querySelector(".modal-x"); if (x) x.addEventListener("click", closeModal);
    }
  }

  /* --------------------------------------------------------------- start */
  function start() {
    var saved = loadJSON(SETTINGS_KEY, {});
    /* migrazione audio v2: drone di fondo e mixer attivi di default */
    var migrated = saved.audioVersion !== AUDIO_VERSION;
    assign(settings, saved);
    if (migrated) {
      settings.audioVersion = AUDIO_VERSION;
      settings.ambience = true;
      saveSettings();
    }
    if (typeof settings.volume !== "number") settings.volume = 0.55;
    settings.volume = clamp01(settings.volume);
    if (typeof settings.uiSounds !== "boolean") settings.uiSounds = true;
    settings.droneLevel = clamp01(settings.droneLevel == null ? 0.55 : settings.droneLevel);
    settings.crushLevel = clamp01(settings.crushLevel == null ? 0.12 : settings.crushLevel);
    settings.binauralLevel = clamp01(settings.binauralLevel == null ? 0.25 : settings.binauralLevel);
    settings.beatRate = Math.max(1, Math.min(14, Number(settings.beatRate) || 6));
    settings.filterFreq = clamp01(settings.filterFreq == null ? 1 : settings.filterFreq);
    settings.filterQ = Math.max(0.3, Math.min(12, Number(settings.filterQ) || 0.7));
    if (typeof settings.filterOn !== "boolean") settings.filterOn = true;
    if (!A.FILTER_TYPES || !A.FILTER_TYPES[settings.filterType]) settings.filterType = "lowpass";
    settings.plateLevel = clamp01(settings.plateLevel == null ? 0.16 : settings.plateLevel);
    settings.delayLevel = clamp01(settings.delayLevel == null ? 0.14 : settings.delayLevel);
    settings.delayTime = Math.max(0.12, Math.min(0.8, Number(settings.delayTime) || 0.36));
    [1, 2].forEach(function (n) {
      settings["lfo" + n + "Wave"] = settings["lfo" + n + "Wave"] === "sh" ? "sh" : "sine";
      settings["lfo" + n + "Rate"] = Math.max(0.05, Math.min(12, Number(settings["lfo" + n + "Rate"]) || (n === 1 ? 0.12 : 0.18)));
      settings["lfo" + n + "Depth"] = clamp01(settings["lfo" + n + "Depth"] == null ? (n === 1 ? 0.35 : 0.25) : settings["lfo" + n + "Depth"]);
    });
    var scaleOk = (A.SCALES || []).some(function (s) { return s.id === settings.scale; });
    if (!scaleOk) settings.scale = "random";
    var pr = loadJSON(PROGRESS_KEY, {});
    if (pr && typeof pr === "object") { progress.chapters = pr.chapters || {}; progress.modules = pr.modules || {}; progress.saved = pr.saved || {}; }
    renderChrome(); bindAudio(); bindPalette(); bindGlobalKeys();
    window.addEventListener("hashchange", renderRoute);
    renderRoute();
    var hs = qs("#hero-search");
    if (hs) hs.addEventListener("click", openPalette);
  }

  window.App = {
    esc: esc, qs: qs, qsa: qsa, icon: icon, label: label, safeUrl: safeUrl, scholar: scholar, yt: yt, norm: norm,
    fmtDate: fmtDate, fmtDateTime: fmtDateTime, debounce: debounce, toast: toast, icon: icon,
    go: go, register: register, state: state, get settings() { return settings; }, saveSettings: saveSettings,
    get progress() { return progress; }, saveProgress: saveProgress, progress: progress, settings: settings,
    openModal: openModal, closeModal: closeModal, openPalette: openPalette,
    syncAudioUI: syncAudioUI, enableAudio: enableAudio, start: start, LABELS: LABELS, NAV: NAV, ROOTS: A
  };
})();
