// 2012: the site as a Chinese web forum of 2012 (research/2012-forum.md, section 12).
//
// In 2012 a group with news to share ran a forum in the default blue-grey style of the forum
// software of the day. This page is that forum, with the group's own account as its only member.
// The site's sections are its boards (版块), in two categories (分区); every entry of the site is
// a thread (主题) in its board, posted by that account; a paper's thread goes on with the news
// items that name it (its later floors, 楼). The pages are the software's three: the board index
// (forum.php), a board with its list of threads, and a thread with its posts, each post with the
// blue-grey panel of its author beside it. Two more come from the navigation bar: 导读 (the newest
// threads of all boards) and the search page.
//
// Every page is built once and shown by the address: #f-pubs (a board; #pubs too), #f-seminar-2
// (its second page), #f-news-award (its threads of one type), #t-41, #p-<paper>, #pi, #about (a
// thread), #n-0 (the thread and floor that hold a news item), #g-<picture> (the gallery thread),
// #guide, #search/<words>. Back works. With ?all every page shows, one after the other.
//
// Numbers are true: counts of the content (threads, posts, floors), or of this browser (how often
// it opened a thread, the one reader online, what is new since its last visit), and the page says
// so where it shows them. Texts that carry no date of their own (the group's introduction, the
// research lines, the leader, the openings) are dated with the day the content was published
// (content.json `built`), the date of the version shown. The software's pictures (its icons and
// buttons) are drawn again here in SVG.

import { load, esc, text, today, pad, ALL, reduced, memory, lastVisit, figure, timeMachine, arrival, marks } from "../core.js";

arrival(2012);                                   // takes the time machine's note away: this year plays no arrival
const views = document.querySelector("#views");
const crumbs = document.querySelector("#crumbs");
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// ------------------------------------------------------------------ dates, as the software wrote them
// Y-n-j without leading zeros (2026-6-8); within a week 昨天, 前天, N 天前, the date in the tooltip.
const ymd = (iso) => String(iso).slice(0, 10).split("-").map(Number);
const Ymd = (iso) => { const [y, m, d] = ymd(iso); return `${y}-${m}-${d}`; };
const dayno = (iso) => { const [y, m, d] = ymd(iso); return Date.UTC(y, m - 1, d) / 864e5; };
const TODAY = dayno(today);
function ago(iso) {
  const n = TODAY - dayno(iso), s = Ymd(iso);
  const t = n === 1 ? "昨天" : n === 2 ? "前天" : n >= 3 && n <= 7 ? `${n}&nbsp;天前` : "";
  return t ? `<span title="${s}">${t}</span>` : s;
}
// the time in Beijing, for the footer's "GMT+8" line
const gmt8 = () => { const t = new Date(Date.now() + 8 * 36e5); return `${t.getUTCFullYear()}-${t.getUTCMonth() + 1}-${t.getUTCDate()} ${pad(t.getUTCHours())}:${pad(t.getUTCMinutes())}`; };
const para = (h) => (!h ? "" : /^\s*<(p|ul|ol|div|dl|h\d|table|blockquote)[ >]/i.test(h) ? h : `<p>${h}</p>`);

// ------------------------------------------------------------------ the software's pictures, drawn again
// The style's images did not survive in the archive (research/2012-forum.md 11); these follow the
// two that did: small pictures with a 1px outline, grey utility arrows, a yellow reply bubble.
// Gradients live in one hidden <svg> at the top of the page, so that icons in hidden pages keep them.
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  <linearGradient id="g-b0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfefe"/><stop offset="1" stop-color="#dde6ee"/></linearGradient>
  <linearGradient id="g-b1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4faff"/><stop offset="1" stop-color="#b3d3f3"/></linearGradient>
  <linearGradient id="g-f0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#d8e2ec"/></linearGradient>
  <linearGradient id="g-f1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#f5c349"/></linearGradient>
  <linearGradient id="g-re" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff47b"/><stop offset=".45" stop-color="#ffd600"/><stop offset="1" stop-color="#ffb200"/></linearGradient>
  <linearGradient id="g-pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9eef3"/></linearGradient>
