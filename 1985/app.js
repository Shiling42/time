// 1985: the lab's BBS (index.html, style.css). The screen is a grid of character cells; what comes
// down the line waits in a queue and arrives at 1200 baud or faster (PACING below); a key or a click
// answers its waits, or lets the rest of a screen arrive at once. With ?all (dev/check.mjs) the whole session is written
// out at once, as a caller saved it to a file.
import { reduced, ALL, timeMachine } from "../core.js";

const HERE = 1985;
// forty columns in a narrow window, and on a touch screen whichever way it is held (its shorter side)
const NARROW = Math.min(innerWidth, screen.width, ...(matchMedia("(pointer: coarse)").matches ? [screen.height] : [])) < 640;
const COLS = NARROW ? 40 : 80, ROWS = 24;      // forty columns on a narrow screen, as home computers had
const CPS = 1200 / 10;                         // 1200 baud, ten bits to a character (8N1)
const SCREEN = 2;                              // seconds a screen takes to arrive, at most (PACING below)
const NUMBER = "555-0142";                     // a number of the range kept for fiction
const CALLS = "time-1985-calls";               // the calls counted on this terminal (localStorage)
const $ = (id) => document.getElementById(id);
const $screen = $("screen"), $status = $("status"), $crt = $("crt"), $capture = $("capture");
let $tm = $("tm");                               // made anew if a flight's arrival is called off (revive)
document.documentElement.style.setProperty("--cols", COLS);

// ------------------------------------------------------------------ the screen: 24 rows of COLS cells
// each cell a character and a tag: a key of the menu ("R") or the booth, which a click answers to.
// With ?all the characters go onto a tape instead, one screen after another.
let grid = [], cx = 0, cy = 0, dirty = true, tape = null;
const blankRow = () => Array.from({ length: COLS }, () => [" ", null]);
function cls() { if (tape) return void tape.push("\n\n"); grid = Array.from({ length: ROWS }, blankRow); cx = cy = 0; dirty = true; }
function newline() { cx = 0; if (++cy >= ROWS) { grid.shift(); grid.push(blankRow()); cy = ROWS - 1; } }
function put(ch, tag) {
  if (tape) return void tape.push(ch);
  dirty = true;
  if (ch === "\n") return newline();
  if (cx >= COLS) newline();
  grid[cy][cx++] = [ch, tag];
}
const esc = (c) => (c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === "&" ? "&amp;" : c);
function render() {
  let html = "";
  grid.forEach((row, y) => {
    let run = "", tag = null;
    const flush = () => { if (run) html += tag ? `<span data-tag="${tag}">${run}</span>` : run; run = ""; };
    row.forEach(([ch, t], x) => {
      if (y === cy && x === cx && waiting && waiting.key) { flush(); html += `<span class="cur">${esc(ch)}</span>`; tag = null; return; }
      if (t !== tag) { flush(); tag = t; }
      run += esc(ch);
    });
    flush();
    if (y < ROWS - 1) html += "\n";
  });
  $screen.innerHTML = html;
}

