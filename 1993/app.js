// 1993: the site as a document of the first web (research/1993-first-web.md).
//
// The pages of 1992-93 followed one order: a title and the same words as <h1>, a paragraph or
// two with links inside the sentences, a list of links, then a rule and an <address>. Each part
// of the site is such a document: the welcome page, Research, People, Publications (and an
// summary for each paper), Seminars (and a page for each talk), Positions, What's New, the other
// pages, Pictures and Other servers. They are shown one at a time by the address (#research,
// #p-..., #t-41, ...), so links between them work and Back goes back. With ?all every document
// shows, one after the other.
//
// The window around them behaves as the browser of 1993 did: the wells show the document's title
// and address, the status line reports the transfer and, under the pointer, a link's address,
// and the buttons Back, Forward, Home, Reload, Clone and New Window work. Nothing on a page of
// 1993 moved, so this one has no live figure.
//
// The time machine hides under the signature of every document: a small inline picture of the
// site's telephone booth, linked, so that the browser draws the link's blue border around it, as
// it did around every linked picture; under the pointer the status line names /time/.

import { load, esc, text, today, T, ALL, reduced, timeMachine, arrival, marks } from "../core.js";

const came = arrival(1993);                      // { from, to } right after the time machine
const root = document.documentElement;
const doc = document.querySelector("#doc");
const views = document.querySelector("#views");
const sign = document.querySelector("#sign");
const status = document.querySelector("#status");
const HOST = location.host;
const say = (t) => { status.textContent = t; };
// the booth as a GIF of the time would have drawn it: 20 by 32 pixels, flat colours, steps for curves
const BOOTH = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="20" height="32" viewBox="0 0 20 32" shape-rendering="crispEdges">
<path d="M3 7h14V6h-1V5h-2V4h-1V3H7v1H6v1H4v1H3z" fill="#1f4fd8"/><path d="M2 7h16v2H2z" fill="#0a2a80"/>
<path d="M3 9h14v20H3z" fill="#1f4fd8"/><path d="M5 10h10v2H5z" fill="#fff"/><path d="M5 14h10v13H5z" fill="#d8e4ff"/>
<path d="M8 14h1v13H8zM11 14h1v13h-1zM5 17h10v1H5zM5 20h10v1H5zM5 23h10v1H5z" fill="#1f4fd8"/><path d="M15 19h1v3h-1z" fill="#fff"/>
<path d="M2 29h16v3H2z" fill="#0a2a80"/></svg>`);
let resting = "Data transfer complete.";

// ------------------------------------------------------------------ the buttons
// The browser's row of nine text buttons. Open... and Save As... keep their place with their label
// greyed, as a button that could not act did; Close Window leaves 1993 by the time machine.
const BUTTONS = [["back", "Back"], ["forward", "Forward"], ["home", "Home"], ["reload", "Reload"], ["open", "Open...", "off"], ["save", "Save As...", "off"],
  ["clone", "Clone"], ["new", "New Window"], ["close", "Close Window"]];
const bar = document.querySelector("#buttons");
bar.innerHTML = BUTTONS.map(([id, label, off], k) => `<button type="button" tabindex="-1" data-act="${id}" class="${off || ""}${k > 3 ? " wide" : ""}">${label}</button>`).join("");
bar.addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (!b || b.classList.contains("off")) return;
  const act = b.dataset.act;
  if (act === "back") history.back();
  else if (act === "forward") history.forward();
  else if (act === "home") go("#home");
  else if (act === "reload") location.reload();
  else if (act === "clone") window.open(location.href);
  else if (act === "new") window.open(location.pathname);
  else if (act === "close") { const tm = document.querySelector("#tm"); if (tm) tm.click(); }
});
doc.addEventListener("mouseover", (ev) => { const a = ev.target.closest("a[href]"); if (a) say(a.href.replace(/^https:/, "http:")); });
doc.addEventListener("mouseout", (ev) => { if (ev.target.closest("a[href]")) say(resting); });

// ------------------------------------------------------------------ the content
let M;
try {
  M = await load();
} catch (e) {
  root.classList.remove("pre", "busy");
  say("Unable to connect to remote host.");
  views.innerHTML = `<h1>Document not found</h1><p>The contents of this document could not be read (${esc(e.message)}).</p><p><a href="/">The group's home page</a></p>`;
  throw e;
}
const failed = (ev) => {
  root.classList.remove("pre", "busy");
  say("Unable to connect to remote host.");
  views.innerHTML = `<h1>Document not found</h1><p>The contents of this document could not be read (${esc(String((ev.error && ev.error.message) || ev.message || ev.reason || "error"))}).</p><p><a href="/">The group's home page</a></p>`;
};
addEventListener("error", failed);                 // until the documents are built (removed below)
const c = M.contact, g = M.group;
const S = M.section("seminar"), J = M.section("join"), O = M.section("others"), P = M.section("pubs"), R = M.section("research");
const papers = P.entries, talks = S.entries, news = M.section("news").entries;
const LONG = "January February March April May June July August September October November December".split(" ");
const us = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number); return `${LONG[m - 1]} ${d}, ${y}`; };   // "June 27, 1993"
const para = (h) => (!h ? "" : /^\s*<(p|ul|ol|div|dl|h\d)[ >]/.test(h) ? h : `<p>${h}</p>`);
const zh = (s) => (s ? ` <span class="zh" lang="zh-CN">${esc(s)}</span>` : "");
const number = (id) => papers.length - papers.findIndex((e) => e.id === id);
const up = (label = "the welcome page") => `<p>(back to <a href="#home">${label}</a>)</p>`;

