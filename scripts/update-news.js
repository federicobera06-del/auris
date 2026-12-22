#!/usr/bin/env node
/* AURIS — scripts/update-news.js
 * Eseguito da GitHub Actions (e a mano con `node scripts/update-news.js`):
 * interroga OpenAlex, Europe PMC e i feed RSS direttamente dal server, applica
 * lo stesso filtro/punteggio del sito (riusando js/news.js) e scrive
 * js/news-feed.js, che ogni visitatore carica senza dipendere dal proprio IP.
 *
 * Variabile d'ambiente opzionale: OPENALEX_API_KEY (secret della repo) per un
 * budget OpenAlex dedicato; senza chiave si usa il budget anonimo dell'IP del runner.
 */
"use strict";

var fs = require("fs");
var path = require("path");

global.window = global;
require(path.join(__dirname, "..", "js", "news.js"));
var N = global.AurisNews;
var C = N.config;

var DAY = 86400000;
var UA = "AURIS-news-bot/1.0 (+https://github.com/federicobera06-del/auris)";
var MAILTO = "auris-atlas@example.org";
var OA_TIMEOUT_MS = 15000;
var EPMC_TIMEOUT_MS = 20000;
var RSS_TIMEOUT_MS = 12000;
var OA_API_KEY = (process.env.OPENALEX_API_KEY || "").trim();

