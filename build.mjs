// Optional static CDN export. The source pages also run directly from disk.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, copyFileSync } from "node:fs";
import { extname, basename } from "node:path";
import { fileURLToPath } from "node:url";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));
mkdirSync("dist/assets", { recursive: true });
const files = new Map();
function fingerprint(file, data = readFileSync(file)) {
  if (files.has(file)) return files.get(file);
  const hash = createHash("sha256").update(data).digest("hex").slice(0, 16);
  const ext = extname(file);
  const output = "assets/" + basename(file, ext) + "." + hash + ext;
  writeFileSync("dist/" + output, data);
  files.set(file, output);
  return output;
}
function rewriteAssets(source, relativeToCss = false) {
  return source.replace(/assets\/[a-zA-Z0-9_-]+\.[a-z0-9]+/g, (file) => {
    const name = files.get(file) ?? fingerprint(file);
    return relativeToCss ? basename(name) : name;
  });
}

const css = rewriteAssets(readFileSync("styles.css", "utf8"), true)
  .replace(/\/\*[^]*?\*\//g, "")
  .replace(/\s+/g, " ")
  .replace(/\s*([{};,])\s*/g, "$1");
const stylesheet = fingerprint("styles.css", css);
const script = fingerprint("portfolio.js");
for (const page of ["index.html", "en.html"]) {
  const html = rewriteAssets(readFileSync(page, "utf8"))
    .replace('href="styles.css"', 'href="' + stylesheet + '"')
    .replace('src="portfolio.js"', 'src="' + script + '"')
    .replace(/^[ \t]+/gm, "");
  writeFileSync("dist/" + page, html);
}
copyFileSync("assets/manrope-LICENSE.txt", "dist/manrope-LICENSE.txt");
for (const file of [".nojekyll", "robots.txt", "sitemap.xml"]) {
  copyFileSync(file, "dist/" + file);
}

// On hosts that read _headers, publish dist at the domain root.
writeFileSync(
  "dist/_headers",
  `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/
  Cache-Control: public, max-age=0, s-maxage=300, stale-while-revalidate=60

/*.html
  Cache-Control: public, max-age=0, s-maxage=300, stale-while-revalidate=60
`,
);
console.log("Built two pages and " + files.size + " versioned assets in dist/");
