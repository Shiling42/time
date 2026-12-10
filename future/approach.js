// The booth that comes for the reader out of the answer (app.js). It is drawn here, for this page:
// one drawing at every size, in the site's blue, its door glazed with panes lit from within. It
// comes out of a point (the middle of the 42) as a dot far away and grows as it nears, steadily
// and then ever faster, straight for the reader; on the way it rocks once (sway(), below). It
// arrives face on: the middle of its door comes to the middle of the window, and the door, upright,
// grows until it covers the whole window; the light of its panes turns white, the year of the
// present stands on it, and the caller opens the present site.
//
//   approach(origin, { year })  ->  Promise<boolean>   true: arrived; false: called off
//   origin   { x, y }, a point of the window, where the booth comes out
//   year     the year written on arrival (the present)
// A key (Escape or any other) or the page being hidden calls it off: the booth fades away.

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (a, b, v) => { const x = clamp((v - a) / (b - a)); return x * x * (3 - 2 * x); };
const FONT = '"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif';

// seconds: the booth comes in COME, the light turns white in WHITE, the year stands for HOLD
const COME = 4.2, WHITE = 0.4, HOLD = 0.6;

// The booth on a field 100 wide and 170 tall. The door's glass: three columns (narrow, wide,
// narrow) and eight rows, between glazing bars 2 wide.
const ROWS = 8, BAR = 2, TOP = 48, GLASS_H = 88;
const COLS = [[22, 31], [33, 67], [69, 78]];
const PANE_H = (GLASS_H - (ROWS - 1) * BAR) / ROWS;
// the door's glass, whose middle comes to the middle of the window and which covers it at the end
const DOOR = { x: 50, y: TOP + GLASS_H / 2, w: COLS[2][1] - COLS[0][0], h: GLASS_H };
const MIDDLE = { x: 50, y: 85 };                                    // it turns about its middle

// How the booth moves as it comes, at time t: x and y in booth heights, roll in radians. It comes
// straight for the reader and rocks once on the way, as a heavy craft does through a pocket of
// rough air: it leans to one side and slides a little that way, leans back less, and is steady
// again for the last rush. Each approach leans to a side of its own (rand).
export function sway(rand = Math.random) {
  const lean = (rand() < 0.5 ? -1 : 1) * (0.15 + 0.05 * rand());
  const START = 1.05, LONG = 1.9;                                   // seconds: when it rocks, how long
  return (t) => {
    const p = (t - START) / LONG;
    if (p <= 0 || p >= 1) return { x: 0, y: 0, roll: 0 };
    const w = smooth(0, 0.18, p) * (1 - smooth(0.78, 1, p)) * Math.exp(-1.6 * p);
    return { x: 0.5 * lean * Math.sin(TAU * p - 0.7) * w, y: -0.025 * Math.sin(Math.PI * p) * w, roll: lean * Math.sin(TAU * p) * w };
  };
}

