// 2007: shilingliang.com as a 2007 blog (千禧核: glass, gloss and sky; Web 2.0).
//
// The skin holds none of the site's content. Each visit reads the site's /content.json, which
// GitHub Pages rebuilds with every push to the site, so this page always says what the site says,
// word for word. What is typed here is furniture only: the Chinese module names, labels and
// captions, and in T the few English sentences that the site's own templates compose from its
// data (the same words, composed the same way). Two lists are not the site's: the friends' links
// (../links.json, shared by every year) and the music box's pieces (music/list.json, this blog's own).
import { esc as E, text, today, until, date, pad, counter, digits, calendar, jukebox, figure, reduced } from "./retro.js";
import { timeMachine as wireTimeMachine, arrival } from "../core.js";

arrival(2007);                                    // takes the time machine's note away (no arrival here)
// a form never reloads the page, even before the content is read (or when it could not be)
document.addEventListener("submit", (e) => e.preventDefault());

const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const icon = (id) => `<svg class="i" aria-hidden="true"><use href="#i-${id}"/></svg>`;

// The site's own wording, as its templates compose it (file named on each line).
const T = {
  ledBy: (name) => `Led by ${E(name)}`,                                                   // modules/hero.html
  from: (g) => `From ${E(g.starts)}`,                                                     // modules/hero.html
  positionNote: (g) => `(from ${E(g.starts)})`,                                           // modules/people.html
  joinStarts: (g) => `The group starts in the ${E(g.department)} at ${E(g.institution)} in ${E(g.starts)}.`,  // modules/join.html
  joinStartsZh: (g) => `课题组将于${E(g.starts_zh)}在${E(g.institution_zh)}成立。`,           // modules/join.html
  apply: (m) => `Write to <a href="mailto:${E(m)}">${E(m)}</a> with a CV and a few lines on what you would like to work on.`,  // modules/join.html
  applyZh: (m) => `请将简历发送至 <a href="mailto:${E(m)}">${E(m)}</a>，并用几句话介绍你想研究的问题。`,                         // modules/join.html
  seminarLede: (s) => `${E(s.short)}, short for ${E(s.name)}${s.name_zh ? ` (<span class="zh" lang="zh-CN">${E(s.name_zh)}</span>)` : ""}, has run ${E(s.tagline)} since ${s.first_year}.`,  // _pages/seminars.html
  research: "Research", selected: "Selected publications", allPubs: "All publications →", seminar: "Seminar",
  allTalks: "All talks →", nextTalk: "Next talk", leader: "Group leader", positions: "Positions",
  look: "We look for", howToApply: "How to apply", zh: "中文", soon: "opening soon", inEnglish: "in English",
};
// news categories (furniture: the site does not show its tags)
const TAG_ZH = { paper: "论文", award: "获奖", group: "课题组", talk: "报告", event: "活动", position: "职位" };
const TAG_ICON = { paper: "doc", award: "star", talk: "talk", position: "user", event: "cal", group: "user" };
const OTHER_ICON = { explainers: "globe", demos: "img", notes: "doc", community: "talk", software: "folder" };

// ?all (for check.mjs): every news item on one page and every paper shown
const ALL = new URLSearchParams(location.search).has("all");
const PER = ALL ? 1e9 : 5;

