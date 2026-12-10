// 1981: the department's time-sharing computer, on a printing terminal (index.html, style.css).
// What the computer prints waits in a queue and comes out a character at a time; the reader types
// at the prompt, or clicks a command printed on the paper. With ?all (dev/check.mjs) everything is
// printed at once: the plan, and every file of the lab head's directory.
import { reduced, ALL, timeMachine } from "../core.js";

const HERE = 1981;
// forty columns in a narrow window, and on a touch screen whichever way it is held (its shorter side)
const NARROW = Math.min(innerWidth, screen.width, ...(matchMedia("(pointer: coarse)").matches ? [screen.height] : [])) < 640;
// iOS zooms in on a text field whose type is under 16px when it is focused; the page keeps its scale
// (pinching still zooms there)
if (/iP(hone|ad|od)/.test(navigator.platform) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
  document.querySelector('meta[name="viewport"]')?.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1");
}
const COLS = NARROW ? 40 : 80;                   // forty columns on a narrow screen
const W = NARROW ? 38 : 72;                      // the width of running text
const CPS = 180;                                 // the terminal prints 180 characters a second, at least
const PRINTOUT = 2.5;                            // seconds a printout takes, at most (PACING below)
const TYPED = 12;                                // a command typed by hand, about twelve keys a second
const HOST = "physics", LOGIN = "shiling";
const FILES = { research: "what we ask", papers: "our papers, newest first", news: "what happened lately", seminar: "the seminar we run", openings: "how to join us" };
const $ = (id) => document.getElementById(id);
const feed = $("feed"), paper = $("paper");
let $tm = $("tm");                               // made anew if a flight's arrival is called off (revive)
const start = new Date();                        // when this terminal's session began (the visitor's own)
const WEEKDAY = new Date(1981, start.getMonth(), start.getDate()).getDay();   // that date's weekday in 1981
document.documentElement.style.setProperty("--cols", COLS);

// ------------------------------------------------------------------ the paper: lines of runs of characters
let line, span, tag = null, col = 0;
function newLine() { line = document.createElement("div"); line.className = "ln"; paper.appendChild(line); span = null; col = 0; }
function putc(ch, t = null) {
  if (ch === "\n") return newLine();
  if (col >= COLS) newLine();
  if (!span || t !== tag) {
    span = document.createElement("span");
    if (t) span.dataset.tag = t;
    line.appendChild(span); tag = t;
  }
  span.textContent += ch; col++;
}
// The newest line stays in view while it prints, unless the reader scrolls back; a finished
// printout is drawn back to its first line for reading.
let stuck = true, auto = 0;                      // auto: where the paper was last drawn to by follow()
const follow = () => { if (stuck) { feed.scrollTop = feed.scrollHeight; auto = feed.scrollTop; } };
feed.addEventListener("wheel", (e) => { if (e.deltaY < 0) stuck = false; }, { passive: true });
feed.addEventListener("touchmove", () => { stuck = false; }, { passive: true });
feed.addEventListener("scroll", () => {
  if (feed.scrollTop < auto - 4) stuck = false;                // scrolled up: by the scrollbar, or a key
  if (feed.scrollHeight - feed.scrollTop - feed.clientHeight < 30) stuck = true;
}, { passive: true });
function readFrom(el) {
  if (!el) return;
  const top = feed.scrollTop + el.getBoundingClientRect().top - feed.getBoundingClientRect().top;
  if (feed.scrollHeight - top <= feed.clientHeight) return;            // all of it is in view already
  stuck = false;
  feed.scrollTo({ top: top - parseFloat(getComputedStyle(paper).lineHeight), behavior: reduced ? "auto" : "smooth" });
}

