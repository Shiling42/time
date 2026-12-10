// 1997: the site as a research group's home page of 1997 (research/1997-academic.md).
//
// The front page follows the order the evidence found on group pages of 1996-98: an emblem beside
// the institution and the group's name, the address, a rule, a notice, one paragraph on what the
// group does, the list of what is available (a <DL> with coloured balls), "What's New", and the
// signature: an italic address block with "Last modified", a visit counter and a text menu. The
// sub-pages carry a small header and a bar of grey buttons, the one of the page pressed. Papers
// and talks have a page each with the Next / Up / Previous panel that the document converters of the time put on their pages.
//
// Every page is built once and shown by the address: #research, #people, #publications,
// #seminars, #positions, #news, #others, #gallery, #links, and the id of any entry (#p-..., #t-41,
// #pi, #j-phd ...), so links between entries work and Back goes back. With ?all every page shows,
// one after the other. Counts are true: of the content, or of this browser's own visits.

import { load, esc, text, date, today, MONTHS, T, ALL, reduced, counter, digits, figure, timeMachine, arrival, marks } from "../core.js";

const came = arrival(1997);                     // { from, to } right after the time machine
const views = document.querySelector("#views");
const sign = document.querySelector("#sign");
const doc = document.querySelector("#doc");      // the page, which scrolls inside the window
const msg = document.querySelector("#msg");      // the status bar's message
const root = document.documentElement;
const HOST = location.host;

// ------------------------------------------------------------------ dates and small marks
const LONG = "January February March April May June July August September October November December".split(" ");
const ymd = (iso) => String(iso).slice(0, 10).split("-").map(Number);
const us = (iso) => { const [y, m, d] = ymd(iso); return `${LONG[m - 1]} ${d}, ${y}`; };   // "October 15, 1996"
const short = (iso) => { const [, m, d] = ymd(iso); return `${MONTHS[m - 1]} ${d}`; };     // "Dec 2"
const age = (iso) => (Date.parse(today) - Date.parse(String(iso).slice(0, 10))) / 864e5;
const fresh = (iso, n = 90) => !!iso && age(iso) >= 0 && age(iso) < n;    // "new": within n days
const NEW = '<span class="new">NEW</span>';
const ball = (c) => `<span class="ball ${c}" aria-hidden="true"></span>`;
const para = (h) => (!h ? "" : /^\s*<(p|ul|ol|div|dl|h\d)[ >]/.test(h) ? h : `<p>${h}</p>`);
const stop = (h) => (/[.!?]\s*$/.test(text(h)) ? h : h + ".");             // end a part of a reference with one full stop
const zh = (s) => (s ? ` <span class="zh" lang="zh-CN">${esc(s)}</span>` : "");

// the group's emblem beside its name, drawn for this page: an atom on navy in a gold ring. It is
// round on purpose: a shield beside the university's name would read as the university's arms.
const crest = (cls) => `<svg class="${cls}" viewBox="0 0 72 84" aria-hidden="true">
  <circle cx="36" cy="42" r="34" fill="#c8a000"/>
  <circle cx="36" cy="42" r="30" fill="#0a1a6e"/>
  <g fill="none" stroke="#fff" stroke-width="2.2">
    <ellipse cx="36" cy="42" rx="21" ry="7.5" transform="rotate(30 36 42)"/>
    <ellipse cx="36" cy="42" rx="21" ry="7.5" transform="rotate(-30 36 42)"/>
    <ellipse cx="36" cy="42" rx="21" ry="7.5" transform="rotate(90 36 42)"/>
  </g>
  <circle cx="36" cy="42" r="4.4" fill="#c8a000"/>
</svg>`;
// the telephone booth of the site, as a 16-pixel icon of the time: the time machine, hidden beside
// the badge under every page with no word to it; linked, it wears the link's blue border, and under
// the pointer the status bar shows its address
const BOOTH = `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true" data-booth>
  <path d="M5 1h6v1h1v1h1v12H3V3h1V2h1z" fill="#1f4fd8"/><path d="M5 4h6v1H5z" fill="#fff"/>
  <path d="M5 6h2v2H5zM9 6h2v2H9zM5 9h2v2H5zM9 9h2v2H9zM5 12h2v2H5zM9 12h2v2H9z" fill="#d8e4ff"/><path d="M2 15h12v1H2z" fill="#0a2a80"/></svg>`;
