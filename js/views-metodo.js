/* AURIS — views-metodo.js
 * Vista "metodo": circolo dello studio, checklist interattiva, miti e bufale
 * filtrabili, gerarchia dell'evidenza, lettura critica, punteggio, aggregatore,
 * FAQ e fonti da seguire.
 */
(function () {
  "use strict";

  var App = window.App, D = window.AURIS, U = window.AurisUI, A = window.AurisAudio;
  var esc = App.esc, norm = App.norm;
  var CHECK_KEY = "auris.checklist.v1";

  function loadChecks() {
    try { var o = JSON.parse(localStorage.getItem(CHECK_KEY) || "[]"); return Array.isArray(o) ? o.filter(function (x) { return typeof x === "number"; }) : []; }
    catch (e) { return []; }
  }
  function saveChecks(a) { try { localStorage.setItem(CHECK_KEY, JSON.stringify(a)); } catch (e) {} }
  function slug(s) { return norm(s || "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }

  function mythCard(m) {
    var st = slug(m.status) || "altro";
    return '<article class="myth-card st-card-' + esc(st) + '" id="' + esc(m.id) + '" data-mstatus="' + esc(st) + '">' +
      '<div class="myth-top"><span class="status-pill st-' + esc(st) + '">' + esc(m.status) + '</span><span class="badge">' + esc(m.badge || "") + '</span></div>' +
      '<h3 class="myth-claim">«' + esc(m.claim) + '»</h3>' +
      '<p class="myth-what">' + esc(m.what) + '</p>' +
      '<p class="myth-ev"><strong>Che cosa dicono le evidenze.</strong> ' + esc(m.evidence) + '</p>' +
      '<p class="myth-refs"><strong>Fonti:</strong> ' + (m.refs || []).map(esc).join(" · ") + '</p>' +
    '</article>';
  }

  function aggLiveHtml() {
    var st = App.state.news, h = "";
    if (st.loading) h += '<p class="agg-state"><span class="live-dot"></span>Aggiornamento in corso…</p>';
    else if (st.fetchedAt) h += '<p class="agg-state"><span class="live-dot is-on"></span>Ultimo aggiornamento: <b>' + esc(App.fmtDateTime(st.fetchedAt)) + '</b> · ' + st.items.length + ' voci in memoria' + (st.fromFallback ? ' <span class="badge badge-ref">voci di riferimento</span>' : "") + '</p>';
    else h += '<p class="agg-state"><span class="live-dot"></span>Nessun aggiornamento in questa sessione: apri la pagina <a class="link" href="#/news">Notizie</a> per interrogare le fonti.</p>';
    if (st.error) h += '<p class="agg-err">' + esc(st.error) + '</p>';
    var s = st.statuses || [], ok = s.filter(function (x) { return x.ok; }).length;
    if (s.length) h += '<p class="agg-src-ok">' + ok + ' richieste riuscite su ' + s.length + ' (' + esc(App.settings.rss ? "RSS divulgativi inclusi" : "solo banche dati") + ').</p>';
    return h;
  }

  function msection(id, eyebrow, title, sub, inner) {
    return '<section class="m-section" id="' + id + '">' +
      '<div class="section-head"><div><span class="eyebrow">' + esc(eyebrow) + '</span><h2 class="section-title">' + esc(title) + '</h2></div>' + (sub ? '<p class="section-sub">' + esc(sub) + '</p>' : "") + '</div>' +
      inner + '</section>';
  }

  App.register("metodo", {
    title: "Metodo",
    render: function () {
      var M = D.method, myths = D.myths || [], checks = loadChecks();
      var nCheck = M.checklist.length;

      var subnavItems = [["studio", "Il circolo"], ["checklist", "Checklist"], ["miti", "Miti e bufale"], ["gerarchia", "Gerarchia"], ["lettura", "Leggere un paper"], ["bandiere", "Segnali d'allarme"], ["punteggio", "Punteggio"], ["aggregatore", "Aggregatore"], ["faq", "FAQ"], ["fonti", "Fonti"]];
      var subnav = subnavItems.map(function (s) { return '<button type="button" class="jump-chip" data-goto="' + s[0] + '">' + esc(s[1]) + '</button>'; }).join("");

      var loop = M.studyLoop.map(function (s) {
        return '<div class="loop-step"><span class="how-n">' + esc(s.step.split(".")[0]) + '</span><h3>' + esc(s.step.replace(/^\d+\.\s*/, "")) + '</h3><p>' + esc(s.text) + '</p></div>';
      }).join("");

      var checkItems = M.checklist.map(function (txt, i) {
        return '<li class="check-item"><input type="checkbox" id="ci-' + i + '" data-ci="' + i + '"' + (checks.indexOf(i) >= 0 ? " checked" : "") + '><label for="ci-' + i + '">' + esc(txt) + '</label></li>';
      }).join("");
      var checkPct = Math.round(checks.length / nCheck * 100);

      var statuses = [];
      myths.forEach(function (m) { var k = slug(m.status); if (k && !statuses.some(function (x) { return x.k === k; })) statuses.push({ k: k, label: m.status }); });
      var mythChips = '<button type="button" class="filter-chip is-active" data-myth-filter="tutti" aria-pressed="true">Tutte <b>' + myths.length + '</b></button>' +
        statuses.map(function (st) {
          var n = myths.filter(function (m) { return slug(m.status) === st.k; }).length;
          return '<button type="button" class="filter-chip" data-myth-filter="' + esc(st.k) + '" aria-pressed="false">' + esc(st.label) + ' <b>' + n + '</b></button>';
        }).join("");

      var rungs = M.hierarchy.map(function (r) {
        return '<div class="rung' + (r.level <= 2 ? " is-top" : "") + '"><span class="rung-n">' + r.level + '</span><div><h3>' + esc(r.label) + '</h3><p>' + esc(r.desc) + '</p><small>Esempi: ' + esc(r.examples) + '</small></div></div>';
      }).join("");

      var reading = M.reading.map(function (r) { return '<article class="read-card"><h3>' + esc(r.title) + '</h3><p>' + esc(r.body) + '</p></article>'; }).join("");

      var flags = M.redFlags.map(function (f) { return '<details class="flag"><summary>' + esc(f.flag) + '</summary><p class="flag-why">' + esc(f.why) + '</p></details>'; }).join("");

      var bands = M.scoreExplained.map(function (s) {
        var k = s.tier || "check";
        return '<article class="score-band sb-' + esc(k) + '"><span class="band-range">' + esc(s.range) + '</span><h3><span class="tier tier-' + esc(k) + '"><i></i>' + esc(s.label) + '</span></h3><p>' + esc(s.desc) + '</p></article>';
      }).join("");

      var how = M.aggregator.how.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");
      var limits = M.aggregator.limits.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("");

      var faq = M.faq.map(function (f) { return '<details class="qa"><summary>' + esc(f.q) + '</summary><p class="qa-a">' + esc(f.a) + '</p></details>'; }).join("");

      var sources = (D.newsSources || []).map(function (s) {
        return '<article class="source-card"><span class="pill">' + esc(s.kind) + '</span><h3 class="source-name">' + esc(s.name) + '</h3><p class="source-desc">' + esc(s.desc) + '</p><a class="source-link" href="' + esc(App.safeUrl(s.url)) + '" target="_blank" rel="noopener noreferrer">Visita ' + U.SV.ext + '</a></article>';
      }).join("");

      return '<section class="view metodo-view" id="metodo-view">' +
        '<header class="page-head">' +
          '<span class="kicker">Metodo e spirito critico</span>' +
          '<h1 class="display-2">Come si distingue la scienza <em>dalla bufala</em>.</h1>' +
          '<p class="lead">' + esc(M.intro) + '</p>' +
          '<div class="subnav" aria-label="In questa pagina">' + subnav + '</div>' +
        '</header>' +

        msection("studio", "Metodo di studio", "Il circolo dello studio", "Cinque passi da ripetere per ogni argomento: leggere, ascoltare, verificare, approfondire, mettere in dubbio.", '<div class="loop-grid">' + loop + '</div>') +

        msection("checklist", "Prima di credere a una notizia", "La checklist in dieci domande", "Spunta le domande a cui la notizia risponde davvero. Le spunte restano su questo dispositivo.", '<div class="checklist panel">' +
          '<div class="check-head"><div class="check-title-wrap"><h3>Dieci domande, un solo verdetto: posso fidarmi?</h3></div><button type="button" id="check-reset" class="btn btn-sm btn-ghost">Azzera</button></div>' +
          '<div class="check-meter" id="check-meter" role="progressbar" aria-label="Domande spuntate" aria-valuemin="0" aria-valuemax="' + nCheck + '" aria-valuenow="' + checks.length + '"><i style="width:' + checkPct + '%"></i></div>' +
          '<p id="check-count" class="check-count">' + checks.length + ' di ' + nCheck + ' domande spuntate.</p>' +
          '<ul class="check-list">' + checkItems + '</ul>' +
          '<p id="check-note" class="check-note" aria-live="polite">' + (checks.length === nCheck ? "Checklist completa: se tutte le risposte sono documentate, la notizia è verificabile. Se qualcuna manca, cercala nella fonte primaria." : "") + '</p>' +
        '</div>') +

        msection("miti", "Miti, bufale e mezze verità", myths.length + " affermazioni ai raggi X", "Per ogni affermazione: che cosa si dice, che cosa dice la ricerca, quali fonti. Filtra per stato.", '<div id="myth-filters" class="filters" role="group" aria-label="Filtra i miti per stato">' + mythChips + '</div><div id="myth-list" class="myth-grid">' + myths.map(mythCard).join("") + '</div>') +

        msection("gerarchia", "Epistemologia pratica", "La gerarchia dell'evidenza — con cautela", "", '<div class="ladder">' + rungs + '</div><p class="note">' + esc(M.hierarchyNote) + '</p>') +

        msection("lettura", "Come si legge un articolo", "Dieci passi dentro un paper", "Non serve leggere tutto subito: applica questi passi a metodi, risultati e limiti. Vale per un paper di psicoacustica come per una notizia che lo racconta.", '<div class="read-grid">' + reading + '</div>') +

        msection("bandiere", "Segnali d'allarme", "Dodici bandiere rosse", "Se ne riconosci anche una sola, abbassa la fiducia e cerca conferme indipendenti. Apri ogni voce per capire perché.", '<div class="flag-list">' + flags + '</div>') +

        msection("punteggio", "Trasparenza", "Che cosa significa il punteggio di affidabilità", "Ogni scheda di notizia mostra un numero da 0 a 100 e l'elenco dei contributi che lo compongono. Ecco le fasce e il loro significato.", '<div class="score-grid">' + bands + '</div>') +

        msection("aggregatore", "Trasparenza", "Come funziona l'aggregatore automatico", "Nessuna bacchetta magica: richieste a banche dati aperte, un doppio filtro di pertinenza dichiarato, regole di punteggio esplicite, cache locale e un filtro lessicale per le affermazioni pseudoscientifiche.", '<div class="agg-grid">' +
          '<div class="agg-card"><h3>Che cosa fa, a ogni apertura</h3><ol>' + how + '</ol></div>' +
          '<div class="agg-card"><h3>Limiti dichiarati</h3><ul>' + limits + '</ul></div>' +
        '</div>' +
        '<div class="agg-live-wrap panel"><h3 class="agg-live-title">Stato dell\'aggregatore in questo browser</h3><div id="agg-live">' + aggLiveHtml() + '</div><p class="agg-fine">' + esc(M.aggregator.blocklistNote) + '</p></div>') +

        msection("faq", "Domande frequenti", "Le risposte brevi", "", '<div class="faq">' + faq + '</div>') +

        msection("fonti", "Per continuare a informarsi", "Fonti e istituzioni da seguire", "Banche dati, riviste, società scientifiche e divulgazione di qualità. Le notizie del sito vengono da OpenAlex ed Europe PMC; queste sono le fonti da consultare direttamente.", '<div class="sources-grid">' + sources + '</div>') +

        '<div class="news-disclaimer">' + U.SV.warn + '<p><strong>Limite generale.</strong> Questo atlante è uno strumento didattico: non sostituisce un corso universitario, un medico, un audiologo o la lettura dei lavori originali. Se trovi un errore o una fonte non più raggiungibile, considera che i contenuti sono dati statici nei file <code>js/data-*.js</code>: puoi correggerli e ricaricare la pagina.</p></div>' +
      '</section>';
    },

    bind: function (host, query) {
      var mythFilter = "tutti";
      var M = D.method, nCheck = M.checklist.length;
      var pendingMyth = (query && query.myth) || null;

      function paintMyths() {
        var listEl = document.getElementById("myth-list");
        if (!listEl) return;
        var myths = D.myths || [];
        var filtered = myths.filter(function (m) { return mythFilter === "tutti" || slug(m.status) === mythFilter; });
        listEl.innerHTML = filtered.length ? filtered.map(mythCard).join("") : '<div class="empty"><p>Nessun mito in questa categoria.</p></div>';
        App.qsa("#myth-filters [data-myth-filter]").forEach(function (b) {
          var on = b.getAttribute("data-myth-filter") === mythFilter;
          b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on));
        });
      }

      function updateCheckUI(arr) {
        var meter = document.getElementById("check-meter");
        if (meter) { meter.setAttribute("aria-valuenow", String(arr.length)); var bar = meter.querySelector("i"); if (bar) bar.style.width = Math.round(arr.length / nCheck * 100) + "%"; }
        var c = document.getElementById("check-count");
        if (c) c.textContent = arr.length + " di " + nCheck + " domande spuntate.";
        var note = document.getElementById("check-note");
        if (note) {
          if (arr.length === nCheck) note.textContent = "Checklist completa: se tutte le risposte sono documentate, la notizia è verificabile. Se qualcuna manca, cercala nella fonte primaria.";
          else if (arr.length >= nCheck - 2) note.textContent = "Ci siamo quasi: mancano " + (nCheck - arr.length) + " risposte. Se una notizia non risponde a una domanda, chiediti perché.";
          else note.textContent = "";
        }
      }

      host.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t.closest) return;
        var go = t.closest("[data-goto]");
        if (go) {
          var el = document.getElementById(go.getAttribute("data-goto"));
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
          A.ui("click");
          return;
        }
        var mf = t.closest("[data-myth-filter]");
        if (mf) {
          mythFilter = mf.getAttribute("data-myth-filter");
          A.ui("click");
          paintMyths();
          var again = document.querySelector('#myth-filters [data-myth-filter="' + mythFilter + '"]');
          if (again) again.focus();
          return;
        }
        if (t.closest("#check-reset")) {
          App.qsa('input[data-ci]', host).forEach(function (c) { c.checked = false; });
          saveChecks([]);
          updateCheckUI([]);
          A.ui("select");
          App.toast("Checklist azzerata.");
        }
      });

      host.addEventListener("change", function (ev) {
        var t = ev.target;
        if (!t || !t.getAttribute || t.getAttribute("data-ci") === null) return;
        var arr = loadChecks(), i = Number(t.getAttribute("data-ci"));
        if (t.checked) { if (arr.indexOf(i) < 0) arr.push(i); } else arr = arr.filter(function (x) { return x !== i; });
        arr = arr.filter(function (x) { return x >= 0 && x < nCheck; }).sort(function (a, b) { return a - b; });
        saveChecks(arr);
        updateCheckUI(arr);
        if (t.checked && arr.length === nCheck) { A.ui("success"); App.toast("Checklist completa: dieci domande su dieci."); }
        else A.ui(t.checked ? "click" : "select");
      });

      U.news.subscribe(function () {
        var el = document.getElementById("agg-live");
        if (!el) return false;
        el.innerHTML = aggLiveHtml();
        return true;
      });

      if (pendingMyth) {
        mythFilter = "tutti";
        paintMyths();
        setTimeout(function () {
          var target = document.getElementById(pendingMyth);
          if (target && document.body.contains(target)) {
            target.scrollIntoView({ behavior: "smooth", block: "start" });
            target.classList.add("is-focus");
            setTimeout(function () { target.classList.remove("is-focus"); }, 4500);
          }
        }, 140);
      }
    }
  });
})();