// ------------------------------------------------------------------ what is still to be printed
// { text, tag, rate }  characters    { pause: ms }    { run }    { prompt }  then the keyboard is the reader's
const queue = [];
let busy = null, credit = 0, last = 0, typing = false, loggingIn = false, field = null;
let promptLine = null, mark = null;              // the line of the prompt, and of the command now answered
// PACING: a printout (what comes before the next prompt or pause) takes at most PRINTOUT seconds,
// and never comes slower than 180 characters a second; what is typed by hand keeps its own pace
let fast = CPS, paced = false;
function pending() {
  let n = 0;
  for (const it of queue) { if (it.prompt || it.pause) break; if (it.text !== undefined && it.rate === CPS) n += it.text.length - it.i; }
  return n;
}
const send = (...items) => queue.push(...items);
const text = (s, t = null, rate = CPS) => ({ text: s, tag: t, rate, i: 0 });
function step(item, instant) {
  if (item.text !== undefined) { putc(item.text[item.i++], item.tag); if (item.i >= item.text.length) queue.shift(); return; }
  queue.shift();
  if (item.run) item.run();
  else if (item.pause && !instant) { busy = item; setTimeout(() => { if (busy === item) busy = null; }, item.pause); }
  else if (item.prompt) { typing = true; loggingIn = !!item.login; openField(); follow(); readFrom(mark); mark = null; }
}
// the seconds since the last frame pay for characters, each costing 1/rate of a second
function pump(time) {
  if (!busy && !leaving && !typing && queue.length && !paced) { fast = Math.max(CPS, pending() / PRINTOUT); paced = true; }
  credit = Math.min(credit + (last ? (time - last) / 1000 : 0), 0.25);
  last = time;
  while (!busy && !leaving && queue.length && !typing) {      // while a booth leaves, the printer waits
    const item = queue[0];
    if (item.text !== undefined && !reduced) { const cost = 1 / (item.rate === CPS ? fast : item.rate); if (credit < cost) break; credit -= cost; }
    step(item, reduced);
    if (item.run) paced = false;                   // a command run may have sent its answer: pace it anew
  }
  if (busy || typing || leaving || !queue.length) paced = false;
  if (!typing && !leaving) follow();
  requestAnimationFrame(pump);
}
function flushAll() { if (leaving) return; busy = null; while (queue.length && !typing && !leaving) step(queue[0], true); follow(); }