// an 88x31 button of the kind that said the page did not depend on one browser
const BADGE = `<svg class="badge" width="88" height="31" viewBox="0 0 88 31" role="img" aria-label="Best viewed with any browser">
  <rect width="88" height="31" fill="#c0c0c0"/><path d="M0 0h88v1H1v30H0z" fill="#fff"/><path d="M87 1h1v30H0v-1h87z" fill="#404040"/>
  <rect x="3" y="3" width="82" height="25" fill="#000080"/>
  <text x="44" y="12" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="7.5" fill="#fff">Best viewed with</text>
  <text x="44" y="23.5" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="11" fill="#ff0">ANY browser</text></svg>`;

// ------------------------------------------------------------------ the window's toolbar
// Nine buttons, icon above label, as the browsers of 1997 had them. They work where the browser
// can: Back, Forward, Home (this page's home), Reload, Print, Find, and Stop while a page arrives.
// Images and Open stay greyed, as they were when they had nothing to do.
const ICON = {
  back: '<path d="M3 11 11 4v4h8v6h-8v4z" fill="#2c8a2c" stroke="#000" stroke-width="1"/>',
  forward: '<path d="M19 11 11 4v4H3v6h8v4z" fill="#2c8a2c" stroke="#000" stroke-width="1"/>',
  home: '<path d="M11 3 2 11h3v8h12v-8h3z" fill="#fff" stroke="#000"/><path d="M11 3 2 11h3l6-5.4 6 5.4h3z" fill="#c03020" stroke="#000"/><path d="M9 13h4v6H9z" fill="#8a5a20" stroke="#000"/>',
  reload: '<path d="M17 7a7 7 0 1 0 1.4 6" fill="none" stroke="#1a5fb4" stroke-width="2.6"/><path d="M14 3h6v6z" fill="#1a5fb4"/>',
  images: '<path d="M3 4h16v14H3z" fill="#9fd0ff" stroke="#000"/><path d="M3 15 8 9l4 5 3-3 4 4v3H3z" fill="#3a8a3a" stroke="#000" stroke-width=".8"/><circle cx="15" cy="7.5" r="1.8" fill="#ffd400"/>',
  open: '<path d="M2 6h6l2 2h9v10H2z" fill="#f0c020" stroke="#000"/><path d="M2 18 5 10h16l-3 8z" fill="#ffe070" stroke="#000"/>',
  print: '<path d="M6 3h10v5H6z" fill="#fff" stroke="#000"/><path d="M3 8h16v7H3z" fill="#b0b0b0" stroke="#000"/><path d="M6 13h10v6H6z" fill="#fff" stroke="#000"/><path d="M8 15h6M8 17h5" stroke="#000"/>',
  find: '<circle cx="9" cy="9" r="5.5" fill="#cfe8ff" stroke="#000" stroke-width="1.6"/><path d="m13 13 6 6" stroke="#000" stroke-width="3"/>',
  stop: '<path d="M7.5 2h7L20 7.5v7L14.5 20h-7L2 14.5v-7z" fill="#d01010" stroke="#000"/><path d="M6 11h10" stroke="#fff" stroke-width="2.4"/>',
};
const LABEL = { back: "Back", forward: "Forward", home: "Home", reload: "Reload", images: "Images", open: "Open", print: "Print", find: "Find", stop: "Stop" };
const toolbar = document.querySelector("#toolbar");
toolbar.innerHTML = Object.keys(ICON).map((k) => `<button type="button" tabindex="-1" data-act="${k}"${k === "images" || k === "open" ? ' class="off"' : ""}><svg viewBox="0 0 22 22">${ICON[k]}</svg>${LABEL[k]}</button>`).join("");
const stopButton = toolbar.querySelector('[data-act="stop"]');
let finish = () => {};                          // ends the arrival at once (Stop, a key, a click)
toolbar.addEventListener("click", (ev) => {
  const b = ev.target.closest("button");
  if (!b || b.classList.contains("off")) return;
  const act = b.dataset.act;
  if (act === "back") history.back();
  else if (act === "forward") history.forward();
  else if (act === "home") { if ((location.hash || "#home") === "#home") route(); else location.hash = "#home"; }
  else if (act === "reload") location.reload();
  else if (act === "print") window.print();
  else if (act === "stop") finish();
  else if (act === "find") {
    const q = window.prompt("Find:");
    if (q && typeof window.find === "function") window.find(q);
  }
});

