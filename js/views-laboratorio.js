/* AURIS — views-laboratorio.js
 * Vista "laboratorio": contiene il laboratorio Web Audio (lab.js) e i consigli d'uso.
 */
(function () {
  "use strict";

  var App = window.App, U = window.AurisUI, A = window.AurisAudio;
  var esc = App.esc, qs = App.qs;

  App.register("laboratorio", {
    title: "Laboratorio",
    render: function () {
      var lab = window.AurisLab;
      var all = lab ? lab.defs.concat([lab.jnd]) : [];
      var chips = all.map(function (d) {
        return '<button type="button" class="lab-chip" data-exp="' + esc(d.id) + '">' + esc(d.title) + '</button>';
      }).join("");
      var help = [
        ["Cuffie o casse?", "Gli esperimenti funzionano con qualsiasi uscita audio. Per localizzazione, precedenza e battiti binaurali servono cuffie stereo (non mono): i due canali devono restare separati. Battimenti, Shepard e tono mancante sono più chiari a volume moderato."],
        ["Come si usa", "Ogni scheda ha dei cursori: muovili mentre il suono è in riproduzione, i parametri cambiano in tempo reale. Apri «Che cosa ascoltare, perché e le fonti» per sapere che cosa osservare e da quali lavori nasce l'esperimento."],
        ["Che cosa non è", "Non è un audiometro né un test clinico: i livelli non sono calibrati in dB SPL o dB HL e non misurano la tua soglia uditiva. Se sospetti un problema d'udito rivolgiti a un otorinolaringoiatra o a un audiologo."]
      ].map(function (h, i) {
        return '<div class="help-card"><span class="how-n">0' + (i + 1) + '</span><h3>' + esc(h[0]) + '</h3><p>' + esc(h[1]) + '</p></div>';
      }).join("");

      return '<section class="view lab-view">' +
        '<header class="page-head">' +
          '<span class="kicker">Laboratorio interattivo · ' + all.length + ' esperimenti</span>' +
          '<h1 class="display-2">Ascolta la <em>psicoacustica</em>.</h1>' +
          '<p class="lead">Dimostrazioni sintetizzate in tempo reale dal browser con la Web Audio API: nessun file audio, nessuna installazione. Muovi i cursori, ascolta e confronta con le spiegazioni del Metodo.</p>' +
        '</header>' +
        '<div class="lab-warn" role="note">' + U.SV.warn + '<div><strong>Prima di iniziare: proteggi l\'udito.</strong> Abbassa il volume prima di premere «Avvia» e alzalo piano. Gli esperimenti usano toni puri, rumori e battimenti anche acuti: esposizioni lunghe o forti possono danneggiare l\'udito. Se hai tinnito, iperacusia, vertigini o patologie dell\'orecchio, senti un medico prima di esposizioni sonore prolungate. <strong>Non sono test diagnostici.</strong></div></div>' +
        '<div class="lab-jump" aria-label="Vai a un esperimento"><span class="jump-label">Vai a:</span>' + chips + '</div>' +
        '<div id="lab-host" class="lab-host"></div>' +
        '<section class="section lab-help" aria-label="Consigli d\'uso"><div class="help-grid">' + help + '</div></section>' +
        '<div class="news-disclaimer">' + U.SV.warn + '<p><strong>Dopo l\'ascolto.</strong> Se un suono risulta fastidioso, fermati. Per approfondire i fenomeni ascoltati, ogni scheda cita i lavori di riferimento e rimanda al <a class="link" href="#/glossario">glossario</a> e alla <a class="link" href="#/metodo">guida al metodo</a>.</p></div>' +
      '</section>';
    },
    bind: function (host, query) {
      var lab = window.AurisLab, hostLab = qs("#lab-host", host);
      if (!lab || !hostLab) return;
      lab.render(hostLab);
      var expId = query && query.exp;
      if (lab.defs.concat([lab.jnd]).length && !hostLab.querySelector(".lab-card")) {
        // rete di sicurezza: se il rendering del laboratorio fallisce, avvisa senza rompere la pagina
        hostLab.innerHTML = '<div class="empty"><h3>Laboratorio non disponibile</h3><p>Il motore audio non è stato caricato correttamente.</p></div>';
      }
      function goExp(id, focus) {
        if (!id) return;
        var card = hostLab.querySelector('.lab-card[data-id="' + String(id).replace(/"/g, '\\"') + '"]');
        if (!card) return;
        card.scrollIntoView({ behavior: "smooth", block: "start" });
        card.classList.add("is-focus");
        if (focus) {
          var b = card.querySelector(".lab-play, .q-play");
          if (b) setTimeout(function () { try { b.focus({ preventScroll: true }); } catch (e) {} }, 450);
        }
        setTimeout(function () { card.classList.remove("is-focus"); }, 2600);
        A.ui("click");
      }
      host.addEventListener("click", function (ev) {
        var chip = ev.target.closest ? ev.target.closest(".lab-chip") : null;
        if (chip) goExp(chip.getAttribute("data-exp"), true);
      });
      if (expId) setTimeout(function () { if (document.body.contains(hostLab)) goExp(expId, false); }, 90);
    }
  });
})();
