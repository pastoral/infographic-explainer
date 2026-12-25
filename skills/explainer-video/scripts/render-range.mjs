// Re-render only part of a film. Usage: node render-range.mjs <EXPLAINER_ROOT> <index.html> <startSec> <durationSec> <out.mp4>
const [root,html,start,dur,out]=process.argv.slice(2);
const {pathToFileURL}=await import("node:url");
const {renderExplainer}=await import(pathToFileURL(root+"/core/render/render-video.mjs"));
await renderExplainer({target:html,startTime:+start,duration:+dur,outMp4:out});
