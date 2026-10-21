#!/usr/bin/env node
/**
 * make-resume-pdf.mjs: regenerate public/downloads/Prince-Rehman-Resume.pdf.
 *
 * RUN THIS LOCALLY, BEFORE PUSHING, WHENEVER RESUME DATA CHANGES
 * (src/data/resume.json, resumeArchive.json, the CV audience tags, or the
 * CV page itself). The PDF is committed; the site only links to it.
 * NEVER RUN THIS FROM CI. It needs a local Chrome/Edge and writes into
 * public/, which is source, not build output.
 *
 *   npm run resume:pdf                 sync resume, build, print, write PDF
 *   npm run resume:pdf -- --no-sync    skip `npm run sync:resume`
 *   npm run resume:pdf -- --dist DIR   reuse an existing build in DIR
 *
 * Then run `npm run build` (or let CI build) so the "Download PDF (N KB)"
 * label on /cv picks up the new file size.
 *
 * What it does:
 *   1. Builds the site into a temp folder (unless --dist is given).
 *   2. Serves that folder on a free localhost port with a tiny static
 *      server that injects scripts/resume-print.css into /cv/recruiter/
 *      only. Nothing print-related ships with the site.
 *   3. Prints /cv/recruiter/ with headless Chrome (or Edge) to Letter PDF.
 *
 * Dependencies: Node built-ins plus a locally installed Chrome or Edge.
 * Set CHROME_PATH to point at a specific browser binary.
 */

import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, readFileSync, statSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CSS_PATH = path.join(ROOT, "scripts", "resume-print.css");
const OUT_PDF = path.join(ROOT, "public", "downloads", "Prince-Rehman-Resume.pdf");
const ROUTE = "/cv/recruiter/";

const args = process.argv.slice(2);
const noSync = args.includes("--no-sync");
const distArg = args.includes("--dist") ? args[args.indexOf("--dist") + 1] : null;

function run(cmd, cmdArgs) {
  const r = spawnSync(cmd, cmdArgs, { cwd: ROOT, stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) {
    console.error(`[resume:pdf] ${cmd} ${cmdArgs.join(" ")} failed`);
    process.exit(r.status ?? 1);
  }
}

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  const hit = candidates.find((p) => existsSync(p));
  if (!hit) {
    console.error("[resume:pdf] No Chrome/Edge found. Set CHROME_PATH.");
    process.exit(1);
  }
  return hit;
}

const MIME = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf",
  ".pdf": "application/pdf", ".txt": "text/plain", ".xml": "application/xml",
};

function serve(dir, printCss) {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
      let file = path.join(dir, urlPath);
      if (!file.startsWith(dir)) { res.writeHead(403).end(); return; }
      if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, "index.html");
      if (!existsSync(file)) { res.writeHead(404).end("not found"); return; }
      const ext = path.extname(file).toLowerCase();
      let body = readFileSync(file);
      if (urlPath === ROUTE || urlPath === ROUTE + "index.html") {
        body = Buffer.from(
          body.toString("utf8").replace("</head>", `<style id="resume-print">${printCss}</style></head>`),
        );
      }
      res.writeHead(200, { "content-type": MIME[ext] ?? "application/octet-stream" });
      res.end(body);
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

/* 1. Build (or reuse) */
let dist;
let tempDist = null;
if (distArg) {
  dist = path.resolve(distArg);
  if (!existsSync(path.join(dist, "cv", "recruiter", "index.html"))) {
    console.error(`[resume:pdf] ${dist} has no cv/recruiter/index.html`);
    process.exit(1);
  }
} else {
  if (!noSync) run("npm", ["run", "sync:resume"]);
  tempDist = mkdtempSync(path.join(tmpdir(), "resume-pdf-dist-"));
  run("npx", ["astro", "build", "--outDir", tempDist]);
  dist = tempDist;
}

/* 2. Serve with the print CSS injected into the recruiter route */
const printCss = readFileSync(CSS_PATH, "utf8");
const server = await serve(dist, printCss);
const { port } = server.address();
const url = `http://127.0.0.1:${port}${ROUTE}`;

/* 3. Print */
const profile = mkdtempSync(path.join(tmpdir(), "resume-pdf-profile-"));
const browser = findBrowser();
console.log(`[resume:pdf] printing ${url} with ${browser}`);
const code = await new Promise((resolve) => {
  const child = spawn(browser, [
    "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
    `--user-data-dir=${profile}`, "--no-pdf-header-footer",
    "--virtual-time-budget=5000", "--run-all-compositor-stages-before-draw",
    `--print-to-pdf=${OUT_PDF}`, url,
  ], { stdio: ["ignore", "ignore", "pipe"] });
  child.on("exit", resolve);
});
server.close();
try { rmSync(profile, { recursive: true, force: true }); } catch {}
if (tempDist) { try { rmSync(tempDist, { recursive: true, force: true }); } catch {} }

if (code !== 0 || !existsSync(OUT_PDF)) {
  console.error(`[resume:pdf] browser exited with ${code}; no PDF written`);
  process.exit(1);
}
const kb = Math.round(statSync(OUT_PDF).size / 1024);
console.log(`[resume:pdf] wrote ${path.relative(ROOT, OUT_PDF)} (${kb} KB)`);
console.log("[resume:pdf] now rebuild so the Download PDF label shows the new size.");
