// A screenshot of a page in headless Chrome, to look at a year at the size readers see it.
//
//   node dev/shot.mjs <url> <out.png> [--size 1280x800] [--phone] [--full] [--wait 2500]
//                     [--scroll "#id" | --scroll 1200] [--click "#sel"] [--eval "script"] [--reduce]
//
//   --phone    a 390x844 touch screen at twice the pixels
//   --full     the whole page, not only the window (a page that scrolls inside a box stays one window)
//   --scroll   brings an element, or a distance in pixels, to the top of the window first
//   --click    clicks an element first; --eval runs a line of script; both may be given several
//              times and run in the order given, half a second apart
//   --reduce   as with the system's "reduce motion"
// Prints what the page wrote to the console (errors and warnings) and any failed request.
// Needs Google Chrome and Node 22 or later; nothing to install.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const argv = process.argv.slice(2);
const [url, out] = argv;
if (!url || !out) { console.error("usage: node dev/shot.mjs <url> <out.png> [options]"); process.exit(2); }
const flag = (name) => argv.includes("--" + name);
const value = (name, d) => { const i = argv.indexOf("--" + name); return i > 0 && argv[i + 1] ? argv[i + 1] : d; };
const steps = [];
argv.forEach((a, i) => { if ((a === "--click" || a === "--eval") && argv[i + 1]) steps.push([a.slice(2), argv[i + 1]]); });
const phone = flag("phone");
const [W, H] = phone ? [390, 844] : value("size", "1280x800").split("x").map(Number);
const wait = Number(value("wait", 2500));
const scroll = value("scroll", "");

const CHROME = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((p) => p && existsSync(p));
if (!CHROME) { console.error("Google Chrome not found; set CHROME=/path/to/chrome"); process.exit(2); }
const profile = mkdtempSync(join(tmpdir(), "time-shot-"));
const port = 9300 + Math.floor(Math.random() * 600);
const chrome = spawn(CHROME, ["--headless=new", "--hide-scrollbars", "--no-first-run", "--mute-audio", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, `--window-size=${W},${H}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, id = 0, code = 0;
const pending = new Map(), logs = [];
const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
const run = (expression) => send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
try {
  let tab;
  for (let k = 0; k < 60 && !tab; k++) { try { tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json(); } catch { await sleep(150); } }
  if (!tab) throw new Error("Chrome did not start");
  ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    if (m.method === "Runtime.consoleAPICalled" && (m.params.type === "error" || m.params.type === "warning")) logs.push(m.params.type + ": " + m.params.args.map((a) => a.value ?? a.description).join(" "));
    if (m.method === "Runtime.exceptionThrown") logs.push("EXCEPTION: " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === "Network.responseReceived" && m.params.response.status >= 400) logs.push(`HTTP ${m.params.response.status}: ${m.params.response.url}`);
    if (m.method === "Network.loadingFailed" && !m.params.canceled) logs.push(`failed request: ${m.params.errorText}`);
  };
  await send("Runtime.enable"); await send("Page.enable"); await send("Network.enable");
  const metrics = (h) => send("Emulation.setDeviceMetricsOverride", { width: W, height: h, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
  await metrics(H);
  if (phone) {
    await send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    await send("Emulation.setUserAgentOverride", { userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36" });
  }
  if (flag("reduce")) await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await send("Page.navigate", { url });
  await sleep(wait);
  for (const [kind, arg] of steps) {
    if (kind === "click") {
      const r = await run(`(() => { const el = document.querySelector(${JSON.stringify(arg)}); if (!el) return "no element: " + ${JSON.stringify(arg)}; el.scrollIntoView({ block: "center" }); el.click(); return ""; })()`);
      if (r.result.value) logs.push(r.result.value);
    } else {
      const r = await run(arg);
      if (r.exceptionDetails) logs.push("--eval: " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    }
    await sleep(500);
  }
  if (scroll) {
    await run(/^\d+$/.test(scroll)
      ? `scrollTo(0, ${scroll})`
      : `(() => { document.documentElement.style.scrollBehavior = "auto"; const el = document.querySelector(${JSON.stringify(scroll)}); if (el) el.scrollIntoView({ block: "start" }); })()`);
    await sleep(700);
  }
  if (flag("full")) {
    const h = (await run("Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0)")).result.value;
    await metrics(Math.min(Math.max(h, H), 16000));
    await sleep(1200);
  }
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(out, Buffer.from(data, "base64"));
  console.log("wrote", out);
  console.log("console:", logs.length ? "\n  " + [...new Set(logs)].join("\n  ") : "(nothing)");
} catch (e) { console.error("failed:", e.message); code = 1; } finally {
  try { ws && ws.close(); } catch { /* closed */ }
  chrome.kill("SIGKILL");
  await sleep(200);
  try { rmSync(profile, { recursive: true, force: true }); } catch { /* still in use */ }
  process.exit(code);
}