</defs></svg>`;
const svg = (w, h, body, cls = "") => `<svg${cls ? ` class="${cls}"` : ""} width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${body}</svg>`;
const I = {
  // a board: a speech balloon with lines of text, in colour when it has posts new to this browser
  board: (fresh) => svg(31, 29, `<path d="M5.5 2.5h20a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H13.5l-6.5 5.5v-5.5H5.5a3 3 0 0 1-3-3v-12a3 3 0 0 1 3-3z" fill="url(#g-b${fresh ? 1 : 0})" stroke="${fresh ? "#4a83bd" : "#a3b6c8"}"/>
    <path d="M8 8h15M8 12h15M8 16h9" stroke="${fresh ? "#5d95cd" : "#c3d0dc"}" stroke-width="2"/>${fresh ? '<circle cx="26" cy="5" r="3.5" fill="#f26c4f" stroke="#fff"/>' : ""}`),
  // a thread: a folder, yellow when it has posts new to this browser
  folder: (fresh) => svg(18, 16, `<path d="M1.5 2.5h5l1.5 1.5h8.5v10.5h-15z" fill="url(#g-f${fresh ? 1 : 0})" stroke="${fresh ? "#c38c1e" : "#91a8bd"}"/><path d="M2 5.5h14" stroke="#fff" stroke-opacity=".9"/>`),
  // a push-pin: 1 this board, 3 every board
  pin: (n) => {
    const [c, d] = n === 3 ? ["#e2452f", "#9b2a1b"] : n === 2 ? ["#4ea24a", "#2f6c2c"] : ["#3c88d8", "#235c98"];
    return svg(18, 16, `<path d="M3.5 14.5l4.2-4.2" stroke="#7a7a7a" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M5.8 8.2l3.9 3.9 1.1-1.1-.3-1.9 2.6-2.6 1 .1 1.1-1.1-4.7-4.7-1.1 1.1.1 1-2.6 2.6-1.9-.3z" fill="${c}" stroke="${d}" stroke-width=".9" stroke-linejoin="round"/>
      <path d="M10.4 2.6l2.9 2.9" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>`);
  },
  pic: svg(16, 12, `<rect x=".5" y=".5" width="15" height="11" fill="#dcedfb" stroke="#7896b3"/><path d="M1 11l4.5-5 3 3 2-2L15 11z" fill="#64a64b"/><circle cx="11.6" cy="3.8" r="1.6" fill="#f5b42a"/>`, "mk"),
  clip: svg(12, 14, `<path d="M8.5 4.5v5.3a2.5 2.5 0 0 1-5 0V3.4a1.7 1.7 0 0 1 3.4 0v6.2a.9.9 0 0 1-1.8 0V4.5" fill="none" stroke="#6f6f6f" stroke-width="1.1"/>`, "mk"),
  digest: svg(14, 15, `<path d="M3.6 8.2 1.6 14l2.5-1 1.5 2 1.4-5.4M10.4 8.2l2 5.8-2.5-1-1.5 2L7 9.6" fill="#e0452f"/><circle cx="7" cy="6" r="5" fill="#ffc21a" stroke="#d1870a"/><path d="M7 3.1l.9 1.8 2 .3-1.45 1.4.35 2L7 7.65l-1.8.95.35-2L4.1 5.2l2-.3z" fill="#fff7cc"/>`, "mk"),
  house: svg(16, 16, `<path d="M8 1.8 1.3 7.9h2.2v6.6h9V7.9h2.2z" fill="#fff" stroke="#6b8db0" stroke-linejoin="round"/><path d="M6.5 14.5v-4h3v4" fill="#dbe7f2" stroke="#6b8db0"/>`),
  sep: svg(8, 9, `<path d="M2.5 1.5l3 3-3 3" fill="none" stroke="#a0a0a0" stroke-width="1.4"/>`),
  fold: (open) => svg(12, 12, `<path d="M1 6h10${open ? "" : "M6 1v10"}" stroke="#999" stroke-width="2"/>`),
  person: (c, d) => svg(14, 15, `<circle cx="7" cy="4.5" r="3.2" fill="#ffe3c8" stroke="${d}"/><path d="M1.5 14.5c0-4 2.4-6 5.5-6s5.5 2 5.5 6z" fill="${c}" stroke="${d}"/>`),
  star: svg(12, 12, `<path d="M6 .9 7.5 4.1l3.5.4-2.6 2.4.7 3.5L6 8.7l-3.1 1.7.7-3.5L1 4.5l3.5-.4z" fill="#ffc623" stroke="#cf870b" stroke-width=".8" stroke-linejoin="round"/>`),
  moon: svg(12, 12, `<path d="M8.2 1.1a5.1 5.1 0 1 0 2.7 7.7A4.2 4.2 0 0 1 8.2 1.1z" fill="#ffd24a" stroke="#cf870b" stroke-width=".8"/>`),
  sun: svg(12, 12, `<path d="M6 .3v2M6 9.7v2M.3 6h2M9.7 6h2M2 2l1.4 1.4M8.6 8.6 10 10M2 10l1.4-1.4M8.6 3.4 10 2" stroke="#f08a00" stroke-width="1.2"/><circle cx="6" cy="6" r="2.8" fill="#ffb81c" stroke="#e07800" stroke-width=".8"/>`),
  prev: svg(14, 12, `<path d="M12.5 3.5h-6v-3L1 6l5.5 5.5v-3h6z" fill="#fff" stroke="#808080" shape-rendering="crispEdges"/>`),
  next: svg(14, 12, `<path d="M1.5 3.5h6v-3L13 6l-5.5 5.5v-3h-6z" fill="#fff" stroke="#808080" shape-rendering="crispEdges"/>`),
  print: svg(16, 14, `<g fill="#fff" stroke="#808080" shape-rendering="crispEdges"><path d="M4.5.5h7v4h-7z"/><path d="M1.5 4.5h13v6h-3v-2h-7v2h-3z"/><path d="M4.5 8.5h7v5h-7z"/></g><path d="M6 10.5h4M6 12h3" stroke="#aaa" shape-rendering="crispEdges"/>`),
  go: svg(16, 16, `<rect x=".5" y=".5" width="15" height="15" fill="#f3f7fa" stroke="#a6bdd2"/><path d="M6 4l4.5 4L6 12z" fill="#369"/>`),
  reply: svg(16, 15, `<path d="M3 .5h10A2.5 2.5 0 0 1 15.5 3v6.5A2.5 2.5 0 0 1 13 12h-1l1.6 2.5L9.4 12H3A2.5 2.5 0 0 1 .5 9.5V3A2.5 2.5 0 0 1 3 .5z" fill="url(#g-re)" stroke="#ff9d00"/><path d="M3 2h10" stroke="#fff" stroke-opacity=".55"/>`),
  pencil: svg(13, 13, `<path d="M2 11.2l.6-2.7 6.6-6.6 2.1 2.1-6.6 6.6z" fill="#fff"/><path d="M1.5 12h10" stroke="#fff" stroke-opacity=".7"/>`),
  bubble: svg(14, 13, `<path d="M2.5.5h9a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7l-3.5 3v-3h-1a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2z" fill="#fff" stroke="#3f6f9f"/>`),
  pdf: svg(16, 16, `<path d="M2.5.5h8l3 3v12h-11z" fill="url(#g-pf)" stroke="#9a9a9a"/><path d="M10.5.5v3h3" fill="#e5e5e5" stroke="#9a9a9a"/><rect x="1" y="8" width="11" height="5" fill="#d42b27"/><path d="M2.5 12V9h1.3a.8.8 0 0 1 0 1.6H2.5M5.4 12V9h.9a1.2 1.5 0 0 1 0 3zM8.6 12V9h1.9M8.6 10.5h1.5" fill="none" stroke="#fff" stroke-width=".85"/>`),
  info: svg(24, 24, `<circle cx="12" cy="12" r="11" fill="#3a8bd8" stroke="#2468a8"/><circle cx="12" cy="6.9" r="1.7" fill="#fff"/><path d="M12 10.2v8" stroke="#fff" stroke-width="3"/>`),
  ok: svg(16, 16, `<circle cx="8" cy="8" r="7.5" fill="#5bb04a"/><path d="M4.4 8.2l2.5 2.5 4.8-5" fill="none" stroke="#fff" stroke-width="1.8"/>`),
  noavatar: `<svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><rect width="120" height="120" fill="#eef2f5"/><circle cx="60" cy="47" r="21" fill="#c8d2db"/><path d="M19 120c0-27 18-41 41-41s41 14 41 41z" fill="#c8d2db"/></svg>`,
};
// the editor's buttons over the reply box
const ED = [
  ["文字加粗", `<text x="4" y="13" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="13" fill="#333">B</text>`],
  ["设置文字颜色", `<text x="3.5" y="10.5" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="11" fill="#333">A</text><rect x="2" y="12" width="12" height="3" fill="#e0452f"/>`],
  ["图片", `<rect x=".5" y="2.5" width="15" height="11" fill="#dcedfb" stroke="#7896b3"/><path d="M1 13l4.5-5 3 3 2-2L15 13z" fill="#64a64b"/><circle cx="11.6" cy="5.8" r="1.6" fill="#f5b42a"/>`],
  ["添加链接", `<path d="M6.8 9.2l2.4-2.4M5.6 7.6 3.9 9.3a2.1 2.1 0 0 0 3 3L8.6 10.6M10.4 8.4l1.7-1.7a2.1 2.1 0 0 0-3-3L7.4 5.4" fill="none" stroke="#3b6ea5" stroke-width="1.5"/>`],
  ["引用", `<path d="M2 12.5V9c0-3 1.6-4.8 4.4-5.5l.4 1.2C5.2 5.3 4.6 6.2 4.6 7.6h2.2v4.9zM9.2 12.5V9c0-3 1.6-4.8 4.4-5.5l.4 1.2c-1.6.6-2.2 1.5-2.2 2.9H14v4.9z" fill="#8a8a8a"/>`],
  ["代码", `<path d="M5.5 4 2 8l3.5 4M10.5 4 14 8l-3.5 4" fill="none" stroke="#555" stroke-width="1.5"/>`],
  ["表情", `<circle cx="8" cy="8" r="6.5" fill="#ffd84a" stroke="#d79a00"/><circle cx="5.8" cy="6.5" r="1" fill="#6b4a00"/><circle cx="10.2" cy="6.5" r="1" fill="#6b4a00"/><path d="M4.8 9.4c1.6 2 4.8 2 6.4 0" fill="none" stroke="#6b4a00" stroke-width="1.1"/>`],
];
// the groups of members, each with its colour in the list of who is online
const GROUPS = [["管理员", "#e2452f", "#a12c1b"], ["超级版主", "#f39a22", "#b4690b"], ["版主", "#58a53a", "#3a7322"], ["会员", "#4f8fd0", "#2c5f96"]];
const OFFLINE = I.person("#cfcfcf", "#929292");
// the forum's mark: the site's own sign (three states in a cycle, one step driven) beside its name
function logo(c) {
  return `<svg id="logo" width="300" height="64" viewBox="0 0 300 64" role="img" aria-label="${esc(c.title_zh)} ${esc(c.title)}">
    <defs><linearGradient id="lg-name" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a8fe0"/><stop offset="1" stop-color="#16589f"/></linearGradient></defs>
    <g transform="translate(3 5.5) scale(2.2)" stroke-linejoin="round">
      <path d="M12 4.25 19.75 18.25H4.25Z" fill="none" stroke="#2b7acd" stroke-width="1.55"/>
      <g fill="#fff" stroke="#1d5ea6" stroke-width="1.45"><rect x="10" y="2.25" width="4" height="4"/><rect x="17.75" y="16.25" width="4" height="4"/><rect x="2.25" y="16.25" width="4" height="4"/></g>
      <rect x="14.3" y="9.7" width="3.2" height="3.2" fill="#e2471b"/>
    </g>
    <text x="64" y="33" font-family="'Microsoft YaHei','Hiragino Sans GB','Heiti SC',SimHei,sans-serif" font-size="26" font-weight="700" fill="url(#lg-name)" letter-spacing="1.5">${esc(c.title_zh)}</text>
    <text x="65.5" y="53" font-family="Tahoma,Verdana,Arial,sans-serif" font-size="12" fill="#6f8fb1" letter-spacing="1.4">${esc(c.title)}</text>
  </svg>`;
}

// ------------------------------------------------------------------ the notice window and the prompt
// The software answered a guest's click on what needs an account with a small window; it also
// set copied addresses on the clipboard with a short prompt.
let fwin = null;
function notice(html) {
  closeNotice();
  const back = document.activeElement;
  const el = document.createElement("div");
  el.className = "fwin";
  el.setAttribute("role", "dialog");
  el.setAttribute("aria-modal", "true");
  el.setAttribute("aria-labelledby", "fwin_t");
  el.innerHTML = `<div class="flb"><em id="fwin_t">提示信息</em><button type="button" data-do="close" title="关闭">关闭</button></div>
    <div class="c">${I.info}<div>${html}</div></div><div class="o"><button type="button" class="pn pnc" data-do="close"><strong>确定</strong></button></div>`;
  document.body.append(el);
  fwin = { el, back };
  $(".o button", el).focus();
}
function closeNotice() {
  if (!fwin) return;
  const { el, back } = fwin;
  fwin = null;
  el.remove();
  if (back && back.focus) back.focus({ preventScroll: true });
}
let ntcTimer = 0;
function prompt(msg) {
  let el = $(".ntc");
  if (!el) { el = document.createElement("div"); el.className = "ntc"; el.setAttribute("role", "status"); document.body.append(el); }
  el.innerHTML = I.ok + esc(msg);
  clearTimeout(ntcTimer);
  ntcTimer = setTimeout(() => el.remove(), 1500);
}
const copy = (s) => (navigator.clipboard ? navigator.clipboard.writeText(s) : Promise.reject(new Error("no clipboard"))).catch(() => {
  const t = document.createElement("textarea"); t.value = s; document.body.append(t); t.select();
  try { document.execCommand("copy"); } catch (e) { /* nothing to copy with */ }
  t.remove();
});
const NOREG = "本论坛只有课题组自己的一个帐号，不开放注册与登录。";

// ------------------------------------------------------------------ the content
let M;
document.body.insertAdjacentHTML("afterbegin", DEFS);
document.addEventListener("submit", (ev) => ev.preventDefault());
try {
  M = await load();
} catch (e) {
  // the software's message page, in its own box, with a way back to the site
  crumbs.innerHTML = `<a href="/" class="nvhm" title="首页">${I.house}</a><em>${I.sep}</em><span>提示信息</span>`;
  document.querySelector("#logolink").innerHTML = logo({ title_zh: "", title: "" });
  views.innerHTML = `<div class="bm showmsg"><div class="bm_h"><h3>提示信息</h3></div><div class="bm_c">${I.info}<div><p>抱歉，论坛的内容暂时读取不到（${esc(e.message)}）。</p><p><a href="/">点击这里回到主页</a></p></div></div></div>`;
  document.title = "提示信息 - Powered by content.json";
  throw e;
}
const c = M.contact, pi = M.byId.pi;
const R = M.section("research"), N = M.section("news"), P = M.section("pubs"), S = M.section("seminar");
const PEOPLE = M.section("people"), J = M.section("join"), O = M.section("others");
const SITE = String(M.C.url || "").replace(/\/$/, "");
const BB = c.title_zh || c.title;                // the forum's name (bbname)
const at = (e) => e.date || M.built;             // a post's day; the publishing day for texts without one
// Counts of a day's posts and the "new" marks go only by the content's own dates: a text without
// a date (the introduction, the research lines, the people, the openings) shows the day the site
// was last published, but it is never counted as posted that day.
const views_ = memory("2012-views");              // how often this browser opened each thread
const prefs = memory("2012-prefs");               // the wide layout, folded categories
const was = lastVisit("2012");                    // this browser's last visit before this one ("" the first time)
const since = was ? (() => { const d = new Date(was); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; })() : "";
const fresh = (iso) => iso >= today || (!!since && iso > since);   // new: of today, or after the day of this browser's last visit

