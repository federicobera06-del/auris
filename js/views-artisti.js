/* AURIS — views-artisti.js
 * Vista "artisti": compositori e sound artist che hanno lavorato con la percezione uditiva.
 */
(function () {
  "use strict";

  var App = window.App, D = window.AURIS, U = window.AurisUI, A = window.AurisAudio;
  var esc = App.esc, norm = App.norm;

  function categories() {
    var out = [];
    (D.artists || []).forEach(function (a) { var c = a.cat || "Altri"; if (out.indexOf(c) < 0) out.push(c); });
    return out;
  }

  function artistCard(a) {
    var works = (a.works || []).map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("");
    return '<article class="artist-card">' +
      '<div class="artist-top"><div><h3 class="artist-name">' + esc(a.name) + '</h3><p class="artist-life">' + esc(a.years || "") + (a.country ? ' · ' + esc(a.country) : "") + '</p></div><span class="pill pill-cat">' + esc(a.cat || "") + '</span></div>' +
      (works ? '<div><span class="artist-label">Opere</span><ul class="artist-works">' + works + '</ul></div>' : "") +
      (a.tech ? '<p class="artist-text"><span class="artist-label">Tecnica</span>' + esc(a.tech) + '</p>' : "") +
      (a.why ? '<p class="artist-text">' + esc(a.why) + '</p>' : "") +
      (a.rel ? '<p class="artist-rel"><strong>Perché conta per la psicoacustica.</strong> ' + esc(a.rel) + '</p>' : "") +
      '<div class="artist-links">' +
        '<a class="btn btn-sm" href="' + esc(App.yt((a.name || "") + " " + ((a.works && a.works[0]) || ""))) + '" target="_blank" rel="noopener noreferrer">Ascolta su YouTube ' + U.SV.ext + '</a>' +
        '<a class="btn btn-sm btn-ghost" href="' + esc(App.scholar('"' + (a.name || "") + '" psychoacoustics OR "auditory perception" OR "music perception"')) + '" target="_blank" rel="noopener noreferrer">Studi e fonti ' + U.SV.ext + '</a>' +
      '</div>' +
    '</article>';
  }

  App.register("artisti", {
    title: "Artisti",
    render: function (query) {
      var cats = categories();
      var q = (query && query.q) || "";
      return '<section class="view artisti-view">' +
        '<header class="page-head">' +
          '<span class="kicker">Artisti e compositori · ' + D.artists.length + ' schede</span>' +
          '<h1 class="display-2">Artisti che hanno <em>ascoltato</em> la scienza.</h1>' +
          '<p class="lead">Compositori, sound artist e musicisti che hanno usato spazio, timbro, battimenti, risonanza e percezione come materiale di lavoro. Nessuna di queste opere è una terapia: qui interessa come il suono venga usato per esplorare udito, attenzione e memoria.</p>' +
        '</header>' +
        '<div class="filter-bar">' +
          '<label class="search-field"><span class="sr-only">Cerca tra gli artisti</span>' + U.SV.search + '<input id="artist-q" type="search" placeholder="Cerca nome, opera, tecnica, Paese…" autocomplete="off" value="' + esc(q) + '"></label>' +
          '<span id="artist-count" class="count-inline" aria-live="polite"></span>' +
        '</div>' +
        '<div id="artist-chips" class="filters" role="group" aria-label="Filtra per categoria"></div>' +
        '<div id="artist-grid" class="artist-grid" aria-live="polite"></div>' +
        '<div class="news-disclaimer">' + U.SV.warn + '<p><strong>Nota di lettura.</strong> Le schede sono descrittive e non esaustive: le date e le opere citate sono quelle generalmente documentate. I link «Studi e fonti» aprono una ricerca Google Scholar, non un articolo specifico: servono per orientarsi nella letteratura su quell\'artista o tecnica.</p></div>' +
      '</section>';
    },
    bind: function (host, query) {
      var state = { cat: "tutte", q: (query && query.q) || "" };
      var qEl = App.qs("#artist-q", host), chips = App.qs("#artist-chips", host), grid = App.qs("#artist-grid", host), count = App.qs("#artist-count", host);
      var cats = categories();

      function paint() {
        var toks = norm(state.q || "").trim().split(/\s+/).filter(Boolean);
        var list = (D.artists || []).filter(function (a) {
          var cat = a.cat || "Altri";
          if (state.cat !== "tutte" && cat !== state.cat) return false;
          if (!toks.length) return true;
          var hay = norm([a.name, a.years, a.country, cat, (a.works || []).join(" "), a.tech, a.why, a.rel].join(" "));
          for (var i = 0; i < toks.length; i++) if (hay.indexOf(toks[i]) < 0) return false;
          return true;
        });
        var all = [["tutte", "Tutte"]].concat(cats.map(function (c) { return [c, c]; }));
        chips.innerHTML = all.map(function (c) {
          var n = c[0] === "tutte" ? D.artists.length : D.artists.filter(function (a) { return (a.cat || "Altri") === c[0]; }).length;
          var on = state.cat === c[0];
          return '<button type="button" class="filter-chip' + (on ? " is-active" : "") + '" data-cat="' + esc(c[0]) + '" aria-pressed="' + on + '">' + esc(c[1]) + ' <b>' + n + '</b></button>';
        }).join("");
        count.textContent = list.length + " di " + D.artists.length + " artisti";
        grid.innerHTML = list.length
          ? list.map(artistCard).join("")
          : '<div class="empty"><h3>Nessun artista trovato</h3><p>Prova con un altro nome, una tecnica o una categoria.</p><button type="button" class="btn btn-sm" data-act="clear-artists">Azzera i filtri</button></div>';
      }

      chips.addEventListener("click", function (ev) {
        var b = ev.target.closest ? ev.target.closest("[data-cat]") : null;
        if (!b) return;
        state.cat = b.getAttribute("data-cat");
        A.ui("click");
        paint();
        var again = chips.querySelector('[data-cat="' + state.cat.replace(/"/g, '\\"') + '"]');
        if (again) again.focus();
      });

      if (qEl) qEl.addEventListener("input", App.debounce(function () { state.q = qEl.value; paint(); }, 110));

      grid.addEventListener("click", function (ev) {
        var b = ev.target.closest ? ev.target.closest('[data-act="clear-artists"]') : null;
        if (!b) return;
        state.cat = "tutte"; state.q = "";
        if (qEl) { qEl.value = ""; qEl.focus(); }
        paint();
      });

      paint();
    }
  });
})();