// The status bar shows the address of a link under the pointer, as it did, and otherwise the
// last word of the transfer.
let resting = "Document: Done.";
const say = (t) => { msg.textContent = t; };
doc.addEventListener("mouseover", (ev) => { const a = ev.target.closest("a[href]"); if (a) say(a.href.replace(/^https:/, "http:")); });
doc.addEventListener("mouseout", (ev) => { if (ev.target.closest("a[href]")) say(resting); });

let M;
try {
  M = await load();
} catch (e) {
  views.innerHTML = `<h1>Error</h1><p>The contents of this page could not be read (${esc(e.message)}).</p><p><a href="/">Go to the group's home page</a></p>`;
  say("Document contains no data.");
  root.classList.remove("pre", "busy");
  throw e;
}
// a failure while the pages are built: the same message, never a blank window (removed below)
const failed = (ev) => {
  root.classList.remove("pre", "busy");
  say("Document contains no data.");
  views.innerHTML = `<h1>Error</h1><p>The contents of this page could not be read (${esc(String((ev.error && ev.error.message) || ev.message || "error"))}).</p><p><a href="/">Go to the group's home page</a></p>`;
};
addEventListener("error", failed);
const c = M.contact, g = M.group;
const S = M.section("seminar"), J = M.section("join"), O = M.section("others"), P = M.section("pubs");
const papers = P.entries, talks = S.entries, news = M.section("news").entries;
// "NEW" beside the notice of open positions only while the latest news of a position is recent
const hiring = news.find((e) => e.raw && e.raw.tag === "position");
const NEWPOS = hiring && fresh(hiring.date, 60) ? NEW : "";
const number = (id) => papers.length - papers.findIndex((e) => e.id === id);   // [1] is the oldest paper

// ------------------------------------------------------------------ the parts every sub-page has
const BAR = [["home", "Home"], ["research", "Research"], ["people", "People"], ["publications", "Publications"], ["seminars", "Seminars"], ["positions", "Positions"]];
const head = (title, on) => `<div class="sub"><a href="#home" aria-label="Home page">${crest("crest")}</a>
  <div><p class="grp"><a href="#home">${esc(c.title)}</a></p><h1>${title}</h1></div></div>
  <div class="bar">${BAR.map(([id, label]) => (id === on ? `<span class="on">${label}</span>` : `<a href="#${id}">${label}</a>`)).join("")}</div><hr>`;

// Next / Up / Previous over a list (newest first, so "Next" is the older one)
const panel = (list, i, up, upTitle) => {
  const next = list[i + 1], prev = list[i - 1];
  const b = (e, label) => (e ? `<a class="ib" href="#${e.id}">${label}</a>` : `<span class="ib" aria-hidden="true">${label}</span>`);
  return `<div class="l2h">${b(next, "Next")}<a class="ib" href="#${up}">Up</a>${b(prev, "Previous")}
    <p>${next ? `<b>Next:</b> <a href="#${next.id}">${esc(next.title)}</a> ` : ""}<b>Up:</b> <a href="#${up}">${upTitle}</a>${prev ? ` <b>Previous:</b> <a href="#${prev.id}">${esc(prev.title)}</a>` : ""}</p></div><hr>`;
};