// ------------------------------------------------------------------ the line: what comes down it, in order
// { text, tag }  characters, at the speed of the line   { cls }  the screen cleared
// { pause: ms }  the line quiet a while                  { key, then }  wait for a key
// { run }  something done when it is reached
const queue = [];
let waiting = null, credit = 0, last = 0;
// PACING: what comes down the line between two waits (mostly a screen) arrives in at most SCREEN
// seconds, and never slower than 1200 baud, so that a short line still comes a character at a time
let rate = CPS, paced = false;                 // the speed of what is arriving now, set as it starts
function pending() {
  let n = 0;
  for (const it of queue) { if (it.key || it.pause) break; if (it.text !== undefined) n += it.text.length - it.i; }
  return n;
}
const send = (...items) => queue.push(...items);
const text = (s, tag = null) => ({ text: s, tag, i: 0 });
function step(item, instant) {                     // one item, or one character of a text
  if (item.text !== undefined) { put(item.text[item.i++], item.tag); if (item.i >= item.text.length) queue.shift(); return; }
  queue.shift();
  if (item.cls) cls();
  else if (item.run) item.run();
  else if (item.pause && !instant) { waiting = item; setTimeout(() => { if (waiting === item) waiting = null; }, item.pause); }
  else if (item.key) { waiting = item; dirty = true; }
}
function pump(time) {
  if (!waiting && queue.length && !paced) { rate = Math.max(CPS, pending() / SCREEN); paced = true; }
  credit = Math.min(credit + (last ? (time - last) / 1000 : 0) * rate, rate / 4);
  last = time;
  while (!waiting && queue.length) {
    const it = queue[0];
    if (it.text !== undefined && !reduced) { if (credit < 1) break; credit -= 1; }
    step(it, reduced);
    if (it.run) paced = false;                     // what it did may have sent more: pace it anew
  }
  if (waiting || !queue.length) paced = false;
  // drawn only when it changed: a screen redrawn every frame would replace the item under the
  // pointer between press and release, and the click would be lost
  if (dirty) { render(); dirty = false; }
  requestAnimationFrame(pump);
}
// a key or a click: answers a wait for a key, or else lets everything up to the next wait arrive at once
function press(k) {
  if (waiting && waiting.key) { const w = waiting; waiting = null; dirty = true; if (w.then) w.then(k); return; }
  if (waiting && waiting.pause) waiting = null;
  while (queue.length && !(waiting && waiting.key)) step(queue[0], true);
}
// A key of the menu, or a click on one (or on the booth), acts at once: if the screen is still
// arriving, the rest of it arrives first and the choice is made on the menu then. Any other key or
// click only lets the screen arrive, or answers a wait for any key.
function act(k) {
  const was = !!(waiting && waiting.key);
  if (!was) press(" ");
  if (k === "booth") return void travel();          // the booth leaves, wherever it is on the screen
  if (waiting && waiting.key && waiting.then === choose && (was || MENU.some(([m]) => m === k) || k === "T" || k === "?")) return press(k);
  if (was) press(k);
}
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.handedOver) return;
  if (leaving) { if (e.key === "Escape") stay(!e.defaultPrevented); return; }   // the flight has the keys now
  if (e.key.length > 1 && !["Enter", "Escape", " "].includes(e.key)) return;
  e.preventDefault();
  act(e.key.length === 1 ? e.key.toUpperCase() : e.key);
});
document.addEventListener("click", (e) => {                   // anywhere: the frame and the dark around it too
  if (leaving || String(getSelection()).trim()) return;          // the end of a selection, to copy: not a click
  const t = e.target.closest && e.target.closest("#screen [data-tag]");
  act(t ? t.dataset.tag : " ");
});

// ------------------------------------------------------------------ the status line of the terminal
let online = false, since = 0;
const hms = (ms) => { const s = Math.floor(ms / 1000); return [s / 3600, (s / 60) % 60, s % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":"); };
setInterval(() => {
  const left = online ? ` ONLINE  ${hms(Date.now() - since)}` : " OFFLINE", right = online ? "1200 8N1 " : "";
  $status.textContent = left + " ".repeat(Math.max(1, COLS - left.length - right.length)) + right;
}, 250);

// ------------------------------------------------------------------ the site's words, as the terminal shows them
function ascii(html) {
  const s = new DOMParser().parseFromString(String(html ?? ""), "text/html").body.textContent || "";
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[‘’′]/g, "'").replace(/[“”″]/g, '"')
    .replace(/–/g, "-").replace(/—/g, "--").replace(/…/g, "...").replace(/×/g, "x").replace(/·/g, "-")
    .replace(/[   ]/g, " ").replace(/[^\x20-\x7e]/g, "")   // what such a terminal could not show is lost
    .replace(/\(\s*\)/g, "").replace(/\s+/g, " ").trim();
}
const W = COLS - 4;                               // the width of running text
function wrap(s, width = W, indent = 2, first = indent) {
  const out = []; let line = " ".repeat(first);
  for (const w of String(s).split(" ").filter(Boolean)) {
    if (line.trim() && line.length + 1 + w.length > width) { out.push(line); line = " ".repeat(indent) + w; }
    else line += (line.trim() ? " " : "") + w;
  }
  if (line.trim()) out.push(line);
  return out;
}
const center = (s, w) => { const l = Math.max(0, Math.floor((w - s.length) / 2)); return (" ".repeat(l) + s).padEnd(w).slice(0, w); };
// a row of cells, written to at columns, then sent down the line (its trailing spaces are not)
const row = () => Array.from({ length: COLS }, () => [" ", null]);
function at(cells, col, s, tag = null) { [...s].forEach((ch, i) => { if (col + i < COLS) cells[col + i] = [ch, tag]; }); return cells; }
function sendRow(cells) {
  let end = COLS; while (end > 0 && cells[end - 1][0] === " ") end--;
  for (let i = 0; i < end;) { const tag = cells[i][1]; let s = ""; while (i < end && cells[i][1] === tag) s += cells[i++][0]; send(text(s, tag)); }
  send(text("\n"));
}