function silhouette(ctx) {                                          // roof, body and plinth in one
  ctx.beginPath();
  ctx.moveTo(9, 24); ctx.quadraticCurveTo(50, 1, 91, 24); ctx.lineTo(91, 27.5); ctx.lineTo(87, 27.5);
  ctx.lineTo(87, 159); ctx.lineTo(94, 159); ctx.lineTo(94, 168); ctx.lineTo(6, 168); ctx.lineTo(6, 159);
  ctx.lineTo(13, 159); ctx.lineTo(13, 27.5); ctx.lineTo(9, 27.5); ctx.closePath();
}
function draw(ctx, shadow) {
  const body = ctx.createLinearGradient(6, 0, 94, 0);              // a little light from the left
  body.addColorStop(0, "#2d58d9"); body.addColorStop(0.5, "#2349c3"); body.addColorStop(1, "#1b3ca2");
  ctx.save();
  if (shadow) Object.assign(ctx, shadow);
  ctx.fillStyle = body; silhouette(ctx); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#19358f";                                        // cornice, plinth, the door's frame
  ctx.fillRect(6, 22, 88, 5.5); ctx.fillRect(6, 159, 88, 9); ctx.fillRect(20, TOP - 2, 60, GLASS_H + 4);
  ctx.fillStyle = "#f6f3eb"; ctx.fillRect(21, 31, 58, 10.5);         // the sign
  ctx.fillStyle = "#17181c"; ctx.font = `600 6.1px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (let i = 0; i < 9; i++) ctx.fillText("TELEPHONE"[i], 25.4 + i * 6.15, 36.4);
  const glass = ctx.createLinearGradient(0, TOP, 0, TOP + GLASS_H);   // the panes, lit from within
  glass.addColorStop(0, "#fffdf7"); glass.addColorStop(1, "#fff2d9");
  ctx.fillStyle = glass;
  for (const [a, b] of COLS) for (let r = 0; r < ROWS; r++) ctx.fillRect(a, TOP + r * (PANE_H + BAR), b - a, PANE_H);
  ctx.fillStyle = "#3e66da"; ctx.fillRect(82.2, 92, 2.6, 15);         // the handle
}

export default function approach(origin, { year = new Date().getFullYear() } = {}) {
  return new Promise((done) => {
    const canvas = document.createElement("canvas");
    canvas.className = "approach";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:10;pointer-events:none;transition:opacity .3s ease";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, D = 1, raf = 0, over = false;
    const size = () => {
      D = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * D); canvas.height = Math.round(H * D);
    };
    size();
    const rock = sway();
    const t0 = performance.now();

    function frame(time) {
      if (over) return;
      const t = (time - t0) / 1000, u = t / COME;
      ctx.setTransform(D, 0, 0, D, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // its size: from a dot (2 pixels tall) to the door covering the window. On a log scale it
      // grows steadily for most of the way, so that the booth is in view for a while as it nears,
      // then surges; past COME it goes on growing a little under the white
      const s0 = 2 / 170, s1 = 1.04 * Math.max(W / DOOR.w, H / DOOR.h), v = Math.min(u, 1.06);
      const s = s0 * Math.pow(s1 / s0, 0.75 * Math.pow(v, 0.95) + 0.25 * Math.pow(v, 9));
      // where the middle of the door is: from the origin, straight to the middle of the window
      const m = smooth(0.25, 1, u);
      const px = origin.x + (W / 2 - origin.x) * m, py = origin.y + (H / 2 - origin.y) * m;
      const h = 170 * s, a = rock(t);
      ctx.globalAlpha = smooth(0, 0.6, t);
      ctx.translate(px + a.x * h + s * (MIDDLE.x - DOOR.x), py + a.y * h + s * (MIDDLE.y - DOOR.y));
      ctx.rotate(a.roll);
      ctx.scale(s * (1 - 0.25 * Math.abs(a.roll)), s);                // leaning, it shows less of its front
      ctx.translate(-MIDDLE.x, -MIDDLE.y);
      // a soft shadow below it while it is small enough to cast one in view (device pixels)
      const shade = h < 900 ? { shadowColor: `rgba(22, 30, 62, ${0.22 * (1 - smooth(500, 900, h))})`, shadowBlur: Math.min(36, 0.07 * h) * D, shadowOffsetX: 0, shadowOffsetY: Math.min(16, 0.03 * h) * D } : null;
      draw(ctx, shade);
      ctx.setTransform(D, 0, 0, D, 0, 0);
      ctx.globalAlpha = 1;
      const white = smooth(COME, COME + WHITE, t);                    // the pane's light turns white
      if (white > 0) { ctx.fillStyle = `rgba(255, 255, 255, ${white})`; ctx.fillRect(0, 0, W, H); }
      const shown = smooth(COME + WHITE * 0.6, COME + WHITE + 0.15, t);   // and the year stands on it
      if (shown > 0) {
        ctx.globalAlpha = shown; ctx.fillStyle = "#111111"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = `600 ${clamp(0.2 * Math.min(W, H), 64, 200)}px ${FONT}`;
        ctx.fillText(String(year), W / 2, H / 2);
        ctx.globalAlpha = 1;
      }
      if (t >= COME + WHITE + HOLD) return end(true);
      raf = requestAnimationFrame(frame);
    }

    function end(arrived) {
      if (over) return;
      over = true;
      cancelAnimationFrame(raf);
      removeEventListener("keydown", key, true);
      removeEventListener("resize", size);
      document.removeEventListener("visibilitychange", hide);
      if (!arrived) { canvas.style.opacity = "0"; setTimeout(() => canvas.remove(), 320); }
      done(arrived);
    }
    function key(e) {                                                 // the reader is busy here: it goes
      if (["Shift", "Control", "Alt", "Meta", "CapsLock"].includes(e.key)) return;
      if (e.key === "Escape") e.preventDefault();
      end(false);
    }
    function hide() { if (document.hidden) end(false); }

    addEventListener("keydown", key, true);
    addEventListener("resize", size);
    document.addEventListener("visibilitychange", hide);
    raf = requestAnimationFrame(frame);
  });
}
