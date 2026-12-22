/* AURIS — views-shared.js
 * Piccoli helper condivisi dalle viste + motore di aggiornamento delle notizie
 * (stato in App.state.news, cache in localStorage, sottoscrizioni per le viste).
 */
(function () {
  "use strict";

  var App = window.App, N = window.AurisNews, A = window.AurisAudio;
  var esc = App.esc;

  var SV = {
    arrow: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ext: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M11 6H6.5A1.5 1.5 0 0 0 5 7.5v10A1.5 1.5 0 0 0 6.5 19h10a1.5 1.5 0 0 0 1.5-1.5V13"/></svg>',
    bookmark: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M7 4.5h10a1 1 0 0 1 1 1v14l-6-3.6-6 3.6v-14a1 1 0 0 1 1-1z"/></svg>',
    bookmarkOn: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M7 4.5h10a1 1 0 0 1 1 1v14l-6-3.6-6 3.6v-14a1 1 0 0 1 1-1z"/></svg>',
    search: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    book: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 6.5c-2-1.3-4.5-1.6-7-1v12c2.5-.6 5-.3 7 1 2-1.3 4.5-1.6 7-1v-12c-2.5-.6-5-.3-7 1z"/><path d="M12 6.5v12"/></svg>',
    play: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    warn: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4.5M12 17.2v.3"/></svg>',
    check: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>',
    copy: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="8.5" y="8.5" width="10.5" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8.5A1.5 1.5 0 0 0 6 16h2.5"/></svg>'
  };

  function clip(s, n) {
    s = String(s == null ? "" : s);
    if (s.length <= n) return s;
    return s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…";
  }
  function dateVal(it) {
    var t = Date.parse((it && it.date) || "");
    return isNaN(t) ? 0 : t;
  }
  function tierOf(it) { return (it && it.tier) || { k: "low", label: "Basso" }; }
  function scoreOf(it) { return it && it.trust && typeof it.trust.score === "number" ? it.trust.score : 0; }
  function srcLabel(it) {
    if (!it) return "";
    if (it.source === "openalex") return "OpenAlex";
    if (it.source === "europepmc") return "Europe PMC";
    if (it.source === "rss") return it.outlet || it.journal || "RSS";
    return it.source || "Fonte";
  }
  function arrAuthors(it) {
    var a = it && it.authors;
    if (typeof a === "string") return a.split(/,\s*/).filter(Boolean);
    return Array.isArray(a) ? a : [];
  }
  function authorLine(it) {
    var a = arrAuthors(it);
    if (!a.length) return "Autori non indicati";
    if (a.length > 4) return a.slice(0, 3).join(", ") + " et al.";
    return a.join(", ");
  }
  function authorLineFull(it) {
    var a = arrAuthors(it);
    return a.length ? a.join(", ") : "Autori non indicati";
  }
  function skeleton(n, label) {
    var out = "";
    for (var i = 0; i < n; i++) {
      out += '<div class="skel-card" aria-hidden="true"><span class="skel skel-sm"></span><span class="skel skel-lg"></span><span class="skel skel-md"></span><span class="skel skel-full"></span><span class="skel skel-full"></span></div>';
    }
    return out + (label ? '<p class="loading-line" role="status">' + esc(label) + "</p>" : "");
  }
  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.left = "-9999px";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (done) done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { if (done) done(true); }, fallback);
    } else fallback();
  }

  /* ======================================================== motore notizie */
  var subs = [];
  function emit() { subs = subs.filter(function (fn) { try { return fn() !== false; } catch (e) { console.error("AURIS news:", e); return false; } }); }
  function subscribe(fn) { subs.push(fn); }

  /** Carica la cache locale nello stato (solo la prima volta per sessione). */
  function hydrate() {
    var st = App.state.news;
    if (st.loaded) return;
    st.loaded = true;
    var c = N.loadCache();
    if (c) {
      st.items = c.items || [];
      st.statuses = c.statuses || [];
      st.fetchedAt = c.fetchedAt || 0;
      st.fromFallback = st.items.some(function (i) { return i.isFallback; });
    }
  }

  /** Avvia l'aggiornamento se la cache è vecchia (o se force). */
  function ensure(force) {
    var st = App.state.news;
    if (st.loading) return;
    var now = Date.now();
    if (!force) {
      if (st.fetchedAt && !N.isStale({ fetchedAt: st.fetchedAt })) return;
      if (st.lastTry && now - st.lastTry < 120000) return; // evita richieste ripetute dopo un errore
    }
    if (navigator.onLine === false) {
      if (!st.items.length) { st.items = N.fallbackItems() || []; st.fromFallback = true; }
      st.error = "Il browser segnala che la rete non è disponibile. " + (st.fromFallback ? "Mostro voci di riferimento: non sono notizie fresche." : "Mostro l'ultima copia scaricata.");
      st.loaded = true; emit(); return;
    }
    st.loading = true; st.error = null; st.lastTry = now; emit();

    var proxy = App.settings.rss ? App.settings.proxy : "";
    N.fetchAll({
      rssProxy: proxy,
      /* Aggiornamento parziale: le banche dati compaiono appena rispondono, senza
         aspettare i feed RSS (che possono richiedere qualche secondo in più). */
      onPartial: function (part) {
        if (!part || !part.items || !part.items.length) return;
        st.statuses = part.statuses || st.statuses;
        st.items = part.items;
        st.fromFallback = false;
        st.error = null;
        st.loaded = true;
        emit();
      }
    }).then(function (res) {
      st.loading = false; st.loaded = true;
      st.statuses = res.statuses || [];
      if (res.items && res.items.length) {
        st.items = res.items;
        st.fetchedAt = res.fetchedAt || Date.now();
        st.fromFallback = false;
        st.error = null;
        /* Avviso prominente solo se manca una banca dati (OpenAlex/Europe PMC):
           i feed RSS divulgativi dipendono da un proxy pubblico instabile e il loro
           fallimento resta visibile nel dettaglio delle fonti, senza allarmare. */
        if (res.coreErrors) {
          var notes = ["banche dati: " + res.coreErrors + " richieste su " + res.coreTotal + " senza risultati (OpenAlex o Europe PMC)"];
          var skipNotes = (res.statuses || []).filter(function (s) { return s.skipped && s.note && !/RSS/.test(s.name || ""); }).map(function (s) { return s.note; });
          if (skipNotes.length) notes.push(skipNotes[0]);
          if (res.rssErrors) notes.push("feed RSS divulgativi: " + res.rssErrors + " su " + res.rssTotal + " non raggiungibili attraverso il proxy pubblico");
          st.error = "Aggiornamento parziale — " + notes.join("; ") + ". Le voci disponibili sono mostrate qui sotto; i dettagli sono in «Dettaglio delle fonti interrogate».";
        }
        N.saveCache({ items: res.items, statuses: res.statuses, fetchedAt: st.fetchedAt });
        App.toast("Notizie aggiornate: " + res.items.length + " voci pertinenti.");
        if (A && A.enabled) A.ui("notify");
      } else {
        if (!st.items.length) { st.items = N.fallbackItems() || []; st.fromFallback = true; st.fetchedAt = st.fetchedAt || Date.now(); }
        st.error = "Le fonti online non hanno restituito risultati utilizzabili in questo momento. " + (st.fromFallback ? "Mostro voci di riferimento: non sono notizie fresche." : "Mostro l'ultima copia disponibile.");
      }
      emit();
    }, function (err) {
      st.loading = false; st.loaded = true;
      if (!st.items.length) { st.items = N.fallbackItems() || []; st.fromFallback = true; }
      st.error = "Impossibile raggiungere le fonti online (rete assente o richiesta bloccata). " + (st.fromFallback ? "Mostro voci di riferimento: non sono notizie fresche." : "Mostro l'ultima copia scaricata.");
      emit();
    });
  }

  window.AurisUI = {
    SV: SV, esc: esc, norm: App.norm, clip: clip, dateVal: dateVal, tierOf: tierOf, scoreOf: scoreOf,
    srcLabel: srcLabel, authorLine: authorLine, authorLineFull: authorLineFull, arrAuthors: arrAuthors,
    skeleton: skeleton, copyText: copyText,
    news: { hydrate: hydrate, ensure: ensure, subscribe: subscribe, emit: emit }
  };
})();
