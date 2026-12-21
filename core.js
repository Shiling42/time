// core.js: what every year of /time/ shares.
//
// A year is one folder (1993/, 1997/, 2012/): a page, a stylesheet and a script that lay the site
// out as a product of that year. A year holds none of the site's content. Each visit reads the
// site's /content.json, which GitHub Pages rebuilds with every push to the site, so every year
// says what the site says, word for word. This file reads that content once and turns it into
// one model, the same for every year: sections, and in each section its entries. A year's script
// then holds only its furniture: layout, labels, gadgets.
//
//   import { load, inner, date, esc, ... } from "../core.js";
//   const M = await load();          // the model (below); rejects if the content cannot be read
//
// M.sections   home, research, news, pubs, seminar, people, join, others; each
//              { id, title (the site's word), zh (a Chinese label), url (the site's page for it),
//                lede_html, entries, groups: [{ id, title, entries }], outro_html, ... }
// M.entries    every entry;  M.byId[id]  one entry;  M.section(id)  one section
// M.feed       the dated entries (news, papers, talks), newest first
// M.gallery    the pictures of the gallery;  M.friends  the friends' links
// M.contact    name, address, e-mail and the site's footer links
// M.stops      the stops of the time machine (the site's list of years)
// M.C          the content as the site publishes it (content.json), for anything else
//
// An entry: { id, kind, section, date, title, title_zh, url, by_html, meta_html, lead_html,
//             body_html, image, thumb, image_alt, links: [{ label, url }], flags: {}, raw }
//   id         unique on the page, fit for an element id and a hash: about, r-constraints, n-3,
//              p-<paper id>, t-41, pi, j-phd, o-explainers-0
//   kind       about | line | next | news | paper | talk | person | opening | other
//   title      plain text (escape it); the *_html fields are HTML, already safe
//   by_html    who: a paper's authors, a talk's speaker, a person's role
//   meta_html  where and when: a paper's venue line, a talk's number, day and time
//   lead_html  the short version: a paper's summary, a research line's question
//   body_html  the rest, in paragraphs: a talk's abstract, a person's story
//   raw        the object of content.json that the entry was made from
// inner(e) writes all of an entry's fields as HTML in the site's order, with a class on each
// part (.e-by, .e-meta, .e-lead, .e-img, .e-body, .e-links, ...), so that a year which uses it
// shows everything and only has to style it.
//
// Rule for every year: with ?all in the address (ALL), the page holds every section and every
// entry in full, on one page. dev/check.mjs opens each year that way and fails if a text of
// content.json is missing from it.

export const reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
export const ALL = new URLSearchParams(location.search).has("all");

// ------------------------------------------------------------------ text
export const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// the plain text of an HTML snippet (for attributes, titles, search)
export const text = (html) => {
  const d = document.createElement("div");
  d.innerHTML = html || "";
  return (d.textContent || "").replace(/\s+/g, " ").trim();
};
// the first n characters of a plain text, cut at a word
export const cut = (s, n = 72) => {
  s = String(s || "");
  if (s.length <= n) return s;
  const t = s.slice(0, n), at = t.lastIndexOf(" ");
  return (at > n * 0.6 ? t.slice(0, at) : t).replace(/[\s,;:.，。；：]+$/, "") + "…";
};

// ------------------------------------------------------------------ dates
export const pad = (n, w = 2) => String(n).padStart(w, "0");
export const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const MONTHS_LONG = "January February March April May June July August September October November December".split(" ");
const DAYS_LONG = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
const WEEK = "日一二三四五六";
const now = new Date();
// today as YYYY-MM-DD in the visitor's time zone, as the site's assets/js/modules/dated.js has it
export const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
export const thisYear = now.getFullYear();
// text that is true only until a day (content.json gives the day): shown before it, gone on it
export const until = (day, s) => (!day || today < day ? s : "");

