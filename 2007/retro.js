// Helpers that know nothing about this skin's look: text, dates, the period gadgets (visit
// counter, month calendar, the music box's player) and the site's live figure. aero.js uses them.

export const reduced = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);

// ------------------------------------------------------------------ text
export const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// plain text of an HTML snippet from content.json (for attributes, titles and the archive)
export const text = (html) => {
  const d = document.createElement("div");
  d.innerHTML = html || "";
  return (d.textContent || "").replace(/\s+/g, " ").trim();
};

// ------------------------------------------------------------------ dates
export const pad = (n, w = 2) => String(n).padStart(w, "0");
export const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const WEEK = "日一二三四五六";
const now = new Date();
// today as YYYY-MM-DD in the visitor's time zone, as the site's assets/js/modules/dated.js has it
export const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
// text that is true only until a day (content.json gives the day): shown before it, gone on it
export const until = (day, s) => (!day || today < day ? s : "");

const parse = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number); return { y, m, d, dt: new Date(y, m - 1, d) }; };
export function date(iso, style) {
  const { y, m, d, dt } = parse(iso);
  switch (style) {
    case "zh": return `${y}年${m}月${d}日`;
    case "zhw": return `${y}年${m}月${d}日 星期${WEEK[dt.getDay()]}`;
    case "en": return `${d} ${MONTHS[m - 1]} ${y}`;
    case "MON": return MONTHS[m - 1].toUpperCase();
    case "day": return String(d);
    default: return `${y}-${pad(m)}-${pad(d)}`;
  }
}

// ------------------------------------------------------------------ visit counter
// counts this browser's own visits (no made-up totals), so it says so on the page
export function counter(key) {
  try {
    const k = "retro-visits-" + key;
    const n = (parseInt(localStorage.getItem(k) || "0", 10) || 0) + 1;
    localStorage.setItem(k, String(n));
    return n;
  } catch (e) { return 1; }
}
export const digits = (n, w = 6) => String(n).padStart(w, "0");

// ------------------------------------------------------------------ month calendar
// marks: {"YYYY-MM-DD": ["what happened", ...]}; a marked day links to href(day)
export function calendar(el, { marks = {}, href }) {
  const latest = Object.keys(marks).sort().pop() || today;
  let { y, m } = parse(latest);
  const draw = () => {
    const first = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate();
    let h = `<table class="rc-cal"><caption><a href="#" data-cal="-1" aria-label="上个月">&laquo;</a> <span>${y}年${m}月</span> <a href="#" data-cal="1" aria-label="下个月">&raquo;</a></caption><thead><tr>`;
    for (const w of WEEK) h += `<th>${w}</th>`;
    h += "</tr></thead><tbody><tr>";
    for (let i = 0; i < first; i++) h += "<td></td>";
    for (let d = 1; d <= days; d++) {
      const iso = `${y}-${pad(m)}-${pad(d)}`;
      const cls = [iso === today && "today", marks[iso] && "has"].filter(Boolean).join(" ");
      const inner = marks[iso] ? `<a href="${href(iso)}" title="${esc(marks[iso].join(" / "))}">${d}</a>` : d;
      h += `<td${cls ? ` class="${cls}"` : ""}>${inner}</td>`;
      if ((first + d) % 7 === 0 && d < days) h += "</tr><tr>";
    }
    el.innerHTML = h + "</tr></tbody></table>";
  };
  el.addEventListener("click", (e) => {
    const a = e.target.closest("[data-cal]");
    if (!a) return;
    e.preventDefault();
    m += Number(a.dataset.cal);
    if (m < 1) { m = 12; y--; } else if (m > 12) { m = 1; y++; }
    draw();
  });
  draw();
}

// ------------------------------------------------------------------ music box
// Plays the pieces of a list in turn (music/list.json), each from `start` for `length` seconds
// (else to the end of its file), fading out over its last seconds; after the last, the first.
// Silent until play() is called from a click. levels(n) feeds a little VU meter.
export function jukebox(list, { base = "", volume = 0.8, fade = 2.5 } = {}) {
  const audio = new Audio();
  audio.preload = "none";
  let ac = null, gain = null, analyser = null, k = 0, playing = false, leaving = 0;
  const piece = () => list[k];
  const from = () => piece().start || 0;
  const span = () => piece().length || Math.max(0, (audio.duration || 0) - from());
  const changed = () => api.onchange && api.onchange();
  const setVolume = (v, dur = 0) => {
    if (!gain) { audio.volume = v; return; }
    const t = ac.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(v, t + dur);
  };
  const wire = () => {                       // Web Audio only for the fade and the meter
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ac = new AC();
      const src = ac.createMediaElementSource(audio);
      gain = ac.createGain();
      analyser = ac.createAnalyser(); analyser.fftSize = 64;
      src.connect(gain); gain.connect(analyser); analyser.connect(ac.destination);
    } catch (e) { ac = gain = analyser = null; }
  };
  const load = (i) => {
    clearTimeout(leaving); leaving = 0;
    k = (i + list.length) % list.length;
    audio.src = base + piece().file + (from() ? `#t=${from()}` : "");
    audio.addEventListener("loadedmetadata", () => { if (audio.currentTime < from() - 0.25) audio.currentTime = from(); }, { once: true });
    setVolume(volume);
    changed();
  };
  const start = () => audio.play().catch((e) => { if (e && e.name === "AbortError") return; playing = false; changed(); });
  audio.addEventListener("timeupdate", () => {
    if (!playing || leaving || !span()) return;
    const left = from() + span() - audio.currentTime;
    if (left > fade) return;
    setVolume(0, Math.max(0.05, left));
    leaving = setTimeout(() => { leaving = 0; if (playing) { load(k + 1); start(); } }, Math.max(50, left * 1000));
  });
  audio.addEventListener("ended", () => { if (playing && !leaving) { load(k + 1); start(); } });
  const api = {
    onchange: null,
    get playing() { return playing; },
    get piece() { return piece(); },
    get index() { return k; },
    get count() { return list.length; },
    time() { return { at: Math.max(0, (audio.currentTime || 0) - from()), of: span() }; },
    play() {
      if (!list.length) return;
      wire();
      if (ac && ac.state === "suspended") ac.resume();
      if (!audio.getAttribute("src")) load(k);
      playing = true; start(); changed();
    },
    pause() { playing = false; clearTimeout(leaving); leaving = 0; audio.pause(); setVolume(volume); changed(); },
    toggle() { playing ? api.pause() : api.play(); },
    next() { load(k + 1); if (playing) start(); },
    levels(n = 4) {
      if (!analyser || !playing) return new Array(n).fill(0);
      const a = new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(a);
      const out = [], step = Math.floor(a.length / n);
      for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < step; j++) s += a[i * step + j]; out.push(Math.min(1, s / step / 180)); }
      return out;
    },
  };
  return api;
}

// ------------------------------------------------------------------ the site's live figure
// Mounts /assets/js/figures/<id>.js from the site itself (same origin under shilingliang.com),
// as the site's assets/js/modules/vibe.js does, so the figure is always the site's current one.
export function figure(stage, id, { mode = "hero", options = {}, fallback = "" } = {}) {
  if (getComputedStyle(stage).position === "static") stage.style.position = "relative";
  return import(`/assets/js/figures/${id}.js`)
    .then((m) => m.default(stage, { figure: stage, host: stage, options, mode, reduced }))
    .catch((e) => { console.warn(`figure ${id}:`, e); stage.innerHTML = fallback; });
}