// ------------------------------------------------------------------ the board
let C = null, calls = 0;
// The site's content, read at the first need and read again while it could not be (a line that
// brings nothing gives up after twelve seconds)
let reading = null;
function content() {
  if (C) return Promise.resolve(C);
  return (reading ||= fetch("/content.json", { cache: "no-cache", signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
    .then((c) => { C = c; timeMachine($tm, HERE, { stops: C.eras || [] }); return C; })
    .finally(() => { reading = null; }));
}
const MENU = [["R", "Research"], ["P", "Papers"], ["N", "News"], ["S", "Seminar"], ["J", "Join us"], ["W", "Who we are"], ["G", "Goodbye"]];
const BOOTH = [".-.", "|=|", "|#|", "'-'"];      // the time machine, unlabelled, in a corner
// the menu, in rows (two items to a row when narrow, four when wide), with the booth beside it
function menu() {
  const per = NARROW ? 2 : 4, step = NARROW ? 17 : 18, rows = [row()];
  MENU.forEach(([k, name], i) => {
    if (i % per === 0) rows.push(row());
    at(rows[rows.length - 1], (NARROW ? 2 : 4) + (i % per) * step, `[${k}] ${name}`, k);
  });
  rows.push(row());
  rows.slice(-4).forEach((r, i) => at(r, COLS - (NARROW ? 4 : 6), BOOTH[i], "booth"));
  rows.forEach(sendRow);
}
function welcome() {
  const note = C.site.headline_note && Array.isArray(C.site.headline_note.lines) ? C.site.headline_note.lines.join(" ") : "";
  const head = ascii(C.site.headline + (note ? " - " + note : ""));
  const L = NARROW ? 2 : 4, B = COLS - 2 * L - 2;                       // the box's margin and inner width
  const title = NARROW ? ascii(C.site.title).toUpperCase() : ascii(C.site.title).toUpperCase().split("").join(" ");
  const inside = ["", center(title, B), "", ...wrap(head, B - 4, 0, 0).map((s) => center(s, B))];
  ["." + "-".repeat(B) + ".", ...inside.map((s) => "|" + s.padEnd(B) + "|"), "'" + "-".repeat(B) + "'"].forEach((s) => sendRow(at(row(), L, s)));
  sendRow(row());
  const now = new Date(), two = (v) => String(v).padStart(2, "0");
  const when = `${two(now.getMonth() + 1)}/${two(now.getDate())}/85  ${now.getHours() % 12 || 12}:${two(now.getMinutes())} ${now.getHours() < 12 ? "AM" : "PM"}`;
  if (NARROW) {
    [...wrap(ascii(C.group.address), COLS - 4, 2, 2).slice(0, 3), `  Sysop: ${ascii(C.people.pi.name)}`,
      `  Total # of log-ons: ${calls}`, `  ${when}`].forEach((s) => sendRow(at(row(), 0, s)));
  } else {
    const cell = ["     _.-~~~~~-._", "   .'  o-----o  '.", "  /   / \\   / \\   \\", " |   o---o-o---o   |", "  \\   \\ /   \\ /   /", "   '.  o-----o  .'", "     '-._____.-'"];
    const info = [...wrap(ascii(C.group.address), 48, 0, 0).slice(0, 2), "",
      `Sysop: ${ascii(C.people.pi.name)}`, `Total # of log-ons: ${calls}`, when];
    cell.forEach((s, i) => { const r = at(row(), 4, s); at(r, 28, info[i] || ""); sendRow(r); });
  }
  menu();
}
function mainMenu() {                                   // on coming back: the menu alone, which is quicker
  send({ cls: true });
  const name = `${ascii(C.site.title).toUpperCase()}${NARROW ? "" : "  -  MAIN MENU"}`;
  sendRow(at(row(), NARROW ? 2 : 4, name));
  sendRow(at(row(), NARROW ? 2 : 4, "-".repeat(name.length)));
  menu();
  prompt();
}
const prompt = () => send(text(NARROW ? "  Command (R,P,N,S,J,W,G,?)? " : "    Command (R,P,N,S,J,W,G or ? for menu)? "), { key: true, then: choose });
function choose(k) {
  if (k === "booth" || k === "T") { travel(); return send({ key: true, then: choose }); }
  if (k === "G") return goodbye();
  if (k === "?") return mainMenu();
  if (SECTIONS[k]) { send(text(k)); return show(k); }
  send({ key: true, then: choose });                   // any other key: still waiting
}

// each section: its title and its lines, from the site's content (narrower lines on a narrow screen)
const SECTIONS = {
  R: ["Research", () => [...wrap(ascii(C.research.intro_html)), "",
    ...C.research.lines.flatMap((l) => [`  * ${ascii(l.title)}`, ...wrap(ascii(l.question), W, 4), ""])]],
  P: ["Papers", () => C.publications.flatMap((p, i) => [...wrap(`${String(i + 1).padStart(2)}. ${ascii(p.title)}`, W, 6, 2),
    ...wrap(ascii(p.authors_html), W, 6), ...wrap(ascii(p.venue_html), W, 6), ""])],
  N: ["News", () => C.news.flatMap((n) => [...(NARROW ? [`  ${n.date}`, ...wrap(ascii(n.text_html), W, 4)] : wrap(`${n.date}  ${ascii(n.text_html)}`, W, 14, 2)), ""])],
  S: ["Seminar", () => [...wrap(ascii(C.seminars.series.name).toUpperCase()), ...wrap(ascii(C.seminars.series.description_html)), "",
    ...C.seminars.sessions.flatMap((t) => NARROW
      ? [`  No. ${t.no}  ${t.date}`, ...wrap(ascii(t.title), W, 4), ...wrap(ascii(t.speaker), W, 4), ""]
      : [...wrap(`No. ${String(t.no).padStart(2)}  ${t.date}  ${ascii(t.title)}`, W, 22, 2),
        ...wrap(ascii(t.speaker) + (t.affiliation ? ", " + ascii(t.affiliation) : ""), W, 22, 22), ""])]],
  J: ["Join us", () => [...wrap(ascii(C.join.intro)), "",
    ...C.join.openings.flatMap((o) => [`  * ${ascii(o.title)}`, ...wrap(ascii(o.summary_html), W, 4), ""]), ...wrap(`Write to ${C.group.email}.`)]],
  W: ["Who we are", () => [`  ${ascii(C.people.pi.name)}`, ...wrap(ascii(C.people.pi.position)), `  ${C.people.pi.email}`, "",
    ...wrap(ascii(C.people.pi.bio_short_html)), "", ...wrap(ascii(C.people.members_note || ""))]],
};
function show(k, all = false) {
  const [title, make] = SECTIONS[k], m = NARROW ? "  " : "    ";
  send({ cls: true }, text(`${m}${title.toUpperCase()}\n${m}${"=".repeat(title.length)}\n\n`));
  let n = 3;
  for (const l of make()) {
    if (!all && n >= ROWS - 2) { send(text(`\n${m}[More]   `), text("[Q] Quit", "Q"), { key: true, then: more }, { cls: true }); n = 0; }
    send(text(l + "\n")); n++;
  }
  if (!all) send(text(`\n${m}Press any key for the main menu.`), { key: true, then: () => mainMenu() });
}
// at [More]: Q (or Escape) leaves the section for the menu; any other key turns the page
function more(k) { if (k === "Q" || k === "Escape") { queue.length = 0; mainMenu(); } }

function goodbye() {
  send(text(`G\n\n${NARROW ? "  " : "    "}Thank you for calling. Hanging up ...\n`), { pause: 1100 },
    { run: () => { online = false; } }, text("\nNO CARRIER\n\n"), text("Press any key to dial again."), { key: true, then: dial });
}
function dial() {
  try { calls = (Number(localStorage.getItem(CALLS)) || 0) + 1; localStorage.setItem(CALLS, String(calls)); } catch { calls = 1; }
  const got = content();                           // the board's content comes while the modem dials
  send({ cls: true }, text("ATZ\n"), { pause: 250 }, text("OK\n"), { pause: 200 }, text(`ATX1DT ${NUMBER}\n`), { pause: 1500 });
  got.then(() => {
    send(text("CONNECT 1200\n"), { pause: 450 }, { run: () => { online = true; since = Date.now(); } }, { cls: true });
    welcome();
    prompt();
  }, () => send(text("NO CARRIER\n\n"), text("The site's content could not be read.\nPress any key to dial again."), { key: true, then: dial }));
}

// ------------------------------------------------------------------ the time machine
// The booth in the corner of the menu (or the key T) leaves: the screen fades as a phosphor does,
// the booth burns bright, and then the link #tm, laid over the booth's characters, is followed. The
// site's flight starts from there: its booth appears where the characters were, in their amber,
// turns blue as it lifts, and the screen gives way to the tunnel. Escape calls it off.
// An Escape after the link was followed but before the flight has begun (its code still on the way)
// is handed to the flight as it starts, before it is drawn: the flight's own Escape calls it off.
const FLIGHT = "/assets/js/lib/timeflight.js";   // the site's flight, which modules/timemachine.js loads
let launched = false, watch = null;
function handOver() {
  const w = (watch = new MutationObserver(() => {
    if (!document.querySelector(".tm-flight")) return;
    w.disconnect(); watch = null;
    const esc = new KeyboardEvent("keydown", { key: "Escape" });
    esc.handedOver = true; dispatchEvent(esc);
    if (document.activeElement === $tm) $tm.blur();
  }));
  w.observe(document.body, { childList: true });
  setTimeout(() => { if (watch === w) { w.disconnect(); watch = null; } }, 8000);
}
let leaving = false, leaveTimer = 0;
function travel() {
  const spans = [...$screen.querySelectorAll('[data-tag="booth"]')];
  if (!spans.length || leaving) return;
  if (!$tm.dataset.stops) { location.href = $tm.href; return; }          // no list of stops: the timetable
  const rs = spans.map((s) => s.getBoundingClientRect()), left = Math.min(...rs.map((r) => r.left)), top = Math.min(...rs.map((r) => r.top));
  Object.assign($tm.style, { left: `${left}px`, top: `${top}px`, width: `${Math.max(...rs.map((r) => r.right)) - left}px`, height: `${Math.max(...rs.map((r) => r.bottom)) - top}px` });
  if (reduced) return void $tm.click();                                 // no flight then: the link leads to the timetable
  if (watch) { watch.disconnect(); watch = null; }                      // called off, then asked for again
  leaving = true;
  import(FLIGHT).catch(() => {});
  $screen.classList.add("leaving");
  leaveTimer = setTimeout(() => { $screen.classList.add("gone"); launched = true; $tm.click(); }, 480);
}
// A flight that arrived when the next page did not open after all (its loading stopped, by the
// browser's Stop or an Escape). The site's time machine calls such a trip off itself on Escape
// (modules/timemachine.js, hold); should it be an older one that does not, the picture goes here and
// the booth gets a time machine as new.
function revive() {
  document.querySelectorAll(".tm-flight").forEach((c) => c.remove());
  const fresh = $tm.cloneNode(false);
  fresh.style.visibility = "";
  $tm.replaceWith(fresh); $tm = fresh;
  if (C) timeMachine($tm, HERE, { stops: C.eras || [] });
}
// pending: an Escape the flight has not taken (it had not begun, or it had arrived)
function stay(pending = false) {
  clearTimeout(leaveTimer);
  if (document.querySelector(".tm-flight")) revive();                  // arrived, but still here
  else if (pending && launched) handOver();
  leaving = false; launched = false; $screen.classList.remove("leaving", "gone");
  setTimeout(() => { if (document.activeElement === $tm) $tm.blur(); }, 30);   // the flight's Escape focuses its link
}
addEventListener("pageshow", (e) => { if (e.persisted) stay(); });      // back from another year

// ------------------------------------------------------------------ the call
function start() {
  if (!ALL) return dial();
  content().then(capture, () => {
    $crt.hidden = true; document.body.classList.add("all"); $capture.hidden = false; $capture.textContent = "The site's content could not be read.";
  });
}
// ?all: every screen of a session, one after another, on one page
function capture() {
  tape = [];
  calls = 1;
  welcome();
  send({ cls: true }, text(`    ${ascii(C.site.title).toUpperCase()}  -  MAIN MENU\n`));   // as on coming back to the menu
  for (const k of Object.keys(SECTIONS)) show(k, true);
  while (queue.length) step(queue[0], true);
  $crt.hidden = true; document.body.classList.add("all");
  $capture.hidden = false; $capture.textContent = tape.join("");
}

cls();
requestAnimationFrame(pump);
start();