const parse = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number); return { y, m, d, dt: new Date(y, m - 1, d) }; };
// date("2026-12-02")          2026-12-02        "zh"   2026年12月2日      "zhw"  2026年12月2日 星期三
//                    "en"     2 Dec 2026        "long" Wednesday 2 December 2026 (as the site writes a talk's day)
//                    "dot"    2026.12.02        "md"   12-02              "zhmd" 12月2日
//                    "MON"    DEC               "day"  2                  "year" 2026
export function date(iso, style) {
  if (!iso) return "";
  const { y, m, d, dt } = parse(iso);
  switch (style) {
    case "zh": return `${y}年${m}月${d}日`;
    case "zhw": return `${y}年${m}月${d}日 星期${WEEK[dt.getDay()]}`;
    case "zhmd": return `${m}月${d}日`;
    case "en": return `${d} ${MONTHS[m - 1]} ${y}`;
    case "long": return `${DAYS_LONG[dt.getDay()]} ${d} ${MONTHS_LONG[m - 1]} ${y}`;
    case "dot": return `${y}.${pad(m)}.${pad(d)}`;
    case "md": return `${pad(m)}-${pad(d)}`;
    case "MON": return MONTHS[m - 1].toUpperCase();
    case "day": return String(d);
    case "year": return String(y);
    default: return `${y}-${pad(m)}-${pad(d)}`;
  }
}

// ------------------------------------------------------------------ the site's own wording
// The few English sentences and labels that the site's templates compose from its data: the same
// words, composed the same way (the template is named on each line). Everything else that a
// year types is its own furniture.
export const T = {
  ledBy: (name) => `Led by ${esc(name)}`,                                                  // modules/hero.html
  from: (g) => `From ${esc(g.starts)}`,                                                    // modules/hero.html
  positionNote: (g) => `(from ${esc(g.starts)})`,                                          // modules/people.html
  joinStarts: (g) => `The group starts in the ${esc(g.department)} at ${esc(g.institution)} in ${esc(g.starts)}.`,   // modules/join.html
  joinStartsZh: (g) => `课题组将于${esc(g.starts_zh)}在${esc(g.institution_zh)}成立。`,       // modules/join.html
  apply: (m) => `Write to <a href="mailto:${esc(m)}">${esc(m)}</a> with a CV and a few lines on what you would like to work on.`,   // modules/join.html
  applyZh: (m) => `请将简历发送至 <a href="mailto:${esc(m)}">${esc(m)}</a>，并用几句话介绍你想研究的问题。`,                          // modules/join.html
  seminarLede: (s) => `${esc(s.short)}, short for ${esc(s.name)}${s.name_zh ? ` (<span class="zh" lang="zh-CN">${esc(s.name_zh)}</span>)` : ""}, has run ${esc(s.tagline)} since ${s.first_year}.`,   // _pages/seminars.html
  research: "Research", selected: "Selected publications", allPubs: "All publications →", seminar: "Seminar",
  allTalks: "All talks →", nextTalk: "Next talk", leader: "Group leader", positions: "Positions", members: "Members", alumni: "Alumni",
  look: "We look for", howToApply: "How to apply", zh: "中文", soon: "opening soon", inEnglish: "in English",
  where: "Where", host: "Host", joint: "Joint with", recording: "Recording", watch: "Watch the recording",   // modules/seminar.html
  references: "References", speaker: "Speaker", press: "Press",
};
// news categories, in Chinese (furniture: the site does not show its tags)
export const TAG_ZH = { paper: "论文", award: "获奖", group: "课题组", talk: "报告", event: "活动", position: "职位" };

// ------------------------------------------------------------------ the content
const json = (url) => fetch(url, { cache: "no-cache" }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`${url}: HTTP ${r.status}`))));

// Reads the site's content and the friends' links, and returns the model. The friends' links are
// one list for every year, kept at the top of this repository (/time/links.json).
export async function load() {
  const fetchText = (url) => fetch(url, { cache: "no-cache" }).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`${url}: HTTP ${r.status}`))));
  const [raw, friends] = await Promise.all([fetchText("/content.json"), json("/time/links.json").catch(() => [])]);
  const M = model(JSON.parse(raw), friends);
  M.bytes = new TextEncoder().encode(raw).length;   // the size of content.json as it came (1993 reports it)
  return M;
}

const P = (html, zh) => (html ? `<p${zh ? ' class="zh" lang="zh-CN"' : ""}>${html}</p>` : "");
const ZH = (s) => (s ? `<span class="zh" lang="zh-CN">${esc(s)}</span>` : "");
const host = (u) => { try { return new URL(u, location.href).hostname.replace(/^www\./, ""); } catch (e) { return ""; } };