// ------------------------------------------------------------------ the front page
function home() {
  const a = M.byId.about, lines = M.section("research").groups[0].entries, pi = M.byId.pi;
  const up = S.current && S.current.flags.upcoming ? S.current : null;
  const item = (href, label, dd, mark = "") => `<dt>${ball("red")}<a href="${href}">${label}</a>${mark}</dt><dd>${dd}</dd>`;
  return `
  <table class="ident" role="presentation"><tr><td>${crest("crest")}</td><td>
    <h3>${esc(g.department)}, ${esc(g.institution)}</h3>
    <h1>${esc(c.title)}</h1>
    <p class="zh" lang="zh-CN">${esc(c.title_zh)}</p></td></tr></table>
  <p class="addr">${esc(c.address)}<br>E-mail: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
  <p><i>${esc(a.tagline)}</i></p>
  <hr>
  ${a.recruiting ? `<p class="notice"><a href="#positions">${esc(a.recruiting)}</a>${NEWPOS}</p>` : ""}
  <h2>${esc(a.title)}${a.note_html ? ` <small><i>(${a.note_html})</i></small>` : ""}</h2>
  ${para(a.lead_html)}
  <ul>${a.facts.map((f) => `<li>${f}</li>`).join("")}</ul>
  <div class="applet" id="applet"><div class="stage" id="stage"><div class="grey">Loading applet ...</div></div></div>
  <p>Information is available on:</p>
  <dl class="menu">
    ${item("#research", "Research Interests", lines.map((l) => esc(l.title)).join("; ") + ".")}
    ${item("#people", "Members of the Group", `${esc(pi.title)}, ${esc(pi.raw.role)}.`)}
    ${item("#publications", "Publications", `${papers.length} papers, newest first.`, fresh(papers[0] && papers[0].date) ? NEW : "")}
    ${item("#seminars", "Seminars", `${esc(S.series.name)}: ${talks.length} talks since ${esc(S.series.first_year)}.${up ? `<br><span class="next-sem">Next seminar: ${us(up.date)}${up.time ? `, at ${esc(up.time)}` : ""}.</span>` : ""}`)}
    ${item("#positions", "Positions Available", J.entries.map((o) => esc(o.title)).join("; ") + ".", J.notice ? NEWPOS : "")}
    ${item("#news", "What's New", `${news.length} items${news.length ? `, the latest of ${us(news[0].date)}` : ""}.`)}
    ${item("#others", esc(O.title), O.groups.map((x) => esc(x.title)).join("; ") + ".")}
    ${item("#gallery", "Image Gallery", `${M.gallery.length} pictures.`)}
    ${item("#links", "Other WWW Servers", `Home pages of ${M.friends.length} friends of the group.`)}
  </dl>
  <hr>
  <h2>What's New</h2>
  <dl class="news">${news.slice(0, 5).map((e) => `<dt><b>${us(e.date)}</b>${fresh(e.date, 60) ? NEW : ""}</dt><dd>${e.raw.text_html}</dd>`).join("")}</dl>
  <p><a href="#news">Older News</a></p>`;
}

// ------------------------------------------------------------------ research
function research() {
  const R = M.section("research"), [lines, next] = R.groups;
  return head("Research Interests", "research") + R.lede_html
    + lines.entries.map((e, i) => `<h2 id="${e.id}">${i + 1}. ${esc(e.title)}</h2>
      <p><i>${e.lead_html}</i></p>
      ${e.image ? `<table class="rt" role="presentation"><tr><td>${e.body_html}</td>
        <td class="pic"><a href="${esc(e.image)}"><img class="thumb" src="${esc(e.thumb)}" alt="${esc(e.image_alt)}" loading="lazy"></a><br><small>Click on the picture for the larger version.</small></td></tr></table>` : e.body_html}
      ${e.papers.some((id) => M.byId[id]) ? `<p>Papers: ${e.papers.filter((id) => M.byId[id]).map((id) => `<a href="#${id}">[${number(id)}]</a>`).join(" ")}</p>` : ""}`).join("")
    + (next ? `<h2>${esc(next.title)}</h2><dl>${next.entries.map((e) => `<dt id="${e.id}"><b>${esc(e.title)}</b></dt><dd>${e.body_html}</dd>`).join("")}</dl>` : "");
}