// ------------------------------------------------------------------ the site's words, as plain characters
function ascii(html) {
  const s = new DOMParser().parseFromString(String(html ?? ""), "text/html").body.textContent || "";
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[‘’′]/g, "'").replace(/[“”″]/g, '"')
    .replace(/–/g, "-").replace(/—/g, "--").replace(/…/g, "...").replace(/×/g, "x").replace(/·/g, "-")
    .replace(/[   ]/g, " ").replace(/[^\x20-\x7e]/g, "").replace(/\(\s*\)/g, "").replace(/\s+/g, " ").trim();
}
function wrap(s, width = W, indent = 0, first = indent) {
  const out = []; let l = " ".repeat(first);
  for (const w of String(s).split(" ").filter(Boolean)) {
    if (l.trim() && l.length + 1 + w.length > width) { out.push(l); l = " ".repeat(indent) + w; }
    else l += (l.trim() ? " " : "") + w;
  }
  if (l.trim()) out.push(l);
  return out;
}
const pad = (s, n) => (s + " ".repeat(n)).slice(0, Math.max(n, s.length));
const hhmm = (d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
const DAY = "Sun Mon Tue Wed Thu Fri Sat".split(" "), MON = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const sendLines = (list) => list.forEach((s) => send(text(s + "\n")));
const cmdLink = (c) => text(c, `cmd:${c}`);           // a command printed on the paper, which a click runs

// ------------------------------------------------------------------ what the computer answers
let C = null, booths = 0;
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
// a command that reads the lab head's plan or files waits for the site's content
const READS = /^\s*(finger\s+\S|cat\s|more\s)/;
function answer(c) {
  if (C || !READS.test(c)) return command(c);
  content().then(() => command(c), () => command(c));
}
const BOOTH = [".-.", "|=|", "|#|", "'-'"];
// the time machine at full size, for one who asks for it by name (time machine, 时光机, booth)
const BIG_BOOTH = [
  "     _.---._", "  .-'       '-.", " |_____________|", " |  TELEPHONE  |", " |=============|", " | .---. .---. |", " | |   | |   | |",
  " | |---| |---| |", " | |   | |   | |", " | |---| |---| |", " | |   | |   | |", " | '---' '---' |", " |_____________|", "[_______________]",
];
const CALLS = ["timemachine", "时光机", "shiguangji", "booth", "phonebooth", "telephonebooth"];
// a booth printed on the paper: its characters carry one tag, so that a click can find them all
function booth(lines, at) {
  const id = `booth:${++booths}`;
  for (const b of lines) { const lead = b.length - b.trimStart().length; send(text(" ".repeat(at + lead)), text(b.trim(), id), text("\n")); }
  return id;
}
let called = null;                              // the large booth printed last: "go" sets it off
function bigBooth() {
  send(text("\n"));
  const id = booth(BIG_BOOTH, Math.floor((COLS - 17) / 2));
  send(text("\n" + " ".repeat(Math.floor((COLS - 23) / 2)) + "T I M E   M A C H I N E\n\n"));
  const hint = NARROW ? ["Click the booth (or type go),", "and it takes you to another year."] : ["Click the booth (or type go), and it takes you to another year."];
  for (const l of hint) send(text(" ".repeat(Math.max(0, Math.floor((COLS - l.length) / 2))) + l + "\n"));
  return (called = id);
}
const HELP = [
  ["finger [name]", "who is on, or a person's plan", `finger ${LOGIN}`],
  ["cat file", "print a file", `cat ~${LOGIN}/papers`],
  ["ls [directory]", "list a directory", `ls ~${LOGIN}`],
  ["who", "who is logged on", "who"],
  ["help", "this list", null],
  ["logout", "leave the terminal", null],
];
function finger() {
  if (!C) return send(text(`finger: ${LOGIN}: the plan cannot be read (the site's content could not be read).\n`));
  const pi = C.people.pi, note = C.site.headline_note && Array.isArray(C.site.headline_note.lines) ? C.site.headline_note.lines.join(" ") : "";
  sendLines(NARROW
    ? [`Login name: ${LOGIN}`, `In real life: ${ascii(pi.name)}`, `Directory: /usr/${LOGIN}`, "Shell: /bin/csh", ...wrap(`Project: ${ascii(C.site.tagline)}`, W, 2, 0)]
    : [`${pad(`Login name: ${LOGIN}`, 40)}In real life: ${ascii(pi.name)}`, `${pad(`Directory: /usr/${LOGIN}`, 40)}Shell: /bin/csh`,
      `Project: ${ascii(C.site.tagline)}`]);
  sendLines(["Plan:", ...wrap(`${ascii(C.site.title).toUpperCase()}  --  ${ascii(C.site.headline)}`), ...(note ? wrap(`(${ascii(note)})`) : []), "",
    ...wrap(ascii(C.research.intro_html)), "", ...wrap(ascii(C.group.address)), C.group.email, "", "More, in my directory:"]);
  for (const [f, what] of Object.entries(FILES)) {
    send(text("  "), cmdLink(`cat ~${LOGIN}/${f}`), text(NARROW ? "\n" : " ".repeat(14 - f.length) + what + "\n"));
  }
  booth(BOOTH, COLS - 6);
}
const FILE_TEXT = {
  research: () => C.research.lines.flatMap((l) => [ascii(l.title).toUpperCase(), ...wrap(ascii(l.question), W, 2, 2), "", ...wrap(ascii(l.text_html)), ""]),
  papers: () => C.publications.flatMap((p, i) => [...wrap(`${String(i + 1).padStart(2)}. ${ascii(p.title)}`, W, 4, 0), ...wrap(ascii(p.authors_html), W, 4, 4), ...wrap(ascii(p.venue_html), W, 4, 4), ""]),
  news: () => C.news.flatMap((n) => [...(NARROW ? [n.date, ...wrap(ascii(n.text_html), W, 2, 2)] : wrap(`${n.date}  ${ascii(n.text_html)}`, W, 12, 0)), ""]),
  seminar: () => [ascii(C.seminars.series.name).toUpperCase(), ...wrap(ascii(C.seminars.series.description_html)), "",
    ...C.seminars.sessions.flatMap((t) => NARROW
      ? [`No. ${t.no}  ${t.date}`, ...wrap(ascii(t.title), W, 2, 2), ...wrap(ascii(t.speaker), W, 2, 2), ""]
      : [...wrap(`No. ${String(t.no).padStart(2)}  ${t.date}  ${ascii(t.title)}`, W, 20, 0), ...wrap(ascii(t.speaker) + (t.affiliation ? ", " + ascii(t.affiliation) : ""), W, 20, 20), ""])],
  openings: () => [...wrap(ascii(C.join.intro)), "",
    ...C.join.openings.flatMap((o) => [ascii(o.title).toUpperCase(), ...wrap(ascii(o.summary_html), W, 2, 2), ""]), `Write to ${C.group.email}.`],
};
// a path in the lab head's directory: ~shiling/papers or /usr/shiling/papers
const fileOf = (path) => { const m = /^(?:~|\/usr\/)shiling\/([a-z]+)$/.exec(path || ""); return m && FILE_TEXT[m[1]] ? m[1] : null; };
function command(raw) {
  const [cmd, ...args] = raw.trim().split(/\s+/);
  mark = promptLine;
  if (!cmd) return prompt();
  if (CALLS.includes(raw.trim().toLowerCase().replace(/[\s_-]+/g, ""))) {           // the time machine, by name
    bigBooth();
    return prompt();
  }
  if (cmd === "go" && called) { travel(called); return prompt(); }                     // after it, from the keyboard
  if (cmd === "help" || cmd === "?") {
    sendLines([...wrap("Commands on this terminal (type one, or click an example):"), ""]);
    for (const [use, what, example] of HELP) {
      if (NARROW) send(text(`  ${pad(use, 16)}`), ...(example ? [cmdLink(example)] : []), text(`\n    ${what}\n`));
      else send(text(`  ${pad(use, 18)}${pad(what, 33)}`), ...(example ? [cmdLink(example)] : []), text("\n"));
    }
    sendLines(["", ...wrap("Up and down bring back earlier commands; Tab completes a name.")]);
    return prompt();
  }
  if (cmd === "finger" && !args.length) {
    sendLines(NARROW ? [`guest   Visitor   00  ${DAY[WEEKDAY]} ${hhmm(start)}`]
      : ["Login       Name              TTY Idle    When            Office", `${pad("guest", 9)}${pad("Visitor", 22)}00      ${DAY[WEEKDAY]} ${hhmm(start)}`]);
  } else if (cmd === "finger") {
    for (const a of args) {
      if ([LOGIN, "liang", "shiling.liang"].includes(a.toLowerCase())) finger();
      else send(text(`finger: ${a}: no such user.\n`));
    }
  } else if (cmd === "cat" || cmd === "more") {
    if (!args.length) send(text(`usage: ${cmd} file\n`));
    for (const a of args) {
      const f = fileOf(a);
      if (f && C) sendLines(FILE_TEXT[f]());
      else if (f) send(text(`${cmd}: ${a}: cannot be read (the site's content could not be read)\n`));
      else send(text(cmd === "cat" ? `cat: can't open ${a}\n` : `${a}: No such file or directory\n`));
    }
  } else if (cmd === "ls") {
    for (const a of args) {
      if (/^(?:~|\/usr\/)shiling\/?$/.test(a)) send(text(Object.keys(FILES).sort().join("  ") + "\n"));
      else if (fileOf(a)) send(text(a.replace(/^~shiling/, "/usr/shiling") + "\n"));
    }
  } else if (cmd === "who") {
    send(text(`guest    tty00   ${MON[start.getMonth()]} ${String(start.getDate()).padStart(2)} ${hhmm(start)}\n`));
  } else if (cmd === "logout" || cmd === "exit") {
    const banner = C ? `${ascii(C.group.department)} (${HOST})` : HOST;
    send(...(cmd === "exit" ? [text("logout\n")] : []), { pause: 600 }, text(`\n\n${banner}\n\nlogin: `), { prompt: true, login: true });
    return;
  } else {
    send(text(`${cmd}: Command not found.\n`));
  }
  prompt();
}
function prompt() { send({ run: () => { promptLine = line; } }, text(`${HOST}% `), { prompt: true }); }
// a command as if typed by hand at the prompt, then run
function run(c) {
  if (field) { field.remove(); field = null; }
  typing = false;
  send(text(c, null, TYPED), { pause: 250 }, text("\n"), { run: () => { remember(c); answer(c); } });
}

// ------------------------------------------------------------------ the keyboard, and the pointer
// The prompt's line is a plain text field on the paper, so every key works as on any keyboard today
// (Backspace, Delete, the arrows, Home and End, selecting, pasting). Enter runs the line; the up and
// down arrows bring back earlier lines; Tab completes a command or a file of the lab head's directory.
const history = [];
let back = 0, draft = "";                        // which earlier line the field shows (history.length: none), and the line being typed
function remember(c) { c = c.trim(); if (c && history[history.length - 1] !== c) history.push(c); }
function openField() {
  field = document.createElement("input");
  Object.assign(field, { type: "text", maxLength: COLS - 10, spellcheck: false, autocomplete: "off" });
  field.setAttribute("autocapitalize", "off");
  field.setAttribute("autocorrect", "off");
  field.setAttribute("aria-label", loggingIn ? "Login name" : "Command");
  field.className = "field";
  field.addEventListener("keydown", onField);
  field.addEventListener("input", () => { stuck = true; follow(); });   // what is typed is in view
  line.appendChild(field);
  back = history.length; draft = "";
  field.focus({ preventScroll: true });
}
function onField(e) {
  if (e.isComposing || e.keyCode === 229) return;  // an input method is composing (pinyin, say): its keys
  if (leaving) { if (e.key !== "Escape") e.preventDefault(); return; }   // the booth is leaving: the flight has the keys
  if (e.key === "Enter") {
    e.preventDefault();
    e.stopPropagation();                         // the page's own key handler would print the answer at once
    const v = field.value;
    field.remove(); field = null; typing = false; stuck = true;
    for (const ch of v) putc(ch);                // what was typed stays printed on the paper
    putc("\n");
    if (loggingIn) { loggingIn = false; send(text(`Welcome, ${v.trim() || "guest"}.\n`)); return prompt(); }
    remember(v);
    answer(v);
  } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
    e.preventDefault();
    if (back === history.length) draft = field.value;                    // the line being typed, kept
    back = Math.max(0, Math.min(history.length, back + (e.key === "ArrowUp" ? -1 : 1)));
    field.value = back < history.length ? history[back] : draft;
    field.setSelectionRange(field.value.length, field.value.length);
  } else if (e.key === "Tab" && !e.shiftKey && complete()) {
    e.preventDefault();                          // with nothing to complete, Tab moves on as everywhere
  }
}
// Tab: the word before the cursor is completed as far as it can only go one way
const WORDS = ["finger", "cat", "ls", "who", "help", "logout", LOGIN, `~${LOGIN}/`, ...Object.keys(FILES).map((f) => `~${LOGIN}/${f}`)];
function complete() {
  const v = field.value, at = field.selectionStart, from = v.lastIndexOf(" ", at - 1) + 1, word = v.slice(from, at);
  const hits = WORDS.filter((w) => w.startsWith(word) && w !== word);
  if (!word || !hits.length) return false;
  let common = hits[0];
  for (const h of hits) while (!h.startsWith(common)) common = common.slice(0, -1);
  const add = common.slice(word.length) + (hits.length === 1 && !common.endsWith("/") ? " " : "");
  if (add) field.setRangeText(add, at, at, "end");
  return true;
}
// A key while it prints lets the rest come out at once, and a letter then goes to the field. At the
// prompt, a key that types, pressed elsewhere, goes to the field; the keys that move about the page
// (Page Up, the arrows, Home, End) move about it.
const into = (ch) => { field.setRangeText(ch, field.selectionStart, field.selectionEnd, "end"); stuck = true; follow(); };
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.handedOver) return;
  if (leaving) { if (e.key === "Escape") stay(!e.defaultPrevented); return; }
  if (!typing) {
    if (e.key.length === 1 || e.key === "Enter") { e.preventDefault(); flushAll(); if (field && e.key.length === 1) into(e.key); }
    return;
  }
  if (!field || document.activeElement === field || !(e.key.length === 1 || ["Enter", "Backspace", "Delete"].includes(e.key))) return;
  field.focus({ preventScroll: true });
  if (e.key.length === 1) { e.preventDefault(); into(e.key); }
  else if (e.key === "Enter") onField(e);
  else { stuck = true; follow(); }
});
const COARSE = matchMedia("(pointer: coarse)").matches;          // a touch screen
feed.addEventListener("click", (e) => {
  if (leaving || String(getSelection()).trim()) return;          // the end of a selection, to copy: not a click
  const t = e.target.closest("[data-tag]"), what = t && t.dataset.tag;
  if (!typing) flushAll();
  if (what && what.startsWith("booth")) return travel(what);
  if (!typing) return;
  if (what && what.startsWith("cmd:")) {
    stuck = true;
    if (loggingIn) {                             // at login: in as a guest (or the name typed), then the command
      const v = field.value.trim() || "guest";
      field.remove(); field = null; loggingIn = false;
      for (const ch of v) putc(ch);
      putc("\n");
      send(text(`Welcome, ${v}.\n`), { run: () => { promptLine = line; } }, text(`${HOST}% `));
    }
    run(what.slice(4));
  } else if (field && e.target !== field) {
    if (COARSE) { stuck = true; field.focus(); follow(); } else field.focus({ preventScroll: true });   // a tap is to type
  }
});