// ------------------------------------------------------------------ the documents
function welcome() {
  const a = M.byId.about, lines = R.groups[0].entries, pi = M.byId.pi;
  return `<h1>${esc(c.title)}</h1>
  <p>${esc(c.title_zh) ? `<span class="zh" lang="zh-CN">${esc(c.title_zh)}</span>. ` : ""}${esc(a.tagline)}.</p>
  <h2>${esc(a.title)}</h2>
  ${a.note_html ? `<p><i>${a.note_html}</i></p>` : ""}
  ${para(a.lead_html)}
  <p>${a.facts.join(". ")}.</p>
  ${a.recruiting ? `<p><a href="#positions">${esc(a.recruiting)}</a></p>` : ""}
  <p>Everything about the group is linked directly or indirectly to this document.</p>
  <dl>
    <dt><a href="#research">Research</a></dt><dd>${lines.map((l) => esc(l.title)).join("; ")}.</dd>
    <dt><a href="#people">People</a></dt><dd>${esc(pi.title)}, ${esc(pi.raw.role)}.</dd>
    <dt><a href="#publications">Publications</a></dt><dd>${papers.length} papers, each with a summary.</dd>
    <dt><a href="#seminars">Seminars</a></dt><dd>${esc(S.series.name)}: ${talks.length} talks since ${esc(S.series.first_year)}.</dd>
    <dt><a href="#positions">Positions</a></dt><dd>${J.entries.map((o) => esc(o.title)).join("; ")}.</dd>
    <dt><a href="#news">What's New</a></dt><dd>${news.length} items${news.length ? `, the latest of ${us(news[0].date)}` : ""}.</dd>
    <dt><a href="#others">${esc(O.title)}</a></dt><dd>${O.groups.map((x) => esc(x.title)).join("; ")}.</dd>
    <dt><a href="#pictures">Pictures</a></dt><dd>${M.gallery.length} pictures.</dd>
    <dt><a href="#servers">Other servers</a></dt><dd>Servers of ${M.friends.length} friends of the group.</dd>
  </dl>`;
}

function research() {
  const [lines, next] = R.groups;
  return `<h1>${esc(R.title)}</h1>${R.lede_html}
  ${lines.entries.map((e) => `<h2 id="${e.id}">${esc(e.title)}</h2>
    <p><i>${e.lead_html}</i></p>
    ${e.body_html}
    ${e.image ? `<p><a href="${esc(e.image)}"><img class="fig" src="${esc(e.thumb)}" alt="${esc(e.image_alt)}" loading="lazy"></a></p>` : ""}
    ${e.papers.some((id) => M.byId[id]) ? `<p>Papers: ${e.papers.filter((id) => M.byId[id]).map((id) => `<a href="#${id}">[${number(id)}]</a>`).join(" ")}</p>` : ""}`).join("")}
  ${next ? `<h2>${esc(next.title)}</h2><dl>${next.entries.map((e) => `<dt id="${e.id}">${esc(e.title)}</dt><dd>${text(e.body_html)}</dd>`).join("")}</dl>` : ""}
  ${up()}`;
}

