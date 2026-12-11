// npm run audit (after npm run build)
// Checks the prerendered HTML in .next/server/app/ without a browser: heading
// order, ids, image loading, accessible names, forbidden content, and the
// gzipped JavaScript and CSS each page references. Exits 1 on any failure.
// Size targets (JS <= 200 KB, CSS <= 40 KB gzipped) only warn.

import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { parse, type HTMLElement } from "node-html-parser";

const ROOT = path.resolve(import.meta.dirname, "../..");
const APP_DIR = path.join(ROOT, ".next/server/app");
const JS_TARGET_KB = 200;
const CSS_TARGET_KB = 40;

// --- Pages -------------------------------------------------------------------

function pageFiles(): { route: string; file: string }[] {
  const pages = [
    { route: "/", file: "index.html" },
    { route: "/work", file: "work.html" },
  ];
  const workDir = path.join(APP_DIR, "work");
  if (existsSync(workDir)) {
    for (const name of readdirSync(workDir).filter((n) => n.endsWith(".html")).sort()) {
      pages.push({ route: `/work/${name.replace(/\.html$/, "")}`, file: `work/${name}` });
    }
  }
  pages.push({ route: "/about", file: "about.html" }, { route: "/contact", file: "contact.html" });
  return pages;
}

// --- Checks ------------------------------------------------------------------

const text = (el: HTMLElement) => el.textContent.replace(/\s+/g, " ").trim();

function accessibleName(el: HTMLElement, root: HTMLElement): string {
  const label = el.getAttribute("aria-label")?.trim();
  if (label) return label;
  const labelledBy = el.getAttribute("aria-labelledby");
  if (labelledBy) {
    const joined = labelledBy
      .split(/\s+/)
      .map((id) => root.querySelector(`[id="${id}"]`))
      .map((target) => (target ? text(target) : ""))
      .join(" ")
      .trim();
    if (joined) return joined;
  }
  if (text(el)) return text(el);
  return el
    .querySelectorAll("img")
    .map((img) => img.getAttribute("alt")?.trim() ?? "")
    .join("")
    .trim();
}

const NOINDEX_ROUTES = new Set(["/work/mr-biggs-akobo"]);
const titles = new Map<string, string>();
const descriptions = new Map<string, string>();

function checkSeo(route: string, root: HTMLElement, errors: string[], warnings: string[]): void {
  const head = root.querySelector("head");
  const meta = (selector: string) => head?.querySelector(selector)?.getAttribute("content")?.trim() ?? "";

  const title = head?.querySelector("title")?.textContent.trim() ?? "";
  if (!title) errors.push("empty <title>");
  else {
    if (title.length > 70) warnings.push(`<title> is ${title.length} characters (over 70)`);
    const other = titles.get(title);
    if (other) errors.push(`<title> "${title}" duplicates ${other}`);
    titles.set(title, route);
  }

  const description = meta("meta[name=description]");
  if (description.length < 50 || description.length > 160) {
    errors.push(`meta description is ${description.length} characters (need 50-160)`);
  } else {
    const other = descriptions.get(description);
    if (other) errors.push(`meta description duplicates ${other}`);
    descriptions.set(description, route);
  }

  for (const property of ["og:title", "og:description"]) {
    if (!meta(`meta[property="${property}"]`)) errors.push(`missing ${property}`);
  }
  if (!meta('meta[name="twitter:card"]')) errors.push("missing twitter:card");

  // Without a site URL, canonical and image URLs are left out on purpose (never localhost).
  const siteUrlKnown = Boolean(
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim(),
  );
  if (siteUrlKnown) {
    if (!meta('meta[property="og:image"]')) errors.push("missing og:image");
    if (!head?.querySelector("link[rel=canonical]")) errors.push("missing canonical link");
  }

  const headHtml = head?.outerHTML ?? "";
  if (headHtml.includes("TODO")) errors.push("TODO in <head>");
  if (/localhost/i.test(headHtml)) errors.push("localhost in <head>");

  const noindex = /noindex/i.test(meta("meta[name=robots]"));
  if (NOINDEX_ROUTES.has(route) !== noindex) {
    errors.push(NOINDEX_ROUTES.has(route) ? "expected noindex" : "unexpected noindex");
  }

  if (route === "/") {
    const blocks = root.querySelectorAll('script[type="application/ld+json"]');
    if (blocks.length !== 1) errors.push(`expected one ld+json block, found ${blocks.length}`);
    for (const block of blocks) {
      try {
        JSON.parse(block.textContent);
      } catch {
        errors.push("ld+json is not valid JSON");
      }
    }
  }
}

