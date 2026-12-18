// Regenerate the artwork from the company website. No CDN or network requests.
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = fileURLToPath(new URL("../assets/", import.meta.url));
const site = resolve(process.argv[2] || "../voltura-se-site", "site");
const read = (file) => readFile(resolve(site, file), "utf8");
const embed = async (file, type) =>
  "data:" + type + ";base64," + (await readFile(resolve(site, file))).toString("base64");
const save = (name, data) => writeFile(resolve(here, name), data.trim().replace(/[ \t]+$/gm, "") + "\n");
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const { ribbons } = await import(pathToFileURL(resolve(site, "ribbon.js")));
const content = JSON.parse(await read("content.json"));
const graphics = (await read("graphics.svg")).split("<defs>")[1].split("<!-- RIBBONS -->")[0];
const marks = (await read("assets/marks.svg")).replace(/^<svg[^>]*>|<\/svg>\s*$/g, "");
const lettering = await embed("assets/instrument-sans.woff2", "font/woff2");
const license = (await read("assets/instrument-sans-OFL.txt")).replaceAll("--", "—");
const xmlns = 'xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"';
const brand = await embed("assets/logo.png", "image/png");
const portrait = await embed("assets/portrait.jpg", "image/jpeg");
const technologies = content.technologies
  .map(
    ({ icon, name }, i) => `
  <g transform="translate(${[51, 290, 477, 716, 965][i]} 610)">
    <use xlink:href="#icon-${icon}" x="0" y="-25" width="50" height="50"/>
    <text x="63" y="9">${escape(name)}</text>
  </g>`,
  )
  .join("");