function people() {
  const G = M.section("people").groups, e = M.byId.pi;
  const members = G.find((x) => x.id === "members"), alumni = G.find((x) => x.id === "alumni");
  const label = { bio: "Biography", questions: "Research questions", positions: "Curriculum vitae" };
  const person = (m) => `<li id="${m.id}">${esc(m.title)}${zh(m.title_zh)}${m.by_html ? `, ${m.by_html}` : ""}</li>`;
  return `<h1>People</h1>
  <h2 id="pi">${esc(e.title)}${zh(e.title_zh)}</h2>
  <p>${e.by_html}<br>${e.meta_html}</p>
  ${e.image ? `<p><a href="${esc(e.image)}"><img class="poster" src="${esc(e.thumb)}" alt="${esc(e.image_alt)}" loading="lazy"></a></p>` : ""}
  <p>Email: ${esc(e.email)}<br>Address: ${esc(c.address)}</p>
  ${e.lead_html}
  ${e.parts.map((x) => `<h3>${label[x.id] || esc(x.title || x.zh)}</h3>${x.html}`).join("")}
  ${e.links.length ? `<p>Elsewhere on the network: ${e.links.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(", ")}.</p>` : ""}
  <h2>${esc(members.title)}</h2>
  ${members.note ? `<p>${esc(members.note)}</p>` : ""}
  ${members.entries.length ? `<ul>${members.entries.map(person).join("")}</ul>` : ""}
  ${alumni ? `<h2>${esc(alumni.title)}</h2><ul>${alumni.entries.map(person).join("")}</ul>` : ""}
  ${up()}`;
}

function publications() {
  return `<h1>${esc(P.title)}</h1>
  <p>${papers.length} papers, newest first. Each entry links to its summary.</p>
  <ol reversed>${papers.map((e) => `<li>${e.by_html}, <b>${esc(e.title)}</b>, ${e.meta_html}.
    <a href="#${e.id}">summary</a>${e.links.map((l) => `, <a href="${esc(l.url)}">${esc(l.label)}</a>`).join("")}</li>`).join("")}</ol>
  ${marks(papers.map((e) => e.by_html)) ? `<p>${marks(papers.map((e) => e.by_html))}</p>` : ""}
  ${up()}`;
}
function paper(e) {
  return `<h1>${esc(e.title)}</h1>
  <p>${e.by_html}</p>
  <p>${e.meta_html}${e.flags.preprint ? " (preprint)" : ""}</p>
  <h2>Summary</h2>
  ${para(e.lead_html)}
  ${e.image ? `<p><a href="${esc(e.image)}"><img class="fig" src="${esc(e.thumb)}" alt="${esc(e.image_alt)}" loading="lazy"></a></p>` : ""}
  ${e.links.length ? `<p>Available: ${e.links.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(", ")}.</p>` : ""}
  ${e.press.length ? `<p>${T.press}: ${e.press.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(", ")}.</p>` : ""}
  ${e.bibtex ? `<pre>${esc(e.bibtex)}</pre>` : ""}
  <p>(up to the <a href="#publications">list of publications</a>; this is paper [${number(e.id)}])</p>`;
}

function seminars() {
  const years = [];
  for (const e of talks) {
    const y = String(e.date).slice(0, 4);
    if (!years.length || years[years.length - 1][0] !== y) years.push([y, []]);
    years[years.length - 1][1].push(e);
  }
  return `<h1>${esc(S.title)}</h1>${S.lede_html}${S.about_html}
  ${S.links.length ? `<ul>${S.links.map((l) => `<li>${esc(l.label)}: <a href="${esc(l.url)}">${esc(l.text)}</a></li>`).join("")}</ul>` : ""}
  ${years.map(([y, list]) => `<h2>${y}</h2><dl>${list.map((e) => `<dt>${us(e.date)}: ${esc(e.speaker)}${zh(e.speaker_zh)}${e.affiliation ? `, ${esc(e.affiliation)}` : ""}</dt>
    <dd><a href="#${e.id}">${esc(e.title)}</a></dd>`).join("")}</dl>`).join("")}
  ${up()}`;
}
function talk(e) {
  const r = e.raw;
  return `<h1>${esc(e.title)}</h1>
  ${e.title_zh ? `<p class="zh" lang="zh-CN">${esc(e.title_zh)}</p>` : ""}
  <p>${esc(S.series.short)} ${esc(e.no)}. ${esc(e.speaker)}${zh(e.speaker_zh)}${e.affiliation ? `, ${esc(e.affiliation)}` : ""}.<br>
  ${us(e.date)}${e.time ? `, ${esc(e.time)}` : ""}${e.flags.english ? ` (${T.inEnglish})` : ""}.</p>
  ${e.kv_html}
  ${r.abstract_html ? `<h2>Abstract</h2>${para(r.abstract_html)}` : ""}
  ${(r.references_html || []).length ? `<h2>${T.references}</h2><ol>${r.references_html.map((x) => `<li>${x}</li>`).join("")}</ol>` : ""}
  ${r.bio_html ? `<h2>${T.speaker}</h2>${para(r.bio_html)}` : ""}
  ${e.image ? `<p>The poster: <a href="${esc(e.image)}"><img class="poster" src="${esc(e.thumb)}" alt="${esc(e.image_alt)}" loading="lazy"></a></p>` : ""}
  <p>(up to the <a href="#seminars">list of seminars</a>)</p>`;
}

