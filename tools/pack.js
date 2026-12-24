/* Packs the whole game into one file (dist/big-silly-run.html) and refreshes the offline list (sw.js).
   Run this after every change: node tools/pack.js */
const fs = require("fs"), path = require("path"), crypto = require("crypto"), root = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(root, f), "utf8"), page = read("index.html");
const css = read("css/style.css").replace(/url\(\.\.\/(fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(root, f)).toString("base64")})`);
const html = page.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]+>\n/g, "").replace(/<link rel="stylesheet"[^>]+>/, () => `<style>\n${css}</style>`).replace(/<script src="([^"]+)"><\/script>/g, (_, f) => `<script>\n${read(f)}${f === "pics/list.js" ? `GAME.picData = ${JSON.stringify(Object.fromEntries(fs.readdirSync(path.join(root, "pics")).filter(n => n.endsWith(".webp")).map(n => [n.slice(0, -5).replaceAll("_", " "), "data:image/webp;base64," + fs.readFileSync(path.join(root, "pics", n)).toString("base64")])))};\n` : ""}</script>`);
fs.mkdirSync(path.join(root, "dist"), { recursive: true }); fs.writeFileSync(path.join(root, "dist/big-silly-run.html"), html);
const files = ["index.html", "css/style.css", "manifest.webmanifest", ...[...page.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), ...["fonts", "icons", "pics"].flatMap(d => fs.readdirSync(path.join(root, d)).filter(f => !/\.(txt|js)$/.test(f)).map(f => d + "/" + f))].filter(f => fs.existsSync(path.join(root, f)));
const sum = crypto.createHash("sha1"); files.forEach(f => sum.update(fs.readFileSync(path.join(root, f))));
fs.writeFileSync(path.join(root, "sw.js"), `/* Made by tools/pack.js. Saves the game on the device so it plays with no internet. */
const NAME = "big-silly-run-${sum.digest("hex").slice(0, 10)}", FILES = ${JSON.stringify(["./", ...files])};
self.addEventListener("install", e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("big-silly-run-") && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method === "GET" && e.request.url.startsWith(self.registration.scope)) e.respondWith(caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request))); });
`);
console.log("dist/big-silly-run.html", (html.length / 1024).toFixed(0) + " KB,", files.length, "files saved for offline play");