export function model(C, friends = []) {
  const site = C.site, g = C.group, pi = C.people.pi, S = C.seminars.series;
  const pubs = C.publications, news = C.news, talks = C.seminars.sessions;        // newest first
  const pubById = Object.fromEntries(pubs.map((p) => [p.id, p]));
  const nav = (re) => C.nav.find((x) => re.test(x.url)) || { title: "", url: "/" };
  const foot = (re) => C.footer.find((x) => re.test(x.url)) || { title: "", url: "/" };

  const sections = [], entries = [];
  const section = (o) => { const s = { title: "", zh: "", url: "/", lede_html: "", outro_html: "", groups: [], entries: [], ...o }; sections.push(s); return s; };
  const entry = (sec, o) => {
    const e = { section: sec.id, kind: "", date: "", title: "", title_zh: "", url: "", by_html: "", meta_html: "", lead_html: "", body_html: "",
      image: "", thumb: "", image_alt: "", links: [], flags: {}, raw: null, ...o };
    sec.entries.push(e); entries.push(e);
    return e;
  };

  // ---- home: who we are
  const home = section({ id: "home", title: nav(/^\/$/).title || "Home", zh: "首页", url: "/" });
  const note = site.headline_note || {};
  const from = until(g.start_date, T.from(g));
  entry(home, {
    id: "about", kind: "about", title: site.headline, url: "/",
    note_html: (note.lines || []).map(esc).join(" "),                    // the site's note on the headline's last word
    note_word: note.word || "",
    lead_html: site.intro_html,
    tagline: site.tagline,
    // the facts under the headline, as the site's first screen has them
    facts: [T.ledBy(pi.name), `${esc(g.department)}, ${esc(g.institution)}`, from].filter(Boolean),
    leader_html: T.ledBy(pi.name), place_html: `${esc(g.department)}, ${esc(g.institution)}`, from_html: from,
    recruiting: g.recruiting || "",                                      // plain text; it leads to the join section
    raw: site,
  });

  // ---- research: the lines, then what comes next
  const R = C.research, rUrl = nav(/research/).url;
  const research = section({ id: "research", title: T.research, zh: "研究方向", url: rUrl, lede_html: P(R.intro_html) });
  // a line shows the picture of its newest selected paper (else of its newest paper)
  const picture = (l) => [...(l.selected || []), ...(l.papers || [])].map((id) => pubById[id]).find((p) => p && p.image);
  const lines = R.lines.map((l) => {
    const p = picture(l);
    return entry(research, {
      id: "r-" + l.id, kind: "line", title: l.title, url: `${rUrl}#${l.id}`,
      lead_html: esc(l.question), body_html: P(l.text_html),
      image: p ? p.image : "", thumb: p ? p.image : "", image_alt: p ? p.image_alt : "",
      figure: l.figure || "",                                            // the id of the line's live figure on the site
      papers: (l.papers || []).map((id) => "p-" + id),
      raw: l,
    });
  });
  const next = (R.next || []).map((x, k) => entry(research, { id: "r-next-" + k, kind: "next", title: x.title, body_html: P(esc(x.text)), raw: x }));
  research.groups = [{ id: "lines", title: "", entries: lines }, ...(next.length ? [{ id: "next", title: R.next_title || "", entries: next }] : [])];

  // ---- news
  const newsSec = section({ id: "news", title: foot(/news/).title || "News", zh: "新闻", url: foot(/news/).url });
  news.forEach((n, i) => {
    const ps = (n.pubs || []).map((id) => pubById[id]).filter(Boolean);
    entry(newsSec, {
      id: "n-" + i, kind: "news", date: n.date,
      // a news item has no title on the site: its paper's title, else the start of its text
      title: ps.length ? ps.map((p) => p.title).join(" & ") : cut(text(n.text_html)),
      body_html: P(n.text_html) + P(n.text_zh_html, true),
      tag: n.tag, tag_zh: TAG_ZH[n.tag] || n.tag,
      papers: ps.map((p) => "p-" + p.id),
      image: ps[0] ? ps[0].image || "" : "", thumb: ps[0] ? ps[0].image || "" : "", image_alt: ps[0] ? ps[0].image_alt || "" : "",
      flags: { pinned: !!n.pin, home: !!n.home },
      raw: n,
    });
  });

  // ---- publications
  const pUrl = nav(/publications/).url;
  const pubSec = section({ id: "pubs", title: nav(/publications/).title, zh: "论文", url: pUrl });
  pubs.forEach((p) => entry(pubSec, {
    id: "p-" + p.id, kind: "paper", date: p.date, title: p.title, url: p.url || `${pUrl}#${p.id}`,
    by_html: p.authors_html, meta_html: p.venue_html, lead_html: p.summary_html || "",
    image: p.image || "", thumb: p.image || "", image_alt: p.image_alt || "",
    links: p.links || [], press: p.press || [], bibtex: p.bibtex || "",
    themes: (p.themes || []).map((t) => "r-" + t), figure: p.interactive || "",
    venue: p.venue || "",
    flags: { selected: !!p.selected, preprint: p.status === "preprint" },
    raw: p,
  }));

  // ---- seminar: the series, then its talks
  const sUrl = nav(/seminars/).url;
  const upcoming = talks.filter((t) => t.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1))[0];
  const current = upcoming || talks.find((t) => t.date < today);            // the next talk, else the latest
  const sem = section({
    id: "seminar", title: nav(/seminars/).title || T.seminar, zh: "讲座", url: sUrl,
    lede_html: P(T.seminarLede(S)),
    about_html: P(S.description_html) + P(S.description_zh_html, true) + P(S.attend_html) + P(S.attend_zh_html, true),
    links: (S.links || []).map((l) => ({ label: l.label, text: l.text || l.label, url: l.url })),   // "label: text"
    series: S,
  });
  talks.forEach((t) => {
    const coming = t.date >= today;
    // the facts of a talk, as the site's pop-up lists them; its place only until its day
    const kv = [];
    if (coming && t.location_html) kv.push([T.where, t.location_html]);
    if (t.host) kv.push([T.host, esc(t.host)]);
    if (t.joint_html) kv.push([T.joint, t.joint_html]);
    if (t.recording) kv.push([T.recording, `<a href="${esc(t.recording)}">${T.watch}</a>`]);
    const refs = (t.references_html || []).length ? `<h4>${T.references}</h4><ol class="refs">${t.references_html.map((r) => `<li>${r}</li>`).join("")}</ol>` : "";
    const bio = t.bio_html ? `<h4>${T.speaker}</h4>${t.bio_html}` : "";
    entry(sem, {
      id: "t-" + t.no, kind: "talk", date: t.date, no: t.no, title: t.title,
      title_zh: t.title_zh && t.title_zh !== t.title ? t.title_zh : "",
      speaker: t.speaker, speaker_zh: t.speaker_zh || "", affiliation: t.affiliation || "", time: t.time || "",
      by_html: `<b>${esc(t.speaker)}</b>${t.speaker_zh ? " " + ZH(t.speaker_zh) : ""}${t.affiliation ? `<br><span class="aff">${esc(t.affiliation)}</span>` : ""}`,
      meta_html: `${esc(S.short)} ${esc(t.no)} · ${date(t.date, "long")}${t.time ? ` · ${esc(t.time)}` : ""}`,
      kv, kv_html: kv.length ? `<dl class="kv">${kv.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>` : "",
      abstract_html: t.abstract_html || "",
      body_html: (kv.length ? `<dl class="kv">${kv.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>` : "") + (t.abstract_html || "") + refs + bio,
      image: t.poster || "", thumb: t.poster_thumb || t.poster || "", image_alt: t.poster ? `Poster of ${S.short} ${t.no}` : "",
      links: t.recording ? [{ label: T.recording, url: t.recording }] : [],
      flags: { upcoming: coming, current: t === current, english: t.lang === "en" },
      raw: t,
    });
  });
  sem.current = current ? entries.find((e) => e.id === "t-" + current.no) : null;   // the next talk, else the latest
  sem.current_label = upcoming ? T.nextTalk : "";

  // ---- people: the leader, then the members
  const people = section({ id: "people", title: nav(/people/).title, zh: "成员", url: nav(/people/).url });
  const posNote = until(g.start_date, T.positionNote(g));
  const years = (x) => (x.until_start && today >= g.start_date ? x.years + g.start_date.slice(0, 4) : x.years);
  const piParts = [
    { id: "bio", zh: "简介", html: P(pi.bio_html) + P(pi.bio_zh_html, true) },
    { id: "questions", zh: "研究问题", html: P(pi.questions_html) + P(pi.questions_zh_html, true) },
    { id: "positions", zh: "经历", title: T.positions, html: `<ol class="positions">${(pi.positions || []).map((x) => `<li><b>${esc(years(x))}</b> ${esc(x.role)}<i>${esc(x.org)}</i></li>`).join("")}</ol>` },
  ];
  entry(people, {
    id: "pi", kind: "person", title: pi.name, title_zh: pi.name_zh || "", label: T.leader, url: nav(/people/).url,
    by_html: `${esc(pi.role)} · ${ZH(pi.role_zh)}`,
    meta_html: `${esc(pi.position)}${posNote ? " " + posNote : ""}<br>${ZH(pi.position_zh)}`,
    email: pi.email,
    image: pi.portrait || pi.photo || "", thumb: pi.photo || pi.portrait || "", image_alt: pi.name,
    lead_html: P(pi.bio_short_html) + P(pi.bio_short_zh_html, true),
    parts: piParts,
    body_html: piParts.map((x) => `<h4>${x.zh}</h4>${x.html}`).join(""),
    links: (pi.links || []).map((l) => ({ label: l.label, label_zh: l.label_zh || "", url: l.url })),
    flags: { leader: true },
    raw: pi,
  });
  const person = (m, k, kind) => entry(people, {
    id: (kind === "alumnus" ? "a-" : "m-") + k, kind: "person", title: m.name || "", title_zh: m.name_zh || "",
    by_html: esc(m.role || ""), image: m.photo || "", thumb: m.photo || "", image_alt: m.name || "",
    flags: { alumnus: kind === "alumnus" }, raw: m,
  });
  const members = (C.people.members || []).map((m, k) => person(m, k, "member"));
  const alumni = (C.people.alumni || []).map((m, k) => person(m, k, "alumnus"));
  people.note = members.length ? "" : C.people.members_note || "";          // the line shown while there are no members
  people.groups = [{ id: "leader", title: T.leader, entries: [entries.find((e) => e.id === "pi")] },
    { id: "members", title: T.members, entries: members, note: people.note },
    ...(alumni.length ? [{ id: "alumni", title: T.alumni, entries: alumni }] : [])];

  // ---- join
  const J = C.join;
  const when = (o, zh) => until(o.when_until, zh ? o.when_zh || o.when : o.when) || "";
  const starts = until(g.start_date, T.joinStarts(g)), startsZh = until(g.start_date, T.joinStartsZh(g));
  const join = section({
    id: "join", title: J.title, zh: "招生", url: nav(/join/).url,
    notice: g.recruiting || "",
    lede_html: P(`${starts ? starts + " " : ""}${esc(J.intro)}`),
  });
  (J.openings || []).forEach((o) => {
    const w = when(o), soon = o.status === "soon";
    entry(join, {
      id: "j-" + o.id, kind: "opening", title: o.title, title_zh: o.title_zh || "", url: `${nav(/join/).url}#${o.id}`,
      meta_html: [soon ? T.soon : "", esc(w)].filter(Boolean).join(" · "),
      lead_html: o.summary_html || "",
      body_html: o.looking_for_html ? P(`<b>${T.look}</b> ${o.looking_for_html}`) : "",
      flags: { soon },
      raw: o,
    });
  });
  const zhList = (J.openings || []).map((o) => { const w = when(o, true); return `<li><b>${esc(o.title_zh || o.title)}</b>${w ? ` <span class="when">${esc(w)}</span>` : ""}${o.status === "soon" ? "（即将开放）" : ""}</li>`; }).join("");
  join.apply_html = P(T.apply(g.email));
  join.zh_html = P(`${startsZh}${esc(J.intro_zh)}`, true) + (zhList ? `<ul class="zh" lang="zh-CN">${zhList}</ul>` : "") + P(T.applyZh(g.email), true);
  join.outro_html = `<h4>${T.howToApply}</h4>${join.apply_html}<div class="zhbox"><h4>${T.zh}</h4>${join.zh_html}</div>`;

  // ---- others: explainers, art and demos, notes, community, software
  const O = C.others;
  const others = section({ id: "others", title: nav(/others/).title, zh: "其他", url: nav(/others/).url, lede_html: P(esc(O.lede || "")) });
  others.groups = (O.sections || []).map((s) => ({
    id: s.id, title: s.title,
    entries: (s.items || []).map((it, k) => entry(others, {
      id: `o-${s.id}-${k}`, kind: "other", group: s.id, date: it.date || "", title: it.title, url: it.url || "",
      meta_html: [esc(it.kind || ""), it.date ? date(it.date) : ""].filter(Boolean).join(" · "),
      lead_html: it.desc_html || "",
      flags: { gallery: !!it.gallery },                                   // this item is the gallery: show M.gallery with it
      raw: it,
    })),
  }));

  const byId = Object.fromEntries(entries.map((e) => [e.id, e]));
  const feed = entries.filter((e) => e.date && (e.kind === "news" || e.kind === "paper" || e.kind === "talk"))
    .map((e, k) => ({ e, k })).sort((a, b) => (a.e.date < b.e.date ? 1 : a.e.date > b.e.date ? -1 : a.k - b.k)).map((x) => x.e);

  return {
    C, site, group: g, built: C.built || "",
    sections, entries, byId, feed,
    section: (id) => sections.find((s) => s.id === id),
    gallery: (C.gallery || []).map((a) => ({ id: "g-" + a.id, title: a.title, kind: a.kind || "", alt: a.alt || "", made: a.made || "", desc_html: a.desc_html || "", image: a.image, thumb: a.square || a.image, w: a.w, h: a.h })),
    notes: C.notes || [],
    friends: (friends || []).map((l) => ({ name: l.name, url: l.url, host: host(l.url) })),
    contact: {
      title: site.title, title_zh: site.title_zh, address: g.address, email: g.email, city: g.city || "",
      host: String(C.url || "").replace(/^https?:\/\//, ""),
      links: [...C.footer, ...(site.cv ? [{ title: "CV", url: site.cv }] : [])],   // the site's footer links
    },
    stops: C.eras || [],
  };
}