// ------------------------------------------------------------------ the forum: categories, boards, threads
// The only member: the group's own account, in the group it holds (管理员, rank 9).
const ME = { name: BB, uid: 1, group: "管理员", rank: 9, avatar: pi ? pi.thumb || pi.image : "" };
const CATS = [
  { id: "c1", name: "课题组", boards: ["home", "news", "people", "join"] },
  { id: "c2", name: "学术交流", boards: ["research", "pubs", "seminar", "others"] },
];
const B = {};                                    // board id (the section's id) -> board
for (const cat of CATS) for (const sid of cat.boards) {
  const s = M.section(sid);
  if (s) B[sid] = { id: sid, s, cat, name: sid === "home" ? "本组简介" : s.zh, threads: [], types: [] };
}
const TH = {};                                   // thread id (its first entry's id) -> thread
const HOLD = {};                                 // an id of the content -> the thread that holds it
function thread(bid, e, o = {}) {
  const t = { id: e.id, b: B[bid], e, posts: [e], type: null, pin: 0, digest: false, ...o };
  B[bid].threads.push(t); TH[t.id] = t; HOLD[e.id] = t.id;
  if (t.type && t.type.id && !B[bid].types.some((x) => x.id === t.type.id)) B[bid].types.push(t.type);
  return t;
}
const about = M.byId.about;
thread("home", about, { pin: 3 });               // the group's introduction, pinned over every board (全局置顶)
for (const g of R.groups) for (const e of g.entries) thread("research", e, { type: g.id === "next" && g.title ? { id: "next", label: g.title } : null });
for (const e of P.entries) thread("pubs", e, { type: e.venue ? { id: "", label: e.venue } : null, digest: !!e.flags.selected });
// a news item that names a paper is a later floor of the paper's thread, when it is not older
// than the paper; otherwise it is a thread of the news board, under its kind (主题分类)
for (const n of N.entries) {
  const ps = (n.papers || []).filter((id) => TH[id] && at(n) >= at(M.byId[id]));
  if (ps.length) { ps.forEach((id) => TH[id].posts.push(n)); HOLD[n.id] = ps[0]; }
  else thread("news", n, { type: { id: n.tag, label: n.tag_zh }, pin: n.flags.pinned ? 1 : 0 });
}
for (const e of S.entries) thread("seminar", e, { type: { id: "", label: `${S.series.short} ${e.no}` }, pin: e.flags.upcoming ? 1 : 0 });
for (const e of PEOPLE.entries) thread("people", e, { type: e.label ? { id: "", label: e.label } : null });
for (const e of J.entries) thread("join", e, { type: e.title_zh ? { id: "", label: e.title_zh } : null });
for (const g of O.groups) for (const e of g.entries) thread("others", e, { type: { id: g.id, label: g.title } });
const galleryT = O.entries.find((e) => e.flags.gallery);
if (galleryT) for (const a of M.gallery) HOLD[a.id] = galleryT.id;
// the groups of a section open its board (a group of the others board: its threads of that type)
const GROUP = {};
for (const [bid, sec] of [["research", R], ["people", PEOPLE], ["others", O]]) for (const g of sec.groups || []) GROUP[g.id] = { b: bid, type: bid === "others" || g.id === "next" ? g.id : "" };

// each thread: its floors in order, its days, its counts
const ALLT = Object.values(TH);
for (const t of ALLT) {
  const [first, ...rest] = t.posts;
  rest.sort((a, b) => (at(a) < at(b) ? -1 : at(a) > at(b) ? 1 : 0));
  t.posts = [first, ...rest];
  t.title = first.title;
  t.date = at(first);
  t.last = t.posts.reduce((m, p) => (at(p) > m ? at(p) : m), t.date);
  t.dated = t.posts.reduce((m, p) => (p.date && p.date > m ? p.date : m), "");   // its newest real date ("" if none)
  t.replies = t.posts.length - 1;
  t.pics = t.posts.some((p) => p.image && p.kind !== "news") || (t.e === galleryT && M.gallery.length > 0);   // the pictures its posts show
  t.files = t.posts.some((p) => (p.links || []).some((l) => /\.pdf$/i.test(l.url)));
  // the anchor of each floor: the entry's id where this thread holds it, else entry--thread
  t.anchors = t.posts.map((p, k) => (k === 0 ? t.id : HOLD[p.id] === t.id ? p.id : `${p.id}--${t.id}`));
}
const byLast = (a, b) => (a.last < b.last ? 1 : a.last > b.last ? -1 : 0);
for (const b of Object.values(B)) b.threads.sort((x, y) => y.pin - x.pin || byLast(x, y));   // stable: the site's order among equals
const count = (list) => list.reduce((n, t) => n + t.posts.length, 0);
const todayN = (list, day) => list.reduce((n, t) => n + t.posts.filter((p) => p.date && p.date.slice(0, 10) === day).length, 0);
const yday = (() => { const d = new Date(Date.UTC(...ymd(today).map((v, i) => (i === 1 ? v - 1 : v))) - 864e5); return d.toISOString().slice(0, 10); })();
const TOTAL = { threads: ALLT.length, posts: count(ALLT), digest: ALLT.filter((t) => t.digest).length };
const plainOf = (t) => text([t.title, ...t.posts.map((p) => [p.title, p.title_zh, p.by_html, p.meta_html, p.lead_html, p.body_html, p.raw && p.raw.abstract_html].join(" ")),
  t.e === galleryT ? M.gallery.map((a) => `${a.title} ${a.kind} ${a.desc_html}`).join(" ") : ""].join(" "));