function positions() {
  return `<h1>${esc(J.title)}</h1>
  ${J.notice ? `<p><b>${esc(J.notice)}</b></p>` : ""}
  ${J.lede_html}
  ${J.entries.map((o) => `<h2 id="${o.id}">${esc(o.title)}${zh(o.title_zh)}</h2>${o.meta_html ? `<p><i>${o.meta_html}</i></p>` : ""}${para(o.lead_html)}${o.body_html}`).join("")}
  ${J.outro_html}
  ${up()}`;
}
function whatsNew() {
  return `<h1>What's New</h1>
  <dl>${news.map((e) => `<dt id="${e.id}"><b>${us(e.date)}</b></dt><dd>${e.body_html}</dd>`).join("")}</dl>
  ${up()}`;
}
function others() {
  return `<h1>${esc(O.title)}</h1>${O.lede_html}
  ${O.groups.map((x) => `<h2>${esc(x.title)}</h2><ul>${x.entries.map((e) => `<li id="${e.id}">${e.url ? `<a href="${esc(e.url)}">${esc(e.title)}</a>` : esc(e.title)}${e.meta_html ? ` (${e.meta_html})` : ""}${e.lead_html ? `. ${e.lead_html}` : ""}${e.flags.gallery ? ` The pictures are in <a href="#pictures">Pictures</a>.` : ""}</li>`).join("")}</ul>`).join("")}
  ${up()}`;
}
function pictures() {
  return `<h1>Pictures</h1>
  <p>Each picture links to the larger file.</p>
  <ul class="pictures">${M.gallery.map((a) => `<li id="${a.id}"><a href="${esc(a.image)}"><img class="tile" src="${esc(a.thumb)}" alt="${esc(a.alt)}" loading="lazy"></a><b>${esc(a.title)}</b>. ${esc(a.kind)}${a.made ? `, ${esc(a.made)}` : ""}.${a.desc_html ? ` ${a.desc_html}` : ""}</li>`).join("")}</ul>
  ${up()}`;
}
function servers() {
  return `<h1>Other servers</h1>
  <p>Servers of friends of the group:</p>
  <dl>${M.friends.map((f) => `<dt><a href="${esc(f.url)}">${esc(f.name)}</a></dt><dd>${esc(f.host)}</dd>`).join("")}</dl>
  <p>See also: <a href="/">this group today</a>${c.links.map((l) => `, <a href="${esc(l.url)}">${esc(l.title)}</a>`).join("")}.</p>
  ${up()}`;
}

// ------------------------------------------------------------------ building, and showing one document
const V = {};
function add(id, title, html) {
  const el = document.createElement("div");
  el.className = "doc-view";
  el.id = "v-" + id;
  el.hidden = !ALL;
  el.innerHTML = html;
  views.append(el);
  V[id] = { el, title };
}
if (ALL) root.classList.add("all");
add("home", c.title, welcome());
add("research", text(R.title), research());
add("people", "People", people());
add("publications", text(P.title), publications());
papers.forEach((e) => add(e.id, e.title, paper(e)));
add("seminars", text(S.title), seminars());
talks.forEach((e) => add(e.id, e.title, talk(e)));
add("positions", text(J.title), positions());
add("news", "What's New", whatsNew());
add("others", text(O.title), others());
add("pictures", "Pictures", pictures());
add("servers", "Other servers", servers());
sign.innerHTML = `<hr><address>${esc(c.title)}, ${esc(c.address)}<br>${esc(c.email)}<br>${us(M.built)}</address>
  <p>(back to the <a href="#home">welcome page</a>, or to <a href="/">this group today</a>)</p>
  <p><a id="tm" href="/time/"><img src="${BOOTH}" width="20" height="32" alt="Time machine" data-booth></a></p>`;

