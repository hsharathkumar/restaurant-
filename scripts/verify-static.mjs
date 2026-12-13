import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const errors = [];

function fail(msg) {
  errors.push(msg);
}

function readText(relPath) {
  const fullPath = path.join(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    fail(`Missing required file: ${relPath}`);
    return null;
  }
  const stat = fs.statSync(fullPath);
  if (!stat.isFile() || stat.size === 0) {
    fail(`File is empty or not a regular file: ${relPath}`);
    return null;
  }
  return fs.readFileSync(fullPath, "utf8");
}

function checkAssetExists(assetRelPath, sourceLabel) {
  const normalized = assetRelPath.replace(/^\/+/, "");
  const fullPath = path.join(rootDir, normalized);
  if (!fs.existsSync(fullPath)) {
    fail(`Missing asset referenced in ${sourceLabel}: ${normalized}`);
    return false;
  }
  return true;
}

const requiredFiles = [
  "index.html",
  "styles.css",
  "data.js",
  "app.js",
  "robots.txt",
  "sitemap.xml",
  "vercel.json",
  "package.json",
];

const contents = {};
for (const file of requiredFiles) {
  contents[file] = readText(file);
}

// 1. Validate JS syntax for data.js and app.js
for (const jsFile of ["data.js", "app.js"]) {
  const code = contents[jsFile];
  if (!code) continue;
  try {
    new vm.Script(code, { filename: jsFile });
  } catch (err) {
    fail(`Syntax error in ${jsFile}: ${err.message}`);
  }
}

// 2. Execute data.js in isolated sandbox and verify all referenced assets
const verifiedAssets = new Set();
if (contents["data.js"]) {
  try {
    const sandbox = { window: {}, globalThis: {} };
    vm.createContext(sandbox);
    vm.runInContext(contents["data.js"], sandbox, { filename: "data.js" });
    const data = sandbox.window.DATA || sandbox.DATA;
    if (!data || typeof data !== "object") {
      fail("data.js did not expose window.DATA");
    } else {
      const collectAssets = (node) => {
        if (typeof node === "string") {
          if (node.startsWith("assets/") || node.startsWith("/assets/")) {
            const norm = node.replace(/^\/+/, "");
            verifiedAssets.add(norm);
            checkAssetExists(norm, "data.js");
          }
          return;
        }
        if (Array.isArray(node)) {
          for (const item of node) collectAssets(item);
          return;
        }
        if (node && typeof node === "object") {
          for (const val of Object.values(node)) collectAssets(val);
        }
      };
      collectAssets(data);
    }
  } catch (err) {
    fail(`Failed to evaluate data.js: ${err.message}`);
  }
}

// 3. Validate index.html (SEO, JSON-LD, no noindex, local assets)
if (contents["index.html"]) {
  const html = contents["index.html"];
  if (/noindex/i.test(html)) {
    fail("index.html contains forbidden 'noindex' directive");
  }
  if (/REPLACE_WITH_GSC_TOKEN/i.test(html)) {
    fail("index.html still contains placeholder REPLACE_WITH_GSC_TOKEN");
  }
  if (/luxuryrestaurant-r26t\.vercel\.app/i.test(html)) {
    fail("index.html still references legacy luxuryrestaurant-r26t.vercel.app domain");
  }

  // Parse JSON-LD blocks
  const jsonLdMatches = [...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (jsonLdMatches.length === 0) {
    fail("index.html is missing JSON-LD structured data");
  }
  for (const m of jsonLdMatches) {
    try {
      JSON.parse(m[1]);
    } catch (err) {
      fail(`Invalid JSON-LD in index.html: ${err.message}`);
    }
  }

  // Extract asset paths (relative assets/... or full URLs ending in /assets/...)
  const assetRefs = [...html.matchAll(/(?:https:\/\/restaurant-r26t\.vercel\.app\/)?(assets\/[A-Za-z0-9_./-]+\.[A-Za-z0-9]+)/g)];
  for (const m of assetRefs) {
    const rel = m[1];
    verifiedAssets.add(rel);
    checkAssetExists(rel, "index.html");
  }
}

// 4. Validate robots.txt
if (contents["robots.txt"]) {
  const robots = contents["robots.txt"];
  if (!/User-agent:\s*\*/i.test(robots)) {
    fail("robots.txt missing 'User-agent: *'");
  }
  if (!/Allow:\s*\//i.test(robots)) {
    fail("robots.txt missing 'Allow: /'");
  }
  if (/^\s*Disallow:\s*\/\s*$/im.test(robots)) {
    fail("robots.txt blocks root path with 'Disallow: /'");
  }
  if (!/Sitemap:\s*https:\/\/restaurant-r26t\.vercel\.app\/sitemap\.xml/i.test(robots)) {
    fail("robots.txt missing canonical Sitemap URL");
  }
}

// 5. Validate sitemap.xml
if (contents["sitemap.xml"]) {
  const sitemap = contents["sitemap.xml"];
  if (!/<loc>https:\/\/restaurant-r26t\.vercel\.app\/<\/loc>/.test(sitemap)) {
    fail("sitemap.xml missing <loc>https://restaurant-r26t.vercel.app/</loc>");
  }
}

// 6. Validate vercel.json
if (contents["vercel.json"]) {
  try {
    const vj = JSON.parse(contents["vercel.json"]);
    if (vj.outputDirectory !== ".") {
      fail(`vercel.json outputDirectory must be ".", got ${JSON.stringify(vj.outputDirectory)}`);
    }
    if (/X-Robots-Tag/i.test(contents["vercel.json"]) && /noindex|none/i.test(contents["vercel.json"])) {
      fail("vercel.json contains X-Robots-Tag blocking indexing");
    }
  } catch (err) {
    fail(`Invalid JSON in vercel.json: ${err.message}`);
  }
}

if (errors.length > 0) {
  console.error("Static verification FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `Static verification PASSED: ${requiredFiles.length} core files, JS syntax (data.js & app.js), JSON-LD, SEO rules, and ${verifiedAssets.size} local asset references verified.`
);