// ------------------------------------------------------------------ people
function people() {
  const G = M.section("people").groups, e = M.byId.pi;
  const leader = G.find((x) => x.id === "leader"), members = G.find((x) => x.id === "members"), alumni = G.find((x) => x.id === "alumni");
  const label = { bio: "Biography", questions: "Research questions", positions: "Curriculum Vitae" };
  const person = (m) => `<li id="${m.id}">${ball("blue")}<b>${esc(m.title)}</b>${zh(m.title_zh)}${m.by_html ? `, ${m.by_html}` : ""}</li>`;
  return head("Members of the Group", "people")
    + `<h2>${esc(leader.title)}</h2>
    <h3 id="pi">${esc(e.title)}${zh(e.title_zh)}</h3>
    <table class="rt" role="presentation"><tr>${e.image ? `<td class="portrait"><a href="${esc(e.image)}"><img src="${esc(e.thumb)}" alt="${esc(e.image_alt)}" width="117" loading="lazy"></a></td>` : ""}
      <td><ul>
        <li>${e.by_html}</li>
        <li>${e.meta_html}</li>
        <li>E-mail: <a href="mailto:${esc(e.email)}">${esc(e.email)}</a></li>
        <li>Address: ${esc(c.address)}</li>
        ${e.links.length ? `<li>On the Web: ${e.links.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(", ")}</li>` : ""}
      </ul></td></tr></table>
    ${e.lead_html}
    ${e.parts.map((x) => `<h4>${label[x.id] || esc(x.title || x.zh)}</h4>${x.html}`).join("")}
    <h2>${esc(members.title)}</h2>
    ${members.note ? `<p>${esc(members.note)}</p>` : ""}
    ${members.entries.length ? `<ul class="balls">${members.entries.map(person).join("")}</ul>` : ""}
    ${alumni ? `<h2>${esc(alumni.title)}</h2><ul class="balls">${alumni.entries.map(person).join("")}</ul>` : ""}`;
}

// ------------------------------------------------------------------ publications: a numbered list, and a page for each
function publications() {
  return head(esc(P.title), "publications")
    + `<p>${papers.length} papers, newest first. Click on a paper's number for its summary.</p>
    <dl class="pubs">${papers.map((e, i) => `<dt><b><a href="#${e.id}">[${papers.length - i}]</a></b>${fresh(e.date) ? NEW : ""}</dt>
      <dd>${stop(e.by_html)} <b>${esc(e.title)}</b>. ${stop(e.meta_html)}${e.links.length ? " " + e.links.map((l) => `[<a href="${esc(l.url)}">${esc(l.label)}</a>]`).join(" ") : ""}</dd>`).join("")}</dl>`
    + (marks(papers.map((e) => e.by_html)) ? `<p><small>${marks(papers.map((e) => e.by_html))}</small></p>` : "");
}
function paper(e, i) {
  return head(esc(P.title), "publications") + panel(papers, i, "publications", esc(P.title))
    + `<div class="paper">
    <h1 class="c">${esc(e.title)}</h1>
    <p class="c"><strong>${e.by_html}</strong></p>
    <p class="c">${e.meta_html}</p>
    ${e.flags.preprint ? `<p class="c"><i>(preprint)</i></p>` : ""}
    <h3>Summary:</h3>
    ${para(e.lead_html)}
    ${e.image ? `<p class="c figure"><a href="${esc(e.image)}"><img src="${esc(e.thumb)}" alt="${esc(e.image_alt)}" loading="lazy" width="440"></a><br><small>Click on the picture to obtain the larger version.</small></p>` : ""}
    ${e.links.length ? `<p>Available: ${e.links.map((l) => `[<a href="${esc(l.url)}">${esc(l.label)}</a>]`).join(" ")}</p>` : ""}
    ${e.press.length ? `<p>${T.press}: ${e.press.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(", ")}</p>` : ""}
    ${e.bibtex ? `<h3>BibTeX entry:</h3><pre>${esc(e.bibtex)}</pre>` : ""}
    <p>Paper [${papers.length - i}] of the <a href="#publications">list of publications</a>.</p></div>`;
}

