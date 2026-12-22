/* AURIS — views-biblioteca.js
 * Vista "biblioteca": libri e manuali (liberi e di biblioteca), articoli seminali,
 * video dimostrativi con facade cliccabile (nessuna richiesta a YouTube prima del clic).
 */
(function () {
  "use strict";

  var App = window.App, D = window.AURIS, U = window.AurisUI, A = window.AurisAudio;
  var esc = App.esc, norm = App.norm, qs = App.qs, qsa = App.qsa;

  var LEVELS = [["base", "Base"], ["intermedio", "Intermedio"], ["avanzato", "Avanzato"], ["tecnico", "Tecnico / norme"]];
  var TABS = [["libri", "Libri e manuali"], ["papers", "Articoli seminali"], ["video", "Video dimostrativi"]];

  function chapterOf(id) {
    var h = D.history || [];
    for (var i = 0; i < h.length; i++) if (h[i].id === id) return h[i];
    return null;
  }
  function matches(q, parts) {
    var toks = norm(q || "").trim().split(/\s+/).filter(Boolean);
    if (!toks.length) return true;
    var hay = norm(parts.join(" "));
    for (var i = 0; i < toks.length; i++) if (hay.indexOf(toks[i]) < 0) return false;
    return true;
  }
  function optionList(pairs, cur) {
    return pairs.map(function (p) { return '<option value="' + esc(p[0]) + '"' + (String(p[0]) === String(cur) ? " selected" : "") + '>' + esc(p[1]) + '</option>'; }).join("");
  }

  /* ------------------------------------------------------------- schede */
  function bookCard(b) {
    var tags = (b.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("");
    return '<article class="book-card">' +
      '<div class="book-top"><span class="pill">' + esc(b.kind) + '</span><span class="pill ' + (b.free ? "pill-free" : "pill-lib") + '">' + (b.free ? "libero / open access" : "editore o biblioteca") + '</span></div>' +
      '<h3 class="book-title">' + esc(b.title) + '</h3>' +
      '<p class="book-author">' + esc(b.author) + ' · <span>' + esc(String(b.year)) + '</span></p>' +
      '<p class="book-meta"><span>Livello: ' + esc(b.level) + '</span><span>' + esc(b.access) + '</span></p>' +
      '<p class="book-why">' + esc(b.why) + '</p>' +
      (tags ? '<div class="tag-row">' + tags + "</div>" : "") +
      '<div class="book-links">' +
        '<a class="btn btn-sm' + (b.free ? " btn-gold" : "") + '" href="' + esc(App.safeUrl(b.url)) + '" target="_blank" rel="noopener noreferrer">' + (b.free ? "Apri il testo libero" : "Cerca in biblioteca / Scholar") + " " + U.SV.ext + '</a>' +
        '<a class="btn btn-sm btn-ghost" href="https://archive.org/search?query=' + encodeURIComponent(b.title) + '" target="_blank" rel="noopener noreferrer">Cerca su archive.org ' + U.SV.ext + '</a>' +
      '</div>' +
    '</article>';
  }

  function paperRow(p, i) {
    var topic = p.topic ? '<span class="pill pill-topic">' + esc(p.topic) + "</span>" : "";
    return '<article class="paper-row">' +
      '<div class="paper-year">' + esc(String(p.year)) + '</div>' +
      '<div class="paper-main">' +
        '<h3 class="paper-title">' + esc(p.title) + '</h3>' +
        '<p class="paper-authors">' + esc(p.authors) + '</p>' +
        '<p class="paper-venue">' + esc(p.venue) + " " + topic + '</p>' +
        '<p class="paper-why">' + esc(p.why) + '</p>' +
      '</div>' +
      '<div class="paper-side">' +
        '<a class="btn btn-sm" href="' + esc(App.scholar(p.title + " " + p.authors)) + '" target="_blank" rel="noopener noreferrer">Cerca il testo ' + U.SV.ext + '</a>' +
        '<button type="button" class="btn btn-sm btn-ghost" data-copy-paper="' + i + '">' + U.SV.copy + ' Copia citazione</button>' +
      '</div>' +
    '</article>';
  }

  function videoCard(v) {
    var ch = chapterOf(v.chapter);
    var chLink = ch ? '<a class="video-link" href="#/storia?cap=' + esc(ch.id) + '">' + U.SV.book + ' Capitolo ' + esc(ch.num) + " · " + esc(ch.title) + '</a>' : "";
    return '<article class="video-card" data-vid="' + esc(v.id) + '">' +
      '<div class="video-frame-wrap">' +
        '<button type="button" class="video-facade" data-act="play-video" aria-label="Carica e riproduci il video: ' + esc(v.title) + '">' +
          '<span class="video-tag">' + esc(v.tag || "Video") + '</span>' +
          '<span class="video-play" aria-hidden="true">' + U.SV.play + '</span>' +
          '<span class="video-hint">Clic per caricare da YouTube · nessuna richiesta prima del clic</span>' +
        '</button>' +
      '</div>' +
      '<div class="video-body">' +
        '<h3 class="video-title">' + esc(v.title) + '</h3>' +
        '<p class="video-by">' + esc(v.by || "") + '</p>' +
        '<p class="video-desc">' + esc(v.desc || "") + '</p>' +
        '<div class="video-links">' +
          '<a class="video-link" href="https://www.youtube.com/watch?v=' + encodeURIComponent(v.id) + '" target="_blank" rel="noopener noreferrer">Guarda su YouTube ' + U.SV.ext + '</a>' +
          chLink +
        '</div>' +
      '</div>' +
    '</article>';
  }

  function queryCard(q) {
    return '<article class="query-card">' +
      '<span class="pill pill-topic">' + esc(q.tag || "Ricerca") + '</span>' +
      '<h3 class="query-title">' + esc(q.title) + '</h3>' +
      '<p class="query-desc">' + esc(q.desc) + '</p>' +
      '<a class="btn btn-sm btn-ghost" href="' + esc(App.yt(q.q)) + '" target="_blank" rel="noopener noreferrer">Cerca su YouTube ' + U.SV.ext + '</a>' +
    '</article>';
  }

  App.register("biblioteca", {
    title: "Biblioteca",
    render: function (query) {
      var tab = (query && query.tab) || "libri";
      if (!TABS.some(function (t) { return t[0] === tab; })) tab = "libri";
      var q = (query && query.q) || "";
      var counts = { libri: D.books.length, papers: D.papers.length, video: D.videos.length };
      var tabsHtml = TABS.map(function (t) {
        var on = t[0] === tab;
        return '<button type="button" role="tab" class="tab' + (on ? " is-active" : "") + '" id="tab-' + t[0] + '" data-tab="' + t[0] + '" aria-selected="' + on + '" aria-controls="lib-list">' + esc(t[1]) + ' <b>' + counts[t[0]] + '</b></button>';
      }).join("");
      return '<section class="view lib-view">' +
        '<header class="page-head">' +
          '<span class="kicker">Biblioteca · fonti primarie e strumenti</span>' +
          '<h1 class="display-2">Libri, articoli e voci <em>originali</em>.</h1>' +
          '<p class="lead">Trattati di pubblico dominio, manuali open access, articoli che hanno fondato il campo, norme tecniche e video dimostrativi. Ogni link porta a un\'edizione libera, al catalogo dell\'editore o a una ricerca per titolo: nessun DOI inventato, nessuna copia pirata.</p>' +
        '</header>' +
        '<div class="lib-bar">' +
          '<div class="tabs" role="tablist" aria-label="Sezioni della biblioteca" id="lib-tabs">' + tabsHtml + '</div>' +
          '<label class="search-field"><span class="sr-only">Cerca in biblioteca</span>' + U.SV.search + '<input id="lib-q" type="search" placeholder="Cerca titolo, autore, argomento…" autocomplete="off" value="' + esc(q) + '"></label>' +
        '</div>' +
        '<div id="lib-filters" class="lib-filters"></div>' +
        '<p id="lib-note" class="lib-note"></p>' +
        '<p id="lib-count" class="count-line" aria-live="polite"></p>' +
        '<div id="lib-list" class="lib-list"></div>' +
      '</section>';
    },

    bind: function (host, query) {
      var state = { tab: (query && query.tab) || "libri", q: (query && query.q) || "", level: "all", free: false, topic: "all" };
      if (!TABS.some(function (t) { return t[0] === state.tab; })) state.tab = "libri";
      var tabsEl = qs("#lib-tabs", host), filtersEl = qs("#lib-filters", host), listEl = qs("#lib-list", host);
      var qEl = qs("#lib-q", host), noteEl = qs("#lib-note", host), countEl = qs("#lib-count", host);

      var topics = [];
      D.papers.forEach(function (p) { if (p.topic && topics.indexOf(p.topic) < 0) topics.push(p.topic); });
      var levels = LEVELS.filter(function (l) { return D.books.some(function (b) { return b.level === l[0]; }); });

      var NOTES = {
        libri: "I link puntano all'edizione libera (pubblico dominio, open access o PDF messo a disposizione da autori ed enti) oppure a una ricerca Google Scholar per i volumi in biblioteca. «Cerca su archive.org» aiuta a trovare scansioni di pubblico dominio.",
        papers: "Per i classici non inventiamo DOI: «Cerca il testo» apre una ricerca per titolo e autori su Google Scholar. «Copia citazione» prepara un riferimento essenziale da incollare nei tuoi appunti.",
        video: "I video si caricano solo dopo un tuo clic, dal dominio youtube-nocookie: fino ad allora nessuna richiesta a YouTube. Senza rete i pulsanti restano link diretti al sito."
      };

      function filtersForTab() {
        if (state.tab === "libri") {
          filtersEl.innerHTML = '<label class="select-field"><span>Livello</span><select id="lib-level">' + optionList([["all", "Tutti i livelli"]].concat(levels), state.level) + '</select></label>' +
            '<label class="toggle-chip"><input type="checkbox" id="lib-free"' + (state.free ? " checked" : "") + '><span>Solo testi liberi / open access</span></label>';
        } else if (state.tab === "papers") {
          filtersEl.innerHTML = '<label class="select-field"><span>Tema</span><select id="lib-topic">' + optionList([["all", "Tutti i temi"]].concat(topics.map(function (t) { return [t, t]; })), state.topic) + '</select></label>';
        } else {
          filtersEl.innerHTML = '<span class="filters-hint">Clic su una copertina per caricare il video. Le miniature non vengono caricate da YouTube.</span>';
        }
      }

      function paint() {
        qsa(".tab", tabsEl).forEach(function (b) {
          var on = b.getAttribute("data-tab") === state.tab;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", String(on));
        });
        filtersForTab();
        noteEl.textContent = NOTES[state.tab] || "";
        var html = "", n = 0;

        if (state.tab === "libri") {
          var books = D.books.filter(function (b) {
            if (state.free && !b.free) return false;
            if (state.level !== "all" && b.level !== state.level) return false;
            return matches(state.q, [b.title, b.author, b.kind, b.why, b.access, String(b.year), (b.tags || []).join(" ")]);
          });
          n = books.length;
          html = books.length ? books.map(bookCard).join("") : emptyHtml("libri");
          countEl.textContent = n + " di " + D.books.length + " libri, manuali e norme";
          listEl.className = "lib-list book-grid";
        } else if (state.tab === "papers") {
          var rows = [];
          D.papers.forEach(function (p, i) {
            if (state.topic !== "all" && p.topic !== state.topic) return;
            if (!matches(state.q, [p.title, p.authors, p.venue, p.topic, p.why, String(p.year)])) return;
            rows.push(paperRow(p, i));
          });
          n = rows.length;
          html = rows.length ? '<div class="paper-list">' + rows.join("") + "</div>" : emptyHtml("papers");
          countEl.textContent = n + " di " + D.papers.length + " articoli e libri seminali";
          listEl.className = "lib-list paper-list-wrap";
        } else {
          var vids = D.videos.filter(function (v) { return matches(state.q, [v.title, v.by, v.desc, v.tag]); });
          var qsList = (D.videoQueries || []).filter(function (q) { return matches(state.q, [q.title, q.desc, q.tag, q.q]); });
          n = vids.length + qsList.length;
          html = vids.length ? '<div class="video-grid">' + vids.map(videoCard).join("") + "</div>" : "";
          if (qsList.length) {
            html += '<section class="section video-queries"><div class="section-head"><div><span class="eyebrow">Cercate da voi</span><h2 class="section-title">Altre dimostrazioni da cercare</h2></div><p class="section-sub">Sono ricerche YouTube, non incorporamenti: scegli i risultati con spirito critico e preferisci fonti universitarie o di società scientifiche.</p></div><div class="query-grid">' + qsList.map(queryCard).join("") + "</div></section>";
          }
          if (!html) html = emptyHtml("video");
          countEl.textContent = vids.length + " video verificati · " + qsList.length + " ricerche guidate";
          listEl.className = "lib-list video-list-wrap";
        }
        listEl.innerHTML = html;
      }

      function emptyHtml() {
        return '<div class="empty"><h3>Nessun risultato</h3><p>Nessun contenuto corrisponde alla ricerca o ai filtri attivi.</p><button type="button" class="btn btn-sm" data-act="clear-lib">Azzera i filtri</button></div>';
      }

      function clearAll() {
        state.q = ""; state.level = "all"; state.free = false; state.topic = "all";
        if (qEl) qEl.value = "";
        paint();
      }

      tabsEl.addEventListener("click", function (ev) {
        var b = ev.target.closest ? ev.target.closest("[data-tab]") : null;
        if (!b) return;
        var t = b.getAttribute("data-tab");
        if (t === state.tab) return;
        state.tab = t;
        A.ui("click");
        paint();
        var again = tabsEl.querySelector('[data-tab="' + t + '"]');
        if (again) again.focus();
      });

      if (qEl) qEl.addEventListener("input", App.debounce(function () { state.q = qEl.value; paint(); }, 110));

      filtersEl.addEventListener("change", function (ev) {
        var t = ev.target;
        if (!t) return;
        if (t.id === "lib-level") { state.level = t.value; paint(); }
        else if (t.id === "lib-free") { state.free = !!t.checked; paint(); }
        else if (t.id === "lib-topic") { state.topic = t.value; paint(); }
      });

      listEl.addEventListener("click", function (ev) {
        var clear = ev.target.closest ? ev.target.closest('[data-act="clear-lib"]') : null;
        if (clear) { clearAll(); return; }
        var copy = ev.target.closest ? ev.target.closest("[data-copy-paper]") : null;
        if (copy) {
          var p = D.papers[Number(copy.getAttribute("data-copy-paper"))];
          if (!p) return;
          var cit = p.authors + " (" + p.year + "). " + p.title + ". " + p.venue + ".";
          U.copyText(cit, function (ok) {
            A.ui(ok ? "select" : "error");
            App.toast(ok ? "Citazione copiata negli appunti." : "Copia non riuscita: seleziona il testo manualmente.");
          });
          return;
        }
        var facade = ev.target.closest ? ev.target.closest(".video-facade") : null;
        if (facade) {
          var card = facade.closest(".video-card");
          var id = card && card.getAttribute("data-vid");
          var v = null;
          (D.videos || []).forEach(function (x) { if (x.id === id) v = x; });
          if (!v) return;
          var wrap = facade.parentNode;
          var ifr = document.createElement("iframe");
          ifr.className = "video-frame";
          ifr.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(v.id) + "?autoplay=1&rel=0&modestbranding=1";
          ifr.title = v.title + " — " + (v.by || "YouTube");
          ifr.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
          ifr.setAttribute("allowfullscreen", "");
          ifr.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
          wrap.innerHTML = "";
          wrap.appendChild(ifr);
          ifr.focus();
          A.ui("open");
        }
      });

      paint();
    }
  });
})();
