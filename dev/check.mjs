// Checks this repository against what it depends on, before anything is published.
//
//   node dev/check.mjs                              every year, against the live site
//   node dev/check.mjs --site ../shiling42.github.io/_site    against a local build of the site
//   node dev/check.mjs 1997 2012                    some years only (--site may be added)
//   node dev/check.mjs http://localhost:4820        against a preview that is already running
//   node dev/check.mjs dev/plain.html               another page of this repository
//
// Without an address it starts its own preview (dev/serve.mjs) on a free port and stops it at the
// end. It fails (exit status 1) and says why when:
//   - content.json lacks a field the years read, or its `format` is not 1 (a field renamed or
//     removed in the site: change every place in this repository that reads it, then this file);
//   - links.json is not valid JSON, is empty, or has an entry without a name or an https address;
//   - the stops of content.json (`eras`), the year folders and the rows of the timetable differ,
//     a stop's page does not answer, or the timetable names the lab otherwise than the site;
//   - a text of content.json (or a friend's name) is missing from a year's page, the page shows
//     "undefined" or its own message that the content could not be read, or its time machine is
//     not wired, or it (or the timetable) does not load the statistics, /time/ga.js; a year
//     that shows no content by design (NO_CONTENT: the far future) must show
//     its answer instead; a year of plain characters before the web (PLAIN: 1981, 1985) is
//     checked for the part of the content it shows, as such a terminal printed it;
//   - a file the years load from the site cannot be fetched.
// A year is opened as /time/<year>/?all, which puts every section and every entry on one page.
// Exit status 2: it could not run (no Chrome, no preview). Needs Node 18 or later and Chrome.
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL("..", import.meta.url));
const args = process.argv.slice(2);
const at = args.indexOf("--site");
const SITE = at >= 0 ? args[at + 1] : "";
const GIVEN = args.find((a) => /^https?:/.test(a));
const asked = args.filter((a, i) => !/^https?:/.test(a) && a !== "--site" && !(at >= 0 && i === at + 1));
// the stops' folders: one for each year, and future/ for the year still to come
const STOP = /^(\d{4}|future)$/;
const YEARS = asked.length ? asked : folders();
const CHROME = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
].find((p) => p && existsSync(p));
if (!CHROME) { console.error("Google Chrome not found; install it or set CHROME=/path/to/chrome"); process.exit(2); }
if (at >= 0 && !(SITE && existsSync(SITE))) { console.error(`--site: no folder ${SITE || "given"} (build the site first)`); process.exit(2); }

function folders() {
  return readdirSync(HERE).filter((d) => STOP.test(d) && existsSync(`${HERE}/${d}/index.html`)).sort();
}
// every page at /time/ loads the statistics (ga.js) in its <head>
const counted = (html) => /<head>[\s\S]*<script src="\/time\/ga\.js"><\/script>[\s\S]*<\/head>/i.test(html);
const problems = [];
const fail = (line) => { problems.push(line); console.log("  FAIL  " + line); };

// HTML (or text) -> the words a reader sees, spaces collapsed
const NAMED = { nbsp: " ", amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…" };
const words = (html) => String(html ?? "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => e[0] === "#"
    ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10))
    : NAMED[e.toLowerCase()] ?? m)
  .replace(/⁠/g, "")
  .replace(/\s+/g, " ")
  .trim();