// ------------------------------------------------------------------ the time machine
// A booth on the paper leaves when it is clicked (or, the large one, on "go"): its ink darkens and lifts
// a little off the sheet, then the link #tm, laid over its characters, is followed. The site's
// flight starts from there: its booth appears where the drawing was, in the ink's colour, turns blue
// as it rises, and the paper gives way to the tunnel. Escape calls it off.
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
    if (field) field.focus({ preventScroll: true });
  }));
  w.observe(document.body, { childList: true });
  setTimeout(() => { if (watch === w) { w.disconnect(); watch = null; } }, 8000);
}
let leaving = null, leaveTimer = 0;
function travel(id) {
  const spans = [...paper.querySelectorAll(`[data-tag="${id}"]`)];
  if (!spans.length || leaving) return;
  if (!$tm.dataset.stops) { location.href = $tm.href; return; }          // no list of stops: the timetable
  const v = feed.getBoundingClientRect();
  if (spans[0].getBoundingClientRect().top < v.top || spans[spans.length - 1].getBoundingClientRect().bottom > v.bottom) {
    stuck = false; spans[Math.floor(spans.length / 2)].scrollIntoView({ block: "center" });   // seen as it leaves
  }
  const rs = spans.map((s) => s.getBoundingClientRect()), left = Math.min(...rs.map((r) => r.left)), top = Math.min(...rs.map((r) => r.top));
  Object.assign($tm.style, { left: `${left}px`, top: `${top}px`, width: `${Math.max(...rs.map((r) => r.right)) - left}px`, height: `${Math.max(...rs.map((r) => r.bottom)) - top}px` });
  if (reduced) return void $tm.click();                                 // no flight then: the link leads to the timetable
  if (watch) { watch.disconnect(); watch = null; }                      // called off, then asked for again
  leaving = spans;
  import(FLIGHT).catch(() => {});
  spans.forEach((s) => s.classList.add("lift"));
  leaveTimer = setTimeout(() => { spans.forEach((s) => s.classList.add("gone")); launched = true; $tm.click(); }, 380);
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
  if (leaving) leaving.forEach((s) => s.classList.remove("lift", "gone"));
  leaving = null; launched = false;
  setTimeout(() => {                             // after the flight's own Escape, which focuses its link
    if (document.activeElement === $tm) $tm.blur();
    if (field) field.focus({ preventScroll: true });
  }, 30);
}
addEventListener("pageshow", (e) => { if (e.persisted) stay(); });      // back from another year

