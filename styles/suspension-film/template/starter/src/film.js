// Mounts the 3D scenes. Add your own objects here; rigs and materials live in kit.js.
import { createSuspension } from "./kit.js";
const PLAN = window.PLAN, canvas = document.getElementById("stage");
const film = createSuspension({ canvas, plan: PLAN, width: canvas.width, height: canvas.height,
  // objects: ({ group, box, cyl, mesh, steel, dark, lamp }) => ({ camera() { return group(box(1.6, 1, 0.7, dark)); } }),
});
const labs = [...document.querySelectorAll(".lab")];
let last = -1;
function draw(t) {
  if (t === last) return; last = t;
  canvas.style.opacity = film.renderAt(t) ? 1 : 0;
  const i = film.shots.indexOf(film.shotAt(t)), on = film.labelsAt(t);
  labs.forEach((el) => { const [s, n] = el.dataset.node.split("-").map(Number), q = s === i && on[n]; el.style.opacity = q ? q.alpha : 0; if (q) el.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,0)`; });
}
window.addEventListener("hf-seek", (e) => draw(e.detail.time));
draw(0);