// ---------------------------------------------------------------- the preview
const freePort = () => new Promise((ok) => { const s = createServer(); s.listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
const answers = (url) => fetch(url).then((r) => r.ok).catch(() => false);
// a request that is tried again once when the connection fails: while Chrome renders a year
// (spawnSync, below) nothing else runs, and the preview may close a connection that Node then
// reuses. A missing file still fails: it answers, with an error status.
const request = (url, init) => fetch(url, init).catch(() => new Promise((ok) => setTimeout(ok, 300)).then(() => fetch(url, init)));
let server = null;
let BASE = (GIVEN || "").replace(/\/$/, "");
if (!BASE) {
  const port = await freePort();
  server = spawn(process.execPath, [`${HERE}/dev/serve.mjs`, SITE || "https://shilingliang.com", String(port)], { stdio: "ignore" });
  BASE = `http://localhost:${port}`;
  for (let k = 0; k < 50 && !(await answers(BASE + "/time/")); k++) await new Promise((r) => setTimeout(r, 200));
}
const stop = () => { if (server) server.kill(); };
if (!(await answers(BASE + "/time/"))) {
  console.error(`Nothing answers at ${BASE}/time/. Run without an address, or start node dev/serve.mjs first.`);
  stop(); process.exit(2);
}

try {
  const C = await fetch(BASE + "/content.json").then((r) => r.json()).catch((e) => { console.error(`content.json could not be read at ${BASE}: ${e.message}`); stop(); process.exit(1); });
  console.log(`Checking ${BASE} — the site's content.json of ${C.built || "?"} (${C.url || "?"}), against ${SITE || (GIVEN ? "that preview" : "the live site")}`);

  // ---------------------------------------------------------------- 1. content.json, the contract
  console.log("content.json");
  const before = problems.length;
  const get = (o, path) => path.split(".").reduce((v, k) => (v == null ? v : v[k]), o);
  const filled = (v) => (Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== "");
  const need = (path) => { if (!filled(get(C, path))) fail(`content.json has no ${path}`); };
  // every entry of a list must have these; `some`: at least one entry must (it is optional for one
  // entry, but if no entry has it, it was most likely renamed)
  const each = (list, keys) => { const L = get(C, list); if (!Array.isArray(L) || !L.length) return fail(`content.json has no list ${list}`); for (const k of keys) { const n = L.filter((x) => !filled(x[k])).length; if (n) fail(`content.json: ${n} of ${L.length} entries of ${list} have no ${k}`); } };
  const some = (list, keys) => { const L = get(C, list) || []; for (const k of keys) if (!L.some((x) => filled(x[k]))) fail(`content.json: no entry of ${list} has ${k} (renamed?)`); };
  if (C.format !== 1) fail(`content.json says format ${C.format}; this repository reads format 1 (the site changed its fields: see README, "内容怎么同步")`);
  ["built", "url", "site.title", "site.title_zh", "site.headline", "site.intro_html", "site.tagline", "group.address", "group.email",
    "research.intro_html", "seminars.series.name", "seminars.series.short", "seminars.series.description_html", "seminars.series.description_zh_html",
    "seminars.series.attend_html", "seminars.series.attend_zh_html", "people.pi.name", "people.pi.name_zh", "people.pi.role", "people.pi.position",
    "people.pi.position_zh", "people.pi.email", "people.pi.bio_short_html", "people.pi.bio_short_zh_html", "people.pi.questions_html",
    "people.pi.questions_zh_html", "people.pi.bio_html", "people.pi.bio_zh_html", "join.title", "join.intro", "join.intro_zh"].forEach(need);
  each("research.lines", ["id", "title", "question", "text_html"]);
  each("publications", ["id", "title", "authors_html", "venue_html", "date", "links"]);
  some("publications", ["summary_html", "image"]);
  each("news", ["date", "text_html"]);
  some("news", ["text_zh_html"]);
  each("seminars.sessions", ["no", "date", "title", "speaker"]);
  some("seminars.sessions", ["affiliation", "abstract_html", "bio_html", "recording", "poster"]);
  each("people.pi.positions", ["role", "org"]);
  each("join.openings", ["id", "title", "summary_html", "looking_for_html"]);
  each("others.sections", ["id", "title", "items"]);
  each("gallery", ["title"]);
  each("eras", ["year", "url", "sky"]);
  for (const e of C.eras || []) {
    const future = e.url === "/time/future/" && Number(e.year) > new Date().getFullYear();
    if (!future && (!/^\/time\/\d{4}\/$/.test(e.url) || Number(e.url.slice(6, 10)) !== Number(e.year))) fail(`content.json: stop ${e.year} has the address ${e.url}; it should be /time/${e.year}/ (or /time/future/ for a year still to come)`);
    if (!/^#[0-9a-f]{6}$/i.test(String(e.sky))) fail(`content.json: stop ${e.year} has the colour ${e.sky}; write it as "#rrggbb", in quotes, in the site's _data/eras.yml`);
  }
  if (problems.length === before) console.log("  ok    every field the years read is there, format 1");

  // ---------------------------------------------------------------- 2. links.json, this repository's list
  console.log("links.json");
  let LINKS = [];
  try {
    LINKS = JSON.parse(readFileSync(`${HERE}/links.json`, "utf8"));
    if (!Array.isArray(LINKS) || !LINKS.length) fail("links.json is not a list of friends, or the list is empty");
    else for (const [i, l] of LINKS.entries()) if (!l || !filled(l.name) || !/^https:\/\//.test(String(l.url))) fail(`links.json: entry ${i + 1} needs a "name" and a "url" that starts with https://`);
    if (Array.isArray(LINKS) && LINKS.length && problems.every((p) => !p.startsWith("links.json"))) console.log(`  ok    ${LINKS.length} friends`);
  } catch (e) {
    fail(`links.json is not valid JSON (${e.message}); python3 -m json.tool links.json shows where`);
    LINKS = [];
  }

  // ---------------------------------------------------------------- 3. the stops, the folders and the timetable
  if (!asked.length && !Array.isArray(C.eras)) console.log("the stops\n  skip  content.json lists no stops (see above)");
  else if (!asked.length) {
    console.log("the stops");
    const before3 = problems.length;
    const table = await fetch(BASE + "/time/").then((r) => r.text()).catch(() => "");
    const rows = new Set([...table.matchAll(/href="\/time\/(\d{4}|future)\/"/g)].map((m) => m[1]));
    const dirs = new Set(folders());
    const eras = new Set((C.eras || []).map((e) => String(e.url).replace(/^\/time\/|\/$/g, "")));
    for (const y of eras) {
      if (!dirs.has(y)) fail(`stop ${y} is in the site's eras.yml, but this repository has no folder ${y}/ (the booth would fly to a missing page)`);
      if (!rows.has(y)) fail(`stop ${y} is in the site's eras.yml, but the timetable (index.html) has no row for it`);
      if (dirs.has(y) && !(await answers(`${BASE}/time/${y}/`))) fail(`the page /time/${y}/ does not answer`);
    }
    for (const y of dirs) if (!rows.has(y)) fail(`folder ${y}/ has no row in the timetable (index.html)`);
    for (const y of rows) if (!dirs.has(y)) fail(`the timetable has a row for ${y}, but there is no folder ${y}/`);
    for (const y of dirs) if (!eras.has(y)) console.log(`  note  ${y}/ is not yet a stop of the site (add it to the site's _data/eras.yml once this repository is published)`);
    if (!counted(table)) fail("the timetable (index.html) does not load the statistics: add <script src=\"/time/ga.js\"></script> to its <head>");
    if (!table.includes(C.site.title) || !table.includes(C.site.title_zh)) fail(`the timetable (index.html) does not name the lab as the site does: "${C.site.title}" and "${C.site.title_zh}"`);
    if (problems.length === before3) console.log(`  ok    ${eras.size} stops: folders, timetable and the site's list agree`);
  }

  // ---------------------------------------------------------------- 4. each year's page
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;   // the pages' own (local) date
  const want = [];
  const add = (label, t) => { const w = words(t); if (w) want.push([label, w]); };
  add("site.title", C.site.title); add("site.title_zh", C.site.title_zh); add("site.headline", C.site.headline);
  add("site.intro", C.site.intro_html); add("site.tagline", C.site.tagline);
  add("group.address", C.group.address); add("group.email", C.group.email);
  if (C.group.recruiting) add("group.recruiting", C.group.recruiting);
  add("research.intro", C.research.intro_html);
  for (const l of C.research.lines) { add(`research ${l.id}`, l.title); add(`research ${l.id} question`, l.question); add(`research ${l.id} text`, l.text_html); }
  for (const n of C.research.next || []) { add("next research", n.title); add("next research", n.text); }
  for (const p of C.publications) {
    add(`paper ${p.id} title`, p.title); add(`paper ${p.id} authors`, p.authors_html);
    add(`paper ${p.id} venue`, p.venue_html); add(`paper ${p.id} summary`, p.summary_html);
    for (const l of p.links || []) add(`paper ${p.id} link`, l.label);
  }
  C.news.forEach((n, i) => { add(`news ${i}`, n.text_html); if (n.text_zh_html) add(`news ${i} zh`, n.text_zh_html); });
  const S = C.seminars.series;
  for (const k of ["description_html", "description_zh_html", "attend_html", "attend_zh_html"]) add(`seminar ${k}`, S[k]);
  for (const t of C.seminars.sessions) {
    add(`talk ${t.no} title`, t.title); add(`talk ${t.no} speaker`, t.speaker);
    if (t.title_zh) add(`talk ${t.no} title_zh`, t.title_zh);
    if (t.affiliation) add(`talk ${t.no} affiliation`, t.affiliation);
    if (t.abstract_html) add(`talk ${t.no} abstract`, t.abstract_html);
    if (t.bio_html) add(`talk ${t.no} speaker's story`, t.bio_html);
    if (t.location_html && t.date >= today) add(`talk ${t.no} place`, t.location_html);
  }
  const pi = C.people.pi;
  for (const k of ["name", "name_zh", "role", "position", "position_zh", "email", "bio_short_html", "bio_short_zh_html", "questions_html", "questions_zh_html", "bio_html", "bio_zh_html"]) add(`pi ${k}`, pi[k]);
  for (const x of pi.positions) { add("pi position", x.role); add("pi position", x.org); }
  if (!C.people.members.length) add("members_note", C.people.members_note);
  add("join.title", C.join.title); add("join.intro", C.join.intro); add("join.intro_zh", C.join.intro_zh);
  for (const o of C.join.openings) { add(`opening ${o.id}`, o.title); add(`opening ${o.id} summary`, o.summary_html); add(`opening ${o.id} looking for`, o.looking_for_html); }
  for (const sec of C.others.sections) { add("others", sec.title); for (const it of sec.items) { add(`others ${sec.id}`, it.title); add(`others ${sec.id}`, it.desc_html); } }
  for (const a of C.gallery) add("gallery", a.title);
  for (const l of LINKS) add("friends' link", l.name);

  // the years that list no friends' names: the forum's friend-link box holds the site alone
  const NO_FRIENDS = new Set(["2012"]);
  // the stops that show none of the content by design: the future answers every question with
  // 42, and with ?all it shows that answer at once (future/app.js)
  const NO_CONTENT = new Set(["future"]);
  // the years of plain characters, before the web: their terminals showed no Chinese and printed
  // quotes and dashes plainly, and they show a part of the content, the texts PLAIN_SHOWS names;
  // those must be on the page as such a terminal shows them (plain(), as their app.js; any case, and
  // without spaces, since these pages wrap lines and print "<em>a</em>, b" as "a, b")
  const PLAIN = new Set(["1981", "1985"]);
  const PLAIN_SHOWS = [/^site\.title$/, /^research [^ ]+$/, /^research [^ ]+ question$/, /^paper .+ title$/, /^news \d+$/,
    /^talk \d+ title$/, /^talk \d+ speaker$/, /^opening [^ ]+$/, /^pi name$/, /^pi email$/, /^group\.email$/];
  const plain = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u2018\u2019\u2032]/g, "'").replace(/[\u201c\u201d\u2033]/g, '"')
    .replace(/\u2013/g, "-").replace(/\u2014/g, "--").replace(/\u2026/g, "...").replace(/\u00d7/g, "x").replace(/\u00b7/g, "-")
    .replace(/[\u00a0\u2009\u202f]/g, " ").replace(/[^\x20-\x7e]/g, "").replace(/\(\s*\)/g, "").replace(/\s+/g, "").toLowerCase();
  // the year a stop's time machine flies from: its folder's name, or for future/ its year in eras
  const yearOf = (d) => (/^\d{4}$/.test(d) ? d : String(((C.eras || []).find((e) => e.url === `/time/${d}/`) || {}).year || ""));
  // what a year shows when it could not read the content
  const BROKEN = ["could not be read", "内容没有载入", "暂时读取不到"];
  for (const y of YEARS) {
    const year = STOP.test(y);
    // Chrome may end with a non-zero status once its time budget runs out while the page is
    // still busy (a live figure, an animation); what counts is the document it printed.
    const run = spawnSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=9000", "--dump-dom", `${BASE}/time/${year ? y + "/" : y}?all`],
      { encoding: "utf8", maxBuffer: 96 << 20, timeout: 120000 });
    const dom = run.stdout || "";
    console.log(y);
    if (!/<\/html>\s*$/i.test(dom)) { fail(`${y}: the page could not be opened (${run.error ? run.error.message : "status " + run.status})`); continue; }
    const page = words(dom.replace(/<(script|style|svg)[\s\S]*?<\/\1>/gi, " "));
    const asks = NO_CONTENT.has(y) ? [] : PLAIN.has(y) ? want.filter(([label]) => PLAIN_SHOWS.some((re) => re.test(label)))
      : NO_FRIENDS.has(y) ? want.filter(([label]) => label !== "friends' link") : want;
    const seen = PLAIN.has(y) ? page.toLowerCase().replace(/\s+/g, "") : page;
    const missing = asks.filter(([, w]) => !seen.includes(PLAIN.has(y) ? plain(w) : w));
    const what = PLAIN.has(y) ? "texts of content.json, as a terminal of the time shows them," : `texts of content.json${NO_FRIENDS.has(y) ? "" : " and the friends' links"}`;
    if (NO_CONTENT.has(y)) {
      if (/<p\b[^>]*\bid="answer"[^>]*>\s*42\s*<\/p>/.test(dom)) console.log("  ok    no content, by design; it gives its answer, 42");
      else fail(`${y}: with ?all the page should show its answer, 42, and does not (see ${y}/app.js)`);
    } else if (missing.length) fail(`${y}: ${missing.length} of ${asks.length} ${what} are missing from the page`);
    else console.log(`  ok    ${asks.length}/${asks.length} ${what} are on the page`);
    for (const [label, w] of missing.slice(0, 30)) console.log(`        missing  ${label}: ${w.slice(0, 100)}${w.length > 100 ? "…" : ""}`);
    if (missing.length > 30) console.log(`        … and ${missing.length - 30} more`);
    const u = page.search(/\bundefined\b/);
    if (u >= 0) fail(`${y}: the page shows "undefined" (a field it reads is missing): …${page.slice(Math.max(0, u - 60), u + 20)}…`);
    const broken = BROKEN.find((b) => page.includes(b));
    if (broken) fail(`${y}: the page says it could not read the content ("${broken}")`);
    if (year) {
      const here = yearOf(y);
      const wired = [...dom.matchAll(/<(?:a|svg:a)\b[^>]*>/g)].some((m) => m[0].includes("data-stops=") && (here ? m[0].includes(`data-here="${here}"`) : /data-here="\d+"/.test(m[0])));
      if (!wired) fail(`${y}: its time machine is not wired (no link with data-stops and data-here="${here || "its year"}"; see timeMachine() in core.js, or in 2007/aero.js)`);
      if (!counted(dom)) fail(`${y}: the page does not load the statistics: add <script src="/time/ga.js"></script> to its <head>`);
    }
  }

  // ---------------------------------------------------------------- 5. the files the years load from the site
  console.log("files the years load");
  const files = ["/assets/js/modules/timemachine.js", "/assets/js/lib/timeflight.js", "/assets/js/figures/machines.js", "/assets/fonts/fonts.css", "/assets/img/favicon.svg"];
  if (YEARS.includes("2007")) {
    const music = await request(BASE + "/time/2007/music/list.json").then((r) => (r.ok ? r.json() : [])).catch(() => []);
    if (!music.length) fail("2007: the music box's list (2007/music/list.json) could not be read");
    files.push(...music.map((p) => "/time/2007/music/" + p.file));
  }
  const before5 = problems.length;
  for (const f of files) {
    const r = await request(BASE + f, { method: "HEAD" }).catch(() => ({ ok: false, status: "no answer" }));
    if (!r.ok) fail(`cannot fetch ${f} (HTTP ${r.status})${f.startsWith("/assets/") ? ": the site moved or renamed it; the years load it at this address" : ""}`);
  }
  if (problems.length === before5) console.log(`  ok    ${files.length} files: the site's time machine, flight, figure, fonts and icon${YEARS.includes("2007") ? ", and the music" : ""}`);
} finally {
  stop();
}
console.log(problems.length ? `\n${problems.length} problem(s). Nothing should be published until they are fixed.` : "\nAll checks passed.");
process.exit(problems.length ? 1 : 0);