// ------------------------------------------------------------------ the session
const WELCOME = () => [
  ...wrap("Welcome to physics, the department's time-sharing computer."),
  ...(NARROW
    ? ["Type a command after the % sign", [text("(try "), cmdLink("help"), text("), or click one printed")], "on the paper."]
    : [[text("Type a command after the % sign (try "), cmdLink("help"), text("),")], "or click one printed on the paper."]),
];
function session() {
  WELCOME().forEach((l) => (Array.isArray(l) ? send(...l, text("\n")) : send(text(l + "\n"))));
  send(text("To begin: "), cmdLink(`finger ${LOGIN}`), text("\n\n"));
  send({ run: () => { promptLine = line; } }, text(`${HOST}% `), { pause: 900 },
    text(`finger ${LOGIN}`, null, TYPED), { pause: 300 }, text("\n"), { run: () => { remember(`finger ${LOGIN}`); answer(`finger ${LOGIN}`); } });
}
// ?all: the plan and every file, printed at once
function printAll() {
  send(text(`${HOST}% finger ${LOGIN}\n`)); finger();
  for (const f of Object.keys(FILES)) { send(text(`\n${HOST}% cat ~${LOGIN}/${f}\n`)); if (C) sendLines(FILE_TEXT[f]()); }
  flushAll();
}

newLine();
for (let k = 0; k < 3; k++) putc("\n");
requestAnimationFrame(pump);
if (ALL) content().catch(() => send(text("The site's content could not be read.\n\n"))).then(printAll);
else { content().catch(() => {}); session(); }                      // the welcome prints while the content comes
