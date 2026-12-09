// Static site: everything Vercel should serve already lives in public/.
const fs = require("fs");
const path = require("path");

const publicDir = path.join(__dirname, "..", "public");
const index = path.join(publicDir, "index.html");

if (!fs.existsSync(index)) {
  console.error("Build failed: public/index.html is missing.");
  process.exit(1);
}

const requiredLegalPages = ["privacy-policy", "about-us"];
for (const slug of requiredLegalPages) {
  const page = path.join(publicDir, slug, "index.html");
  if (!fs.existsSync(page)) {
    console.error(`Build failed: legal page is missing for "${slug}".`);
    process.exit(1);
  }
}

const favicon = path.join(publicDir, "favicon.ico");
if (!fs.existsSync(favicon)) {
  console.error("Build failed: public/favicon.ico is missing.");
  process.exit(1);
}

const notFoundPage = path.join(publicDir, "404.html");
if (!fs.existsSync(notFoundPage)) {
  console.error("Build failed: public/404.html is missing.");
  process.exit(1);
}
const notFoundHtml = fs.readFileSync(notFoundPage, "utf8");
if (!/<meta\s+name=["']robots["']\s+content=["']noindex,\s*follow["']/i.test(notFoundHtml)) {
  console.error("Build failed: public/404.html must include robots noindex, follow.");
  process.exit(1);
}

const requiredLocationPages = ["website-design-company-tamil-nadu"];
for (const slug of requiredLocationPages) {
  const page = path.join(publicDir, slug, "index.html");
  if (!fs.existsSync(page)) {
    console.error(`Build failed: location landing page is missing for "${slug}".`);
    process.exit(1);
  }
}

const requiredServicePages = ["website-design", "ecommerce", "business-software-automation", "brand-identity", "creative-design", "brand-films", "seo-digital-marketing"];
for (const slug of requiredServicePages) {
  const page = path.join(publicDir, "services", slug, "index.html");
  if (!fs.existsSync(page)) {
    console.error(`Build failed: service page is missing for "${slug}".`);
    process.exit(1);
  }
}

const requiredProjectPages = ["sriram-broadband", "ayli-womens-fashion", "spidy-clothing", "ugan-foods", "tm-international-tradeline"];

const requiredUtilityPages = ["in-development"];
for (const slug of requiredUtilityPages) {
  const page = path.join(publicDir, slug, "index.html");
  if (!fs.existsSync(page)) {
    console.error(`Build failed: utility page is missing for "${slug}".`);
    process.exit(1);
  }
}

const requiredPreviewFiles = ["in-development/previews/sai-saravana-turf/index.html"];
for (const file of requiredPreviewFiles) {
  if (!fs.existsSync(path.join(publicDir, file))) {
    console.error(`Build failed: embedded project preview is missing at public/${file}.`);
    process.exit(1);
  }
}

const developmentPage = fs.readFileSync(path.join(publicDir, "in-development", "index.html"), "utf8");
if (/github\.com/i.test(developmentPage) || /api\.github\.com/i.test(developmentPage)) {
  console.error("Build failed: the In Development page must not expose repository links or GitHub API references.");
  process.exit(1);
}
for (const slug of requiredProjectPages) {
  const page = path.join(publicDir, "projects", slug, "index.html");
  if (!fs.existsSync(page)) {
    console.error(`Build failed: project case study is missing for "${slug}".`);
    process.exit(1);
  }
}

const requiredInsightsPages = [
  "mj-insights",
  "mj-insights/how-much-does-a-business-website-cost-in-tamil-nadu",
  "mj-insights/why-every-small-business-needs-a-website",
  "mj-insights/website-vs-instagram-which-is-better-for-your-business",
  "mj-insights/7-important-features-every-business-website-should-have",
  "mj-insights/how-to-start-an-online-store-in-tamil-nadu"
];
for (const slug of requiredInsightsPages) {
  const page = path.join(publicDir, slug, "index.html");
  if (!fs.existsSync(page)) {
    console.error(`Build failed: insights page is missing for "${slug}".`);
    process.exit(1);
  }
}

const requiredNewInsights = [
  "mj-insights/how-to-choose-the-best-website-designer-in-tamil-nadu",
  "mj-insights/how-much-does-website-development-cost-in-india",
  "mj-insights/local-seo-guide-small-businesses-tamil-nadu",
  "mj-insights/google-business-profile-complete-beginners-guide",
  "mj-insights/why-website-not-showing-on-google",
  "mj-insights/how-to-submit-website-to-google-search-console"
];
for (const slug of requiredNewInsights) {
  const page = path.join(publicDir, slug, "index.html");
  if (!fs.existsSync(page)) {
    console.error(`Build failed: new insights page is missing for "${slug}".`);
    process.exit(1);
  }
}

const requiredModelLaunchInsights = [
  "mj-insights/kimi-k3-1-pro-open-weight-ai-model",
  "mj-insights/qwen3-8-max-ai-model",
  "mj-insights/deepseek-v4-1-flash-1017-model",
  "mj-insights/mistral-large-4-open-weight-model",
  "mj-insights/liquid-ai-lfm3-1-7b-model",
  "mj-insights/ricursive-ripple-65b-preview-model",
  "mj-insights/nvidia-nemotron-3-5-transcribe-model"
];
for (const slug of requiredModelLaunchInsights) {
  const page = path.join(publicDir, slug, "index.html");
  if (!fs.existsSync(page)) {
    console.error(`Build failed: model launch insight is missing for "${slug}".`);
    process.exit(1);
  }
}

const requiredAiInsights = [
  "mj-insights/gpt-vs-claude-vs-gemini-latest-ai-model-comparison",
  "mj-insights/what-are-ai-reasoning-models",
  "mj-insights/top-ai-models-for-coding-2026",
  "mj-insights/understanding-ai-benchmark-scores-gpqa-swebench-aime",
  "mj-insights/best-open-source-ai-models-for-local-use",
  "mj-insights/how-ai-agents-are-changing-software-development",
  "mj-insights/ai-model-releases-monthly-roundup-november-2026",
  "mj-insights/what-is-an-llm-context-window",
  "mj-insights/ai-image-generation-vs-ai-video-generation",
  "mj-insights/how-to-run-ai-models-locally-on-your-laptop"
];
for (const slug of requiredAiInsights) {
  const page = path.join(publicDir, slug, "index.html");
  if (!fs.existsSync(page)) {
    console.error(`Build failed: AI insights page is missing for "${slug}".`);
    process.exit(1);
  }
}

/* Verify RED browser assets and the server-side Gemini endpoint. */
for (const file of ["api/chat.js", "lib/gemini-chat.js"]) {
  if (!fs.existsSync(path.join(__dirname, "..", file))) {
    console.error("Build failed: " + file + " is missing.");
    process.exit(1);
  }
}

/* Verify the shared RED chatbot assets and their references on every live HTML page. */
for (const asset of ["mj-red-chatbot.css", "mj-red-chatbot.js"]) {
  if (!fs.existsSync(path.join(publicDir, asset))) {
    console.error(`Build failed: public/${asset} is missing.`);
    process.exit(1);
  }
}
function collectHtml(directory, collected) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) collectHtml(fullPath, collected);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html") && entry.name !== "MJ web designs – Design 3.html") collected.push(fullPath);
  }
}
const htmlPages = [];
collectHtml(publicDir, htmlPages);
/* Initialize GTM before its async script; preserve the configured container and events. */
let normalizedGtm = 0;
for (const page of htmlPages) {
  const html = fs.readFileSync(page, "utf8");
  const legacy = /<script\s+async\s+src="https:\/\/www\.googletagmanager\.com\/gtm\.js\?id=(GTM-[A-Z0-9]+)"\s*><\/script>\s*<script>\s*window\.dataLayer\s*=\s*window\.dataLayer\s*\|\|\s*\[\];\s*function\s+gtag\(\)\s*\{\s*dataLayer\.push\(arguments\);?\s*\}\s*gtag\(['"]js['"],\s*new Date\(\)\);?\s*<\/script>/g;
  const updated = html.replace(legacy, (_, id) => '<script>\n  window.dataLayer = window.dataLayer || [];\n  window.dataLayer.push({\"gtm.start\": Date.now(), event: \"gtm.js\"});\n  function gtag(){dataLayer.push(arguments);}\n</script>\n<script async src="https://www.googletagmanager.com/gtm.js?id=' + id + '"></script>');
  if (updated !== html) {
    fs.writeFileSync(page, updated);
    normalizedGtm++;
  }
}
console.log("Legacy GTM initializations normalized:", normalizedGtm);

for (const page of htmlPages) {
  const html = fs.readFileSync(page, "utf8");
  const relativePage = path.relative(publicDir, page);

  const descriptionTags = html.match(/<meta\b(?=[^>]*\bname=["']description["'])[^>]*>/gi) || [];
  if (descriptionTags.length !== 1) {
    console.error(`Build failed: expected exactly one meta description in ${relativePage}; found ${descriptionTags.length}.`);
    process.exit(1);
  }
  const descriptionMatch = descriptionTags[0].match(/\bcontent="([^"]*)"/i);
  const descriptionLength = descriptionMatch ? descriptionMatch[1].trim().length : 0;
  if (descriptionLength < 25 || descriptionLength > 160) {
    console.error(`Build failed: meta description in ${relativePage} must be 25–160 characters; found ${descriptionLength}.`);
    process.exit(1);
  }

  if (!html.includes('href="/mj-red-chatbot.css"') || !html.includes('src="/mj-red-chatbot.js"')) {
    console.error(`Build failed: RED chatbot assets are not included in ${relativePage}.`);
    process.exit(1);
  }
  const widgetCount = (html.match(/<div class="mjw" id="mjw" data-state="idle">/g) || []).length;
  if (widgetCount !== 1) {
    console.error(`Build failed: expected exactly one original RED chatbot markup block in ${relativePage}; found ${widgetCount}.`);
    process.exit(1);
  }
}
console.log(`SEO descriptions, original RED chatbot markup and shared assets verified on ${htmlPages.length} HTML pages.`);

const files = fs.readdirSync(publicDir);
console.log(`Static site ready in public/ (${files.length} top-level files), ${requiredServicePages.length} service pages, ${requiredProjectPages.length} project case studies and ${requiredLocationPages.length} location landing pages:`);
for (const file of files) console.log(" -", file);

// Validate and regenerate canonical sitemap from indexable pages.
const sitemapPath = path.join(publicDir, "sitemap.xml");
const previous = fs.readFileSync(sitemapPath, "utf8");
const dates = new Map([...previous.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>\s*<\/url>/g)].map(m=>[m[1],m[2]]));
const urls = new Set();
const titles = new Map();
const seoWarnings = [];
for (const page of htmlPages) {
  const html = fs.readFileSync(page,"utf8");
  if (/<meta\b(?=[^>]*name=["']robots["'])(?=[^>]*content=["'][^"']*noindex)[^>]*>/i.test(html)) continue;
  const matches = [...html.matchAll(/<link\b(?=[^>]*rel=["']canonical["'])[^>]*href=["']([^"']+)["'][^>]*>/gi)];
  if (matches.length !== 1) throw new Error("Expected one canonical: " + page);
  const relative = path.relative(publicDir,page).split(path.sep).join("/").replace(/index\.html$/,"").replace(/^mj-insights\//,"insights/").replace(/^website-design-company-tamil-nadu\//,"tamil-nadu/");
  const expected = "https://www.mjwebdesign.in/" + relative;
  if (matches[0][1] !== expected || urls.has(expected)) throw new Error("Incorrect or duplicate canonical: " + page);
  urls.add(expected);
  const head = html.split(/<\/head>/i)[0];
  const title = (head.match(/<title>([\s\S]*?)<\/title>/i)||[])[1]?.trim();
  if (!title) seoWarnings.push("Missing title: " + page);
  else if (titles.has(title)) seoWarnings.push("Duplicate title: " + page + " and " + titles.get(title));
  else titles.set(title,page);
  if (head.includes("gtm.js?id=") && !head.includes("gtm.start")) seoWarnings.push("Review GTM initialization: " + page);
  for (const match of head.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { JSON.parse(match[1]); } catch { seoWarnings.push("Invalid JSON-LD: " + page); }
  }
  for (const match of html.matchAll(/<a\b[^>]*href=["'](\/[^/"'][^"']*|\/)["']/gi)) {
    const href = match[1].split(/[?#]/)[0].replace(/^\/insights(?=\/|$)/,"/mj-insights").replace(/^\/tamil-nadu(?=\/|$)/,"/website-design-company-tamil-nadu");
    const target = path.join(publicDir,href);
    if (!fs.existsSync(target) && !fs.existsSync(path.join(target,"index.html"))) seoWarnings.push("Broken internal link: " + page + " -> " + match[1]);
  }

}
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + [...urls].sort().map(u=>"  <url><loc>"+u+"</loc>"+(dates.has(u)?"<lastmod>"+dates.get(u)+"</lastmod>":"")+"</url>").join("\n")+"\n</urlset>\n";
fs.writeFileSync(sitemapPath,xml);
console.log("Canonical sitemap generated:",urls.size,"URLs");

for (const warning of [...new Set(seoWarnings)]) console.warn('SEO audit:',warning);
console.log('SEO audit warnings:',new Set(seoWarnings).size);

// Media audit: every <img>/<video> must point at a real file, reserve its space, and stay within budget.
const mediaErrors = [];
const IMAGE_BUDGET = 400 * 1024, VIDEO_BUDGET = 4 * 1024 * 1024;
const checkedMedia = new Set();
function mediaFile(src, page) {
  if (!src || /^(https?:|data:)/i.test(src)) return null;
  const clean = src.split(/[?#]/)[0];
  return clean.startsWith("/") ? path.join(publicDir, clean) : path.join(path.dirname(page), clean);
}
function checkMedia(src, page, budget) {
  const file = mediaFile(src, page);
  if (!file) return;
  if (!fs.existsSync(file)) { mediaErrors.push("Missing media file: " + src + " in " + page); return; }
  if (checkedMedia.has(file)) return;
  checkedMedia.add(file);
  if (fs.statSync(file).size > budget) mediaErrors.push("Media over budget (" + Math.round(fs.statSync(file).size / 1024) + "KB): " + src);
}
for (const page of htmlPages) {
  const html = fs.readFileSync(page, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    const attr = (n) => (tag.match(new RegExp("\\s" + n + "=[\"']([^\"']*)[\"']", "i")) || [])[1];
    if (attr("alt") === undefined) mediaErrors.push("Image missing alt: " + page + " " + tag.slice(0, 90));
    if (!attr("width") || !attr("height")) mediaErrors.push("Image missing width/height: " + page + " " + tag.slice(0, 90));
    checkMedia(attr("src"), page, IMAGE_BUDGET);
    for (const part of (attr("srcset") || "").split(",")) checkMedia(part.trim().split(/\s+/)[0], page, IMAGE_BUDGET);
  }
  for (const [tag] of html.matchAll(/<video\b[^>]*>/gi)) {
    const attr = (n) => (tag.match(new RegExp("\\s" + n + "=[\"']([^\"']*)[\"']", "i")) || [])[1];
    if (!attr("poster")) mediaErrors.push("Video missing poster: " + page);
    if (!attr("width") || !attr("height")) mediaErrors.push("Video missing width/height: " + page);
    checkMedia(attr("poster"), page, IMAGE_BUDGET);
    checkMedia(attr("data-src") || attr("src"), page, VIDEO_BUDGET);
  }
}
if (mediaErrors.length) {
  for (const e of mediaErrors) console.error("Media audit:", e);
  console.error("Build failed: media audit found", mediaErrors.length, "problem(s).");
  process.exit(1);
}
console.log("Media audit passed:", checkedMedia.size, "media files referenced.");