// ------------------------------------------------------------------ an entry, whole
// All of an entry as HTML, in the site's order. Options leave parts out when the year's own
// markup already shows them: { title: true } adds the title (linked to e.url) as a heading.
export function inner(e, { title = false, image = true, lead = true, body = true, links = true } = {}) {
  const h = [];
  if (title) h.push(`<h3 class="e-title">${e.url ? `<a href="${esc(e.url)}">${esc(e.title)}</a>` : esc(e.title)}${e.flags.english ? ` <span class="e-lang">· ${T.inEnglish}</span>` : ""}</h3>`);
  if (e.title_zh && e.kind !== "person") h.push(`<p class="e-zh zh" lang="zh-CN">${esc(e.title_zh)}</p>`);
  if (e.note_html) h.push(`<p class="e-note">${e.note_html}</p>`);
  if (e.by_html) h.push(`<p class="e-by">${e.by_html}</p>`);
  if (e.meta_html) h.push(`<p class="e-meta">${e.meta_html}</p>`);
  if (e.email) h.push(`<p class="e-mail"><a href="mailto:${esc(e.email)}">${esc(e.email)}</a></p>`);
  if (lead && e.lead_html) h.push(/^<p[ >]/.test(e.lead_html) ? `<div class="e-lead">${e.lead_html}</div>` : `<p class="e-lead">${e.lead_html}</p>`);
  if (e.facts && e.facts.length) h.push(`<ul class="e-facts">${e.facts.map((f) => `<li>${f}</li>`).join("")}</ul>`);
  if (e.recruiting) h.push(`<p class="e-recruit"><a href="#join">${esc(e.recruiting)}</a></p>`);
  if (image && e.image) h.push(`<a class="e-img" href="${esc(e.image)}"><img src="${esc(e.thumb || e.image)}" alt="${esc(e.image_alt)}" loading="lazy"></a>`);
  if (body && e.body_html) h.push(`<div class="e-body">${e.body_html}</div>`);
  if (links && e.links.length && e.kind !== "talk") h.push(`<p class="e-links">${e.links.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}${l.label_zh ? ` <span class="zh" lang="zh-CN">${esc(l.label_zh)}</span>` : ""}</a>`).join(" ")}</p>`);
  if (links && e.press && e.press.length) h.push(`<p class="e-press">${T.press}: ${e.press.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join(", ")}</p>`);
  if (links && e.bibtex) h.push(`<details class="e-bib"><summary>BibTeX</summary><pre>${esc(e.bibtex)}</pre></details>`);
  return h.join("\n");
}

// ------------------------------------------------------------------ this browser's own memory
// Counters and marks of the period (a visit counter, a "like") are true only of this browser, and
// the page says so wherever it shows one: nothing is sent anywhere, and no total is made up.
export function counter(key) {
  try {
    const k = "time-visits-" + key;
    const n = (parseInt(localStorage.getItem(k) || "0", 10) || 0) + 1;
    localStorage.setItem(k, String(n));
    return n;
  } catch (e) { return 1; }
}
export const digits = (n, w = 6) => String(n).padStart(w, "0");
// when this browser last opened the page ("" the first time), for "new since your last visit"
export function lastVisit(key) {
  try {
    const k = "time-last-" + key, was = localStorage.getItem(k) || "";
    localStorage.setItem(k, new Date().toISOString());
    return was;
  } catch (e) { return ""; }
}
// a small store kept in this browser: memory("2012-likes").toggle("p-...")
export function memory(name) {
  const k = "time-" + name;
  let d = {};
  try { d = JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { d = {}; }
  const save = () => { try { localStorage.setItem(k, JSON.stringify(d)); } catch (e) { /* private mode */ } };
  return {
    get: (id, v) => (id in d ? d[id] : v),
    set: (id, v) => { d[id] = v; save(); },
    has: (id) => !!d[id],
    toggle: (id) => { d[id] = !d[id]; save(); return d[id]; },
    bump: (id) => { d[id] = (d[id] || 0) + 1; save(); return d[id]; },
  };
}

// ------------------------------------------------------------------ the site's live figure
// Mounts /assets/js/figures/<id>.js from the site itself (same origin under shilingliang.com), as
// the site's assets/js/modules/vibe.js does, so the figure is always the site's current one. The
// figure draws in ink on white: give its stage a white ground. The home figure is "machines".
export function figure(stage, id = "machines", { mode = "hero", options = {}, fallback = "" } = {}) {
  if (getComputedStyle(stage).position === "static") stage.style.position = "relative";
  return import(`/assets/js/figures/${id}.js`)
    .then((m) => m.default(stage, { figure: stage, host: stage, options, mode, reduced }))
    .catch((e) => { console.warn(`figure ${id}:`, e); stage.innerHTML = fallback; });
}

// The key to the marks after authors' names (the site's parts/authors.html), for the marks that
// some of the given authors' lines carry; "" when none does. The site's publications page gives the
// same key.
export function marks(lines, lang = "en") {
  const h = lines.join(" ");
  const has = [/mk-c/.test(h), /class="mk">\*/.test(h), /†/.test(h)];
  const said = lang === "zh" ? ["✉ 通讯作者", "* 同等贡献", "† 作者按姓氏字母排序"] : ["✉ corresponding author", "* equal contribution", "† authors in alphabetical order"];
  return said.filter((_, k) => has[k]).join(lang === "zh" ? "　" : "; ");
}

// ------------------------------------------------------------------ the time machine
// The telephone booth of the site's footer flies between the years. A link of a year's page
// becomes one: a click picks another stop (another year, or the present) and flies there, mostly
// along the main line (`thread`; the site's assets/js/modules/timemachine.js draws it). The
// stops are the site's list (content.json `eras`) and the flight is the site's own script, so
// every year travels the same way. Without that list, or without JavaScript, the link leads to
// the timetable of all years.
//   timeMachine(document.querySelector("#booth"), 1997, M)
export function timeMachine(link, here, M) {
  if (!link) return;
  if (!link.getAttribute("href")) link.setAttribute("href", "/time/");
  if (!M.stops.length) return;
  const stops = [...M.stops.map((s) => ({ year: s.year, url: s.url, sky: s.sky, thread: s.thread, hard: s.hard })), { year: thisYear, url: "/", sky: "#ffffff" }];
  link.dataset.stops = JSON.stringify(stops);
  link.dataset.here = String(here);
  import("/assets/js/modules/timemachine.js").then((m) => m.default(link)).catch((e) => console.warn("time machine:", e));
}

// How the reader came: { from, to } when the time machine has just set them down here (the site's
// modules/timemachine.js leaves this note as it leaves a page), otherwise null. A year plays its
// arrival (a connection dialog, a loading bar) only then, so that an ordinary visit starts at once.
// Call it once, early: it takes the note away.
export function arrival(here) {
  try {
    const a = JSON.parse(sessionStorage.getItem("tm-arrival") || "null");
    sessionStorage.removeItem("tm-arrival");
    return a && Number(a.to) === Number(here) && Date.now() - Number(a.at) < 20000 ? { from: Number(a.from), to: Number(a.to) } : null;
  } catch { return null; }
}
