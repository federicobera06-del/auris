/* AURIS — views-news.js
 * Vista "news": aggregatore scientifico con filtri, punteggio di affidabilità,
 * dettaglio in modale, salvataggio locale e fallback offline.
 */
(function () {
  "use strict";

  var App = window.App, D = window.AURIS, N = window.AurisNews, U = window.AurisUI, A = window.AurisAudio;
  var esc = App.esc, qs = App.qs, qsa = App.qsa, norm = App.norm;
  var DAY = 86400000;

  var DEFAULT_FILTERS = { q: "", days: "365", tier: "all", peer: true, oa: false, saved: false, sort: "recent" };
  var pendingUid = null;

  function filters() { return App.state.news.filters; }
  function findItem(uid) {
    if (!uid) return null;
    var items = App.state.news.items;
    for (var i = 0; i < items.length; i++) if (items[i].uid === uid) return items[i];
    return null;
  }

  /* ------------------------------------------------------------- filtri */
  function filtered() {
    var st = App.state.news, f = st.filters, now = Date.now();
    var toks = norm(f.q || "").trim().split(/\s+/).filter(Boolean);
    var saved = App.progress.saved || {};
    var out = st.items.filter(function (it) {
      if (f.peer && !it.peerReviewed) return false;
      if (f.oa && !it.openAccess) return false;
      if (f.saved && !saved[it.uid]) return false;
      if (f.tier !== "all" && U.tierOf(it).k !== f.tier) return false;
      if (f.days !== "all") {
        var t = Date.parse(it.date || "");
        if (!isNaN(t) && (now - t) > Number(f.days) * DAY) return false;
      }
      if (toks.length) {
        var hay = norm([it.title || "", U.arrAuthors(it).join(" "), it.journal || "", it.outlet || "", it.abstract || "", (it.keywords || []).join(" ")].join(" "));
        for (var i = 0; i < toks.length; i++) if (hay.indexOf(toks[i]) < 0) return false;
      }
      return true;
    });
    out.sort(function (a, b) {
      if (f.sort === "trust") return U.scoreOf(b) - U.scoreOf(a) || U.dateVal(b) - U.dateVal(a);
      if (f.sort === "rel") return (b.rel || 0) - (a.rel || 0) || U.scoreOf(b) - U.scoreOf(a);
      if (f.sort === "cited") return (b.cited || 0) - (a.cited || 0) || U.dateVal(b) - U.dateVal(a);
      return U.dateVal(b) - U.dateVal(a);
    });
    return out;
  }

  function statusChips(st) {
    return (st.statuses || []).map(function (s) {
      var cls = s.skipped ? "is-skip" : s.ok ? "is-ok" : "is-err";
      var detail = s.skipped ? (s.note || "saltato") : s.ok ? s.count + " risultati" : (s.error || "non raggiungibile");
      var tip = s.name + ": " + detail;
      var name = String(s.name || "");
      var shortName = name;
      if (/^RSS · /.test(name)) shortName = name;
      else { var i = name.indexOf(" · "); if (i >= 0) { var q = name.slice(i + 3); if (q.length > 20) q = q.slice(0, 19) + "…"; shortName = name.slice(0, i) + " · " + q; } }
      return '<span class="src-chip ' + cls + '" title="' + esc(tip) + '">' + esc(shortName) + ' <b>' + (s.skipped ? "—" : s.count) + '</b></span>';
    }).join("");
  }

  function sourcesBody(st) {
    var rows = (st.statuses || []).map(function (s) {
      var cls = s.skipped ? "is-skip" : s.ok ? "is-ok" : "is-err";
      var state = s.skipped ? (s.note || "saltato (fonti RSS disattivate)") : s.ok ? "ok, " + s.count + " risultati" : "errore: " + (s.error || "sconosciuto") + (s.note ? " — " + s.note : "");
      return '<li><span class="src-dot ' + cls + '"></span><span class="src-name">' + esc(s.name) + '</span><span class="src-state">' + esc(state) + '</span></li>';
    }).join("");
    var nOa = (N && N.config && N.config.OA_QUERIES) ? N.config.OA_QUERIES.length : 12;
    return '<p>Un aggiornamento automatico gira <strong>ogni ora su GitHub Actions</strong> (<code>scripts/update-news.js</code>): interroga OpenAlex (' + nOa + ' ricerche tematiche su titolo e abstract), Europe PMC (1 ricerca su titolo e abstract) e i feed RSS di divulgazione, e pubblica lo snapshot <code>js/news-feed.js</code> che tutti i visitatori caricano all\'apertura, senza limiti legati al proprio indirizzo di rete. Se il feed non è disponibile la pagina prova direttamente dal browser. Se OpenAlex risponde 429 (troppe richieste o budget giornaliero esaurito) la query viene ritentata una volta solo se l\'attesa suggerita è breve; altrimenti le successive vengono dichiarate non inviate. Ogni voce è deduplicata per DOI o titolo, deve contenere almeno un\'àncora tematica forte (per esempio «pitch perception», «binaural», «otoacoustic emissions», «music cognition») e passa il filtro contro titoli/abstract pseudoscientifici; poi riceve il punteggio spiegato nella scheda.</p>' +
      (rows ? '<ul class="src-status-list">' + rows + '</ul>' : '<p class="muted">Nessuna richiesta registrata in questa sessione.</p>') +
      '<p class="muted">Limiti noti: i metadati delle banche dati possono essere incompleti; il filtro anti-bufala lavora su titolo e abstract, non sul testo completo; un punteggio alto non certifica le conclusioni dello studio; i feed RSS dipendono da un proxy pubblico gratuito e possono fallire o essere incompleti. Le voci marcate «riferimento» sono articoli reali usati solo quando la rete non è disponibile: non sono notizie fresche.</p>';
  }

  /* ---------------------------------------------------------- scheda news */
  function tierChips(it) {
    var chips = "", t = U.tierOf(it);
    chips += '<span class="tier tier-' + esc(t.k) + '"><i></i>' + esc(t.label) + '</span>';
    if (it.peerReviewed) chips += '<span class="badge badge-peer">peer-reviewed</span>';
    if (it.isPreprint) chips += '<span class="badge badge-pre">preprint</span>';
    if (it.openAccess) chips += '<span class="badge badge-oa">open access</span>';
    if (it.isRss) chips += '<span class="badge badge-news">divulgazione</span>';
    if (it.isFallback) chips += '<span class="badge badge-ref">riferimento</span>';
    return chips;
  }

  function newsCard(it) {
    var saved = !!(App.progress.saved || {})[it.uid];
    var t = U.tierOf(it), score = U.scoreOf(it);
    var meta = it.isRss ? ("Testata: " + esc(it.outlet || it.journal || "RSS")) : esc(U.authorLine(it));
    var links = "";
    if (it.doi) links += '<a class="btn btn-sm" href="' + esc(App.safeUrl("https://doi.org/" + it.doi)) + '" target="_blank" rel="noopener noreferrer">DOI ' + U.SV.ext + '</a>';
    else if (it.url) links += '<a class="btn btn-sm" href="' + esc(App.safeUrl(it.url)) + '" target="_blank" rel="noopener noreferrer">Fonte ' + U.SV.ext + '</a>';
    if (it.oaUrl) links += '<a class="btn btn-sm btn-ghost" href="' + esc(App.safeUrl(it.oaUrl)) + '" target="_blank" rel="noopener noreferrer">Testo OA ' + U.SV.ext + '</a>';
    return '<article class="news-card tier-card-' + esc(t.k) + '" data-uid="' + esc(it.uid) + '">' +
      '<div class="news-top">' + tierChips(it) + '<span class="news-src">' + esc(U.srcLabel(it)) + '</span><span class="news-date">' + esc(App.fmtDate(it.date)) + '</span></div>' +
      '<h3 class="news-title"><button type="button" class="news-open" data-act="open">' + esc(it.title) + '</button></h3>' +
      '<p class="news-meta">' + meta + (it.journal ? ' <span class="sep">·</span> <em>' + esc(it.journal) + '</em>' : '') + '</p>' +
      (it.abstract
        ? '<p class="news-abs">' + esc(U.clip(it.abstract, 270)) + '</p>'
        : '<p class="news-abs is-empty">Abstract non disponibile nella banca dati: apri la fonte primaria per leggere il testo.</p>') +
      '<div class="news-foot">' +
        '<span class="score score-' + esc(t.k) + '" title="Punteggio di affidabilità: ' + score + ' su 100"><b>' + score + '</b><span class="score-bar"><i style="width:' + score + '%"></i></span><small>affidabilità</small></span>' +
        '<div class="card-actions">' +
          '<button type="button" class="mini-btn news-save' + (saved ? ' is-saved' : '') + '" data-act="save" aria-pressed="' + saved + '" aria-label="' + (saved ? 'Rimuovi dai salvati' : 'Salva per dopo') + '" title="' + (saved ? 'Rimuovi dai salvati' : 'Salva per dopo') + '">' + (saved ? U.SV.bookmarkOn : U.SV.bookmark) + '</button>' +
          '<button type="button" class="btn btn-sm" data-act="open">Dettagli</button>' +
          links +
        '</div>' +
      '</div>' +
    '</article>';
  }

  /* ------------------------------------------------------ dettaglio modale */
  function openDetail(it) {
    var t = U.tierOf(it), score = U.scoreOf(it), saved = !!(App.progress.saved || {})[it.uid];
    var reasons = (it.trust && it.trust.reasons) || [];
    var rows = reasons.map(function (r) {
      var n = r[0], cls = n > 0 ? "plus" : n < 0 ? "minus" : "zero";
      return '<li><span class="pts ' + cls + '">' + (n > 0 ? "+" : "") + n + '</span><span>' + esc(r[1]) + '</span></li>';
    }).join("");
    var links = [];
    if (it.doi) links.push('<a class="btn btn-sm btn-gold" href="' + esc(App.safeUrl("https://doi.org/" + it.doi)) + '" target="_blank" rel="noopener noreferrer">Apri il DOI ' + U.SV.ext + '</a>');
    else if (it.url) links.push('<a class="btn btn-sm btn-gold" href="' + esc(App.safeUrl(it.url)) + '" target="_blank" rel="noopener noreferrer">Fonte originale ' + U.SV.ext + '</a>');
    if (it.oaUrl) links.push('<a class="btn btn-sm" href="' + esc(App.safeUrl(it.oaUrl)) + '" target="_blank" rel="noopener noreferrer">Testo completo OA ' + U.SV.ext + '</a>');
    links.push('<a class="btn btn-sm btn-ghost" href="' + esc(App.scholar(it.title)) + '" target="_blank" rel="noopener noreferrer">Cerca su Google Scholar ' + U.SV.ext + '</a>');
    var kw = (it.keywords || []).slice(0, 12).map(function (k) { return '<span class="tag">' + esc(k) + '</span>'; }).join("");

    var html = '<div class="nd">' +
      '<div class="news-top">' + tierChips(it) + '<span class="news-src">' + esc(U.srcLabel(it)) + '</span></div>' +
      '<h2 class="nd-title" id="modal-title">' + esc(it.title) + '</h2>' +
      '<p class="nd-meta">' + esc(U.authorLineFull(it)) + '</p>' +
      '<p class="nd-meta nd-journal">' + (it.journal ? esc(it.journal) : "Rivista non indicata") + (it.date ? ' · ' + esc(App.fmtDate(it.date)) : '') + (typeof it.cited === "number" ? ' · ' + it.cited + (it.cited === 1 ? ' citazione' : ' citazioni') : '') + '</p>' +
      '<div class="nd-links">' + links.join("") + '</div>' +
      '<h3 class="nd-h">Abstract</h3>' +
      (it.abstract
        ? '<p class="nd-abs">' + esc(it.abstract) + '</p>'
        : '<p class="nd-abs nd-absent">Abstract non disponibile nella banca dati. Apri la fonte primaria (DOI o Scholar) per leggere il testo.</p>') +
      (kw ? '<div class="tag-row nd-tags">' + kw + '</div>' : '') +
      '<div class="nd-score">' +
        '<div class="nd-score-head"><h3 class="nd-h">Perché questo punteggio: <b>' + score + '/100</b></h3><span class="tier tier-' + esc(t.k) + '"><i></i>' + esc(t.label) + '</span></div>' +
        '<div class="score-bar score-bar-lg score-' + esc(t.k) + '"><i style="width:' + score + '%"></i></div>' +
        '<ul class="nd-reasons">' + (rows || '<li><span class="pts zero">0</span><span>Nessun dettaglio disponibile per questa voce.</span></li>') + '</ul>' +
        '<p class="nd-fine">Punteggio euristico di tracciabilità e qualità della fonte: non certifica la correttezza delle conclusioni. <a class="link" href="#/metodo" data-close-modal>Leggi il metodo e i limiti</a>.</p>' +
      '</div>' +
      '<div class="nd-actions">' +
        '<button type="button" class="btn btn-sm' + (saved ? ' is-saved' : '') + '" id="nd-save" aria-pressed="' + saved + '">' + (saved ? U.SV.bookmarkOn + ' Salvato' : U.SV.bookmark + ' Salva per dopo') + '</button>' +
        '<button type="button" class="btn btn-sm btn-ghost" data-close-modal>Chiudi</button>' +
      '</div>' +
    '</div>';

    App.openModal(html, "modal-news");
    var body = document.getElementById("modal-body");
    if (!body) return;
    qsa("[data-close-modal]", body).forEach(function (b) { b.addEventListener("click", function () { App.closeModal(); }); });
    var sb = body.querySelector("#nd-save");
    if (sb) sb.addEventListener("click", function () {
      toggleSaved(it); A.ui("select");
      var nowSaved = !!(App.progress.saved || {})[it.uid];
      sb.classList.toggle("is-saved", nowSaved);
      sb.setAttribute("aria-pressed", String(nowSaved));
      sb.innerHTML = nowSaved ? U.SV.bookmarkOn + ' Salvato' : U.SV.bookmark + ' Salva per dopo';
    });
  }

  function toggleSaved(it) {
    var s = App.progress.saved;
    if (s[it.uid]) { delete s[it.uid]; App.toast("Rimosso dai salvati."); }
    else { s[it.uid] = { title: it.title, savedAt: Date.now() }; App.toast("Salvato per dopo: lo ritrovi con il filtro «Salvati»."); }
    App.saveProgress();
    U.news.emit();
  }

  /* ------------------------------------------------------- disegno pagina */
  function paintNews() {
    var st = App.state.news, f = st.filters;
    if (!document.getElementById("news-view")) { pendingUid = null; return false; }

    var btn = document.getElementById("news-refresh");
    if (btn) { btn.disabled = !!st.loading; btn.textContent = st.loading ? "Aggiornamento…" : "Aggiorna ora"; }

    var stamp = document.getElementById("news-stamp");
    if (stamp) {
      var txt;
      if (st.fetchedAt) txt = (st.loading ? "Aggiornamento in corso… · " : "") + "Ultimo aggiornamento: " + App.fmtDateTime(st.fetchedAt) + (st.fromFallback ? " · voci di riferimento" : "");
      else if (st.loading) txt = "Primo aggiornamento in corso…";
      else txt = "Nessun aggiornamento ancora disponibile.";
      stamp.textContent = txt;
    }

    var err = document.getElementById("news-error");
    if (err) {
      if (st.error) { err.hidden = false; err.innerHTML = U.SV.warn + '<p>' + esc(st.error) + '</p>'; }
      else { err.hidden = true; err.textContent = ""; }
    }

    var sn = document.getElementById("news-saved-n");
    if (sn) sn.textContent = String(Object.keys(App.progress.saved || {}).length);

    var chips = document.getElementById("news-sources-chips");
    if (chips) chips.innerHTML = statusChips(st);
    var sb = document.getElementById("news-src-body");
    if (sb) sb.innerHTML = sourcesBody(st);

    var list = document.getElementById("news-list");
    if (!list) return true;
    var items = filtered();
    var countEl = document.getElementById("news-count");
    if (countEl) countEl.textContent = st.items.length ? (items.length + " di " + st.items.length + " voci · filtri: " + (f.peer ? "solo peer-reviewed" : "tutte le fonti") + (f.oa ? ", open access" : "") + (f.saved ? ", salvati" : "")) : "";
    list.setAttribute("aria-busy", st.loading ? "true" : "false");

    if (!st.items.length) {
      list.innerHTML = st.loading
        ? U.skeleton(4, "Interrogazione di OpenAlex ed Europe PMC in corso…")
        : '<div class="empty"><h3>Ancora nessuna notizia</h3><p>Nessuna fonte ha risposto. Controlla la connessione e riprova con «Aggiorna ora».</p><button type="button" class="btn btn-gold" data-act="refresh">Riprova</button></div>';
    } else if (!items.length) {
      list.innerHTML = '<div class="empty"><h3>Nessuna voce corrisponde ai filtri</h3><p>Prova ad allargare il periodo, a togliere «Solo peer-reviewed» o a cercare un termine diverso.</p><button type="button" class="btn" data-act="clear">Azzera i filtri</button></div>';
    } else {
      list.innerHTML = items.map(newsCard).join("");
    }

    if (pendingUid) {
      var t = findItem(pendingUid);
      if (t) { pendingUid = null; openDetail(t); A.ui("open"); }
      else if (st.loaded && !st.loading) { pendingUid = null; }
    }
    return true;
  }

  function restoreFocus(key) {
    if (!key) return;
    var cards = document.querySelectorAll("#news-list .news-card");
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].getAttribute("data-uid") === key.uid) {
        var b = cards[i].querySelector('[data-act="' + key.act + '"]');
        if (b) b.focus();
        break;
      }
    }
  }

  /* ------------------------------------------------------------- registro */
  function opt(v, l, cur) { return '<option value="' + esc(v) + '"' + (String(cur) === String(v) ? ' selected' : '') + '>' + esc(l) + '</option>'; }

  App.register("news", {
    title: "Notizie",
    render: function () {
      var f = filters();
      Object.keys(DEFAULT_FILTERS).forEach(function (k) { if (f[k] === undefined) f[k] = DEFAULT_FILTERS[k]; });
      return '<section class="view news-view" id="news-view">' +
        '<header class="page-head">' +
          '<span class="kicker">Aggiornamento automatico · filtro anti-bufala</span>' +
          '<h1 class="display-2">Notizie dalla ricerca, <em>senza rumore</em>.</h1>' +
          '<p class="lead">A ogni apertura l\'atlante interroga OpenAlex ed Europe PMC, unisce i duplicati, scarta lavori ritirati e titoli pseudoscientifici, e assegna a ogni voce un punteggio di affidabilità con motivazioni trasparenti. È un triage automatico: prima di credere a una notizia, apri lo studio e leggi il metodo.</p>' +
        '</header>' +
        '<div class="toolbar" role="search" aria-label="Filtra le notizie">' +
          '<div class="toolbar-row">' +
            '<label class="search-field"><span class="sr-only">Cerca nelle notizie</span>' + U.SV.search + '<input id="news-q" type="search" placeholder="Cerca titolo, autore, rivista, parola chiave…" autocomplete="off" value="' + esc(f.q) + '"></label>' +
            '<button type="button" class="btn btn-gold" id="news-refresh">Aggiorna ora</button>' +
          '</div>' +
          '<div class="toolbar-row toolbar-filters">' +
            '<label class="select-field"><span>Periodo</span><select id="news-days">' +
              opt("30", "Ultimi 30 giorni", f.days) + opt("90", "Ultimi 90 giorni", f.days) + opt("180", "Ultimi 6 mesi", f.days) + opt("365", "Ultimo anno", f.days) + opt("all", "Tutto l'archivio", f.days) +
            '</select></label>' +
            '<label class="select-field"><span>Affidabilità</span><select id="news-tier">' +
              opt("all", "Tutte le fasce", f.tier) + opt("solid", "Solido (80–100)", f.tier) + opt("good", "Affidabile (65–79)", f.tier) + opt("check", "Da valutare (50–64)", f.tier) + opt("warn", "Preprint / divulgazione (30–49)", f.tier) + opt("low", "Basso (< 30)", f.tier) +
            '</select></label>' +
            '<label class="select-field"><span>Ordina per</span><select id="news-sort">' +
              opt("recent", "Più recenti", f.sort) + opt("trust", "Affidabilità", f.sort) + opt("rel", "Pertinenza tematica", f.sort) + opt("cited", "Citazioni", f.sort) +
            '</select></label>' +
            '<label class="toggle-chip"><input type="checkbox" id="news-peer"' + (f.peer ? ' checked' : '') + '><span>Solo peer-reviewed</span></label>' +
            '<label class="toggle-chip"><input type="checkbox" id="news-oa"' + (f.oa ? ' checked' : '') + '><span>Open access</span></label>' +
            '<label class="toggle-chip"><input type="checkbox" id="news-saved"' + (f.saved ? ' checked' : '') + '><span>Salvati <b id="news-saved-n">0</b></span></label>' +
            '<label class="toggle-chip"><input type="checkbox" id="news-rss"' + (App.settings.rss ? ' checked' : '') + '><span>Fonti RSS divulgative</span></label>' +
            '<button type="button" class="btn btn-sm btn-ghost" id="news-reset">Azzera filtri</button>' +
          '</div>' +
          '<div class="statusbar">' +
            '<span id="news-stamp" class="stamp">—</span>' +
            '<span id="news-count" class="count-inline"></span>' +
          '</div>' +
          '<div id="news-sources-chips" class="src-chips" aria-label="Stato delle fonti"></div>' +
        '</div>' +
        '<div id="news-error" class="inline-warn" role="status" hidden></div>' +
        '<div id="news-list" class="news-grid" aria-live="polite"></div>' +
        '<details class="fold" id="news-sources"><summary>Dettaglio delle fonti interrogate e limiti dell\'aggregatore</summary><div id="news-src-body" class="fold-body"></div></details>' +
        '<div class="news-disclaimer">' + U.SV.warn + '<p><strong>Come leggere queste schede.</strong> Il punteggio misura quanto la fonte è tracciabile e solida (indicizzazione, peer review, DOI, rivista, abstract, open access, citazioni), non se le conclusioni siano corrette. Un punteggio alto non è una promessa di verità: apri il paper, leggi il metodo e confronta con la <a class="link" href="#/metodo">guida del Metodo</a>. Nessuna voce è un consiglio medico.</p></div>' +
      '</section>';
    },
    bind: function (host, query) {
      var f = filters();
      var listEl = qs("#news-list", host);

      function resetFilters() {
        Object.keys(DEFAULT_FILTERS).forEach(function (k) { f[k] = DEFAULT_FILTERS[k]; });
        var m = { "#news-q": f.q, "#news-days": f.days, "#news-tier": f.tier, "#news-sort": f.sort };
        Object.keys(m).forEach(function (sel) { var el = qs(sel, host); if (el) el.value = m[sel]; });
        var p = qs("#news-peer", host); if (p) p.checked = f.peer;
        var o = qs("#news-oa", host); if (o) o.checked = f.oa;
        var s = qs("#news-saved", host); if (s) s.checked = f.saved;
        paintNews();
      }

      var qEl = qs("#news-q", host);
      if (qEl) qEl.addEventListener("input", App.debounce(function () { f.q = qEl.value; paintNews(); }, 140));
      var daysEl = qs("#news-days", host);
      if (daysEl) daysEl.addEventListener("change", function () { f.days = daysEl.value; paintNews(); });
      var tierEl = qs("#news-tier", host);
      if (tierEl) tierEl.addEventListener("change", function () { f.tier = tierEl.value; paintNews(); });
      var sortEl = qs("#news-sort", host);
      if (sortEl) sortEl.addEventListener("change", function () { f.sort = sortEl.value; paintNews(); });
      var peerEl = qs("#news-peer", host);
      if (peerEl) peerEl.addEventListener("change", function () { f.peer = peerEl.checked; paintNews(); });
      var oaEl = qs("#news-oa", host);
      if (oaEl) oaEl.addEventListener("change", function () { f.oa = oaEl.checked; paintNews(); });
      var savedEl = qs("#news-saved", host);
      if (savedEl) savedEl.addEventListener("change", function () { f.saved = savedEl.checked; paintNews(); });
      var rssEl = qs("#news-rss", host);
      if (rssEl) rssEl.addEventListener("change", function () {
        App.settings.rss = rssEl.checked; App.saveSettings();
        App.toast(rssEl.checked ? "Fonti RSS divulgative incluse: premi «Aggiorna ora» per interrogarle." : "Fonti RSS divulgative escluse: vale dal prossimo aggiornamento.");
      });
      var resetEl = qs("#news-reset", host);
      if (resetEl) resetEl.addEventListener("click", resetFilters);
      var refreshEl = qs("#news-refresh", host);
      if (refreshEl) refreshEl.addEventListener("click", function () {
        if (App.state.news.loading) return;
        A.ui("click"); U.news.ensure(true);
      });

      if (listEl) listEl.addEventListener("click", function (ev) {
        var btn = ev.target.closest ? ev.target.closest("[data-act]") : null;
        if (!btn) return;
        var act = btn.getAttribute("data-act");
        if (act === "clear") { resetFilters(); return; }
        if (act === "refresh") { U.news.ensure(true); return; }
        var card = btn.closest(".news-card");
        var uid = card && card.getAttribute("data-uid");
        var it = findItem(uid);
        if (!it) return;
        if (act === "open") { openDetail(it); A.ui("open"); }
        else if (act === "save") {
          toggleSaved(it); A.ui("select");
          restoreFocus({ uid: uid, act: "save" });
        }
      });

      pendingUid = (query && query.uid) || null;
      U.news.hydrate();
      U.news.subscribe(paintNews);
      paintNews();
      U.news.ensure(false);
    }
  });
})();