// ------------------------------------------------------------------ seminars: the series, the schedule by year, a page for each talk
function seminars() {
  const years = [];
  for (const e of talks) {
    const y = String(e.date).slice(0, 4);
    if (!years.length || years[years.length - 1][0] !== y) years.push([y, []]);
    years[years.length - 1][1].push(e);
  }
  const up = S.current && S.current.flags.upcoming ? S.current : null;
  return head(esc(S.title), "seminars") + S.lede_html + S.about_html
    + (S.links.length ? `<ul class="balls">${S.links.map((l) => `<li>${ball("blue")}${esc(l.label)}: <a href="${esc(l.url)}">${esc(l.text)}</a></li>`).join("")}</ul>` : "")
    + (up ? `<p class="next-sem">Next seminar: ${us(up.date)}${up.time ? `, at ${esc(up.time)}` : ""}: <a href="#${up.id}">${esc(up.title)}</a></p>` : "")
    + `<table class="sched">${years.map(([y, list]) => `<tr><th colspan="3" class="yr">${y}</th></tr><tr><th>Date</th><th>Speaker</th><th>Title</th></tr>`
      + list.map((e) => `<tr><td class="d">${short(e.date)}</td><td>${esc(e.speaker)}${zh(e.speaker_zh)}${e.affiliation ? `<br><small>${esc(e.affiliation)}</small>` : ""}</td>
        <td><a href="#${e.id}">${esc(e.title)}</a>${e.raw.recording ? ` <a class="rec" href="${esc(e.raw.recording)}">[Recording]</a>` : ""}${e.image ? ` <a href="${esc(e.image)}">[Poster]</a>` : ""}</td></tr>`).join("")).join("")}</table>`;
}
function talk(e, i) {
  const r = e.raw;
  return head(esc(S.title), "seminars") + panel(talks, i, "seminars", esc(S.title))
    + `<div class="talk">
    <h3>${esc(S.series.short)} ${esc(e.no)}</h3>
    <h1>${esc(e.title)}</h1>
    ${e.title_zh ? `<p class="zh" lang="zh-CN"><b>${esc(e.title_zh)}</b></p>` : ""}
    <p><b>${esc(e.speaker)}</b>${zh(e.speaker_zh)}${e.affiliation ? `<br>${esc(e.affiliation)}` : ""}</p>
    <p>${date(e.date, "long")}${e.time ? `, ${esc(e.time)}` : ""}${e.flags.english ? ` (${T.inEnglish})` : ""}</p>
    ${e.kv_html}
    ${r.abstract_html ? `<h3>Abstract:</h3>${para(r.abstract_html)}` : ""}
    ${(r.references_html || []).length ? `<h3>${T.references}:</h3><ol class="refs">${r.references_html.map((x) => `<li>${x}</li>`).join("")}</ol>` : ""}
    ${r.bio_html ? `<h3>${T.speaker}:</h3>${para(r.bio_html)}` : ""}
    ${e.image ? `<p><a href="${esc(e.image)}"><img class="poster" src="${esc(e.thumb)}" alt="${esc(e.image_alt)}" loading="lazy"></a><br><small>The poster. Click on it for the full size.</small></p>` : ""}
    </div>`;
}

