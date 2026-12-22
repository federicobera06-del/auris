/* AURIS — views-storia.js
 * Vista "storia": il libro della psicoacustica (capitoli, marginalia, indice,
 * cronologia, persone) con segnalibro di lettura in localStorage.
 */
(function () {
  "use strict";

  var App = window.App, D = window.AURIS, U = window.AurisUI, A = window.AurisAudio;
  var esc = App.esc, qs = App.qs, qsa = App.qsa;

  function isRead(id) { return !!(App.progress.chapters[id] && App.progress.chapters[id].read); }
  function readCount() {
    return (D.history || []).filter(function (ch) { return isRead(ch.id); }).length;
  }
  function srcLink(s) {
    var url = App.safeUrl(s.url);
    return '<li><a href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(s.label) + ' ' + U.SV.ext + '</a>' + (s.kind ? '<span class="src-kind">' + esc(s.kind) + '</span>' : '') + '</li>';
  }

  App.register("storia", {
    title: "Storia",
    render: function (query) {
      var chapters = D.history || [];
      if (!chapters.length) return '<section class="view"><div class="empty"><h3>Il libro è vuoto</h3><p>Nessun capitolo disponibile.</p></div></section>';
      var idx = 0;
      var want = query && query.cap;
      if (want) { for (var i = 0; i < chapters.length; i++) if (chapters[i].id === want) { idx = i; break; } }
      var c = chapters[idx];
      App.state.historyId = c.id;
      var read = isRead(c.id), nRead = readCount();

      /* corpo del capitolo */
      var bodyHtml = (c.body || []).map(function (b, i) {
        if (typeof b === "string") return '<p' + (i === 0 ? ' class="dropcap"' : '') + '>' + esc(b) + '</p>';
        if (b && b.h) return '<h3 class="book-h">' + esc(b.h) + '</h3>';
        if (b && b.q) return '<blockquote class="book-pull">' + esc(b.q) + '</blockquote>';
        return "";
      }).join("");

      var marg = (c.marginalia || []).map(function (m) { return '<p class="gloss-note">' + esc(m) + '</p>'; }).join("");
      var terms = (c.terms || []).map(function (t) { return '<a class="term-chip" href="#/glossario?q=' + encodeURIComponent(t) + '">' + esc(t) + '</a>'; }).join("");
      var sources = (c.sources || []).map(srcLink).join("");
      var epi = c.epigraph ? '<p class="book-epigraph">«' + esc(c.epigraph.text) + '»<cite>— ' + esc(c.epigraph.by) + '</cite></p>' : "";

      var prev = chapters[idx - 1], next = chapters[idx + 1];
      var turnPrev = prev
        ? '<a class="book-turn" href="#/storia?cap=' + esc(prev.id) + '" data-turn="back"><span class="turn-arrow" aria-hidden="true">←</span><span><small>Capitolo ' + esc(prev.num) + '</small><strong>' + esc(prev.title) + '</strong></span></a>'
        : '<span class="book-turn is-off" aria-hidden="true"><span class="turn-arrow">←</span><span><small>Inizio del libro</small><strong>Nessun capitolo precedente</strong></span></span>';
      var turnNext = next
        ? '<a class="book-turn next" href="#/storia?cap=' + esc(next.id) + '" data-turn="fwd"><span><small>Capitolo ' + esc(next.num) + '</small><strong>' + esc(next.title) + '</strong></span><span class="turn-arrow" aria-hidden="true">→</span></a>'
        : '<span class="book-turn next is-off" aria-hidden="true"><span><small>Fine del libro</small><strong>Nessun capitolo successivo</strong></span><span class="turn-arrow">→</span></span>';

      var toc = chapters.map(function (ch, i) {
        var cr = isRead(ch.id);
        return '<a class="toc-item' + (i === idx ? ' is-current' : '') + (cr ? ' is-read' : '') + '" href="#/storia?cap=' + esc(ch.id) + '" data-cap="' + esc(ch.id) + '"' + (i === idx ? ' aria-current="page"' : '') + '>' +
          '<span class="toc-num">' + esc(ch.num) + '</span>' +
          '<span class="toc-title">' + esc(ch.title) + '</span>' +
          '<span class="toc-years">' + esc(ch.years) + (cr ? '<span class="toc-read"> · ✓ letto</span>' : '') + '</span>' +
        '</a>';
      }).join("");

      var timeline = (D.timeline || []).map(function (t) {
        return '<div class="tl-item"><span class="tl-year">' + esc(t.y) + '</span><div><h3 class="tl-title">' + esc(t.t) + '</h3><p class="tl-desc">' + esc(t.d) + '</p></div></div>';
      }).join("");

      var people = (D.people || []).map(function (p) {
        return '<article class="person"><span class="person-years">' + esc(p.years) + '</span><h3 class="person-name">' + esc(p.name) + '</h3><span class="person-role">' + esc(p.role) + '</span><p class="person-note">' + esc(p.note) + '</p></article>';
      }).join("");

      return '<section class="view storia-view" id="storia-view">' +
        '<header class="page-head">' +
          '<span class="kicker">La storia come un libro · ' + chapters.length + ' capitoli</span>' +
          '<h1 class="display-2">La psicoacustica, <em>capitolo per capitolo</em>.</h1>' +
          '<p class="lead">Dalle corde di Pitagora alle neuroscienze: un manoscritto in ' + chapters.length + ' capitoli con glosse ai margini, miti da correggere e fonti da verificare. Sfoglia con i pulsanti o con le frecce ← → della tastiera.</p>' +
        '</header>' +

        '<div class="book-meta-row">' +
          '<span id="book-progress" class="book-progress">Capitolo ' + (idx + 1) + ' di ' + chapters.length + ' · <span id="book-read-n">' + nRead + '</span> letti</span>' +
          '<button type="button" class="link-btn" data-scroll-to="toc">Indice del libro ↓</button>' +
        '</div>' +

        '<article class="book-stage" aria-label="Capitolo ' + esc(c.num) + ': ' + esc(c.title) + '">' +
          '<div class="book-left">' +
            '<div class="folio-head"><span class="folio-num">Capitolo ' + esc(c.num) + '</span><span class="folio-kicker">' + esc(c.kicker || "") + '</span><span class="folio-years">' + esc(c.years || "") + '</span></div>' +
            '<h2 class="book-title">' + esc(c.title) + '</h2>' +
            (c.place ? '<p class="book-place">' + esc(c.place) + '</p>' : '') +
            epi +
            '<p class="book-lead">' + esc(c.lead || "") + '</p>' +
            '<div class="book-body">' + bodyHtml + '</div>' +
          '</div>' +
          '<aside class="book-right" aria-label="Apparato del capitolo">' +
            (marg ? '<section class="book-marg"><h3 class="side-title">Glosse ai margini</h3>' + marg + '</section>' : '') +
            (c.myth ? '<section class="book-myth"><span class="stamp">Mito da correggere</span><p class="myth-claim">' + esc(c.myth.claim) + '</p><p class="myth-truth"><strong>Che cosa dice la ricerca.</strong> ' + esc(c.myth.truth) + '</p></section>' : '') +
            (c.keyIdea ? '<section class="key-idea"><h3 class="side-title">L\'idea chiave</h3><p>' + esc(c.keyIdea) + '</p></section>' : '') +
            (terms ? '<section class="book-terms"><h3 class="side-title">Termini del capitolo</h3><div class="term-chips">' + terms + '</div></section>' : '') +
            (sources ? '<section class="book-sources"><h3 class="side-title">Fonti e approfondimenti</h3><ol>' + sources + '</ol></section>' : '') +
          '</aside>' +
        '</article>' +

        '<nav class="book-nav" aria-label="Navigazione tra i capitoli">' +
          turnPrev +
          '<button type="button" id="btn-read" class="btn btn-read' + (read ? ' is-read' : '') + '" aria-pressed="' + read + '">' + (read ? '✓ Letto' : 'Segna come letto') + '</button>' +
          turnNext +
        '</nav>' +

        '<section class="toc-section" id="toc">' +
          '<div class="section-head"><div><span class="eyebrow">Indice</span><h2 class="section-title">I ' + chapters.length + ' capitoli del libro</h2></div><p class="section-sub">Il segnalibro resta su questo dispositivo: i capitoli segnati come letti compaiono con una spunta.</p></div>' +
          '<div class="toc">' + toc + '</div>' +
        '</section>' +

        '<section class="section">' +
          '<div class="section-head"><div><span class="eyebrow">Sintesi cronologica</span><h2 class="section-title">Cronologia essenziale</h2></div><p class="section-sub">Date e attribuzioni seguono la storiografia corrente; dove la tradizione è incerta lo diciamo nel capitolo.</p></div>' +
          '<div class="timeline">' + timeline + '</div>' +
        '</section>' +

        '<section class="section">' +
          '<details class="fold"><summary>Chi ha fatto la storia · ' + (D.people || []).length + ' schede</summary><div class="fold-body"><div class="people-grid">' + people + '</div></div></details>' +
        '</section>' +
      '</section>';
    },

    bind: function (host, query) {
      var cid = App.state.historyId;
      if (!cid) return;

      function paintRead(nowRead) {
        var btn = qs("#btn-read", host);
        if (btn) {
          btn.classList.toggle("is-read", nowRead);
          btn.setAttribute("aria-pressed", String(nowRead));
          btn.textContent = nowRead ? "✓ Letto" : "Segna come letto";
          btn.title = nowRead ? "Clic per segnare come da rileggere" : "Segna questo capitolo come letto";
        }
        qsa(".toc-item", host).forEach(function (item) {
          if (item.getAttribute("data-cap") !== cid) return;
          item.classList.toggle("is-read", nowRead);
          var rd = item.querySelector(".toc-read");
          var years = item.querySelector(".toc-years");
          if (nowRead && !rd && years) { rd = document.createElement("span"); rd.className = "toc-read"; rd.textContent = " · ✓ letto"; years.appendChild(rd); }
          if (!nowRead && rd && rd.parentNode) rd.parentNode.removeChild(rd);
        });
        var n = qs("#book-read-n", host);
        if (n) n.textContent = String(readCount());
      }

      var btn = qs("#btn-read", host);
      if (btn) btn.addEventListener("click", function () {
        var nowRead = !isRead(cid);
        if (nowRead) App.progress.chapters[cid] = { read: true, at: Date.now() };
        else delete App.progress.chapters[cid];
        App.saveProgress();
        paintRead(nowRead);
        A.ui(nowRead ? "success" : "select");
        if (nowRead) {
          App.toast(readCount() === (D.history || []).length ? "Hai letto tutti i capitoli del libro." : "Capitolo segnato come letto.");
        }
      });

      qsa("[data-turn], .toc-item, .book-sources a, .term-chip", host).forEach(function (a) {
        if (a.hasAttribute("data-turn")) {
          a.addEventListener("click", function () { A.ui(a.getAttribute("data-turn") === "back" ? "bookBack" : "book"); });
        } else if (a.classList.contains("toc-item")) {
          a.addEventListener("click", function () { A.ui("book"); });
        }
      });

      var jump = qs('[data-scroll-to="toc"]', host);
      if (jump) jump.addEventListener("click", function () {
        var toc = qs("#toc", host);
        if (toc) toc.scrollIntoView({ behavior: "smooth", block: "start" });
        A.ui("click");
      });
    }
  });
})();
