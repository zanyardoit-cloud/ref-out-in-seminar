/* build.mjs — assembles dist/: index.html (fonts+css+js referenced), then
   seminar-offline.html (everything inlined, works from file:// with zero requests). */
import { readFileSync, writeFileSync, mkdirSync } from "fs";

const dist = "dist";
let html = readFileSync("src/index.html", "utf8");
let css = readFileSync("src/deck.css", "utf8");
const js = readFileSync(dist + "/deck.js", "utf8");

// font faces — absolute paths so the single offline file works from any folder
const FONTS = ["b612.woff2", "b612-700.woff2", "b612-mono.woff2", "plex-arabic.woff2"];
const fontCss = `
@font-face{font-family:"B612";src:url("${FONTS[0]}") format("woff2");font-weight:400;font-display:swap;}
@font-face{font-family:"B612";src:url("${FONTS[1]}") format("woff2");font-weight:700;font-display:swap;}
@font-face{font-family:"B612 Mono";src:url("${FONTS[2]}") format("woff2");font-weight:400;font-display:swap;}
@font-face{font-family:"IBM Plex Sans Arabic";src:url("${FONTS[3]}") format("woff2");font-weight:400;font-display:swap;}
`;
const B64 = f => readFileSync("dist/" + f).toString("base64");
const inlineFonts = fontCss
  .replaceAll(FONTS[0], `data:font/woff2;base64,${B64(FONTS[0])}`)
  .replaceAll(FONTS[1], `data:font/woff2;base64,${B64(FONTS[1])}`)
  .replaceAll(FONTS[2], `data:font/woff2;base64,${B64(FONTS[2])}`)
  .replaceAll(FONTS[3], `data:font/woff2;base64,${B64(FONTS[3])}`);

// site build: css with relative font urls + separate js file
css = fontCss + css;
let site = html
  .replace('<link rel="stylesheet" href="deck.css">', `<style>${css}</style>`)
  .replace('<script src="deck.js"></script>', `<script src="deck.js"></script>`);
writeFileSync(dist + "/index.html", site);

// offline single file: fonts inlined as data URIs
const offline = html
  .replace('<link rel="stylesheet" href="deck.css">', `<style>${inlineFonts + css}</style>`)
  .replace('<script src="deck.js"></script>', `<script>${js}</script>`);
writeFileSync(dist + "/seminar-offline.html", offline);
console.log("built dist/index.html + dist/seminar-offline.html",
  (offline.length / 1024).toFixed(1) + " KB");