const wave = `<g transform="scale(.78125 .63)">
  <g><animateTransform attributeName="transform" type="translate" values="0 -12;0 17;0 -12" dur="16s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/><use xlink:href="#swell"/></g>
  <g><animateTransform attributeName="transform" type="translate" values="0 14;0 -20;0 14" dur="21s" repeatCount="indefinite" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1"/><use xlink:href="#crest"/></g>
</g>`;
const star = (x, y, delay) => `<use xlink:href="#spark" transform="translate(${x} ${y})">
  <animate attributeName="opacity" values=".4;1;.4" dur="5s" begin="-${delay}s" repeatCount="indefinite"/>
</use>`;
await save(
  "profile-banner-joakim.svg",
  `
<svg ${xmlns} viewBox="0 0 1200 664" width="1200" height="664" role="img" aria-labelledby="name role">
  <title id="name">${escape(content.name)} · Voltura AB</title>
  <desc id="role">${escape(content.home.headline)} in Stockholm. ${escape(content.coreStack)}.</desc>
  <!-- ${license} -->
  <style>
    @font-face { font-family: Instrument; font-weight:400 700; src:url('${lettering}') format('woff2') }
    text { font-family:Instrument,Arial,Helvetica,sans-serif }
  </style>
  <defs>
    ${graphics}
    ${ribbons()}
    ${marks}
    <clipPath id="frame"><rect width="1200" height="664" rx="26"/></clipPath>
    <clipPath id="stage"><rect width="1200" height="558"/></clipPath>
    <radialGradient id="sky" cx="73%" cy="42%" r="62%">
      <stop stop-color="#093442"/><stop offset="1" stop-color="#050e15"/>
    </radialGradient>
    <linearGradient id="fade" x2="0" y2="1">
      <stop offset=".76" stop-color="white"/><stop offset="1" stop-color="black"/>
    </linearGradient>
    <mask id="blend" maskUnits="userSpaceOnUse" x="0" y="0" width="1200" height="558">
      <rect width="1200" height="558" fill="url(#fade)"/>
    </mask>
    <filter id="mono" color-interpolation-filters="sRGB">
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.078" intercept=".01"/>
        <feFuncG type="linear" slope="1.078" intercept=".01"/>
        <feFuncB type="linear" slope="1.078" intercept=".01"/>
      </feComponentTransfer>
    </filter>
    <pattern id="grid" width="21" height="21" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#45ecff" opacity=".27"/>
    </pattern>
    <path id="spark" fill="#81f6ff" d="M0-12 1-1 12 0 1 1 0 12-1 1-12 0-1-1Z"/>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="1200" height="664" fill="#08161f"/>
    <g clip-path="url(#stage)">
      <rect width="1200" height="558" fill="url(#sky)"/>
      <rect x="525" y="36" width="220" height="132" fill="url(#grid)"/>
      <rect x="1075" y="323" width="125" height="166" fill="url(#grid)"/>
      ${wave}
      ${star(692, 146, 1)}${star(1035, 69, 3)}${star(1156, 365, 0)}
      <g mask="url(#blend)">
        <image xlink:href="${portrait}" width="576" height="864" x="582" y="-166" clip-path="url(#portrait-outline)" filter="url(#mono)"/>
      </g>
      <image xlink:href="${brand}" x="56" y="32" width="177" height="49"/>
      <g fill="#f7f9fc" font-size="128" font-weight="700" letter-spacing="-4.7">
        <text x="51" y="207" textLength="405" lengthAdjust="spacingAndGlyphs">${escape(content.contactCard.givenName)}</text>
        <text x="51" y="322" textLength="544" lengthAdjust="spacingAndGlyphs">${escape(content.contactCard.familyName)}</text>
      </g>
      <circle cx="612" cy="310" r="12.5" fill="#34f2ce"/>
      <text x="55" y="399" fill="#34f2ce" font-size="43" font-weight="680" letter-spacing="-.9" textLength="526" lengthAdjust="spacingAndGlyphs">${escape(content.home.headline)}</text>
      <g transform="translate(57 431)" fill="none" stroke="#c4d4df" stroke-width="2">
        <path d="M22 10c0 6-10 14-10 14S2 16 2 10a10 10 0 1 1 20 0Z"/><circle cx="12" cy="10" r="3.5"/>
      </g>
      <text x="93" y="453" fill="#dbe7ef" font-size="26" font-weight="500">${escape(content.home.location)}</text>
    </g>
    <path d="M0 558H1200" stroke="#365565"/>
    <g color="#c0d3df" fill="currentColor" font-size="25" font-weight="560">${technologies}</g>
  </g>
</svg>`,
);

// Export the four project tiles from the original application captures.
if (process.argv.includes("--gallery")) {
  const { createRequire } = await import("node:module");
  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage({ viewport: { width: 800, height: 480 } });
    for (const [file, accent, hue] of [
      ["air.png", "#087a91", 0],
      ["music.png", "#9c5432", 205],
      ["places.png", "#087658", -40],
      ["worlds.jpg", "#354a99", 65],
    ]) {
      const [name, ext] = file.split(".");
      const photo = await embed(resolve(here, file), ext === "jpg" ? "image/jpeg" : "image/png");
      await page.setContent(`<style>
        body { margin:0; display:grid; place-items:center; background:radial-gradient(ellipse at 68% 28%,${accent},#07131f 93%) }
        svg { position:absolute; inset:0; filter:hue-rotate(${hue}deg); opacity:.77 }
        img { position:relative; max-width:87%; max-height:84vh; border-radius:14px; box-shadow:0 12px 40px #000b,0 0 0 1px #ffffff42; }
        </style>
        <svg ${xmlns} viewBox="0 0 1536 890" width="800" height="480" preserveAspectRatio="none">
          <defs>${graphics}${ribbons()}</defs><use xlink:href="#swell"/><use xlink:href="#crest"/>
        </svg><img src="${photo}">`);
      await page.locator("img").evaluate((i) => i.decode());
      await page.screenshot({ path: resolve(here, name + "-card.jpg"), quality: 92 });
    }
  } finally {
    await browser.close();
  }
}
