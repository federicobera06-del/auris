/* AURIS — views-home.js
 * Vista "home": atlante, porte d'ingresso, anteprima delle notizie aggiornate.
 */
(function () {
  "use strict";

  var App = window.App, D = window.AURIS, U = window.AurisUI, esc = App.esc, icon = App.icon;

  function miniCard(it) {
    var t = U.tierOf(it), s = U.scoreOf(it);
    var meta = it.isRss ? "Notizia di divulgazione" : U.authorLine(it);
    return '<a class="mini-card tier-border-' + esc(t.k) + '" href="#/news?uid=' + encodeURIComponent(it.uid) + '">' +
      '<div class="mini-top"><span class="tier tier-' + esc(t.k) + '"><i></i>' + esc(t.label) + '</span><span class="mini-src">' + esc(U.srcLabel(it)) + ' · ' + esc(App.fmtDate(it.date)) + '</span></div>' +
      '<h3 class="mini-title">' + esc(it.title) + '</h3>' +
      '<p class="mini-meta">' + esc(meta) + (it.journal ? ' · <em>' + esc(it.journal) + '</em>' : '') + '</p>' +
      '<div class="mini-foot"><span class="mini-score">Affidabilità <b>' + s + '</b>/100</span><span class="mini-go">Leggi ' + U.SV.arrow + '</span></div>' +
    '</a>';
  }

  function paintHomeNews(host) {
    var box = App.qs("#home-news", host);
    if (!box || !document.body.contains(box)) return false;
    var note = App.qs("#home-news-note", host);
    var st = App.state.news;
    var items = st.items.slice(0, 3);
    var html = "";
    if (items.length) html = items.map(miniCard).join("");
    else if (st.loading) html = U.skeleton(3, "Interrogazione di OpenAlex ed Europe PMC in corso…");
    else if (st.error) html = '<div class="empty"><p>' + esc(st.error) + '</p><a class="btn btn-sm" href="#/news">Apri la pagina Notizie</a></div>';
    else html = '<div class="empty"><p>Nessuna notizia disponibile al momento.</p><a class="btn btn-sm" href="#/news">Apri la pagina Notizie</a></div>';
    box.innerHTML = html;
    if (note) {
      var cls = "mini-note", txt = "";
      if (st.error) { cls += " mini-note-warn"; txt = st.error; }
      else if (st.loading) txt = items.length ? "Aggiornamento in corso… già " + items.length + " voci disponibili." : "Aggiornamento in corso…";
      else if (st.fetchedAt) txt = "Ultimo aggiornamento: " + App.fmtDateTime(st.fetchedAt) + (st.fromFallback ? " · voci di riferimento" : "") + " · fonti: OpenAlex, Europe PMC" + (App.settings.rss ? " e RSS selezionati" : ".");
      note.className = cls; note.textContent = txt;
    }
    return true;
  }

  App.register("home", {
    title: "Atlante",
    render: function () {
      var nG = D.glossary.length, nC = D.history.length, nB = D.books.length, nP = D.papers.length;
      var nE = window.AurisLab ? window.AurisLab.defs.length + 1 : 9;
      var nM = D.myths.length;

      var bars = "";
      for (var i = 0; i < 32; i++) {
        var h = 16 + Math.round(66 * Math.abs(Math.sin(i * 0.52 + 0.5)) * (0.55 + 0.45 * Math.abs(Math.cos(i * 0.19))));
        bars += '<span style="--h:' + h + '%;--i:' + i + '"></span>';
      }

      var stats = [
        [nG, "voci di glossario"],
        [nC, "capitoli di storia"],
        [nB + nP, "libri e articoli"],
        [nE, "esperimenti audio"],
        [nM, "miti passati ai raggi X"]
      ];
      var statsHtml = stats.map(function (s) {
        return '<div class="stat"><span class="stat-n">' + s[0] + '</span><span class="stat-l">' + esc(s[1]) + '</span></div>';
      }).join("");

      var portals = [
        { r: "news", ico: "news", t: "Notizie dalla ricerca", d: "Paper peer-reviewed e preprint da OpenAlex ed Europe PMC, filtrati contro la pseudoscienza e con un punteggio di affidabilità motivato." },
        { r: "storia", ico: "storia", t: "La storia come libro", d: "Undici capitoli da sfogliare, dalle corde di Pitagora alle neuroscienze, con glosse ai margini e fonti." },
        { r: "laboratorio", ico: "laboratorio", t: "Laboratorio interattivo", d: "Ascolta battimenti, tono mancante, Shepard, mascheramento, precedenza, streaming e un test di soglia." },
        { r: "artisti", ico: "artisti", t: "Artisti del suono", d: "Compositori, sound artist e musicisti che hanno fatto della percezione uditiva un materiale di lavoro." },
        { r: "biblioteca", ico: "biblioteca", t: "Biblioteca", d: "Trattati liberi e manuali di riferimento, articoli seminali, norme tecniche e video dimostrativi." },
        { r: "glossario", ico: "glossario", t: "Glossario", d: "Le parole della psicoacustica: definizioni, formule, fonti e collegamenti per approfondire." },
        { r: "metodo", ico: "metodo", t: "Metodo critico", d: "Come si legge un paper, come si riconosce una bufala e come funziona — con i suoi limiti — l'aggregatore." }
      ];
      var portalHtml = portals.map(function (p) {
        return '<a class="portal" href="#/' + p.r + '">' +
          '<span class="portal-ico" aria-hidden="true">' + icon(p.ico) + '</span>' +
          '<h3 class="portal-title">' + esc(p.t) + '</h3>' +
          '<p class="portal-desc">' + esc(p.d) + '</p>' +
          '<span class="portal-go">Esplora ' + U.SV.arrow + '</span>' +
        '</a>';
      }).join("");

      var how = [
        ["Fonti tracciabili", "Ogni notizia arriva da un indice bibliografico (OpenAlex, Europe PMC) o da una testata dichiarata. Ogni scheda mostra DOI, tipo di pubblicazione e punteggio motivato."],
        ["Filtro anti-bufala", "Titoli e abstract con affermazioni pseudoscientifiche — 432 Hz, frequenze miracolose, DNA, guarigioni — vengono esclusi. I lavori ritirati non entrano proprio."],
        ["Sempre verificabile", "Nessun DOI inventato: per i classici si cerca il testo su Google Scholar, per i libri si linka l'edizione libera. Tutto il resto funziona anche offline."]
      ];
      var howHtml = how.map(function (h, i) {
        return '<div class="how-item"><span class="how-n">0' + (i + 1) + '</span><div><h3>' + esc(h[0]) + '</h3><p>' + esc(h[1]) + '</p></div></div>';
      }).join("");

      return '<section class="view home-view">' +
        '<div class="hero">' +
          '<div class="hero-copy">' +
            '<span class="kicker">Atlante di psicoacustica · edizione continua</span>' +
            '<h1 class="display">Il suono, <em>misurato</em> dall\'orecchio.</h1>' +
            '<p class="lead">Dalla corda di Pitagora ai paper di questa settimana: un atlante per capire come l\'aria diventa sensazione, come nasce la musica e come si distingue un risultato scientifico da una bufala ben confezionata.</p>' +
            '<div class="hero-cta">' +
              '<a class="btn btn-gold" href="#/laboratorio?exp=battimenti">' + U.SV.play + ' Apri il laboratorio</a>' +
              '<a class="btn" href="#/storia">' + U.SV.book + ' Leggi il libro della storia</a>' +
              '<button class="btn btn-ghost" type="button" data-open-palette>' + U.SV.search + ' Cerca nell\'atlante <kbd>Ctrl K</kbd></button>' +
            '</div>' +
            '<p class="hero-note">Tutto funziona offline tranne l\'aggiornamento delle notizie. Nessun tracciamento, nessun account.</p>' +
          '</div>' +
          '<div class="hero-plate" aria-hidden="true">' +
            '<div class="plate-top"><span>Armoniche · 1f → 16f</span><span class="plate-live"><i></i>in ascolto</span></div>' +
            '<div class="plate-bars">' + bars + '</div>' +
            '<div class="plate-cap"><span>«Il suono è movimento d\'aria; la musica comincia nell\'orecchio.»</span><small>— nota del redattore</small></div>' +
          '</div>' +
        '</div>' +
        '<div class="stats" role="list">' + statsHtml + '</div>' +
        '<section class="section">' +
          '<div class="section-head"><div><span class="eyebrow">Mappa dell\'atlante</span><h2 class="section-title">Sette porte, un solo senso</h2></div><p class="section-sub">Scegli da dove entrare: ogni sezione è collegata alle altre da termini, fonti ed esperimenti.</p></div>' +
          '<div class="portal-grid">' + portalHtml + '</div>' +
        '</section>' +
        '<section class="section">' +
          '<div class="section-head"><div><span class="eyebrow">Aggiornamento automatico</span><h2 class="section-title">Dal fronte della ricerca</h2></div><a class="btn btn-sm" href="#/news">Tutte le notizie ' + U.SV.arrow + '</a></div>' +
          '<div id="home-news" class="mini-news" aria-live="polite">' + U.skeleton(3, "Interrogazione di OpenAlex ed Europe PMC in corso…") + '</div>' +
          '<p id="home-news-note" class="mini-note"></p>' +
        '</section>' +
        '<section class="section">' +
          '<div class="section-head"><div><span class="eyebrow">Perché fidarsi (quanto si può)</span><h2 class="section-title">Scienza, non suggestione</h2></div><a class="btn btn-sm btn-ghost" href="#/metodo">Metodo e limiti ' + U.SV.arrow + '</a></div>' +
          '<div class="how-strip">' + howHtml + '</div>' +
        '</section>' +
      '</section>';
    },
    bind: function (host) {
      var btn = App.qs("[data-open-palette]", host);
      if (btn) btn.addEventListener("click", function () { App.openPalette(); });
      U.news.hydrate();
      U.news.subscribe(function () { return paintHomeNews(host); });
      paintHomeNews(host);
      U.news.ensure(false);
    }
  });
})();