const VIEW_OF = { home: "home", research: "research", news: "news", pubs: "publications", seminar: "seminars", people: "people", join: "positions", others: "others" };
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || "home";
  let view = h, anchor = "";
  if (!V[h]) {
    const e = M.byId[h];
    if (e) { view = VIEW_OF[e.section] || "home"; anchor = h; }
    else if (/^g-/.test(h)) { view = "pictures"; anchor = h; }
    else view = "home";
  }
  if (ALL) { const t = document.getElementById(anchor || "v-" + view); if (t && h !== "home") t.scrollIntoView(); return; }
  for (const k in V) V[k].el.hidden = k !== view;
  document.title = V[view].title;
  document.querySelector("#dtitle").textContent = V[view].title;
  document.querySelector("#durl").textContent = "http://" + HOST + location.pathname + location.search + location.hash;
  const t = anchor && document.getElementById(anchor);
  if (t) t.scrollIntoView(); else doc.scrollTo(0, 0);
}
addEventListener("hashchange", () => { route(); if (!root.classList.contains("pre")) say(resting); });
// A link to another document of this site: the status line reports a short transfer and the old
// document stands until the new one replaces it, as in 1993 (about half a second). Back is
// immediate, as it was from the browser's cache.
let transfer = [];
// open a document of this site: at once when it is the one shown (from its top), else by the hash
function go(href) {
  if ((location.hash || "#home") === href) { route(); say(resting); } else location.hash = href;
}
doc.addEventListener("click", (ev) => {
  const a = ev.target.closest('a[href^="#"]');
  if (!a || ALL || reduced || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
  ev.preventDefault();
  transfer.forEach(clearTimeout);                  // a second click replaces the first transfer
  root.classList.add("busy");
  say("Sending HTTP request.");
  const href = a.getAttribute("href");
  transfer = [
    setTimeout(() => say("Done sending HTTP request; waiting for response."), 120),
    setTimeout(() => { root.classList.remove("busy"); go(href); }, 480),
  ];
});
route();
timeMachine(document.querySelector("#tm"), 1993, M);
removeEventListener("error", failed);

// ------------------------------------------------------------------ the document arriving
// After the time machine, and on the first visit of a session, the window reports the transfer
// in the words the browser of 1993 used, with the real size of the content it reads, while the
// button at the top right turns; the document is drawn once, complete, at the end, as that
// browser drew it. Under two seconds; a key or a click ends it at once; with "reduce motion", or
// with ?all, the document is simply there.
async function arrive() {
  const size = M.bytes || 0;
  const timers = [];
  const at = (ms, f) => timers.push(setTimeout(f, ms));
  let over = false;
  // the wells stay empty until the document is there
  const wells = [...document.querySelectorAll(".well")], filled = wells.map((w) => w.textContent);
  wells.forEach((w) => { w.textContent = ""; });
  const finish = () => {
    if (over) return;
    over = true;
    timers.forEach(clearTimeout);
    wells.forEach((w, k) => { w.textContent = filled[k]; });
    root.classList.remove("pre", "busy");
    say(resting);
    removeEventListener("keydown", finish, true);
    removeEventListener("pointerdown", finish, true);
  };
  root.classList.add("pre", "busy");
  say(`Looking up ${location.hostname}.`);
  at(150, () => say(`Making HTTP connection to ${location.hostname}.`));
  at(300, () => say("Sending HTTP request."));
  at(400, () => say("Done sending HTTP request; waiting for response."));
  if (size) {
    // the count rises in uneven steps, as packets came in, to the file's real size
    const marks = [0.07, 0.19, 0.26, 0.41, 0.58, 0.66, 0.83, 1];
    marks.forEach((f, k) => at(600 + k * 65, () => say(`Read ${Math.round(size * f)} of ${size} bytes of data.`)));
  }
  at(1700, finish);
  addEventListener("keydown", finish, true);
  addEventListener("pointerdown", finish, true);
}
let first = false;
try { first = !sessionStorage.getItem("time-1993-seen"); sessionStorage.setItem("time-1993-seen", "1"); } catch (e) { /* storage off */ }
if (!ALL && !reduced && (came || first)) arrive();
else { root.classList.remove("pre", "busy"); say(resting); }
doc.focus({ preventScroll: true });