// ------------------------------------------------------------------ the content
const json = (url) => fetch(url, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${url}：HTTP ${r.status}`))));
const optional = (url) => json(url).catch((e) => { console.warn(e.message); return []; });
let C, LINKS, MUSIC;
try {
  [C, LINKS, MUSIC] = await Promise.all([json("/content.json"), optional("../links.json"), optional("music/list.json")]);
} catch (e) {
  $("#main").innerHTML = `<article class="post"><div class="post-b"><p>内容没有载入（${E(e.message)}）。</p><p><a href="/">回到主页</a></p></div></article>`;
  throw e;
}

const g = C.group, pi = C.people.pi, series = C.seminars.series;
const pubs = C.publications, news = C.news, talks = C.seminars.sessions;   // newest first
const pubById = Object.fromEntries(pubs.map((p) => [p.id, p]));
const nav = (re) => C.nav.find((x) => re.test(x.url)) || { title: "", url: "/" };
const homeNews = (n) => { const h = news.filter((x) => x.home); return [...h.filter((x) => x.pin), ...h.filter((x) => !x.pin)].slice(0, n); };
// a talk is coming until the end of its day; otherwise the latest one (as on the site)
const upcoming = talks.filter((t) => t.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1))[0];
const talk = upcoming || talks.find((t) => t.date < today);
const posterFrom = talks.length ? Number(talks[0].date.slice(0, 4)) - series.poster_years + 1 : 0;
const posterTalks = talks.filter((t) => t.poster && Number(t.date.slice(0, 4)) >= posterFrom);
const when = (o, zh) => until(o.when_until, zh ? o.when_zh || o.when : o.when) || "";
const years = (x) => (x.until_start && today >= g.start_date ? x.years + g.start_date.slice(0, 4) : x.years);
const lang = (t) => (t.lang === "en" ? ` <span class="muted">· ${T.inEnglish}</span>` : "");

// anchors: the first item on each day, for the calendar
const newsId = (i) => "n-" + i;
const anchorOf = {};
news.forEach((n, i) => { anchorOf[n.date] = anchorOf[n.date] || newsId(i); });
pubs.forEach((p) => { anchorOf[p.date] = anchorOf[p.date] || "p-" + p.id; });
talks.forEach((t) => { anchorOf[t.date] = anchorOf[t.date] || "t-" + t.no; });

// ------------------------------------------------------------------ small pieces
const BURST = (() => {
  const p = [];
  for (let i = 0; i < 32; i++) { const r = i % 2 ? 37 : 48, a = (Math.PI * i) / 16; p.push((r * Math.cos(a)).toFixed(1) + "," + (r * Math.sin(a)).toFixed(1)); }
  return p.join(" ");
})();
// "NEW!" only for what is recent: within `days` of today (the browser's own date)
const fresh = (iso, days = 60) => { const a = (Date.parse(today) - Date.parse(String(iso || "").slice(0, 10))) / 864e5; return a >= 0 && a < days; };
// the start of a text, cut at a word, as the title of a news post
const cut = (s, n = 48) => { if (s.length <= n) return s; const c = s.slice(0, n), sp = c.lastIndexOf(" "); return (sp > n * 0.6 ? c.slice(0, sp) : c).replace(/[\s,.;:，。；：(（]+$/, "") + "…"; };
const burst = (t = "NEW!") => `<svg class="burst" viewBox="-50 -50 100 100" role="img" aria-label="${t === "NEXT!" ? "下一场" : "新"}"><polygon points="${BURST}" fill="url(#gBurst)" stroke="#c42a00" stroke-width="2"/><text y="7.5" text-anchor="middle">${t}</text></svg>`;
const tile = (iso) => `<div class="tile" aria-hidden="true"><b>${date(iso, "MON")}</b><i>${date(iso, "day")}</i><s>${iso.slice(0, 4)}</s></div>`;
const pinTile = (ic = "pin") => `<div class="tile pin" aria-hidden="true">${icon(ic)}</div>`;
const pinned = `<span class="lbl red">[置顶]</span> `;
const sep = `<span class="sep">|</span>`;

function post(o) {
  return `<article class="post${o.cls ? " " + o.cls : ""}" id="${o.id}">${o.burst ? burst() : ""}
    <header class="post-h">${o.tile || ""}<div class="post-ht">${o.meta ? `<p class="post-meta">${o.meta}</p>` : ""}<h2 class="post-title">${o.title}</h2></div></header>
    <div class="post-b">${o.body}</div>
    ${o.foot ? `<footer class="post-f">${o.foot}</footer>` : ""}
  </article>`;
}
const permalink = (id, cat, catHref) => `<a href="#${id}">${icon("link")}固定链接</a>${sep}分类：<a href="${catHref || "#" + id}">${cat}</a>`;
const sectionHead = (t, ic) => `<h2 class="section-h">${icon(ic)}${t}<span class="bar"></span></h2>`;

// ------------------------------------------------------------------ the gadget with the live figure
function gadget() {
  return `<section class="gadget" aria-label="${E(C.site.headline)}">
    <div class="g-bar">${icon("globe")}<b>${E(C.site.headline)}</b><span class="g-sub">— ${E(C.site.title)}</span>
      <span class="g-btns" aria-hidden="true"><i class="n"></i><i class="m"></i><i class="x"></i></span></div>
    <div class="g-screen"><div class="stage" id="hero-stage"></div></div>
    <div class="g-status"><span><span class="led"></span>细胞 · 网络 · 热机</span><span>点击画面切换</span></div>
  </section>`;
}

// ------------------------------------------------------------------ pinned: who we are
function homePost() {
  const h = C.site.headline, n = C.site.headline_note || {}, w = n.word || "", at = w ? h.lastIndexOf(w) : -1;
  const head = at >= 0
    ? `${E(h.slice(0, at))}<span class="life">${E(w)}<span class="note" role="note">${(n.lines || []).map(E).join("<br>")}</span></span>${E(h.slice(at + w.length))}`
    : E(h);
  const from = until(g.start_date, T.from(g));
  const body = `
    <p class="lead">${C.site.intro_html}</p>
    <ul class="facts">
      <li>${icon("user")}${T.ledBy(pi.name)}</li>
      <li>${icon("home")}${E(g.department)}, ${E(g.institution)}${from ? `<span class="from">${from}</span>` : ""}</li>
    </ul>
    ${g.recruiting ? `<p class="recruit"><span class="led" aria-hidden="true"></span><a href="#join">${E(g.recruiting)}</a></p>` : ""}`;
  return post({ id: "home", cls: "pinned big", tile: pinTile(), meta: `${pinned}${E(C.site.title)} · ${E(C.site.title_zh)}`,
    title: `<span class="headline">${head}</span>`, body, foot: permalink("home", "关于本站") });
}

// ------------------------------------------------------------------ pinned: research
function researchPost() {
  const r = C.research;
  // each line shows the picture of its newest selected paper (else its newest paper)
  const picture = (l) => [...l.selected, ...l.papers].map((id) => pubById[id]).find((p) => p && p.image);
  const lines = r.lines.map((l) => {
    const p = picture(l);
    return `
    <div class="line" id="r-${E(l.id)}">
      ${p ? `<a class="shot refl" href="${E(p.image)}" data-lb="research" data-title="${E(l.title)}" data-cap="${E(l.question)}"><img src="${E(p.image)}" alt="${E(p.image_alt)}" loading="lazy"></a>` : ""}
      <div>
        <h3><a href="${E(nav(/research/).url)}#${E(l.id)}">${E(l.title)}</a></h3>
        <p class="q">${E(l.question)}</p>
        <p>${l.text_html}</p>
      </div>
    </div>`;
  }).join("");
  const next = (r.next || []).length ? `<h3 class="sub">${icon("star")}${E(r.next_title)}</h3><ul class="next">${(r.next || []).map((x) => `<li><b>${E(x.title)}</b><p>${E(x.text)}</p></li>`).join("")}</ul>` : "";
  return post({ id: "research", cls: "pinned", tile: pinTile(), meta: "研究方向",
    title: `${pinned}${T.research}`, body: `<p class="lead">${r.intro_html}</p>${lines}${next}`, foot: permalink("research", "研究") });
}

// ------------------------------------------------------------------ pinned: join
function joinPost() {
  const J = C.join, open = J.openings;
  const pos = open.map((o) => {
    const w = when(o), soon = o.status === "soon";
    return `<li id="${E(o.id)}">
      <h3>${E(o.title)}${o.title_zh ? ` <span class="zh">${E(o.title_zh)}</span>` : ""}</h3>
      ${soon || w ? `<p class="meta">${soon ? T.soon : ""}${soon && w ? " · " : ""}${E(w)}</p>` : ""}
      <p>${o.summary_html}</p>
      ${o.looking_for_html ? `<p class="who"><b>${T.look}</b> ${o.looking_for_html}</p>` : ""}
    </li>`;
  }).join("");
  const zh = open.map((o) => { const w = when(o, true); return `<li><b>${E(o.title_zh || o.title)}</b>${w ? ` <span class="muted">${E(w)}</span>` : ""}${o.status === "soon" ? "（即将开放）" : ""}</li>`; }).join("");
  const dated = until(g.start_date, T.joinStarts(g)), datedZh = until(g.start_date, T.joinStartsZh(g));
  const body = `
    ${g.recruiting ? `<div class="notice">${icon("star")}<b>${E(g.recruiting)}</b></div>` : ""}
    <p class="lead">${dated ? dated + " " : ""}${E(J.intro)}</p>
    ${open.length ? `<h3 class="sub">${icon("folder")}${T.positions}</h3><ul class="pos">${pos}</ul>` : ""}
    <h3 class="sub">${icon("mail")}${T.howToApply}</h3>
    <p>${T.apply(g.email)}</p>
    <div class="zhbox" lang="zh-CN">
      <h3 class="sub">${T.zh}</h3>
      <p>${datedZh}${E(J.intro_zh)}</p>
      ${open.length ? `<ul class="zhpos">${zh}</ul>` : ""}
      <p>${T.applyZh(g.email)}</p>
    </div>`;
  return post({ id: "join", cls: "pinned hire", tile: pinTile(), meta: "招生 · 招聘",
    title: `${pinned}<span class="cap mini orange">招聘</span> ${E(J.title)}`, body, foot: permalink("join", "招生") });
}

// ------------------------------------------------------------------ the feed (news), five to a page
let tagFilter = "", feedPage = 0;
const feedItems = () => news.map((n, i) => ({ n, i })).filter((x) => !tagFilter || x.n.tag === tagFilter);
function newsPost({ n, i }) {
  const ps = n.pubs.map((id) => pubById[id]).filter(Boolean);
  const cat = TAG_ZH[n.tag] || n.tag;
  const title = ps.length
    ? ps.map((p) => `<a href="#p-${E(p.id)}">${E(p.title)}</a>`).join(` <span class="amp">&amp;</span> `)
    : E(cut(text(n.text_html)));
  const body = `<p>${n.text_html}</p>${n.text_zh_html ? `<p class="zh" lang="zh-CN">${n.text_zh_html}</p>` : ""}`;
  return `<p class="dayline">${icon("cal")}${date(n.date, "zhw")}</p>` + post({
    id: newsId(i), tile: tile(n.date), burst: i === 0 && fresh(n.date), meta: `${icon(TAG_ICON[n.tag] || "doc")}${E(cat)}`,
    title, body, foot: `${permalink(newsId(i), E(cat), "#cat-" + n.tag)}${sep}${date(n.date)}`,
  });
}
function pager(pages) {
  if (pages < 2) return "";
  let h = `<nav class="pager" aria-label="翻页"><a class="cap mini${feedPage === 0 ? " off" : ""}" href="#" data-page="${feedPage - 1}">« 上一页</a>`;
  for (let k = 0; k < pages; k++) h += `<a class="cap mini${k === feedPage ? " lime now" : " gray"}" href="#" data-page="${k}">${k + 1}</a>`;
  return h + `<a class="cap mini${feedPage === pages - 1 ? " off" : ""}" href="#" data-page="${feedPage + 1}">下一页 »</a></nav>`;
}
function renderFeed() {
  const L = feedItems(), pages = Math.max(1, Math.ceil(L.length / PER));
  feedPage = Math.max(0, Math.min(feedPage, pages - 1));
  const head = tagFilter
    ? `<div class="feed-filter">${icon("folder")}分类：<b>${E(TAG_ZH[tagFilter] || tagFilter)}</b>（${L.length} 篇）　<a href="#" data-tag="">显示全部日志 »</a></div>`
    : "";
  $("#feed").innerHTML = head + L.slice(feedPage * PER, feedPage * PER + PER).map(newsPost).join("") + pager(pages);
  $$("#side .cats li[data-tag]").forEach((li) => li.classList.toggle("on", li.dataset.tag === tagFilter));
}

// ------------------------------------------------------------------ publications
function pubItem(p, k) {
  return `<li class="pub${p.selected ? " sel" : ""}${k >= 5 ? " more" : ""}" id="p-${E(p.id)}">
    ${k === 0 && fresh(p.date) ? burst() : ""}
    ${p.image ? `<a class="shot refl" href="${E(p.image)}" data-lb="pubs" data-title="${E(p.title)}" data-cap="${E(text(p.venue_html))}"><img src="${E(p.image)}" alt="${E(p.image_alt)}" loading="lazy"></a>` : ""}
    <div class="pub-t">
      ${p.selected ? `<span class="cap mini gold">${icon("star")}${T.selected}</span>` : ""}
      <h3><a href="${E(p.url)}">${E(p.title)}</a></h3>
      <p class="au">${p.authors_html}</p>
      <p class="ve">${p.venue_html}</p>
      ${p.summary_html ? `<p class="su">${p.summary_html}</p>` : ""}
      <p class="lk">${p.links.map((l) => `<a class="cap mini" href="${E(l.url)}">${E(l.label)}</a>`).join("")}${p.bibtex ? `<button type="button" class="cap mini gray" data-bib="${E(p.id)}" aria-expanded="false">BibTeX</button>` : ""}</p>
      ${p.press.length ? `<p class="press">Press: ${p.press.map((l) => `<a href="${E(l.url)}">${E(l.label)}</a>`).join(", ")}</p>` : ""}
      ${p.bibtex ? `<pre class="bib" id="bib-${E(p.id)}" hidden>${E(p.bibtex)}</pre>` : ""}
    </div>
  </li>`;
}
function pubsPost() {
  const n = pubs.length, P = nav(/publications/);
  const h = pubs.map((p) => p.authors_html).join(" ");
  const key = [/mk-c/.test(h) && "✉ 通讯作者", /class="mk">\*/.test(h) && "* 同等贡献", /†/.test(h) && "† 作者按姓氏字母排序"].filter(Boolean).join("　");
  const body = `<ul class="pubs" id="publist">${pubs.map(pubItem).join("")}</ul>
    ${key ? `<p class="muted">${key}</p>` : ""}
    ${n > 5 ? `<div class="expand"><button type="button" class="cap orange" id="pubs-more">展开全部 ${n} 篇论文 ▼</button></div>` : ""}
    <p class="muted" style="margin-top:8px"><a href="${E(P.url)}">${T.allPubs}</a></p>`;
  return post({ id: "pubs", tile: pinTile("doc"), meta: "论文列表", title: E(P.title), body, foot: permalink("pubs", "论文") });
}

// ------------------------------------------------------------------ seminar
function seminarPost() {
  const t = talk, S = nav(/seminars/);
  // a talk's place (its meeting number) is shown until its day, as on the site
  const place = (s) => (s.location_html && s.date >= today ? s.location_html : "");
  const latest = !t ? "" : `<div class="talk-latest" id="latest-talk">${upcoming ? burst("NEXT!") : fresh(t.date, 30) ? burst("NEW!") : ""}
    ${t.poster ? `<a class="shot poster" href="${E(t.poster)}" data-lb="latest" data-title="${E(series.short)} ${t.no} · ${E(t.title)}" data-cap="${E(t.speaker)} · ${date(t.date, "en")}"><img src="${E(t.poster_thumb || t.poster)}" alt="${E(series.short)} ${t.no} 海报" loading="lazy"></a>` : ""}
    <div>
      <p class="kicker">${upcoming ? T.nextTalk + " · " : ""}${E(series.short)} ${t.no} · ${date(t.date, "en")}${t.time ? " · " + E(t.time) : ""}</p>
      <h3>${E(t.title)}${lang(t)}</h3>
      ${t.title_zh && t.title_zh !== t.title ? `<p class="zh">${E(t.title_zh)}</p>` : ""}
      <p><b>${E(t.speaker)}</b>${t.speaker_zh ? " " + E(t.speaker_zh) : ""}${t.affiliation ? `<br><span class="muted">${E(t.affiliation)}</span>` : ""}</p>
      ${place(t) ? `<p class="muted">${place(t)}</p>` : ""}
      <p>${t.recording ? `<a class="cap mini" href="${E(t.recording)}">Recording</a> ` : ""}${t.abstract_html ? `<a class="cap mini gray" href="#" data-abs="latest">阅读全文 »</a>` : ""}</p>
      <div class="abs" id="abs-latest" hidden>${t.abstract_html}</div>
    </div>
  </div>`;
  const rows = talks.map((s) => `
    <tr class="row" id="t-${s.no}" data-no="${s.no}" title="点击展开"><td class="no">${s.no}</td><td class="dt">${date(s.date)}</td>
      <td>${E(s.speaker)}${s.speaker_zh ? `<br><span class="zh">${E(s.speaker_zh)}</span>` : ""}</td>
      <td><a href="#t-${s.no}">${E(s.title)}</a>${s.title_zh && s.title_zh !== s.title ? `<br><span class="zh">${E(s.title_zh)}</span>` : ""}${lang(s)}</td></tr>
    <tr class="detail" id="td-${s.no}" hidden><td></td><td colspan="3">
      <p>${s.affiliation ? `<b>${E(s.affiliation)}</b>` : ""}${s.time ? `<br>${date(s.date, "en")} · ${E(s.time)}` : ""}${place(s) ? `<br>${place(s)}` : ""}${s.recording ? `<br><a href="${E(s.recording)}">Recording</a>` : ""}</p>
      ${s.abstract_html}
      ${s.bio_html ? `<p class="bio-h"><b>报告人简介</b></p>${s.bio_html}` : ""}
    </td></tr>`).join("");
  const body = `
    <p class="lead">${T.seminarLede(series)}</p>
    ${latest}
    <p>${series.description_html}</p>
    <p class="zh" lang="zh-CN">${series.description_zh_html}</p>
    <p>${series.attend_html}</p>
    <p class="zh" lang="zh-CN">${series.attend_zh_html}</p>
    <ul class="ser-links">${series.links.map((l) => `<li>${icon(l.url.startsWith("mailto:") ? "mail" : "user")}${E(l.label)} <a href="${E(l.url)}">${E(l.text || l.label)}</a></li>`).join("")}</ul>
    <h3 class="sub">${icon("talk")}${E(series.short)} · ${E(series.name)}</h3>
    <div class="scrollbox"><table class="talks"><thead><tr><th>No.</th><th>日期</th><th>报告人</th><th>题目</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="muted" style="margin-top:8px"><a href="${E(S.url)}">${T.allTalks}</a></p>`;
  return post({ id: "seminar", tile: pinTile("talk"), meta: `讲座 · ${E(series.name_zh)}`,
    title: `${T.seminar} · ${E(series.short)}`, body, foot: permalink("seminar", "讲座") });
}

// ------------------------------------------------------------------ people
function peoplePost() {
  const P = C.people, note = until(g.start_date, T.positionNote(g));
  const members = P.members.length
    ? `<ul class="collab">${P.members.map((m) => `<li>${icon("user")}<b>${E(m.name)}</b>${m.name_zh ? ` <span class="zh">${E(m.name_zh)}</span>` : ""}<br><span class="muted">${E(m.role)}</span></li>`).join("")}</ul>`
    : `<p class="muted">${E(P.members_note)}</p>`;
  const body = `
    <div class="pi">
      ${pi.portrait ? `<a class="shot portrait refl" href="${E(pi.portrait)}" data-lb="pi" data-title="${E(pi.name)} ${E(pi.name_zh)}" data-cap="${E(pi.position)}"><img src="${E(pi.portrait)}" alt="${E(pi.name)}" loading="lazy"></a>` : ""}
      <div>
        <p class="kicker">${T.leader}</p>
        <h3>${E(pi.name)}<span class="zh">${E(pi.name_zh)}</span></h3>
        <p class="role">${E(pi.role)} · <span class="zh">${E(pi.role_zh)}</span></p>
        <p>${E(pi.position)}${note ? " " + note : ""}<br><span class="zh">${E(pi.position_zh)}</span></p>
        <p><a href="mailto:${E(pi.email)}">${icon("mail")}${E(pi.email)}</a></p>
        <p class="pi-links">${pi.links.map((l) => `<a class="cap mini" href="${E(l.url)}">${E(l.label)}${l.label_zh ? " " + E(l.label_zh) : ""}</a>`).join("")}</p>
      </div>
    </div>
    <p class="lead">${pi.bio_short_html}</p>
    <p class="zh" lang="zh-CN">${pi.bio_short_zh_html}</p>
    <h3 class="sub">${icon("user")}简介</h3>
    <p>${pi.bio_html}</p>
    <p class="zh" lang="zh-CN">${pi.bio_zh_html}</p>
    <h3 class="sub">${icon("star")}研究问题</h3>
    <p>${pi.questions_html}</p>
    <p class="zh" lang="zh-CN">${pi.questions_zh_html}</p>
    <h3 class="sub">${icon("cap")}经历</h3>
    <ol class="timeline">${pi.positions.map((x) => `<li><b>${E(years(x))}</b> ${E(x.role)}<i>${E(x.org)}</i></li>`).join("")}</ol>
    <h3 class="sub">${icon("user")}成员</h3>
    ${members}`;
  return post({ id: "people", tile: pinTile("user"), meta: "成员", title: E(nav(/people/).title), body, foot: permalink("people", "成员") });
}

// ------------------------------------------------------------------ others
function galleryGrid() {
  return `<div class="gallery">${C.gallery.map((a) => `
    <figure>
      <a class="shot" href="${E(a.image)}" data-lb="gallery" data-title="${E(a.title)}" data-cap="${E(a.kind)}" data-desc="${E(text(a.desc_html))}" data-made="${E(a.made)}"><img src="${E(a.square)}" alt="${E(a.alt)}" loading="lazy"></a>
      <figcaption>${E(a.title)}<span>${E(a.kind)}</span></figcaption>
    </figure>`).join("")}</div>`;
}
function othersPost() {
  const body = C.others.sections.map((sec) => `
    <div class="others-sec" id="o-${E(sec.id)}">
      <h3 class="sub">${icon(OTHER_ICON[sec.id] || "folder")}${E(sec.title)}</h3>
      <ul class="olist">${sec.items.map((it) => `
        <li>
          <h4>${it.url ? `<a href="${E(it.url)}">${E(it.title)}</a>` : E(it.title)}</h4>
          <p class="k">${E(it.kind || "")}${it.date ? ` · ${date(it.date)}` : ""}</p>
          <p>${it.desc_html}</p>
          ${it.gallery ? galleryGrid() : ""}
        </li>`).join("")}</ul>
    </div>`).join("");
  return post({ id: "others", tile: pinTile("folder"), meta: "其他", title: E(nav(/others/).title), body, foot: permalink("others", "其他") });
}

// ------------------------------------------------------------------ sidebar
const mod = (title, ic, inner, cls, extra) => `<section class="mod${cls ? " " + cls : ""}"><h3>${icon(ic)}${title}${extra || ""}</h3><div class="mb">${inner}</div></section>`;

function sideAbout() {
  return mod("关于我", "user", `
    <div class="about">
      ${pi.portrait ? `<a class="shot refl" href="${E(pi.portrait)}" data-lb="pi-side" data-title="${E(pi.name)} ${E(pi.name_zh)}" data-cap="${E(pi.position)}"><img src="${E(pi.portrait)}" alt="${E(pi.name)}"></a>` : ""}
      <div><h4>${E(pi.name)}<span>${E(pi.name_zh)}</span></h4><p class="r">${E(pi.role)}</p><p class="r" style="color:#4a6075;font-weight:normal">${E(pi.role_zh)}</p></div>
    </div>
    <p class="about-bio">${pi.bio_short_html}</p>
    <ul class="about-links">${pi.links.map((l) => `<li>${icon(l.icon === "github" ? "folder" : l.label === "CV" ? "doc" : "globe")}<a href="${E(l.url)}">${E(l.label)}</a>${l.label_zh ? `<span class="muted">&nbsp;${E(l.label_zh)}</span>` : ""}</li>`).join("")}
      <li>${icon("mail")}<a href="mailto:${E(pi.email)}">${E(pi.email)}</a></li></ul>`);
}
const pieceName = (p, k) => `♪ ${k + 1}/${MUSIC.length} ${E(p.title)}${p.en ? ` · ${E(p.en)}` : ""}`;
function sidePlayer() {
  if (!MUSIC.length) return "";
  return mod("音乐盒", "note", `
    <div class="player" id="player">
      <div class="lcd"><div class="mq"><span id="mq">${pieceName(MUSIC[0], 0)}</span></div><span class="t2">00:00 · 默认静音</span>
        <div class="vu" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>
      <div class="ctl"><button type="button" class="orb" id="play" aria-label="播放">${icon("play")}</button><button type="button" class="orb small" id="next" aria-label="下一首" title="下一首">${icon("next")}</button><span class="hint">${"零一两三四五六七八九十"[MUSIC.length] || MUSIC.length}首原创曲，轮流播放<br>点击播放，再点一次停止</span></div>
    </div>`, "g");
}
function sideCats() {
  const counts = {};
  news.forEach((n) => { counts[n.tag] = (counts[n.tag] || 0) + 1; });
  const tags = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  return mod("日志分类", "folder", `<ul class="cats">
    <li data-tag="" id="cat-all">${icon("folder")}<a href="#" data-tag="">全部日志</a><span class="n">(${news.length})</span></li>
    ${tags.map((t) => `<li data-tag="${E(t)}" id="cat-${E(t)}">${icon(TAG_ICON[t] || "doc")}<a href="#" data-tag="${E(t)}">${E(TAG_ZH[t] || t)}</a><span class="n">(${counts[t]})</span></li>`).join("")}
    <li>${icon("doc")}<a href="#pubs">论文列表</a><span class="n">(${pubs.length})</span></li>
    <li>${icon("talk")}<a href="#seminar">讲座</a><span class="n">(${talks.length})</span></li>
    <li>${icon("globe")}<a href="#o-notes">笔记</a><span class="n">(${(C.notes || []).length})</span></li>
  </ul>`);
}
function sideCloud() {
  const w = [], add = (t, c, h, tag) => { if (t) w.push({ t, c, h, tag }); };
  C.research.lines.forEach((l) => add(l.title, l.papers.length || 1, "#r-" + l.id));
  const venues = {};
  pubs.forEach((p) => { if (p.venue) venues[p.venue] = (venues[p.venue] || 0) + 1; });
  Object.entries(venues).forEach(([t, c]) => add(t, c, "#pubs"));
  const tags = {};
  news.forEach((n) => { tags[n.tag] = (tags[n.tag] || 0) + 1; });
  Object.entries(tags).forEach(([t, c]) => add(TAG_ZH[t] || t, c, "#", t));
  (C.notes || []).forEach((n) => (n.tags || []).forEach((t) => add(t, 1, n.url)));
  add(series.short, talks.length, "#seminar");
  const max = Math.max(2, ...w.map((x) => x.c));
  w.sort((a, b) => a.t.toLowerCase().localeCompare(b.t.toLowerCase()));
  return mod("标签云", "tag", `<div class="cloud">${w.map((x) => {
    const k = Math.log(x.c) / Math.log(max), size = (11 + 10 * k).toFixed(1), cls = "t" + (1 + Math.min(3, Math.floor(k * 4)));
    return `<a class="${cls}" style="font-size:${size}px" href="${E(x.h)}"${x.tag ? ` data-tag="${E(x.tag)}"` : ""} title="${x.c}">${E(x.t)}</a>`;
  }).join(" ")}</div>`, "g");
}
function sideArchive() {
  // by month, over news, papers and talks
  const months = new Map();
  const put = (iso, kind, item) => { const k = iso.slice(0, 7); if (!months.has(k)) months.set(k, []); months.get(k).push({ kind, item }); };
  news.forEach((x) => put(x.date, "news", x));
  pubs.forEach((x) => put(x.date, "pub", x));
  talks.forEach((x) => put(x.date, "talk", x));
  const years = new Map();
  [...months.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1)).forEach(([ym, items]) => {
    const y = ym.slice(0, 4); if (!years.has(y)) years.set(y, []); years.get(y).push({ ym, items });
  });
  const item = (x) => {
    if (x.kind === "news") return `<a class="it" href="#${newsId(news.indexOf(x.item))}">${E(text(x.item.text_html).slice(0, 34))}…</a>`;
    if (x.kind === "pub") return `<a class="it" href="#p-${E(x.item.id)}">${E(x.item.title)}</a>`;
    return `<a class="it" href="#t-${x.item.no}">${E(series.short)} ${x.item.no} · ${E(x.item.title)}</a>`;
  };
  let first = true;
  const h = [...years.entries()].map(([y, ms]) => {
    const n = ms.reduce((s, m) => s + m.items.length, 0);
    const li = `<li class="${first ? "open" : ""}"><span class="yr" role="button" tabindex="0" aria-expanded="${first}">${y} 年 <span class="n">(${n})</span></span><ul>${ms.map((m) =>
      `<li><span class="mo" role="button" tabindex="0" aria-expanded="false">${Number(m.ym.slice(5))} 月 <span class="n">(${m.items.length})</span></span><ul>${m.items.map(item).join("")}</ul></li>`).join("")}</ul></li>`;
    first = false;
    return li;
  }).join("");
  return mod("文章存档", "cal", `<ul class="tree" id="tree">${h}</ul>`);
}
function sideLatest() {
  return mod("最新论文", "doc", `<ul class="latest">${pubs.slice(0, 5).map((p) => `<li>${icon("doc")}<a href="#p-${E(p.id)}">${E(p.title)}</a><span class="v">${p.venue_html}</span></li>`).join("")}</ul>`);
}
function sideAlbum() {
  return mod("相册 · 讲座海报", "img", `<div class="album">${posterTalks.map((t) =>
    `<a href="${E(t.poster)}" data-lb="posters" data-title="${E(series.short)} ${t.no} · ${E(t.title)}" data-cap="${E(t.speaker)}${t.speaker_zh ? " " + E(t.speaker_zh) : ""} · ${date(t.date, "en")}"><img src="${E(t.poster_thumb || t.poster)}" alt="${E(series.short)} ${t.no}" loading="lazy"></a>`).join("")}</div>`,
    "o", `<small>${posterTalks.length} 张</small>`);
}
// the friends' sites of links.json, each with the address it leads to
const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };
function sideLinks() {
  return LINKS.length ? mod("友情链接", "link", `<ul class="links">${LINKS.map((l) =>
    `<li>${icon("link")}<a href="${E(l.url)}">${E(l.name)}</a><span class="aff">${E(host(l.url))}</span></li>`).join("")}</ul>`) : "";
}
const feedLink = () => C.footer.find((l) => /feed/.test(l.url));
function sideSubscribe() {
  const feed = feedLink(), newsLink = C.footer.find((l) => /news/.test(l.url));
  return !feed ? "" : mod("订阅", "rss", `
    <p class="sub-row"><a class="rss-chip" href="${E(feed.url)}">${icon("rss")}RSS</a><a href="${E(feed.url)}">${E(feed.title)}</a></p>
    ${newsLink ? `<p class="sub-row">${icon("doc")}<a href="${E(newsLink.url)}">${E(newsLink.title)}</a></p>` : ""}
    <div class="badges"><a class="b88 rss" href="${E(feed.url)}"><b>RSS</b><i>Atom</i></a></div>`, "o");
}
function sideCounter(n) {
  return mod("访问统计", "chart", `
    <div class="counter" aria-label="${n}">${digits(n, 6).split("").map((d) => `<span>${d}</span>`).join("")}</div>
    <p class="counter-cap">这是本浏览器第 ${n} 次打开本页<br><span class="muted">（只在本机计数）</span></p>`);
}
const badges = () => `<div class="badges">
    <span class="b88 web2">Web 2.0<small>BETA</small></span>
    <span class="b88 css"><b>XHTML</b><i>1.0</i></span>
    <span class="b88 xhtml"><b>♪ MP3</b>原创音乐</span>
    <span class="b88 res"><b>1024×768</b>最佳分辨率</span>
    <span class="b88 utf">UTF-8</span>
    <a class="b88 rss" href="${E((feedLink() || {}).url || "#")}"><b>RSS</b><i>Atom</i></a>
  </div>`;