// ------------------------------------------------------------------ positions, news, others, gallery, links
function positions() {
  return head(esc(J.title), "positions")
    + (J.notice ? `<p class="notice">${esc(J.notice)}${NEWPOS}</p>` : "") + J.lede_html
    + `<ul class="balls">${J.entries.map((o) => `<li id="${o.id}">${ball("green")}<b>${esc(o.title)}</b>${zh(o.title_zh)}${o.meta_html ? ` <i>(${o.meta_html})</i>` : ""}${para(o.lead_html)}${o.body_html}</li>`).join("")}</ul>`
    + J.outro_html;
}
function newsPage() {
  return head("What's New", "news")
    + `<dl class="news">${news.map((e) => `<dt id="${e.id}"><b>${us(e.date)}</b>${fresh(e.date, 60) ? NEW : ""}</dt><dd>${e.body_html}</dd>`).join("")}</dl>`;
}
function others() {
  return head(esc(O.title), "others") + O.lede_html
    + O.groups.map((x) => `<h2>${esc(x.title)}</h2><ul class="balls">${x.entries.map((e) => `<li id="${e.id}">${ball("yellow")}${e.url ? `<a href="${esc(e.url)}"><b>${esc(e.title)}</b></a>` : `<b>${esc(e.title)}</b>`}${e.meta_html ? ` <small>(${e.meta_html})</small>` : ""}${e.lead_html ? `<br>${e.lead_html}` : ""}${e.flags.gallery ? `<br><a href="#gallery">The pictures are in our Image Gallery.</a>` : ""}</li>`).join("")}</ul>`).join("");
}
function gallery() {
  const rows = [];
  M.gallery.forEach((a, k) => { if (k % 3 === 0) rows.push([]); rows[rows.length - 1].push(a); });
  return head("Image Gallery", "gallery") + `<p>Click on a picture to obtain the larger version.</p>
    <table class="bev gal">${rows.map((r) => `<tr>${r.map((a) => `<td id="${a.id}"><a href="${esc(a.image)}"><img src="${esc(a.thumb)}" alt="${esc(a.alt)}" width="120" height="120" loading="lazy"></a><br><b>${esc(a.title)}</b><br><small>${esc(a.kind)}${a.made ? `, ${esc(a.made)}` : ""}</small>${a.desc_html ? `<br><small>${a.desc_html}</small>` : ""}</td>`).join("")}</tr>`).join("")}</table>`;
}
function links() {
  return head("Other WWW Servers", "links")
    + `<ul class="balls">${M.friends.map((f) => `<li>${ball("blue")}<a href="${esc(f.url)}">${esc(f.name)}</a> <small>(${esc(f.host)})</small></li>`).join("")}</ul>
    <h3>This group today</h3>
    <ul class="balls"><li>${ball("red")}<a href="/">${esc(c.host)}</a></li>${c.links.map((l) => `<li>${ball("red")}<a href="${esc(l.url)}">${esc(l.title)}</a></li>`).join("")}</ul>`;
}

// ------------------------------------------------------------------ the signature under every page
function signature() {
  const n = counter("1997");
  let first = today;
  try { first = localStorage.getItem("time-first-1997") || today; localStorage.setItem("time-first-1997", first); } catch (e) { /* storage off */ }
  return `<hr>
  <p class="menuline">[ <a href="#home">Home</a> | <a href="#research">Research</a> | <a href="#people">People</a> | <a href="#publications">Publications</a> | <a href="#seminars">Seminars</a> | <a href="#positions">Positions</a> | <a href="#news">What's New</a> | <a href="#others">${esc(O.title)}</a> | <a href="#gallery">Gallery</a> | <a href="#links">Links</a> ]</p>
  <address>${esc(c.title)}, ${esc(c.address)}<br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a><br>Last modified: ${us(M.built)}</address>
  <p>This page has been visited <span class="odo" role="img" aria-label="${n}">${digits(n).split("").map((d) => `<i>${d}</i>`).join("")}</span> times from this computer since ${us(first)}.</p>
  <p>${BADGE} <a class="tm" id="tm" href="/time/" aria-label="Time machine">${BOOTH}</a> &nbsp; <a href="/">${esc(c.host)} today</a></p>`;
}

