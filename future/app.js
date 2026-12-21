// The future (index.html, style.css). A question rises from the field into the opening,
// the light swells, and the answer comes out of it: 42, whatever was asked. That is the design;
// never connect the field to anything that really answers. Each question is counted with the
// site's statistics (../ga.js, Google Analytics) as the event "ask" (count(), below); nothing
// else is done with it.
// A reader may then sit and look at the answer. If nothing else happens for a while (STARE), a
// dot comes out of the middle of the 42: the telephone booth, far away, which nears, swaying, and
// takes the reader back to the present site (approach.js).
// Typing, a new question or Escape calls it off; with reduced motion it never comes.
// With ?all (dev/check.mjs) the answer stands at once, so that the check can see the page work.
import { reduced, ALL, thisYear, timeMachine } from "../core.js";
import approach from "./approach.js";

const ANSWER = "42";
const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const form = $("#ask"), input = $("#q"), answer = $("#answer"), opening = $("#opening");
const touch = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const STARE = 4000;              // ms from the answer standing whole (1.8 s after it starts) to the dot
let here = thisYear + 1;         // this page's year, from the site's list of stops once it is read

if (location.hash === "#answer") history.replaceState(null, "", location.pathname + location.search);
answer.textContent = "";                           // read out when it comes (aria-live)
root.classList.add("js");

function show() {
  answer.textContent = ANSWER;
  root.classList.remove("thinking");
  root.classList.add("answered");
  document.title = ANSWER;
  settle();
}

// the booth comes for a reader who has looked at the answer for a while, and only then
let stare = 0;
function settle() {
  clearTimeout(stare);
  if (!reduced && !ALL) stare = setTimeout(come, 1800 + STARE);
}
function come() {
  if (document.hidden) { document.addEventListener("visibilitychange", settle, { once: true }); return; }
  if (busy || input.value.trim() || !root.classList.contains("answered")) return;
  const r = answer.getBoundingClientRect();
  root.classList.add("coming");                    // the booth at the foot steps aside: it is this one
  approach({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, { year: thisYear })
    .then((arrived) => { if (arrived) location.href = "/"; else root.classList.remove("coming"); });
}
// back from the present site, when the browser shows this page as it left it
addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  document.querySelectorAll("canvas.approach").forEach((c) => c.remove());
  root.classList.remove("coming");
});

// the question rises from the field into the light and is gone
function rise(question) {
  if (reduced) return;
  const from = input.getBoundingClientRect(), to = opening.getBoundingClientRect();
  const q = document.createElement("p");
  q.className = "rising";
  q.setAttribute("aria-hidden", "true");
  q.textContent = question;
  Object.assign(q.style, {
    left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${from.height}px`,
    padding: "10px 46px 12px", lineHeight: `${from.height - 22}px`,
  });
  document.body.appendChild(q);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  q.animate([
    { transform: "translateY(0)", opacity: 1, letterSpacing: "0.01em", filter: "blur(0)" },
    { transform: `translateY(${dy * 0.55}px) scale(0.94)`, opacity: 0.55, letterSpacing: "0.12em", filter: "blur(0.5px)", offset: 0.55 },
    { transform: `translateY(${dy}px) scale(0.86)`, opacity: 0, letterSpacing: "0.3em", filter: "blur(3px)" },
  ], { duration: 1700, easing: "cubic-bezier(0.45, 0, 0.55, 1)", fill: "forwards" })
    .finished.then(() => q.remove(), () => q.remove());
}

// the question, as the event "ask" of the site's statistics (../ga.js; nothing on a local preview,
// where window.gtag is not defined). Its parameter `question` is registered in Google Analytics as
// a custom dimension. Email addresses and phone numbers are taken out first, since Google
// Analytics may not receive them, and Google Analytics keeps 100 characters of a parameter.
function count(question) {
  if (typeof window.gtag !== "function") return;
  const q = question
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, "[email]")
    .replace(/\+?\d[\d\s().-]{6,}\d/g, "[phone]")
    .slice(0, 100);
  window.gtag("event", "ask", { question: q });
}

let busy = false, composing = false;
// the Enter that ends a composition (Chinese, Japanese) is not yet the question
input.addEventListener("compositionstart", () => { composing = true; });
input.addEventListener("compositionend", () => { setTimeout(() => { composing = false; }); });
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && (e.isComposing || composing || e.keyCode === 229)) e.preventDefault();
});
const typed = () => root.classList.toggle("typed", input.value.trim() !== "");
input.addEventListener("input", () => { clearTimeout(stare); typed(); });

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = input.value.trim();
  if (!question) { input.focus(); return; }
  if (busy) return;
  busy = true;
  clearTimeout(stare);
  count(question);
  rise(question);
  input.value = "";
  typed();
  if (touch) input.blur();                         // the keyboard goes, the opening is in view
  const again = root.classList.contains("answered");
  root.classList.remove("answered");
  root.classList.add("thinking");
  if (again) await wait(reduced ? 200 : 700);      // the last answer fades first
  answer.textContent = "";
  await wait(reduced ? 700 : again ? 2100 : 2800);
  show();
  busy = false;
});

if (ALL) show();

// the time machine: the booth at the foot, wired with the site's list of stops, from this page's
// year in that list; without the list it stays a link to the timetable
fetch("/content.json", { cache: "no-cache" })
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`/content.json: HTTP ${r.status}`))))
  .then((C) => {
    const stops = C.eras || [];
    const me = stops.find((s) => s.url === "/time/future/");
    if (me) here = Number(me.year);
    timeMachine($("#tm"), here, { stops });
  })
  .catch((err) => console.warn("time machine:", err));