// ------------------------------------------------------------------ small parts shared by the pages
const me = (cls = "") => `<a href="#about"${cls ? ` class="${cls}"` : ""}>${esc(ME.name)}</a>`;
const shown = (u) => (/^[a-z]+:/i.test(u) ? u.replace(/^mailto:/i, "") : SITE + (u.startsWith("/") ? u : "/" + u));
const file = (u) => decodeURIComponent(String(u).split(/[?#]/)[0].split("/").pop());
const stars = (n) => {             // the rank as the software drew it: 4 stars a sun, 2 a moon (threshold 2)
  let h = "";
  for (const [step, icon] of [[4, I.sun], [2, I.moon], [1, I.star]]) { const k = Math.floor(n / step); n %= step; h += icon.repeat(k); }
  return h;
};
const typeTag = (t, linked = true) => !t.type ? "" : t.type.id && linked
  ? `<em>[<a href="#f-${t.b.id}-${t.type.id}">${esc(t.type.label)}</a>]</em> ` : `<em>[${esc(t.type.label)}]</em> `;
const lastAnchor = (t) => t.anchors[t.anchors.length - 1];
const viewsOf = (t) => views_.get(t.id, 0);
const VIEWS_TIP = "这台电脑上的浏览器打开本帖的次数";

// a row of a thread list (forumdisplay, 导读, search): icon, title, author, replies and views, last post
function row(t, { from = false } = {}) {
  const nw = !!t.dated && fresh(t.dated);
  const pinTitle = t.pin === 3 ? "全局置顶主题" : "本版置顶主题";
  const icon = t.pin ? `<a href="#${t.id}" title="${pinTitle} - 新窗口打开" target="_blank" aria-hidden="true" tabindex="-1">${I.pin(t.pin)}</a>`
    : `<a href="#${t.id}" title="${nw ? "有新回复 - " : ""}新窗口打开" target="_blank" aria-hidden="true" tabindex="-1">${I.folder(nw)}</a>`;
  const marks = (t.pics ? `<span title="图片附件">${I.pic}</span>` : "") + (t.files ? `<span title="附件">${I.clip}</span>` : "")
    + (t.digest ? `<span title="精华">${I.digest}</span>` : "");
  return `<tbody><tr>
    <td class="icn">${icon}</td>
    <th>${typeTag(t)}<a href="#${t.id}" class="xst">${esc(t.title)}</a>${marks}</th>
    ${from ? `<td class="frm"><a href="#f-${t.b.id}">${esc(t.b.name)}</a></td>` : ""}
    <td class="by au"><cite>${me()}</cite><em><span>${ago(t.date)}</span></em></td>
    <td class="num"><a href="#${t.id}" class="xi2">${t.replies}</a><em title="${VIEWS_TIP}" data-views="${t.id}">${viewsOf(t)}</em></td>
    <td class="by fby"><cite>${me()}</cite><em><a href="#${lastAnchor(t)}">${ago(t.last)}</a></em></td>
  </tr></tbody>`;
}
const head = (from, sortable = "") => `<div class="th"><table><tr>
  <th class="icn"></th><th>${sortable}</th>${from ? '<td class="frm">版块</td>' : ""}<td class="by au">作者</td><td class="num">回复/查看</td><td class="by fby">最后发表</td></tr></table></div>`;
// the pager: 1 2 3 [page] / N 页 下一页
function pager(n, page, link) {
  if (n <= 1) return "";
  const a = [];
  if (page > 1) a.push(`<a href="${link(page - 1)}" class="prv">上一页</a>`);
  for (let k = 1; k <= n; k++) a.push(k === page ? `<strong>${k}</strong>` : `<a href="${link(k)}">${k}</a>`);
  a.push(`<label><input type="text" class="px" size="2" value="${page}" title="输入页码，按回车快速跳转" data-pages="${n}" aria-label="页码"><span title="共 ${n} 页"> / ${n} 页</span></label>`);
  if (page < n) a.push(`<a href="${link(page + 1)}" class="nxt">下一页</a>`);
  return `<div class="pg" data-link="${esc(link("@"))}">${a.join("")}</div>`;
}
const newBtn = `<a href="#" class="pgbtn" data-do="guest" title="发新帖">${I.pencil}发新帖</a>`;
const replyBtn = `<a href="#" class="pgbtn re" data-do="reply" title="回复">${I.bubble}回复</a>`;
// the reply box of a guest: the editor's bar, and the line that asks to log in in place of the text
const editor = (what) => `<div class="tedt"><div class="bar"><span class="y"><a href="#" data-do="guest">高级模式</a></span>
  <div class="fpd">${ED.map(([t, body]) => `<a href="#" data-do="guest" title="${t}">${svg(16, 16, body)}</a>`).join("")}</div></div>
  <div class="area"><div class="pt hm">您需要登录后才可以${what} <a href="#" data-do="login">登录</a> | <a href="#" data-do="login">立即注册</a></div></div></div>`;

// ------------------------------------------------------------------ the board index (forum.php)
function index() {
  const today_ = todayN(ALLT, today), yest = todayN(ALLT, yday);
  const cat = (k) => {
    const open = !prefs.get("fold-" + k.id, false);
    return `<div class="bm bmw fl cl" id="cat-${k.id}">
    <div class="bm_h cl"><span class="o"><button type="button" data-do="fold" data-for="${k.id}" title="收起/展开" aria-expanded="${open}">${I.fold(open)}</button></span>
      <h2><a href="#f-${k.boards[0]}">${esc(k.name)}</a></h2></div>
    <div class="bm_c" id="category_${k.id}"${open ? "" : " hidden"}><table class="fl_tb">${k.boards.filter((id) => B[id]).map((id) => boardRow(B[id])).join("")}</table></div></div>`;
  };
  const legend = GROUPS.map(([g, col, d]) => `<span>${I.person(col, d)}${g}</span>`).join("");
  const own = !!(about && about.tagline);
  return `<div id="chart" class="cl">
    <p class="y"><a href="#" data-do="guest">我的帖子</a><span class="pipe">|</span><a href="#guide">查看新帖</a></p>
    <p class="xg1">今日: <em>${today_}</em><span class="pipe">|</span>昨日: <em>${yest}</em><span class="pipe">|</span>帖子: <em>${TOTAL.posts}</em><span class="pipe">|</span>会员: <em>1</em><span class="pipe">|</span>欢迎新会员: ${me("xi2")}</p>
  </div>
  ${CATS.map(cat).join("")}
  <div id="online" class="bm oll">
    <div class="bm_h"><span class="o"><button type="button" data-do="fold" data-for="online" title="收起/展开" aria-expanded="${!prefs.get("fold-online", false)}">${I.fold(!prefs.get("fold-online", false))}</button></span>
      <h3><strong>在线会员</strong> <span class="xs1">- 总计 <strong>1</strong> 人在线 - <strong>0</strong> 会员(<strong>0</strong> 隐身), <strong>1</strong> 位游客</span></h3></div>
    <div class="bm_c" id="category_online"${prefs.get("fold-online", false) ? " hidden" : ""}>
      <dl class="ol_lg">${legend}</dl>
      <p>当前只有游客或隐身会员在线</p>
      <p class="xg1">这一位游客就是正在浏览的您。在线人数、查看次数和“新”的标记只计这台电脑上的浏览器。</p>
    </div>
  </div>
  <div class="bm lk"><div class="bm_c">
    <div class="lk_m"><a href="/" title="${esc(c.title)}">${svg(32, 32, `<rect x=".5" y=".5" width="31" height="31" fill="#fff" stroke="#cdcdcd"/><g transform="translate(4 4)"><path d="M12 4.25 19.75 18.25H4.25Z" fill="none" stroke="#2b7acd" stroke-width="1.5"/><g fill="#fff" stroke="#1d5ea6" stroke-width="1.4"><rect x="10" y="2.25" width="4" height="4"/><rect x="17.75" y="16.25" width="4" height="4"/><rect x="2.25" y="16.25" width="4" height="4"/></g><rect x="14.3" y="9.7" width="3.2" height="3.2" fill="#e2471b"/></g>`)}</a>
      <div><h5><a href="/">${esc(c.title)}</a> <span class="xg1 xw0">${esc(c.host)}</span></h5>${own ? `<p>${esc(about.tagline)}</p>` : ""}</div></div>
  </div></div>`;
}
function boardRow(b) {
  const list = b.threads, last = [...list].sort(byLast)[0];
  const nToday = todayN(list, today), nw = list.some((t) => t.dated && fresh(t.dated));
  const desc = b.id === "home" && about && about.tagline ? esc(about.tagline) : esc(b.s.title);
  const extra = b.id === "join" && J.notice ? `<p class="xi1">${esc(J.notice)}</p>` : "";
  return `<tr>
    <td class="fl_icn"><a href="#f-${b.id}" title="${nw ? "有新帖" : esc(b.name)}">${I.board(nw)}</a></td>
    <td><h2><a href="#f-${b.id}">${esc(b.name)}</a>${nToday ? `<em class="xw0 xi1" title="今日"> (${nToday})</em>` : ""}</h2>
      <p class="xg2 dsc">${desc}</p>${extra}</td>
    <td class="fl_i"><span class="xi2">${list.length}</span><span class="xg1"> / ${count(list)}</span></td>
    <td class="fl_by"><div>${last ? `<a href="#${lastAnchor(last)}" class="xi2">${esc(last.title)}</a> <cite>${ago(last.last)} ${me()}</cite>` : "从未"}</div></td>
  </tr>`;
}

// ------------------------------------------------------------------ a board (forumdisplay)
// Its head (name, today's posts, threads, its rules: the section's own texts), the types of its
// threads, the list (20 a page, pinned first, then 版块主题), and the box to post a thread.
const PER = 20;
const BST = {};                                  // per board: { all: 全部主题 or 精华, days, order }
const DAYS = [[0, "全部时间"], [1, "一天"], [2, "两天"], [7, "一周"], [30, "一个月"], [90, "三个月"]];
const ORDERS = [["lastpost", "最后发表"], ["dateline", "发帖时间"], ["replies", "回复"], ["views", "查看"]];
function rules(b) {
  const s = b.s, h = [];
  if (b.id === "join") {
    if (J.notice) h.push(`<p class="rule">${esc(J.notice)}</p>`);
    h.push(`<div class="lede">${J.lede_html}</div>`, J.outro_html);
  } else if (b.id === "seminar") {
    h.push(S.lede_html, S.about_html);
    if (S.links.length) h.push(`<ul>${S.links.map((l) => `<li>${esc(l.label)}: <a href="${esc(l.url)}">${esc(l.text)}</a></li>`).join("")}</ul>`);
  } else if (b.id === "people") {
    if (PEOPLE.note) h.push(`<p>${esc(PEOPLE.note)}</p>`);
  } else if (s.lede_html) h.push(s.lede_html);
  return h.join("");
}
function boardView(b) {
  const types = b.types;
  const rl = rules(b), open = !prefs.get("fold-rules-" + b.id, false);
  return `<div class="bm bml pbn">
    <div class="bm_h cl"><span class="y"><a href="#" data-do="guest">收藏本版</a><span class="pipe">|</span><a href="#" data-do="guest">订阅</a>${rl ? `<button type="button" data-do="fold" data-for="rules-${b.id}" title="收起/展开" aria-expanded="${open}">${I.fold(open)}</button>` : ""}</span>
      <h1 class="xs2"><a href="#f-${b.id}">${esc(b.name)}</a><span class="i">今日: <strong>${todayN(b.threads, today)}</strong><span class="pipe">|</span>主题: <strong>${b.threads.length}</strong></span></h1></div>
    ${rl ? `<div class="bm_c cl" id="category_rules-${b.id}"${open ? "" : " hidden"}>${rl}</div>` : ""}</div>
  ${types.length > 1 ? `<ul class="ttp cl" data-board="${b.id}"><li data-type=""><a href="#f-${b.id}">全部</a></li>${types.map((ty) => `<li data-type="${ty.id}"><a href="#f-${b.id}-${ty.id}">${esc(ty.label)}<span class="num">${b.threads.filter((t) => t.type && t.type.id === ty.id).length}</span></a></li>`).join("")}</ul>` : ""}
  <div class="bm bw0 pgs cl pgt"><span class="pgb"><a href="#home">返回首页</a></span><span class="pages"></span>${newBtn}</div>
  <div class="tl bm bmw" data-board="${b.id}">
    ${head(false, `<div class="tf"><span class="lbl">筛选: </span><a href="#" class="showmenu" data-menu="all">全部主题</a><a href="#" class="showmenu" data-menu="days">全部时间</a><span class="sort"><span class="lbl">排序: </span><a href="#" class="showmenu" data-menu="order">最后发表</a></span><span class="pipe">|</span><label><input type="checkbox" class="pc" data-do="newwin">新窗</label></div>`)}
    <div class="bm_c"><table class="tlt"></table></div>
  </div>
  <div class="bm bw0 pgs cl pgb2"><span class="pgb"><a href="#home">返回首页</a></span><span class="pages"></span>${newBtn}</div>
  <div class="bm fpst" id="f_pst-${b.id}"><div class="bm_h"><h2>快速发帖</h2></div><div class="bm_c">
    <div class="pbt"><label class="sr" for="subject-${b.id}">标题</label><input type="text" id="subject-${b.id}" class="px" placeholder="标题" readonly></div>
    ${editor("发帖")}
    <p class="pnpost ptm"><button type="button" class="pn pnc vm" data-do="guest"><strong>发表帖子</strong></button></p>
  </div></div>`;
}
// fills a board's list for its type, filters and page
function boardList(b, type = "", page = 1) {
  const el = V["f-" + b.id], st = BST[b.id] || (BST[b.id] = { all: "", days: 0, order: "lastpost" });
  let list = b.threads.filter((t) => !t.pin && (!type || (t.type && t.type.id === type)));
  if (st.all === "digest") list = list.filter((t) => t.digest);
  if (st.days) list = list.filter((t) => TODAY - dayno(t.last) <= st.days);
  const key = { lastpost: (t) => t.last, dateline: (t) => t.date, replies: (t) => t.replies, views: (t) => viewsOf(t) }[st.order];
  if (st.order !== "lastpost") list = [...list].sort((x, y) => (key(x) < key(y) ? 1 : key(x) > key(y) ? -1 : 0));
  const pages = ALL ? 1 : Math.max(1, Math.ceil(list.length / PER));
  page = Math.min(Math.max(1, page), pages);
  const shownList = ALL ? list : list.slice((page - 1) * PER, page * PER);
  // pinned threads on the first page: the group's introduction over every board, then the board's own
  const pinned = page > 1 || st.all === "digest" ? [] : [...(b.id === "home" ? [] : [TH.about]), ...b.threads.filter((t) => t.pin && (!type || (t.type && t.type.id === type)))].filter(Boolean);
  const sep = pinned.length && shownList.length ? `<tbody><tr class="ts"><td></td><th>版块主题</th><td class="by au"></td><td class="num"></td><td class="by fby"></td></tr></tbody>` : "";
  const empty = !pinned.length && !shownList.length ? `<tbody><tr><td colspan="5" class="emp">本版块或指定的范围内尚无主题</td></tr></tbody>` : "";
  $(".tlt", el).innerHTML = pinned.map((t) => row(t)).join("") + sep + shownList.map((t) => row(t)).join("") + empty;
  const link = (k) => `#f-${b.id}${type ? "-" + type : ""}${k === "@" ? "-@" : k > 1 ? "-" + k : ""}`;
  $$(".pages", el).forEach((p) => (p.innerHTML = pager(pages, page, link)));
  $$(".ttp li", el).forEach((li) => li.classList.toggle("a", li.dataset.type === type));
  const lab = (k, list_) => (list_.find(([v]) => v === st[k]) || list_[0])[1];
  $('[data-menu="all"]', el).textContent = st.all === "digest" ? "精华" : "全部主题";
  $('[data-menu="days"]', el).textContent = lab("days", DAYS);
  $('[data-menu="order"]', el).textContent = lab("order", ORDERS);
  newWindow(el);
  el.dataset.type = type;
  el.dataset.page = page;
}
const newWindow = (el) => { const on = prefs.get("newwin", false); $$('[data-do="newwin"]', el).forEach((x) => (x.checked = on)); $$(".tlt .xst", el).forEach((a) => (on ? a.setAttribute("target", "_blank") : a.removeAttribute("target"))); };

// ------------------------------------------------------------------ a thread (viewthread)
// The head row (views, replies, the title), then each floor: the author's panel at the left, the
// post at the right, the signature and the actions under it, a 4px band between floors; then the
// pager row and the reply box of a guest.
// The time machine is a medal of the member: a ribbon and a gold disc with the site's telephone
// booth on it. Every floor shows it in the author's panel; a click flies the booth on to another
// year, or forward to the present site.
const MEDAL = `<svg class="md" width="24" height="40" viewBox="0 0 24 40" aria-hidden="true" focusable="false" data-booth>
  <path d="M4.5 0h15l-3.2 17H7.7z" fill="#2b7acd"/><path d="M10.2 0h3.6l-.7 17h-2.2z" fill="#fff"/><path d="M6.6 0h1.5l1 17H7.7zM15.9 0h1.5l-1.1 17h-1.4z" fill="#8cc0ee"/>
  <circle cx="12" cy="27.5" r="11" fill="#e9b824" stroke="#a87b00"/><circle cx="12" cy="27.5" r="8.4" fill="#fff3c8" stroke="#c99a12" stroke-width=".8"/>
  <path d="M8.8 23.4q3.2-2.8 6.4 0z" fill="#1f4fd8"/><path d="M9.3 23.4h5.4v9.4H9.3z" fill="#1f4fd8"/><path d="M10.2 24.2h3.6v1.2h-3.6z" fill="#fff"/>
  <path d="M10.2 26.2h3.6v5.8h-3.6z" fill="#cfdfff"/><path d="M12 26.2v5.8M10.2 28.1h3.6M10.2 30h3.6" stroke="#1f4fd8" stroke-width=".5"/></svg>`;
const panel = () => `<div class="pi"><div class="authi">${me("xw1")}</div></div>
  <div class="avatar"><a href="#about">${ME.avatar ? `<img src="${esc(ME.avatar)}" alt="${esc(ME.name)}" width="120" height="120" loading="lazy">` : I.noavatar}</a></div>
  <div class="tns xg2"><table><tr><th><p><a href="#guide">${TOTAL.threads}</a></p>主题</th><th><p><a href="#guide">${TOTAL.posts}</a></p>帖子</th><td><p><a href="#guide-digest">${TOTAL.digest}</a></p>精华</td></tr></table></div>
  <div class="gtw"><p class="gt"><em><a href="#about">${ME.group}</a></em></p><p class="gt st" title="Rank: ${ME.rank}">${stars(ME.rank)}</p></div>
  <dl class="pil cl"><dt>UID</dt><dd>${ME.uid}</dd></dl>
  <p class="md_ctrl"><a href="/time/" class="md-tm" aria-label="时光机勋章：去别的年代看看">${MEDAL}<span class="tip_4" aria-hidden="true"><b>时光机</b>去别的年代看看</span></a></p>
  <ul class="o cl"><li><a href="#" data-do="guest">收听TA</a></li><li><a href="mailto:${esc(c.email)}">发消息</a></li></ul>`;
const sign = `<div class="sign">${about && about.tagline ? esc(about.tagline) + "<br>" : ""}<a href="mailto:${esc(c.email)}">${esc(c.email)}</a></div>`;
// a picture attached to a post, shown in it; a click opens the larger one
const pic = (src, full, alt, cls, w, h) => `<div class="attimg ${cls}"><a href="${esc(full)}" data-zoom title="${esc(alt)}"><img src="${esc(src)}" alt="${esc(alt)}" width="${w}" height="${h}" loading="lazy"></a></div>`;
const line = (label, html) => (html ? `<p class="ln"><span class="lb">${label}:</span> ${html}</p>` : "");
const links = (ls) => ls.filter((l) => !/\.pdf$/i.test(l.url)).map((l) => line(esc(l.label) + (l.label_zh ? ` ${esc(l.label_zh)}` : ""), `<a href="${esc(l.url)}">${esc(shown(l.url))}</a>`)).join("");
const files = (ls) => {
  const f = ls.filter((l) => /\.pdf$/i.test(l.url));
  return f.length ? `<div class="pattl"><p class="xs1">附件:</p>${f.map((l) => `<dl class="tattl"><dt>${I.pdf}</dt><dd><p class="attnm"><a href="${esc(l.url)}">${esc(file(l.url))}</a></p><p>${esc(l.label)}</p><p class="xg1">点击文件名下载附件</p></dd></dl>`).join("")}</div>` : "";
};
const code = (s) => `<div class="blockcode"><div><ol>${String(s).split("\n").map((l) => `<li>${esc(l) || "&nbsp;"}</li>`).join("")}</ol></div><em data-do="code">复制代码</em></div>`;
const related = (ids) => {
  const ts = [...new Set(ids.map((id) => HOLD[id]).filter(Boolean))].map((id) => TH[id]);
  return ts.length ? `<div class="mtw"><h3>相关帖子</h3><ul>${ts.map((t) => `<li><a href="#${t.id}" title="${esc(t.title)}">${esc(t.title)}</a></li>`).join("")}</ul></div>` : "";
};
// the message of a post, by the kind of entry it carries
function message(e, t) {
  const h = [];
  switch (e.kind) {
    case "about":
      if (e.note_html) h.push(`<p class="note">注: ${esc(e.note_word)} — ${e.note_html}</p>`);
      h.push(`<div class="media"><div class="stage" id="stage"></div></div>`);
      if (e.tagline) h.push(`<p><b>${esc(e.tagline)}</b></p>`);
      h.push(para(e.lead_html));
      if (e.facts.length) h.push(`<ul>${e.facts.map((f) => `<li>${f}</li>`).join("")}</ul>`);
      if (e.recruiting) h.push(`<p class="red"><a href="#f-join">${esc(e.recruiting)}</a></p>`);
      break;
    case "line":
      h.push(`<p class="q">${e.lead_html}</p>`, e.body_html);
      if (e.image) h.push(pic(e.thumb, e.image, e.image_alt, "paper", 600, 450));
      break;
    case "paper":
      h.push(line("作者", e.by_html), marks([e.by_html], "zh") ? `<p class="ln xg1">${marks([e.by_html], "zh")}</p>` : "", line("出处", e.meta_html), para(e.lead_html));
      if (e.image) h.push(pic(e.thumb, e.image, e.image_alt, "paper", 600, 450));
      h.push(links(e.links));
      if (e.press.length) h.push(line("媒体报道", e.press.map((l) => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join("，")));
      if (e.bibtex) h.push(`<p class="ln"><span class="lb">BibTeX:</span></p>` + code(e.bibtex));
      h.push(files(e.links));
      break;
    case "talk": {
      const r = e.raw;
      h.push(line("报告题目", `<b>${esc(e.title)}</b>${e.title_zh ? `<br>${esc(e.title_zh)}` : ""}`), line("报告人", e.by_html), line("时间", e.meta_html));
      if (e.flags.upcoming && r.location_html) h.push(line("地点", r.location_html));
      if (r.host) h.push(line("主持人", esc(r.host)));
      if (r.joint_html) h.push(line("合办", r.joint_html));
      if (r.recording) h.push(line("录像回放", `<a href="${esc(r.recording)}">${esc(r.recording)}</a>`));
      if (e.flags.english) h.push(`<p class="ln xg1">（英文报告）</p>`);
      if (r.abstract_html) h.push(`<h4>摘要</h4>`, para(r.abstract_html));
      if ((r.references_html || []).length) h.push(`<h4>参考文献</h4><ol class="refs">${r.references_html.map((x) => `<li>${x}</li>`).join("")}</ol>`);
      if (r.bio_html) h.push(`<h4>报告人简介</h4>`, para(r.bio_html));
      if (e.image) h.push(`<div class="pattl">${pic(e.thumb, e.image, e.image_alt, "poster", 480, 640)}</div>`);
      break;
    }
    case "person":
      if (e.image) h.push(pic(e.image, e.image, e.image_alt, "port", 300, 375));
      h.push(`<p class="ln"><b>${esc(e.title)}</b>${e.title_zh ? ` ${esc(e.title_zh)}` : ""}</p>`);
      if (e.by_html) h.push(`<p class="ln">${e.by_html}</p>`);
      if (e.meta_html) h.push(`<p class="ln">${e.meta_html}</p>`);
      if (e.email) h.push(line("Email", `<a href="mailto:${esc(e.email)}">${esc(e.email)}</a>`));
      h.push("<p></p>", para(e.lead_html));
      for (const x of e.parts || []) h.push(`<h4>${esc(x.zh)}</h4>${x.html}`);
      if (e.links.length) h.push(`<h4>链接</h4>`, links(e.links), files(e.links));
      break;
    case "opening":
      h.push(`<p class="ln"><b>${esc(e.title)}</b>${e.title_zh ? ` ${esc(e.title_zh)}` : ""}</p>`, line("时间", e.meta_html), "<p></p>", para(e.lead_html), e.body_html);
      break;
    case "other":
      h.push(line("类型", e.meta_html), para(e.lead_html));
      if (e.url) h.push(line("链接", `<a href="${esc(e.url)}">${esc(shown(e.url))}</a>`));
      if (e.flags.gallery) h.push(`<div class="gal">${M.gallery.map((a) => `<div class="attimg" id="${esc(a.id)}"><a href="${esc(a.image)}" data-zoom title="${esc(a.alt || a.title)}"><img src="${esc(a.thumb)}" alt="${esc(a.alt)}" width="260" height="260" loading="lazy"></a>
        <b>${esc(a.title)}</b><span class="xg1">${[esc(a.kind), esc(a.made)].filter(Boolean).join(", ")}</span>${a.desc_html ? `<span class="xg1">${a.desc_html}</span>` : ""}</div>`).join("")}</div>`);
      break;
    default:                                     // news, the next directions, members: their text
      h.push(e.body_html || para(e.lead_html));
  }
  // what the thread links to: a research line's papers, a paper's lines, the papers a news item names
  if (e === t.e) {
    if (e.kind === "line") h.push(related(e.papers || []));
    if (e.kind === "paper") h.push(related(e.themes || []));
    if (e.kind === "news") h.push(related(e.papers || []));
  }
  return h.join("");
}
function post(t, e, k) {
  const id = t.anchors[k - 1], first = k === 1;
  return `<table id="${esc(id)}" class="plhin" data-floor="${k}"><tbody>
    <tr class="pst"><td class="pls" rowspan="2">${panel()}</td>
      <td class="plc"><div class="pi">
        <strong><a href="#${esc(id)}" data-do="floor" title="点击复制本帖地址"><em>${k}</em><sup>#</sup></a></strong>
        ${first ? `<div id="fj-${esc(t.id)}" class="fj y" title="跳转到指定楼层"><label for="fj_in-${esc(t.id)}">电梯直达</label><input type="text" id="fj_in-${esc(t.id)}" class="px" size="2" data-fj="${esc(t.id)}" title="跳转到指定楼层"><a href="#" data-do="fj" title="跳转到指定楼层">${I.go}</a></div>` : ""}
        <div class="authi"><span title="当前离线">${OFFLINE}</span><em>发表于 ${ago(at(e))}</em><span class="pipe">|</span><a href="#" data-do="author">只看该作者</a>${first && t.replies ? `<span class="rv"><span class="pipe">|</span><a href="#" data-do="order">倒序浏览</a></span>` : ""}</div>
      </div>
      <div class="pct"><div class="t_fsz"><div class="t_f">${message(e, t)}</div></div></div></td></tr>
    <tr><td class="plc plm">${sign}</td></tr>
    <tr><td class="pls plr"></td><td class="plc"><div class="po"><div class="pob cl"><em><a href="#" data-do="reply">${I.reply}回复</a></em><p><a href="#" class="showmenu" data-do="guest">使用道具</a><a href="#" data-do="guest">举报</a></p></div></div></td></tr>
    <tr class="ad"><td class="pls"></td><td class="plc"></td></tr>
  </tbody></table>`;
}
function threadView(t) {
  const list = t.b.threads, i = list.indexOf(t), up = list[i - 1], down = list[i + 1];
  return `<div class="pgs cl pgt"><span class="pgb"><a href="#f-${t.b.id}" data-back="${t.b.id}">返回列表</a></span>${newBtn}${replyBtn}</div>
  <div class="pl bm postlist" data-thread="${esc(t.id)}">
    <table class="vwthd"><tbody><tr class="hd">
      <td class="pls"><span class="xg1">查看:</span> <span class="xi1" title="${VIEWS_TIP}" data-views="${esc(t.id)}">${viewsOf(t)}</span><span class="pipe">|</span><span class="xg1">回复:</span> <span class="xi1">${t.replies}</span></td>
      <td class="plc"><div class="y">
        <a href="#" data-do="print" title="打印">${I.print}</a>${up ? `<a href="#${esc(up.id)}" title="上一主题">${I.prev}</a>` : ""}${down ? `<a href="#${esc(down.id)}" title="下一主题">${I.next}</a>` : ""}</div>
        <h1 class="ts">${t.type ? `<span class="ttype">[${esc(t.type.label)}]</span> ` : ""}<span>${esc(t.title)}</span></h1><a href="#${esc(t.id)}" class="cp" data-do="copy">[复制链接]</a></td>
    </tr><tr class="ad"><td class="pls"></td><td class="plc"></td></tr></tbody></table>
    <div class="floors">${t.posts.map((e, k) => post(t, e, k + 1)).join("")}</div>
  </div>
  <div class="pgs cl pgb2"><span class="pgb"><a href="#f-${t.b.id}" data-back="${t.b.id}">返回列表</a></span>${newBtn}${replyBtn}</div>
  <div class="pl bm fastpost" id="f_pst-${esc(t.id)}"><table><tbody><tr>
    <td class="pls"><div class="avatar">${I.noavatar}</div></td>
    <td class="plc"><div class="mtm">${editor("回帖")}</div>
      <p class="pnpost"><button type="button" class="pn pnc vm" data-do="guest"><strong>发表回复</strong></button><label><input type="checkbox" class="pc">回帖并转播</label><label><input type="checkbox" class="pc">回帖后跳转到最后一页</label></p></td>
  </tr></tbody></table></div>`;
}

// ------------------------------------------------------------------ 导读 (the newest threads of all boards) and the search page
const GUIDE = [["digest", "最新精华"], ["new", "最新发表"], ["reply", "最新回复"]];
function guideList(tab = "new", page = 1) {
  const el = V.guide;
  let list = tab === "digest" ? ALLT.filter((t) => t.digest) : tab === "reply" ? ALLT.filter((t) => t.replies) : ALLT;
  const key = tab === "new" ? (t) => t.dated || "" : (t) => t.last;
  list = [...list].sort((x, y) => (key(x) < key(y) ? 1 : key(x) > key(y) ? -1 : 0));
  const pages = ALL ? 1 : Math.max(1, Math.ceil(list.length / PER));
  page = Math.min(Math.max(1, page), pages);
  $(".tlt", el).innerHTML = (ALL ? list : list.slice((page - 1) * PER, page * PER)).map((t) => row(t, { from: true })).join("");
  $$(".tb li", el).forEach((li) => li.classList.toggle("a", li.dataset.tab === tab));
  $$(".pages", el).forEach((p) => (p.innerHTML = pager(pages, page, (k) => `#guide-${tab}${k === "@" ? "-@" : k > 1 ? "-" + k : ""}`)));
}
const guideView = () => `<ul class="tb cl">${GUIDE.map(([k, l]) => `<li data-tab="${k}"><a href="#guide-${k}">${l}</a></li>`).join("")}</ul>
  <div class="bm bw0 pgs cl pgt"><span class="pages"></span></div>
  <div class="tl bm bmw">${head(true, "标题")}<div class="bm_c"><table class="tlt"></table></div></div>
  <div class="bm bw0 pgs cl pgb2"><span class="pages"></span></div>`;
let PLAIN = null;
function searchList(q) {
  const el = V.search, w = q.trim();
  $(".sch .px", el).value = w;
  if (!PLAIN) PLAIN = ALLT.map((t) => [t, plainOf(t)]);
  const low = w.toLowerCase();
  const found = w ? PLAIN.filter(([t, s]) => s.toLowerCase().includes(low)) : [];
  const mark = (s) => esc(s).replace(new RegExp(esc(w).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), (m) => `<strong>${m}</strong>`);
  const snip = (s) => {
    const k = s.toLowerCase().indexOf(low);
    let a = Math.max(0, k - 50), z = Math.min(s.length, k + w.length + 110);
    if (a > 0) { const sp = s.indexOf(" ", a); if (sp > a && sp < k) a = sp + 1; }
    if (z < s.length) { const sp = s.lastIndexOf(" ", z); if (sp > k + w.length) z = sp; }
    return (a ? "..." : "") + s.slice(a, z) + (z < s.length ? "..." : "");
  };
  $(".res", el).innerHTML = !w ? "" : `<p class="sttl">结果: <em>找到 “${esc(w)}” 相关内容 ${found.length} 个</em></p>`
    + (found.length ? `<ul class="slst">${found.map(([t, s]) => `<li><h3><a href="#${esc(t.id)}">${mark(t.title)}</a></h3>
      <p class="xg1">${t.replies} 个回复 - ${viewsOf(t)} 次查看</p><p>${mark(snip(s))}</p>
      <p class="lst"><span>${Ymd(t.date)}</span> - <span>${me()}</span> - <span><a href="#f-${t.b.id}">${esc(t.b.name)}</a></span></p></li>`).join("")}</ul>`
      : `<p class="sttl">对不起，没有找到匹配结果。</p>`);
}
const searchView = () => `<div class="bm sch"><div class="bm_c"><form data-do="search"><label class="sr" for="srchtxt">搜索</label><input type="text" id="srchtxt" class="px" autocomplete="off"><button type="submit" class="pn pnc"><strong>搜索</strong></button></form></div></div>
  <div class="bm res"></div>`;

// ------------------------------------------------------------------ building the pages, and showing one
const V = {};                                    // page id -> element
function add(id, html, label) {
  const el = document.createElement("div");
  el.className = "view";
  el.id = "v-" + id;
  el.hidden = !ALL;
  el.innerHTML = (ALL ? `<span class="vpt">${esc(label)}</span>` : "") + html;
  views.append(el);
  V[id] = el;
  return el;
}
views.textContent = "";
if (ALL) document.body.classList.add("all");
add("index", index(), "论坛");
for (const cat of CATS) for (const id of cat.boards) if (B[id]) { add("f-" + id, boardView(B[id]), B[id].name); boardList(B[id]); }
for (const t of ALLT) add(t.id, threadView(t), `${t.b.name} › ${t.title}`);
add("guide", guideView(), "导读");
guideList();
if (!ALL) add("search", searchView(), "搜索");

// the parts of the frame that carry the site's words
$("#logolink").innerHTML = logo(c);
$("#logolink").title = BB;
$("#album").href = galleryT ? "#" + galleryT.id : "#f-others";
$("#hotwords").innerHTML = [...R.groups[0].entries.map((e) => e.title), S.series.short, S.series.name_zh].filter(Boolean)
  .map((w) => `<a href="#search/${encodeURIComponent(w)}">${esc(w)}</a>`).join("");
$("#flinks").insertAdjacentHTML("afterbegin", `<a href="mailto:${esc(c.email)}">联系我们</a><span class="pipe">|</span>`);
$("#flinks").insertAdjacentHTML("beforeend", `<span class="pipe">|</span><strong><a href="/" title="${esc(c.title)}">${esc(BB)}</a></strong>`);
if (ALL) {
  const arch = $('#flinks a[href="?all"]');
  if (arch) { arch.textContent = "返回论坛"; arch.setAttribute("href", "./"); }
  $("#scbar").hidden = true;
}
$("#built").textContent = M.built;
$("#addr").innerHTML = `${esc(c.address)}<br><span class="src">查看次数、在线人数与“新”的标记只计这台电脑上的浏览器；没有日期的帖子按本站最近更新的日期显示</span>`;

const crumb = (...parts) => `<a href="#home" class="nvhm" title="首页">${I.house}</a><em>${I.sep}</em><a href="#home">论坛</a>` + parts.map((p) => `<em>${I.sep}</em>${p}`).join("");
const NAVS = { index: "mn_forum", board: "mn_forum", thread: "mn_forum", guide: "mn_guide", search: "" };
function parse(h) {
  let m;
  if (!h || h === "home" || h === "index") return { v: "index" };
  if ((m = /^search\/(.*)$/s.exec(h))) return { v: "search", q: m[1] };
  if ((m = /^guide(?:-(digest|new|reply))?(?:-(\d+))?$/.exec(h))) return { v: "guide", tab: m[1] || "new", page: +m[2] || 1 };
  if ((m = /^f-([a-z]+)(?:-([a-z][a-z0-9]*))?(?:-(\d+))?$/.exec(h)) && B[m[1]]) return { v: "board", b: m[1], type: m[2] || "", page: +m[3] || 1 };
  if (B[h]) return { v: "board", b: h, type: "", page: 1 };
  if (GROUP[h]) return { v: "board", b: GROUP[h].b, type: GROUP[h].type, page: 1, a: h };
  if (h.includes("--")) { const t = h.slice(h.indexOf("--") + 2); if (TH[t]) return { v: "thread", t, a: h }; }
  if (HOLD[h]) return { v: "thread", t: HOLD[h], a: h };
  return { v: "index" };
}
let mounted = false;
let shownThread = null;                           // the thread on screen, so that a move inside it is no new visit
function route() {
  let h = location.hash.slice(1);
  try { h = decodeURIComponent(h); } catch (e) { /* a malformed address: read it as it is */ }
  const r = parse(h);
  closeMenu();
  closeNotice();
  if (unzoom) unzoom();                            // the picture viewer and the notice do not outlive a move
  if (ALL) {
    document.title = `Archiver - ${BB} - Powered by content.json`;
    const t = document.getElementById(r.a || (r.v === "thread" ? r.t : r.v === "board" ? "v-f-" + r.b : "v-" + r.v));
    if (t && location.hash.length > 1) t.scrollIntoView();
    return;
  }
  const key = r.v === "board" ? "f-" + r.b : r.v === "thread" ? r.t : r.v;
  for (const k in V) V[k].hidden = k !== key;
  let title = "论坛";
  if (r.v === "index") crumbs.innerHTML = crumb();
  else if (r.v === "board") {
    const b = B[r.b];
    boardList(b, r.type, r.page);
    crumbs.innerHTML = crumb(`<a href="#f-${b.cat.boards[0]}">${esc(b.cat.name)}</a>`, `<a href="#f-${b.id}">${esc(b.name)}</a>`);
    title = b.name;
  } else if (r.v === "thread") {
    const t = TH[r.t], b = t.b;
    crumbs.innerHTML = crumb(`<a href="#f-${b.cat.boards[0]}">${esc(b.cat.name)}</a>`, `<a href="#f-${b.id}">${esc(b.name)}</a>`, `<span>${esc(t.title)}</span>`);
    title = `${t.title} - ${b.name}`;
    const n = shownThread === t.id ? views_.get(t.id, 0) : views_.bump(t.id);
    $$(`[data-views="${CSS.escape(t.id)}"]`).forEach((x) => (x.textContent = n));
    if (t.id === "about" && !mounted) mountFigure();
    shownThread = t.id;
  } else if (r.v === "guide") {
    guideList(r.tab, r.page);
    crumbs.innerHTML = crumb(`<span>导读</span>`);
    title = "导读";
  } else if (r.v === "search") {
    searchList(r.q);
    crumbs.innerHTML = crumb(`<span>搜索</span>`);
    title = "搜索";
  }
  if (r.v !== "thread") shownThread = null;
  $$("#nv li").forEach((li) => li.classList.toggle("a", li.id === NAVS[r.v] || (r.v === "thread" && galleryT && r.t === galleryT.id ? li.id === "mn_album" : false)));
  if (r.v === "thread" && galleryT && r.t === galleryT.id) $("#mn_forum").classList.remove("a");
  document.title = `${title} - ${BB} - Powered by content.json`;
  const target = r.a && document.getElementById(r.a);
  if (target && !V[key].hidden && r.a !== r.t) target.scrollIntoView();
  else scrollTo(0, 0);
}
addEventListener("hashchange", route);

// ------------------------------------------------------------------ the live figure, in the group's introduction
// The site's figure, embedded in the first post as media were embedded then, on its white ground.
function mountFigure() {
  const stage = $("#stage");
  if (!stage || mounted) return;
  mounted = true;
  figure(stage, "machines", { fallback: `<p class="xg1" style="padding:10px">动画没有载入。</p>` });
}
if (ALL) mountFigure();

// ------------------------------------------------------------------ menus: 快捷导航 and the list's filters
let pop = null, popTimer = 0;
const boardsMenu = () => CATS.map((k) => `<h3>${esc(k.name)}</h3>${k.boards.filter((id) => B[id]).map((id) => `<a href="#f-${id}" role="menuitem">${esc(B[id].name)}</a>`).join("")}`).join("")
  + `<h3>论坛</h3><a href="#home" role="menuitem">论坛首页</a><a href="#guide" role="menuitem">导读</a>`;
function menuHTML(kind, ctrl) {
  if (kind === "boards") return boardsMenu();
  const el = ctrl.closest(".view"), bid = el ? el.id.replace(/^v-f-/, "") : "", st = BST[bid] || {};
  if (kind === "all") return [["", "全部主题"], ["digest", "精华"]].map(([v, l]) => `<a href="#" data-set="all" data-val="${v}" class="${st.all === v ? "a" : ""}" role="menuitem">${l}</a>`).join("");
  if (kind === "days") return DAYS.map(([v, l]) => `<a href="#" data-set="days" data-val="${v}" class="${st.days === v ? "a" : ""}" role="menuitem">${l}</a>`).join("");
  if (kind === "order") return ORDERS.map(([v, l]) => `<a href="#" data-set="order" data-val="${v}" class="${st.order === v ? "a" : ""}" role="menuitem">${l}</a>`).join("");
  return "";
}
function openMenu(ctrl, focus = false) {
  if (pop && pop.ctrl === ctrl) return;
  closeMenu();
  const el = document.createElement("div");
  el.className = "p_pop";
  el.id = ctrl.dataset.menu === "boards" ? "fjump_menu" : "";
  el.setAttribute("role", "menu");
  el.innerHTML = menuHTML(ctrl.dataset.menu, ctrl);
  document.body.append(el);
  const r = ctrl.getBoundingClientRect(), W = document.documentElement.clientWidth;
  el.style.left = Math.max(4, Math.min(r.left + scrollX, W - el.offsetWidth - 4 + scrollX)) + "px";
  el.style.top = r.bottom + scrollY + (ctrl.id === "qmenu" ? 4 : 0) + "px";
  ctrl.setAttribute("aria-expanded", "true");
  pop = { el, ctrl };
  el.addEventListener("mouseenter", () => clearTimeout(popTimer));
  el.addEventListener("mouseleave", () => { popTimer = setTimeout(closeMenu, 250); });
  el.addEventListener("click", onMenu);
  if (focus) { const a = $("a", el); if (a) a.focus(); }
}
function closeMenu() {
  clearTimeout(popTimer);
  if (!pop) return;
  pop.ctrl.setAttribute("aria-expanded", "false");
  pop.el.remove();
  pop = null;
}
function onMenu(ev) {
  const a = ev.target.closest("a");
  if (!a || !pop) return;
  if (a.dataset.set) {
    ev.preventDefault();
    const view = pop.ctrl.closest(".view"), bid = view.id.replace(/^v-f-/, ""), st = BST[bid];
    st[a.dataset.set] = a.dataset.set === "days" ? +a.dataset.val : a.dataset.val;
    closeMenu();
    boardList(B[bid], view.dataset.type || "", 1);
    if (location.hash !== `#f-${bid}${view.dataset.type ? "-" + view.dataset.type : ""}`) location.hash = `#f-${bid}${view.dataset.type ? "-" + view.dataset.type : ""}`;
    return;
  }
  closeMenu();
}
document.addEventListener("mouseover", (ev) => {
  const ctrl = ev.target.closest("[data-menu]");
  if (ctrl && matchMedia("(hover: hover)").matches) { clearTimeout(popTimer); popTimer = setTimeout(() => { openMenu(ctrl); if (pop) pop.hover = true; }, 120); }
});
document.addEventListener("mouseout", (ev) => {
  const ctrl = ev.target.closest("[data-menu]");
  if (ctrl && !(ev.relatedTarget && ctrl.contains(ev.relatedTarget))) { clearTimeout(popTimer); if (pop && pop.ctrl === ctrl) popTimer = setTimeout(closeMenu, 250); }
});

// ------------------------------------------------------------------ what the page does on a click, a key, a scroll
function floorTo(t, n) {
  const k = Math.round(Number(n));
  if (!t || !(k >= 1)) return;
  const id = t.anchors[Math.min(k, t.anchors.length) - 1];
  if (location.hash === "#" + id) { const el = document.getElementById(id); if (el) el.scrollIntoView(); } else location.hash = "#" + id;
}
document.addEventListener("click", (ev) => {
  const z = ev.target.closest("a[data-zoom]");
  if (z && ev.button === 0 && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey) { ev.preventDefault(); zoom(z); return; }
  const menuCtrl = ev.target.closest("[data-menu]");
  if (menuCtrl) { ev.preventDefault(); if (pop && pop.ctrl === menuCtrl) { if (pop.hover) pop.hover = false; else closeMenu(); } else openMenu(menuCtrl, ev.detail === 0); return; }
  if (pop && !ev.target.closest(".p_pop")) closeMenu();
  const el = ev.target.closest("[data-do]");
  if (!el) return;
  const act = el.dataset.do;
  if (act === "newwin") { prefs.set("newwin", el.checked); newWindow(el.closest(".view")); return; }
  if (el.tagName === "INPUT" || el.tagName === "FORM") return;
  ev.preventDefault();
  if (act === "sethome") notice("请在浏览器的设置里手动将本站设为首页");
  else if (act === "favorite") notice("请按 Ctrl+D 键添加到收藏夹");
  else if (act === "wide") wide(!document.documentElement.classList.contains("widthauto"));
  else if (act === "login") notice(NOREG);
  else if (act === "guest") notice(`您需要先登录才能继续本操作<br><span class="xg1" style="font-size:12px">${NOREG}</span>`);
  else if (act === "close") closeNotice();
  else if (act === "top") scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  else if (act === "print") print();
  else if (act === "fold") {
    const id = el.dataset.for, box = document.getElementById("category_" + id), open = box.hidden;
    box.hidden = !open;
    el.innerHTML = I.fold(open);
    el.setAttribute("aria-expanded", String(open));
    prefs.set("fold-" + id, !open);
  } else if (act === "copy" || act === "floor") {
    copy(location.href.split("#")[0] + el.getAttribute("href")).then(() => prompt("帖子地址复制成功"));
  } else if (act === "fj") {
    const box = el.closest(".fj"), inp = $("input", box);
    floorTo(TH[inp.dataset.fj], inp.value);
  } else if (act === "order") {
    const floors = $(".floors", el.closest(".postlist")), replies = [...floors.children].slice(1);   // the first post stays on top
    floors.append(...replies.reverse());
    el.textContent = el.textContent === "倒序浏览" ? "正序浏览" : "倒序浏览";
  } else if (act === "author") {
    const on = el.textContent === "只看该作者";
    $$('[data-do="author"]', el.closest(".postlist")).forEach((a) => (a.textContent = on ? "显示全部楼层" : "只看该作者"));
  } else if (act === "reply") {
    const v = el.closest(".view"), box = v && $(".fastpost", v);
    if (box) { box.scrollIntoView({ block: "center" }); const a = $(".area a", box); if (a) a.focus({ preventScroll: true }); }
    else notice(`您需要先登录才能继续本操作<br><span class="xg1" style="font-size:12px">${NOREG}</span>`);
  } else if (act === "code") {
    const lines = $$("li", el.closest(".blockcode")).map((li) => li.textContent.replace(/\u00a0/g, ""));
    copy(lines.join("\n")).then(() => prompt("代码已复制到剪贴板"));
  }
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") { if (fwin) closeNotice(); else if (pop) { const c_ = pop.ctrl; closeMenu(); c_.focus(); } return; }
  if (fwin && ev.key === "Tab") { ev.preventDefault(); $(".o button", fwin.el).focus(); return; }
  const inp = ev.target;
  if (ev.key === "Enter" && inp.matches && inp.matches("input[data-fj]")) { ev.preventDefault(); floorTo(TH[inp.dataset.fj], inp.value); }
  if (ev.key === "Enter" && inp.matches && inp.matches(".pg input")) {
    ev.preventDefault();
    const n = Math.min(Math.max(1, Math.round(Number(inp.value)) || 1), Number(inp.dataset.pages));
    location.hash = inp.closest(".pg").dataset.link.replace("-@", n > 1 ? "-" + n : "");
  }
  if (pop && (ev.key === "ArrowDown" || ev.key === "ArrowUp")) {
    const items = $$("a", pop.el), k = items.indexOf(document.activeElement);
    ev.preventDefault();
    items[(k + (ev.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
  }
});
// the search bar and the search page both search the threads
document.addEventListener("submit", (ev) => {
  const f = ev.target;
  ev.preventDefault();
  if (f.id === "lsform") { notice(NOREG); return; }
  const q = (f.id === "scbar_form" ? $("#scbar_txt") : $("input", f)).value.trim();
  if (q) location.hash = "#search/" + encodeURIComponent(q);
});
// 切换到宽版 / 切换到窄版
function wide(on) {
  document.documentElement.classList.toggle("widthauto", on);
  const a = $("#switchwidth");
  a.textContent = a.title = on ? "切换到窄版" : "切换到宽版";
  prefs.set("wide", on);
}
if (prefs.get("wide", false)) wide(true);
// 回顶部: shown once the page has been scrolled
const top_ = $("#scrolltop");
addEventListener("scroll", () => top_.classList.toggle("on", scrollY > 200), { passive: true });
// the picture viewer: the larger picture over the page, with its name and a link to the original
let unzoom = null;                                // closes the picture viewer while it is open
function zoom(a) {
  const img = $("img", a), z = document.createElement("div");
  const back = document.activeElement;
  z.className = "zoom";
  z.setAttribute("role", "dialog");
  z.setAttribute("aria-label", img ? img.alt : "");
  z.innerHTML = `<div class="zi"><div class="zbar"><button type="button">关闭</button>${esc(file(a.href))}<a href="${esc(a.href)}" target="_blank">查看原图</a></div><img src="${esc(a.href)}" alt="${esc(img ? img.alt : "")}"></div>`;
  const close = () => { z.remove(); removeEventListener("keydown", key, true); unzoom = null; if (back) back.focus({ preventScroll: true }); };
  const key = (e) => {
    if (e.key === "Escape") { e.stopPropagation(); close(); return; }
    if (e.key === "Tab") {                          // the keyboard stays in the viewer
      const keys = [...z.querySelectorAll("button, a")], i = keys.indexOf(document.activeElement);
      e.preventDefault();
      keys[(i + (e.shiftKey ? -1 : 1) + keys.length) % keys.length].focus();
    }
  };
  unzoom = close;
  z.addEventListener("click", (e) => { if (!e.target.closest(".zbar a")) close(); });
  addEventListener("keydown", key, true);
  document.body.append(z);
  $("button", z).focus();
}

route();

// ------------------------------------------------------------------ the footer's clock, and the time machine's medals
// GMT+8 and the time this page took to read the content and build itself, in this browser; the two
// queries are the two files it read (content.json and the friends' links).
$("#clock").textContent = `GMT+8, ${gmt8()} , Processed in ${(performance.now() / 1000).toFixed(6)} second(s), 2 queries .`;
$$("a.md-tm").forEach((a) => timeMachine(a, 2012, M));