// ------------------------------------------------------------------ building the pages, and showing one
const V = {};                                    // view id -> { el, title }
function add(id, title, html) {
  const el = document.createElement("div");
  el.className = "view";
  el.id = "v-" + id;
  el.hidden = !ALL;
  el.innerHTML = html;
  views.append(el);
  V[id] = { el, title };
}
views.textContent = "";
if (ALL) document.body.classList.add("all");
add("home", "", home());
add("research", "Research Interests", research());
add("people", "Members of the Group", people());
add("publications", text(P.title), publications());
papers.forEach((e, i) => add(e.id, e.title, paper(e, i)));
add("seminars", text(S.title), seminars());
talks.forEach((e, i) => add(e.id, e.title, talk(e, i)));
add("positions", text(J.title), positions());
add("news", "What's New", newsPage());
add("others", text(O.title), others());
add("gallery", "Image Gallery", gallery());
add("links", "Other WWW Servers", links());
sign.innerHTML = signature();

const VIEW_OF = { home: "home", research: "research", news: "news", pubs: "publications", seminar: "seminars", people: "people", join: "positions", others: "others" };
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || "home";
  let view = h, anchor = "";
  if (!V[h]) {
    const e = M.byId[h];
    if (e) { view = VIEW_OF[e.section] || "home"; anchor = h; }
    else if (/^g-/.test(h)) { view = "gallery"; anchor = h; }
    else view = "home";
  }
  if (ALL) {
    const t = document.getElementById(anchor || "v-" + view);
    if (t && h !== "home") t.scrollIntoView();
    return;
  }
  for (const k in V) V[k].el.hidden = k !== view;
  document.title = view === "home" ? c.title : `${c.title}: ${V[view].title}`;
  document.querySelector("#wintitle").textContent = document.title;
  document.querySelector("#loc").textContent = ("http://" + HOST + location.pathname + location.search + location.hash);
  const t = anchor && document.getElementById(anchor);
  if (t) t.scrollIntoView(); else doc.scrollTo(0, 0);
}
addEventListener("hashchange", route);
route();

// the live figure in its box: grey with "Loading applet ..." until it runs, as applets came up
const applet = document.querySelector("#applet");
figure(document.querySelector("#stage")).then(() => setTimeout(() => applet.classList.add("on"), reduced ? 0 : 700));

timeMachine(document.querySelector("#tm"), 1997, M);
removeEventListener("error", failed);

// ------------------------------------------------------------------ the page arriving
// After the time machine, and on the first visit of a session, the page arrives as it did on a
// modem in 1997, ten times faster (research/period-chrome.md 10.3): the window's own grey and the
// activity square turning, "Connect: Host ... contacted. Waiting for reply...", then the text and
// the layout with empty boxes for the pictures while the progress bar fills, the pictures from
// the top, and "Document: Done." Under two seconds; a key, a click or Stop ends it at once; with
// "reduce motion", or with ?all, the page is simply there.
function arrive() {
  const timers = [];
  const at = (ms, f) => timers.push(setTimeout(f, ms));
  let over = false;
  finish = () => {
    if (over) return;
    over = true;
    timers.forEach(clearTimeout);
    root.classList.remove("pre", "noimg", "busy", "loading");
    stopButton.classList.add("off");
    say((resting = "Document: Done."));
    removeEventListener("keydown", finish, true);
    removeEventListener("pointerdown", finish, true);
  };
  root.classList.add("pre", "noimg", "busy", "loading");
  stopButton.classList.remove("off");
  say(`Connect: Host ${HOST} contacted. Waiting for reply...`);
  at(450, () => { root.classList.remove("pre"); say(`Transferring data from ${HOST}...`); });
  at(1150, () => say("Layout: Complete."));
  at(1250, () => root.classList.remove("noimg"));
  at(1850, finish);
  addEventListener("keydown", finish, true);
  addEventListener("pointerdown", finish, true);
}
let first = false;
try { first = !sessionStorage.getItem("time-1997-seen"); sessionStorage.setItem("time-1997-seen", "1"); } catch (e) { /* storage off */ }
if (!ALL && !reduced && (came || first)) arrive();
else { root.classList.remove("pre", "busy"); stopButton.classList.add("off"); say(resting); }
addEventListener("hashchange", () => { if (!root.classList.contains("loading")) say(resting); });
doc.focus({ preventScroll: true });
