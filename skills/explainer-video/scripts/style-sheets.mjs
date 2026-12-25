// Example contact sheets so the user can choose a style.
// Usage: node style-sheets.mjs <EXPLAINER_ROOT> <outDir> <16:9|9:16> <style-id> [style-id...]
// Writes <outDir>/<style-id>-1.jpg, -2.jpg, -3.jpg: opening, middle and ending of the style's demo, 6 frames each.
// A demo that is too slow to load falls back to the repo's ready-made 16:9 preview (docs/cards/<style-id>.webp).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const [root, outDir, aspect, ...ids] = process.argv.slice(2);
if (!ids.length || !["16:9", "9:16"].includes(aspect)) {
  console.error("Usage: node style-sheets.mjs <EXPLAINER_ROOT> <outDir> <16:9|9:16> <style-id> [style-id...]");
  process.exit(2);
}
const lib = (f) => import(pathToFileURL(path.join(root, "core/render", f)));
const { startStaticServer, REPO_ROOT } = await lib("server.mjs");
const { launchHeadlessBrowser } = await lib("browser.mjs");
const [w, h] = aspect === "9:16" ? [1080, 1920] : [1920, 1080];
const [COLS, CW] = aspect === "9:16" ? [6, 240] : [3, 480];
const PARTS = ["Opening", "Middle", "Ending"], PER = 6;
fs.mkdirSync(outDir, { recursive: true });
const server = await startStaticServer({ rootDir: REPO_ROOT });
const browser = await launchHeadlessBrowser();
const failed = [];
async function cardFrames(id, count) {
  const page = await browser.newPage();
  try {
    await page.goto(`${server.baseUrl}/docs/logo.svg`);
    return await page.evaluate(async ([url, count]) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error("no preview card");
      const dec = new ImageDecoder({ data: await res.arrayBuffer(), type: "image/webp" });
      await dec.tracks.ready;
      const total = dec.tracks.selectedTrack.frameCount, out = [];
      for (let i = 0; i < count; i++) {
        const { image } = await dec.decode({ frameIndex: Math.floor(((i + 0.5) * total) / count) });
        const c = new OffscreenCanvas(image.displayWidth, image.displayHeight);
        c.getContext("2d").drawImage(image, 0, 0);
        const bytes = new Uint8Array(await (await c.convertToBlob({ type: "image/jpeg", quality: 0.9 })).arrayBuffer());
        out.push(btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join("")));
      }
      return out;
    }, [`/docs/cards/${id}.webp`, count]);
  } finally {
    await page.close();
  }
}
for (const id of ids) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  let pageErr = "";
  page.on("pageerror", (e) => (pageErr ||= ` (page error: ${e.message})`));
  try {
    const metaFile = path.join(root, "styles", id, "style.json");
    if (!fs.existsSync(metaFile)) throw new Error("no such style");
    const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
    let shots = [], cols = COLS, cw = CW;
    try {
      await page.goto(`${server.baseUrl}/styles/${id}/demo/index.html?capture=1&aspect=${encodeURIComponent(aspect)}`);
      await page.waitForFunction(() => window.READY === true && typeof window.seekTo === "function", null, { timeout: 20000 });
      const dur = await page.evaluate(() => window.DUR || window.EXPLAINER_META?.duration || 12);
      for (let i = 0; i < PARTS.length * PER; i++) {
        const t = (dur * (i + 0.5)) / (PARTS.length * PER);
        await page.evaluate((s) => window.seekTo(s), t);
        shots.push((await page.screenshot({ type: "jpeg", quality: 85 })).toString("base64"));
      }
    } catch (e) {
      console.error(`${id}: demo did not load${pageErr}, using the ready-made 16:9 preview`);
      shots = await cardFrames(id, PARTS.length * PER);
      [cols, cw] = [3, 480];
    }
    const sheet = await browser.newPage({ viewport: { width: cols * cw, height: 400 } });
    for (let p = 0; p < PARTS.length; p++) {
      const imgs = shots.slice(p * PER, (p + 1) * PER).map((b) => `<img src="data:image/jpeg;base64,${b}">`).join("");
      await sheet.setContent(`<style>*{margin:0}body{background:#111;color:#fff;font:600 22px Arial,sans-serif}p{padding:12px 16px}div{display:grid;grid-template-columns:repeat(${cols},1fr)}img{width:100%;display:block}</style><p>${meta.titleEn} (${id}): ${PARTS[p]}</p><div>${imgs}</div>`, { waitUntil: "load" });
      const out = path.join(outDir, `${id}-${p + 1}.jpg`);
      await sheet.screenshot({ path: out, type: "jpeg", quality: 85, fullPage: true });
      console.log(out);
    }
    await sheet.close();
  } catch (e) {
    failed.push(id);
    console.error(`FAILED ${id}: ${e.message.split("\n")[0]}${pageErr}`);
  }
  await page.close();
}
await browser.close();
await server.close();
process.exit(failed.length ? 1 : 0);
