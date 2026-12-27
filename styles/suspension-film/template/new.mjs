// Start a Suspension Film project.  Usage: node new.mjs <project-folder>
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), dir = process.argv[2] && path.resolve(process.argv[2]);
if (!dir) { console.error("Usage: node new.mjs <project-folder>"); process.exit(2); }
if (fs.existsSync(path.join(dir, "plan.json"))) { console.error(`${dir} already holds a film (plan.json). Pick another folder.`); process.exit(1); }
fs.cpSync(path.join(here, "starter"), dir, { recursive: true, force: false });
// the scene kit is shared with the style demo; here it becomes an ordinary, editable project file
const kit = fs.readFileSync(path.join(root, "core/runtime/suspension-kit.js"), "utf8").replaceAll("/node_modules/three/build/three.module.js", "three").replaceAll("/node_modules/three/examples/jsm/", "three/examples/jsm/");
fs.writeFileSync(path.join(dir, "src/kit.js"), kit);
fs.writeFileSync(path.join(dir, "engine.json"), JSON.stringify({ root: root.split(path.sep).join("/") }, null, 1));
console.log(`Ready: ${dir}\n  1. edit plan.json (all times are beats)\n  2. node build.mjs            picture + sound\n  3. node build.mjs --render out/film.mp4\n  4. python check.py out/film.mp4`);