// ------------------------------------------------------------------ the time machine
// One bubble in the sky of the banner holds the telephone booth of the site's footer (index.html,
// .egg): a click on it flies the booth on to the site as a product of another year, or forward to
// the present site. The stops are the site's list (content.json `eras`) and the flight is the
// site's own module, so every year travels the same way. Without the list or without JavaScript
// the link leads to /time/, the timetable of all years.
function timeMachine() {
  wireTimeMachine($("#tm"), 2007, { stops: C.eras || [] });   // the same wiring as the other years (core.js)
}

// ------------------------------------------------------------------ footer
function footer() {
  const host = C.url.replace(/^https?:\/\//, "");
  return `<div class="foot-in">
    <div>
      <h4>${E(C.site.title)}<span>${E(C.site.title_zh)}</span></h4>
      <div>${E(g.address)}</div>
      <div><a href="mailto:${E(g.email)}">${E(g.email)}</a></div>
      <div>${C.footer.map((l) => `<a href="${E(l.url)}">${E(l.title)}</a>`).join(" · ")}${C.site.cv ? ` · <a href="${E(C.site.cv)}">CV</a>` : ""} · <a href="/">${E(host)}</a></div>
    </div>
    ${badges()}
  </div>
  <p class="foot-note">最佳浏览分辨率 1024×768 · 本页是 <a href="/">${E(host)}</a> 的复古版式实验，内容每次打开时从主页读取，与主页同步</p>`;
}

// ------------------------------------------------------------------ render
function render() {
  document.title = `${C.site.title} · ${C.site.title_zh} — 博客`;
  $("#logo").textContent = C.site.title;
  $("#brand-zh").textContent = C.site.title_zh;
  $("#tagline").textContent = C.site.tagline;
  $("#today").textContent = "今天是 " + date(today, "zhw");
  const feed = feedLink();
  if (feed) $("#nav-rss").href = feed.url;

  $("#main").innerHTML = gadget() + homePost() + researchPost() + joinPost()
    + sectionHead("最新日志", "doc") + `<div id="feed"></div>`
    + sectionHead("页面", "folder") + pubsPost() + seminarPost() + peoplePost() + othersPost();
  $("#side").innerHTML = sideAbout() + sidePlayer() + mod("日历", "cal", `<div id="cal"></div>`) + sideCats() + sideCloud()
    + sideArchive() + sideLatest() + sideAlbum() + sideLinks() + sideSubscribe() + sideCounter(counter("aero"));
  $("#foot").innerHTML = footer();
  timeMachine();
  const items = homeNews(3).map((x) => `<span class="d">${date(x.date, "zh")}</span>${x.text_html}`);
  if (g.recruiting) items.unshift(`<a href="#join"><b>${E(g.recruiting)}</b></a>`);
  const run = items.join('<span class="dot">◆</span>') + '<span class="gap"></span>';
  $("#ticker").innerHTML = `<span class="cap mini orange">公告</span><div class="tk"><span>${run}<span aria-hidden="true">${run}</span></span></div>`;
  renderFeed();
  if (ALL) { const L = $("#publist"); if (L) L.classList.add("open"); }

  const marks = {};
  const mark = (iso, s) => { (marks[iso] = marks[iso] || []).push(s); };
  news.forEach((x) => mark(x.date, text(x.text_html).slice(0, 80)));
  pubs.forEach((x) => mark(x.date, x.title));
  talks.forEach((x) => mark(x.date, `${series.short} ${x.no}: ${x.title}`));
  calendar($("#cal"), { marks, href: (iso) => "#" + (anchorOf[iso] || "top") });
  figure($("#hero-stage"), "machines", { fallback: `<p style="padding:120px 20px;text-align:center;color:#4a6075">${E(C.site.headline)}</p>` });
}

// ------------------------------------------------------------------ behaviour
function go(hash, smooth) {
  if (!hash || hash === "#") return;
  let m;
  if ((m = /^#n-(\d+)$/.exec(hash))) { tagFilter = ""; feedPage = Math.floor(Number(m[1]) / PER); renderFeed(); }
  if (/^#p-/.test(hash)) { const L = $("#publist"); if (L) L.classList.add("open"); const b = $("#pubs-more"); if (b) b.parentNode.remove(); }
  if ((m = /^#t-(\d+)$/.exec(hash))) { const d = document.getElementById("td-" + m[1]); if (d) d.hidden = false; }
  const el = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (!el) return;
  el.scrollIntoView({ block: "start", behavior: smooth && !reduced ? "smooth" : "auto" });
  const target = el.closest(".post") || el;
  if (el.classList.contains("post") || /^#(n|p)-/.test(hash)) { target.classList.remove("flash"); void target.offsetWidth; target.classList.add("flash"); }
}

function wire() {
  document.addEventListener("keydown", (e) => {               // Enter or space on a year or month of the archive
    const yr = (e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest(".tree .yr, .tree .mo");
    if (yr) { e.preventDefault(); yr.click(); }
  });
  document.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const t = e.target;
    const tag = t.closest("[data-tag]");
    if (tag && tag.tagName === "A") {
      e.preventDefault(); tagFilter = tag.dataset.tag; feedPage = 0; renderFeed();
      $("#feed").previousElementSibling.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
      return;
    }
    const pg = t.closest("[data-page]");
    if (pg) { e.preventDefault(); feedPage = Number(pg.dataset.page); renderFeed(); $("#feed").previousElementSibling.scrollIntoView(); return; }
    const bib = t.closest("[data-bib]");
    if (bib) { const pre = document.getElementById("bib-" + bib.dataset.bib); pre.hidden = !pre.hidden; bib.setAttribute("aria-expanded", String(!pre.hidden)); return; }
    const abs = t.closest("[data-abs]");
    if (abs) { e.preventDefault(); const d = $("#abs-latest"); d.hidden = !d.hidden; abs.textContent = d.hidden ? "阅读全文 »" : "收起 «"; return; }
    if (t.closest("#pubs-more")) { $("#publist").classList.add("open"); t.closest(".expand").remove(); return; }
    const row = t.closest("tr.row");
    if (row && !t.closest("a")) { const d = document.getElementById("td-" + row.dataset.no); d.hidden = !d.hidden; return; }
    // a talk's title opens its details, and closes them when they are open (also from the keyboard)
    if (row && t.closest("a") && t.closest("a").getAttribute("href") === "#t-" + row.dataset.no) {
      const d = document.getElementById("td-" + row.dataset.no);
      if (d && !d.hidden) { e.preventDefault(); d.hidden = true; return; }
    }
    const yr = t.closest(".tree .yr, .tree .mo");
    if (yr) { yr.setAttribute("aria-expanded", String(yr.parentNode.classList.toggle("open"))); return; }
    if (t.closest("[data-fav]")) { e.preventDefault(); const tip = $("#fav-tip"); tip.classList.remove("at-search"); tip.textContent = t.closest("[data-fav]").dataset.fav === "home" ? "请在浏览器的设置里把本页设为首页" : "请按 Ctrl+D（或 ⌘+D）收藏本页"; tip.hidden = false; clearTimeout(tip._t); tip._t = setTimeout(() => { tip.hidden = true; }, 3200); return; }
    const nv = t.closest(".capnav .cap");
    if (nv) { $$(".capnav .cap").forEach((a) => a.classList.toggle("on", a === nv)); }
    const a = t.closest('a[href^="#"]');
    if (a && a.getAttribute("href").length > 1 && !a.dataset.lb) {
      e.preventDefault(); history.pushState(null, "", a.getAttribute("href")); go(a.getAttribute("href"), true);
    }
  });
  addEventListener("hashchange", () => go(location.hash, true));
  const low = (...parts) => parts.map((x) => text(String(x || ""))).join(" ").toLowerCase();
  const places = [
    ...C.research.lines.map((l) => ["#r-" + l.id, low(l.title, l.question, l.text_html)]),
    ...pubs.map((p) => ["#p-" + p.id, low(p.title, p.authors_html, p.venue_html, p.summary_html)]),
    ...talks.map((t) => ["#t-" + t.no, low(t.title, t.title_zh, t.speaker, t.speaker_zh, t.affiliation, t.abstract_html)]),
    ...news.map((n, i) => ["#" + newsId(i), low(n.text_html, n.text_zh_html)]),
  ];
  let asked = "", at = -1;
  const say = (msg) => { const tip = $("#fav-tip"); tip.classList.add("at-search"); tip.textContent = msg; tip.hidden = false; clearTimeout(tip._t); tip._t = setTimeout(() => { tip.hidden = true; }, 3200); };
  $("#search").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#q").value.trim().toLowerCase();
    if (!q) return;
    const found = places.filter(([, s]) => s.includes(q));
    if (!found.length) { say(`没有找到“${$("#q").value.trim()}”`); return; }
    at = q === asked ? (at + 1) % found.length : 0;
    asked = q;
    history.pushState(null, "", found[at][0]);
    go(found[at][0], true);
    if (found.length > 1) say(`第 ${at + 1} 处，共 ${found.length} 处（再按一次搜索看下一处）`);
  });
}

// the music box: silent until clicked
function wirePlayer() {
  const btn = $("#play");
  if (!btn) return;
  const box = $("#player"), bars = $$("#player .vu i"), clock = $("#player .t2"), name = $("#mq");
  const mmss = (t) => `${pad(Math.floor(t / 60))}:${pad(Math.floor(t % 60))}`;
  const m = jukebox(MUSIC, { base: "music/" });
  let raf = 0;
  const tick = () => {
    const L = m.levels(bars.length), t = m.time();
    bars.forEach((b, k) => { b.style.height = (3 + L[k] * 26).toFixed(1) + "px"; });
    clock.textContent = `${mmss(t.at)} / ${mmss(t.of)} · 正在播放`;
    raf = requestAnimationFrame(tick);
  };
  m.onchange = () => {
    name.innerHTML = pieceName(m.piece, m.index);
    box.classList.toggle("playing", m.playing);
    btn.innerHTML = icon(m.playing ? "pause" : "play");
    btn.setAttribute("aria-label", m.playing ? "停止" : "播放");
    cancelAnimationFrame(raf);
    if (m.playing) tick();
    else { bars.forEach((b) => { b.style.height = "3px"; }); clock.textContent = `${mmss(m.time().at)} · 已停止`; }
  };
  btn.addEventListener("click", () => m.toggle());
  $("#next").addEventListener("click", () => m.next());
}

// Web 2.0 lightbox for every picture with data-lb
function lightbox() {
  const box = document.createElement("div");
  box.className = "lb"; box.hidden = true;
  box.innerHTML = `<div class="lb-frame" role="dialog" aria-modal="true"><img alt=""><div class="lb-cap"><b></b><p class="c"></p><p class="d"></p><span class="lb-n"></span></div>
    <button type="button" class="lb-x" aria-label="关闭">×</button><button type="button" class="lb-prev" aria-label="上一张">‹</button><button type="button" class="lb-next" aria-label="下一张">›</button></div>`;
  document.body.appendChild(box);
  let group = [], k = 0;
  const show = () => {
    const a = group[k];
    $("img", box).src = a.getAttribute("href");
    $("img", box).alt = ($("img", a) || {}).alt || "";
    $(".lb-cap b", box).textContent = a.dataset.title || "";
    $(".lb-cap .c", box).textContent = a.dataset.cap || "";
    $(".lb-cap .d", box).textContent = [a.dataset.desc, a.dataset.made].filter(Boolean).join(" ");
    $(".lb-n", box).textContent = group.length > 1 ? `第 ${k + 1} 张 / 共 ${group.length} 张` : "";
    $(".lb-prev", box).hidden = $(".lb-next", box).hidden = group.length < 2;
  };
  let opener = null;
  const close = () => { if (box.hidden) return; box.hidden = true; $("img", box).src = ""; if (opener) opener.focus({ preventScroll: true }); };
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-lb]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    group = $$(`a[data-lb="${a.dataset.lb}"]`); k = group.indexOf(a);
    opener = a;
    show(); box.hidden = false;
    $(".lb-x", box).focus({ preventScroll: true });
  });
  addEventListener("hashchange", close);
  box.addEventListener("click", (e) => {
    if (e.target === box || e.target.closest(".lb-x")) close();
    else if (e.target.closest(".lb-prev")) { k = (k - 1 + group.length) % group.length; show(); }
    else if (e.target.closest(".lb-next")) { k = (k + 1) % group.length; show(); }
  });
  addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Tab") {                            // the keyboard stays in the viewer
      const keys = $$("button", box).filter((b) => !b.hidden), i = keys.indexOf(document.activeElement);
      e.preventDefault();
      keys[(i + (e.shiftKey ? -1 : 1) + keys.length) % keys.length].focus();
      return;
    }
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") { k = (k - 1 + group.length) % group.length; show(); }
    if (e.key === "ArrowRight") { k = (k + 1) % group.length; show(); }
  });
}