function check(html: string, route: string, warnings: string[]): string[] {
  const errors: string[] = [];
  const root = parse(html);
  checkSeo(route, root, errors, warnings);

  // Headings
  const headings = root.querySelectorAll("h1, h2, h3, h4, h5, h6");
  const h1s = headings.filter((h) => h.tagName === "H1").length;
  if (h1s !== 1) errors.push(`expected exactly one <h1>, found ${h1s}`);
  let previous = 0;
  for (const heading of headings) {
    const level = Number(heading.tagName.slice(1));
    if (previous > 0 && level > previous + 1) {
      errors.push(`heading skips from h${previous} to h${level}: "${text(heading).slice(0, 40)}"`);
    }
    previous = level;
  }

  // Document basics
  if (!root.querySelector("html")?.getAttribute("lang")) errors.push("<html lang> is not set");

  const seen = new Set<string>();
  for (const el of root.querySelectorAll("[id]")) {
    const id = el.getAttribute("id")!;
    if (seen.has(id)) errors.push(`duplicate id "${id}"`);
    seen.add(id);
  }
  for (const el of root.querySelectorAll("[aria-labelledby]")) {
    for (const id of el.getAttribute("aria-labelledby")!.split(/\s+/)) {
      if (!seen.has(id)) errors.push(`aria-labelledby target "${id}" does not exist`);
    }
  }

  // Images
  const imgs = root.querySelectorAll("img");
  const priority = imgs.filter((img) => img.getAttribute("fetchpriority") === "high");
  if (priority.length > 1) errors.push(`${priority.length} images have fetchpriority="high"`);
  for (const img of imgs) {
    const label = img.getAttribute("src")?.split("/").pop() ?? "<img>";
    const isPriority = img.getAttribute("fetchpriority") === "high";
    if (!isPriority && img.getAttribute("loading") !== "lazy") errors.push(`${label}: not loading="lazy"`);
    if (img.getAttribute("alt") === undefined) errors.push(`${label}: missing alt`);
    if (!img.getAttribute("width") || !img.getAttribute("height")) errors.push(`${label}: missing width or height`);
    if (img.getAttribute("srcset") && !img.getAttribute("sizes")) errors.push(`${label}: srcset without sizes`);
  }

  // Accessible names
  for (const el of root.querySelectorAll("a, button")) {
    if (!accessibleName(el, root)) {
      errors.push(`<${el.tagName.toLowerCase()}> without an accessible name: ${el.outerHTML.slice(0, 90)}`);
    }
  }

  // Forbidden content
  if (root.querySelector("video")) errors.push("contains a <video> element");
  for (const el of root.querySelectorAll("[src], [href]")) {
    const url = `${el.getAttribute("src") ?? ""} ${el.getAttribute("href") ?? ""}`;
    if (/\.mp4/i.test(url)) errors.push(`.mp4 in <${el.tagName.toLowerCase()}> attribute: ${url.trim()}`);
  }
  if (html.includes("TODO")) errors.push("contains TODO");

  return errors;
}

// --- Sizes -------------------------------------------------------------------

const gzCache = new Map<string, number>();

function gzipBytes(url: string): number {
  const clean = url.split("?")[0]!.replace(/^\/_next\//, "");
  const cached = gzCache.get(clean);
  if (cached !== undefined) return cached;
  const file = path.join(ROOT, ".next", clean);
  const size = existsSync(file) ? gzipSync(readFileSync(file)).length : 0;
  gzCache.set(clean, size);
  return size;
}

function sizes(html: string): { js: number; css: number } {
  const root = parse(html);
  const js = new Set(root.querySelectorAll("script[src]").map((s) => s.getAttribute("src")!));
  const css = new Set(
    root.querySelectorAll("link[rel=stylesheet]").map((l) => l.getAttribute("href")!),
  );
  const total = (urls: Set<string>) => [...urls].reduce((sum, url) => sum + gzipBytes(url), 0);
  return { js: total(js), css: total(css) };
}

// --- Main --------------------------------------------------------------------

const kb = (bytes: number) => (bytes / 1024).toFixed(1).padStart(7);

if (!existsSync(APP_DIR)) {
  console.error("✗ .next/server/app not found. Run npm run build first.");
  process.exit(1);
}

let failures = 0;
let warnings = 0;
console.log(`${"page".padEnd(46)} ${"html KB".padStart(8)} ${"js gz".padStart(8)} ${"css gz".padStart(8)}`);

for (const { route, file } of pageFiles()) {
  const full = path.join(APP_DIR, file);
  if (!existsSync(full)) {
    console.error(`✗ ${route}: ${file} not found`);
    failures++;
    continue;
  }
  const html = readFileSync(full, "utf8");
  const { js, css } = sizes(html);
  const over = js > JS_TARGET_KB * 1024 || css > CSS_TARGET_KB * 1024;
  if (over) warnings++;
  console.log(
    `${route.padEnd(46)} ${kb(Buffer.byteLength(html))}  ${kb(js)}  ${kb(css)}${over ? "  ! over target" : ""}`,
  );
  const pageWarnings: string[] = [];
  const pageErrors = check(html, route, pageWarnings);
  for (const warning of pageWarnings) {
    console.warn(`  ! ${route}: ${warning}`);
    warnings++;
  }
  for (const error of pageErrors) {
    console.error(`  ✗ ${route}: ${error}`);
    failures++;
  }
}

console.log(`\nTargets: JS <= ${JS_TARGET_KB} KB, CSS <= ${CSS_TARGET_KB} KB gzipped per page.`);
if (warnings > 0) console.warn(`${warnings} page(s) over a size target (warning only).`);
if (failures > 0) {
  console.error(`audit: ${failures} failure(s).`);
  process.exit(1);
}
console.log("audit: all checks passed.");
