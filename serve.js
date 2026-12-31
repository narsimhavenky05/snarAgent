// Local-only static preview server. An explicit allowlist prevents traversal.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const assets = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/style.css", ["style.css", "text/css; charset=utf-8"]],
  ["/app.js", ["app.js", "text/javascript; charset=utf-8"]],
  ["/core.js", ["core.js", "text/javascript; charset=utf-8"]]
]);
const port = 4173;
createServer(async (req, res) => {
  if (!["GET", "HEAD"].includes(req.method) || !assets.has(req.url)) {
    res.writeHead(404); res.end(); return;
  }
  try {
    const [file, type] = assets.get(req.url);
    const body = await readFile(new URL("./docs/" + file, import.meta.url));
    res.writeHead(200, {"Content-Type": type, "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'", "Cache-Control": "no-store"});
    res.end(req.method === "HEAD" ? undefined : body);
  } catch { res.writeHead(500); res.end(); }
}).listen(port, "127.0.0.1", () => console.log("snarAgent: http://127.0.0.1:" + port));
