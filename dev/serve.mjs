// Local preview with the same addresses as on shilingliang.com:
//   /time/...   this repository
//   anything else (/content.json, /assets/..., /)   the site, from a built copy or from the web
//
//   node dev/serve.mjs                                  the site from https://shilingliang.com
//   node dev/serve.mjs ../shiling42.github.io/_site     the site from a local build
//   node dev/serve.mjs <site> 4820                      another port
//
// Then open http://localhost:4820/time/. Node 18 or later; nothing to install.
import { createServer } from "node:http";
import { existsSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = resolve(fileURLToPath(new URL("..", import.meta.url)));
const SITE = process.argv[2] || "https://shilingliang.com";
const PORT = Number(process.argv[3] || 4820);
const REMOTE = /^https?:\/\//.test(SITE);
const ROOT = REMOTE ? SITE.replace(/\/$/, "") : resolve(SITE);
// this repository is served under the domain at /time/, before the site
const MOUNTS = [["/time", HERE]];

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif",
  ".ico": "image/x-icon", ".xml": "application/xml", ".pdf": "application/pdf", ".woff2": "font/woff2",
  ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".txt": "text/plain; charset=utf-8", ".wasm": "application/wasm",
};

async function file(base, path) {
  let p = normalize(join(base, decodeURIComponent(path)));
  if (p !== base && !p.startsWith(base + sep)) return null;             // stay inside base
  try {
    if ((await stat(p)).isDirectory()) p = join(p, "index.html");
    return { body: await readFile(p), type: TYPES[extname(p).toLowerCase()] || "application/octet-stream" };
  } catch { return null; }
}

createServer(async (req, res) => {
  const path = new URL(req.url, "http://x").pathname;
  const send = (code, body, type) => { res.writeHead(code, { "content-type": type, "cache-control": "no-store" }); res.end(body); };
  try {
    for (const [at, base] of MOUNTS) {
      if (path === at) { res.writeHead(301, { location: at + "/" }); return res.end(); }
      if (path.startsWith(at + "/")) {
        // a folder without its last slash, as GitHub Pages answers it
        const dir = !path.endsWith("/") && !extname(path) && existsSync(join(base, path.slice(at.length), "index.html"));
        if (dir) { res.writeHead(301, { location: path + "/" }); return res.end(); }
        const f = await file(base, path.slice(at.length));
        return f ? send(200, f.body, f.type) : send(404, "not found in " + base + ": " + path, "text/plain");
      }
    }
    if (!REMOTE) {
      const f = await file(ROOT, path);
      return f ? send(200, f.body, f.type) : send(404, "not found in the site: " + path, "text/plain");
    }
    const r = await fetch(ROOT + req.url, { redirect: "follow" });
    send(r.status, Buffer.from(await r.arrayBuffer()), r.headers.get("content-type") || "application/octet-stream");
  } catch (e) {
    send(502, String(e), "text/plain");
  }
}).listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT}/time/  (site: ${ROOT})`));
