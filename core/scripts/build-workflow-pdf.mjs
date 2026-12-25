// Build WORKFLOW.pdf from WORKFLOW.md with local Chrome. Usage: npm run build:workflow-pdf
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchHeadlessBrowser } from "../render/browser.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REPO = "https://github.com/pastoral/infographic-explainer/blob/main/";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) => esc(s).split(/(`[^`]+`)/).map((p) => p.startsWith("`") ? `<code>${p.slice(1, -1)}</code>` : p
  .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => `<a href="${/^https?:/.test(u) ? u : REPO + u}">${t}</a>`)).join("");
const lines = fs.readFileSync(path.join(root, "WORKFLOW.md"), "utf8").split(/\r?\n/);
let html = "";
for (let i = 0; i < lines.length; ) {
  const l = lines[i];
  const take = (re) => { const out = []; while (i < lines.length && re.test(lines[i])) out.push(lines[i++]); return out; };
  if (!l.trim()) i++;
  else if (l.startsWith("```")) {
    const code = [];
    for (i++; i < lines.length && !lines[i].startsWith("```"); ) code.push(lines[i++]);
    i++;
    html += `<pre>${esc(code.join("\n"))}</pre>`;
  } else if (/^#{1,3} /.test(l)) { const n = l.indexOf(" "); html += `<h${n}>${inline(l.slice(n + 1))}</h${n}>`; i++; }
  else if (l.startsWith("|")) {
    const rows = take(/^\|/).filter((r) => !/^\|[-| :]+\|$/.test(r)).map((r) => r.slice(1, -1).split("|").map((c) => inline(c.trim())));
    html += `<table><thead><tr>${rows[0].map((c) => `<th>${c}</th>`).join("")}</tr></thead>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
  } else if (l.startsWith("- [ ] ")) html += `<ul class="check">${take(/^- \[ \] /).map((x) => `<li>${inline(x.slice(6))}</li>`).join("")}</ul>`;
  else if (l.startsWith("- ")) html += `<ul>${take(/^- /).map((x) => `<li>${inline(x.slice(2))}</li>`).join("")}</ul>`;
  else if (/^\d+\. /.test(l)) html += `<ol>${take(/^\d+\. /).map((x) => `<li>${inline(x.replace(/^\d+\. /, ""))}</li>`).join("")}</ol>`;
  else html += `<p>${inline(take(/^(?![#|]|- |```|\d+\. )\S/).join(" "))}</p>`;
}
const css = `body{font:11pt/1.5 "Segoe UI",Arial,sans-serif;color:#1c2430}h1{font-size:25pt;line-height:1.2;margin:0 0 10pt}h2{font-size:15.5pt;margin:20pt 0 5pt;color:#0d5c75;break-after:avoid}p,ul,ol{margin:5pt 0}ul,ol{padding-left:18pt}li{margin:2.5pt 0}table{border-collapse:collapse;width:100%;margin:8pt 0;font-size:10pt}th{background:#0d5c75;color:#fff;text-align:left}th,td{padding:5pt 8pt;border:1px solid #c9d3da;vertical-align:top}tr,pre{break-inside:avoid}pre{background:#f1f4f6;border-left:3px solid #0d5c75;padding:8pt 10pt;font:9.5pt/1.45 Consolas,Menlo,monospace;white-space:pre-wrap}code{font:9.5pt Consolas,Menlo,monospace;background:#f1f4f6;padding:0 2pt}a{color:#0d5c75}.check{list-style:none;padding:0;break-inside:avoid}.check li:before{content:"";display:inline-block;width:9pt;height:9pt;border:1px solid #1c2430;margin-right:7pt;vertical-align:-1pt}`;
const browser = await launchHeadlessBrowser();
const page = await browser.newPage();
await page.setContent(`<!doctype html><html lang="en"><head><title>How to Make a Video with Infographic Explainer</title><style>${css}</style></head><body>${html}</body></html>`);
await page.pdf({
  path: path.join(root, "WORKFLOW.pdf"), format: "A4", printBackground: true, tagged: true, outline: true,
  margin: { top: "18mm", bottom: "18mm", left: "18mm", right: "18mm" }, displayHeaderFooter: true, headerTemplate: "<span></span>",
  footerTemplate: `<div style="width:100%;text-align:center;font:8pt Arial;color:#667"><span class="pageNumber"></span> / <span class="totalPages"></span></div>`,
});
await browser.close();
console.log("WORKFLOW.pdf written");
