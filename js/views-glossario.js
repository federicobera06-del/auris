/* AURIS — views-glossario.js
 * Vista "glossario": ricerca, filtro per tag, voci espandibili con formule e fonti.
 */
(function () {
  "use strict";

  var App = window.App, D = window.AURIS, U = window.AurisUI, A = window.AurisAudio;
  var esc = App.esc, norm = App.norm, qs = App.qs;

  function allTags() {
    var out = [];
    (D.glossary || []).forEach(function (g) {
      (g.tags || []).forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); });
    });
    return out;
  }

  function termHtml(g, open) {
    var tags = (g.tags || []).map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("");
    return '<details class="term"' + (open ? " open" : "") + ' id="' + esc(g.id) + '">' +
      '<summary><span class="term-t">' + esc(g.t) + '</span>' + (g.en ? '<span class="term-en">' + esc(g.en) + '</span>' : "") +
        '<span class="term-tags">' + tags + '</span><span class="term-chev" aria-hidden="true">+</span></summary>' +
      '<div class="term-body">' +
        '<p>' + esc(g.def) + '</p>' +
        (g.math ? '<div class="term-math">' + esc(g.math) + '</div>' : "") +
        (g.ref ? '<p class="term-ref"><strong>Fonti:</strong> ' + esc(g.ref) + '</p>' : "") +
        '<div class="term-foot"><a class="btn btn-sm btn-ghost" href="' + esc(App.scholar((g.en || g.t) + " psychoacoustics")) + '" target="_blank" rel="noopener noreferrer">Approfondisci su Google Scholar ' + U.SV.ext + '</a></div>' +
      '</div>' +
    '</details>';
  }

  App.register("glossario", {
    title: "Glossario",
    render: function (query) {
      var q = (query && query.q) || "";
      return '<section class="view gloss-view">' +
        '<header class="page-head">' +
          '<span class="kicker">Glossario · ' + D.glossary.length + ' voci</span>' +
          '<h1 class="display-2">Le parole della <em>psicoacustica</em>.</h1>' +
          '<p class="lead">Definizioni formulate per lo studio, con formule dove servono e fonti primarie da verificare. Cerca un termine o filtra per argomento: ogni voce si apre sul posto.</p>' +
        '</header>' +
        '<div class="filter-bar">' +
          '<label class="search-field"><span class="sr-only">Cerca nel glossario</span>' + U.SV.search + '<input id="gloss-q" type="search" placeholder="Cerca un termine, es. «banda critica», «sone», «HRTF»…" autocomplete="off" value="' + esc(q) + '"></label>' +
          '<span id="gloss-count" class="count-inline" aria-live="polite"></span>' +
        '</div>' +
        '<div id="gloss-tags" class="filters" role="group" aria-label="Filtra per argomento"></div>' +
        '<div id="gloss-list" class="gloss-list"></div>' +
        '<section class="section">' +
          '<a class="callout-card" href="#/metodo?myth=myth-0">' +
            '<span class="callout-ico" aria-hidden="true">' + U.SV.warn + '</span>' +
            '<span><strong>Miti e bufale sul suono.</strong> ' + D.myths.length + ' affermazioni — dai battiti binaurali alle frequenze «solfeggio», dall\'effetto Mozart all\'orecchio assoluto — passate ai raggi X nella sezione Metodo, con stato e fonti.</span>' +
            '<span class="callout-go">' + U.SV.arrow + '</span>' +
          '</a>' +
        '</section>' +
      '</section>';
    },

    bind: function (host, query) {
      var state = { q: (query && query.q) || "", tag: "tutti" };
      var qEl = qs("#gloss-q", host), tagsEl = qs("#gloss-tags", host), listEl = qs("#gloss-list", host), countEl = qs("#gloss-count", host);
      var tags = allTags();

      function paint() {
        var toks = norm(state.q || "").trim().split(/\s+/).filter(Boolean);
        var list = (D.glossary || []).filter(function (g) {
          if (state.tag !== "tutti" && (g.tags || []).indexOf(state.tag) < 0) return false;
          if (!toks.length) return true;
          var hay = g._s || norm(g.t + " " + (g.en || "") + " " + g.def + " " + (g.tags || []).join(" "));
          for (var i = 0; i < toks.length; i++) if (hay.indexOf(toks[i]) < 0) return false;
          return true;
        });

        var all = [["tutti", "Tutti"]].concat(tags.map(function (t) { return [t, t]; }));
        tagsEl.innerHTML = all.map(function (t) {
          var n = t[0] === "tutti" ? D.glossary.length : D.glossary.filter(function (g) { return (g.tags || []).indexOf(t[0]) >= 0; }).length;
          var on = state.tag === t[0];
          return '<button type="button" class="filter-chip' + (on ? " is-active" : "") + '" data-tag="' + esc(t[0]) + '" aria-pressed="' + on + '">' + esc(t[1]) + ' <b>' + n + '</b></button>';
        }).join("");

        countEl.textContent = list.length === D.glossary.length ? D.glossary.length + " voci" : list.length + " di " + D.glossary.length + " voci";
        var openAll = toks.length > 0 || list.length <= 2;
        listEl.innerHTML = list.length
          ? list.map(function (g) { return termHtml(g, openAll); }).join("")
          : '<div class="empty"><h3>Nessun termine trovato</h3><p>Prova con una parola più breve o azzera il filtro per argomento.</p><button type="button" class="btn btn-sm" data-act="clear-gloss">Azzera la ricerca</button></div>';
      }

      if (qEl) qEl.addEventListener("input", App.debounce(function () { state.q = qEl.value; paint(); }, 110));

      tagsEl.addEventListener("click", function (ev) {
        var b = ev.target.closest ? ev.target.closest("[data-tag]") : null;
        if (!b) return;
        state.tag = b.getAttribute("data-tag");
        A.ui("click");
        paint();
        var again = tagsEl.querySelector('[data-tag="' + state.tag.replace(/"/g, '\\"') + '"]');
        if (again) again.focus();
      });

      listEl.addEventListener("click", function (ev) {
        var b = ev.target.closest ? ev.target.closest('[data-act="clear-gloss"]') : null;
        if (!b) return;
        state.q = ""; state.tag = "tutti";
        if (qEl) { qEl.value = ""; qEl.focus(); }
        paint();
      });

      paint();
    }
  });
})();