function isoDate(ms) { return new Date(ms).toISOString().slice(0, 10); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

function friendlyError(e) {
  var m = String((e && e.message) || e || "");
  if (e && e.name === "AbortError") return "tempo scaduto";
  if (/\b429\b/.test(m)) return "limite di richieste (HTTP 429)";
  if (/\b5\d\d\b/.test(m)) return "errore del server (" + m + ")";
  if (/timeout|abort/i.test(m)) return "tempo scaduto";
  if (/fetch failed|ENOTFOUND|ECONN|network/i.test(m)) return "rete non raggiungibile o richiesta bloccata";
  if (/JSON|token|Unexpected/i.test(m)) return "risposta non interpretabile";
  return m || "errore sconosciuto";
}

async function fetchText(url, ms) {
  var ctl = new AbortController();
  var timer = setTimeout(function () { ctl.abort(); }, ms);
  try {
    var res = await fetch(url, {
      headers: { "User-Agent": UA, "Accept": "*/*" },
      signal: ctl.signal
    });
    var text = await res.text();
    return { status: res.status, ok: res.ok, text: text, headers: { get: function (k) { return res.headers.get(k); } } };
  } finally {
    clearTimeout(timer);
  }
}

function retryAfterSeconds(res) {
  var v = res.headers.get("retry-after") || res.headers.get("Retry-After") || "";
  v = String(v).trim();
  if (v) {
    if (/^\d+$/.test(v)) return Number(v);
    var t = Date.parse(v);
    if (!isNaN(t)) return Math.max(0, Math.round((t - Date.now()) / 1000));
  }
  var reset = String(res.headers.get("x-ratelimit-reset") || res.headers.get("X-RateLimit-Reset") || "").trim();
  if (/^\d+$/.test(reset)) return Number(reset);
  return 0;
}
function waitLabel(sec) {
  if (sec >= 5400) return Math.round(sec / 3600) + " ore";
  if (sec >= 90) return Math.round(sec / 60) + " minuti";
  return Math.max(1, Math.round(sec)) + " secondi";
}

/* -------------------------------------------------- OpenAlex (12 ricerche) */
async function fetchOpenAlex(since, today, statuses, raw) {
  var blocked = false, blockedNote = "";
  for (var i = 0; i < C.OA_QUERIES.length; i++) {
    var q = C.OA_QUERIES[i];
    var name = "OpenAlex · " + q;
    if (blocked) {
      statuses.push({ slot: i, name: name, count: 0, ok: false, error: null, skipped: true, note: "query non inviata: " + blockedNote });
      continue;
    }
    var filter = "title_and_abstract.search:" + q +
      ",from_publication_date:" + since + ",to_publication_date:" + today + ",is_retracted:false";
    var url = "https://api.openalex.org/works?filter=" + encodeURIComponent(filter) +
      "&sort=publication_date:desc&per-page=15&mailto=" + encodeURIComponent(MAILTO) +
      (OA_API_KEY ? "&api_key=" + encodeURIComponent(OA_API_KEY) : "");
    var attempt = 0;
    for (;;) {
      try {
        var res = await fetchText(url, OA_TIMEOUT_MS);
        if (res.status === 429) {
          var wait = retryAfterSeconds(res);
          if (attempt < 1 && wait <= C.OA_RETRY_MAX_WAIT) {
            attempt++;
            await sleep(Math.max(C.OA_RETRY_MS, Math.round(wait * 1000)) + Math.floor(Math.random() * 400));
            continue;
          }
          blocked = true;
          blockedNote = wait > C.OA_RETRY_MAX_WAIT
            ? "budget o limite di richieste OpenAlex esaurito: riprova tra circa " + waitLabel(wait)
            : "OpenAlex ha chiesto di rallentare (HTTP 429)";
          statuses.push({ slot: i, name: name, count: 0, ok: false, error: "limite di richieste (HTTP 429)", skipped: false, note: blockedNote });
          break;
        }
        if (!res.ok) {
          statuses.push({ slot: i, name: name, count: 0, ok: false, error: friendlyError(new Error("HTTP " + res.status)), skipped: false });
          break;
        }
        var j = JSON.parse(res.text);
        var items = [];
        (j.results || []).forEach(function (w) {
          var m = N.fromOpenAlex(w);
          if (m && !m._excluded) items.push(m);
        });
        raw.push.apply(raw, items);
        statuses.push({ slot: i, name: name, count: items.length, ok: true, error: null, skipped: false });
        break;
      } catch (e) {
        statuses.push({ slot: i, name: name, count: 0, ok: false, error: friendlyError(e), skipped: false });
        break;
      }
    }
    if (!blocked) await sleep(250);
  }
}

/* ----------------------------------------------------------- Europe PMC */
async function fetchEPMC(since, today, slot, statuses, raw) {
  var name = "Europe PMC";
  var q = C.EPMC_QUERY + " AND (FIRST_PDATE:[" + since + " TO " + today + "])";
  var url = "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=" + encodeURIComponent(q) +
    "&format=json&resultType=core&pageSize=40&sort=" + encodeURIComponent("P_PDATE_D desc");
  try {
    var res = await fetchText(url, EPMC_TIMEOUT_MS);
    if (!res.ok) {
      statuses.push({ slot: slot, name: name, count: 0, ok: false, error: friendlyError(new Error("HTTP " + res.status)), skipped: false });
      return;
    }
    var j = JSON.parse(res.text);
    var items = [];
    ((j.resultList && j.resultList.result) || []).forEach(function (r) {
      var m = N.fromEPMC(r);
      if (m) items.push(m);
    });
    raw.push.apply(raw, items);
    statuses.push({ slot: slot, name: name, count: items.length, ok: true, error: null, skipped: false });
  } catch (e) {
    statuses.push({ slot: slot, name: name, count: 0, ok: false, error: friendlyError(e), skipped: false });
  }
}

/* --------------------------------------------------------- feed RSS (diretti) */
function decodeXml(s) {
  return String(s || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, function (_, h) { return String.fromCharCode(parseInt(h, 16)); })
    .replace(/&#(\d+);/g, function (_, n) { return String.fromCharCode(Number(n)); })
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}
function tagText(block, names) {
  for (var i = 0; i < names.length; i++) {
    var re = new RegExp("<" + names[i] + "(?:\\s[^>]*)?>([\\s\\S]*?)<\\/" + names[i] + ">", "i");
    var m = block.match(re);
    if (m) return decodeXml(m[1]).trim();
  }
  return "";
}
function parseRssServer(xml, feedName) {
  var blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi);
  if (!blocks || !blocks.length) blocks = xml.match(/<entry\b[\s\S]*?<\/entry>/gi);
  if (!blocks || !blocks.length) return null; /* non sembra un feed */
  var out = [];
  blocks.forEach(function (block) {
    var link = tagText(block, ["link"]);
    if (!link) {
      var lm = block.match(/<link\b[^>]*href=["']([^"']+)["']/i);
      if (lm) link = decodeXml(lm[1]);
    }
    var it = N.fromRssItem({
      title: tagText(block, ["title"]),
      description: tagText(block, ["description", "summary", "content:encoded", "content"]),
      link: link,
      pubDate: tagText(block, ["pubDate", "published", "updated", "dc:date"])
    }, feedName);
    if (it) out.push(it);
  });
  return out;
}
async function fetchRss(feeds, firstSlot, statuses, raw) {
  for (var i = 0; i < feeds.length; i++) {
    var f = feeds[i];
    var name = "RSS · " + f.name;
    try {
      var res = await fetchText(f.url, RSS_TIMEOUT_MS);
      if (!res.ok) {
        statuses.push({ slot: firstSlot + i, name: name, count: 0, ok: false, error: friendlyError(new Error("HTTP " + res.status)), skipped: false });
        continue;
      }
      var items = parseRssServer(res.text, f.name);
      if (!items) {
        statuses.push({ slot: firstSlot + i, name: name, count: 0, ok: false, error: "risposta non interpretabile", skipped: false });
        continue;
      }
      raw.push.apply(raw, items);
      statuses.push({ slot: firstSlot + i, name: name, count: items.length, ok: true, error: null, skipped: false });
    } catch (e) {
      statuses.push({ slot: firstSlot + i, name: name, count: 0, ok: false, error: friendlyError(e), skipped: false });
    }
  }
}

/* ------------------------------------------------------------------ main */
(async function main() {
  var t0 = Date.now();
  var now = t0;
  var since = isoDate(now - C.WINDOW_DAYS * DAY);
  var today = isoDate(now);
  var statuses = [], raw = [];

  await fetchOpenAlex(since, today, statuses, raw);
  await fetchEPMC(since, today, C.OA_QUERIES.length, statuses, raw);
  await fetchRss(C.RSS_FEEDS, C.OA_QUERIES.length + 1, statuses, raw);

  statuses.sort(function (a, b) { return a.slot - b.slot; });
  var items = N.mergeAndFinalize(raw);

  var core = statuses.filter(function (s) { return !/^RSS · /.test(s.name); });
  var rss = statuses.filter(function (s) { return /^RSS · /.test(s.name); });
  var feed = {
    generatedAt: Date.now(),
    generator: "AURIS scripts/update-news.js",
    windowDays: C.WINDOW_DAYS,
    statuses: statuses,
    items: items
  };
  var out = path.join(__dirname, "..", "js", "news-feed.js");
  var body = "/* AURIS — news-feed.js\n" +
    " * File GENERATO AUTOMATICAMENTE da .github/workflows/update-news.yml\n" +
    " * (scripts/update-news.js). Non modificarlo a mano: viene riscritto a ogni aggiornamento.\n" +
    " */\n" +
    "window.AURIS_NEWS_FEED = " + JSON.stringify(feed) + ";\n";
  fs.writeFileSync(out, body, "utf8");

  console.log("Feed scritto:", out);
  console.log("Voci grezze:", raw.length, "→ voci pertinenti:", items.length, "in", ((Date.now() - t0) / 1000).toFixed(1) + "s");
  statuses.forEach(function (s) {
    console.log((s.ok ? "OK  " : s.skipped ? "SKIP" : "ERR ") + s.name + " · " + s.count + (s.error ? " · " + s.error : "") + (s.note ? " · " + s.note : ""));
  });
  console.log("Banche dati: " + core.filter(function (s) { return !s.ok; }).length + "/" + core.length + " senza risultati; RSS: " + rss.filter(function (s) { return !s.ok && !s.skipped; }).length + "/" + rss.length);
})().catch(function (e) {
  console.error("ERRORE FATALE:", e && e.stack || e);
  process.exit(1);
});