// bubbles rising slowly in the margins
function margins() {
  const sky = $("#sky");
  const place = () => {
    const W = innerWidth, side = Math.max(0, (W - 980) / 2);
    sky.innerHTML = "";
    if (side < 40) return;
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 18; i++) {
      const b = document.createElement("span");
      const size = 10 + Math.round(rnd() * rnd() * 70), right = i % 2 === 1;
      const x = right ? W - side + 10 + rnd() * (side - size - 20) : 10 + rnd() * (side - size - 20);
      b.className = "bb";
      b.style.cssText = `left:${x.toFixed(0)}px;width:${size}px;height:${size}px;--t:${(38 + rnd() * 40).toFixed(1)}s;--d:${(-rnd() * 70).toFixed(1)}s;--sway:${((rnd() - 0.5) * 60).toFixed(0)}px`;
      if (reduced) b.style.bottom = (rnd() * 90).toFixed(0) + "vh";
      sky.appendChild(b);
    }
  };
  place();
  let t = 0;
  addEventListener("resize", () => { clearTimeout(t); t = setTimeout(place, 200); });
}

// keep the capsule of the section on screen lit
function navSpy() {
  if (!("IntersectionObserver" in window)) return;
  const map = { home: "#top", research: "#research", pubs: "#pubs", seminar: "#seminar", people: "#people", join: "#join", others: "#others" };
  const io = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (!en.isIntersecting) return;
      const h = map[en.target.id];
      $$(".capnav .cap").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === h));
    });
  }, { rootMargin: "-30% 0px -60% 0px" });
  Object.keys(map).forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
}

try {
  render();
} catch (e) {
  $("#main").innerHTML = `<article class="post"><div class="post-b"><p>内容没有载入（${E(e.message)}）。</p><p><a href="/">回到主页</a></p></div></article>`;
  throw e;
}
wire();
wirePlayer();
lightbox();
margins();
navSpy();
if (location.hash) setTimeout(() => go(location.hash), 50);
