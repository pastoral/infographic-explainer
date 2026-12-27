// Give real footage the film's look.  node grade.mjs <clip> <assets/name.mp4> <start-seconds> <beats> [bpm] [9:16]
import { execFileSync } from "node:child_process";
const [src, dst, start, beats, bpm = "80", aspect = "16:9"] = process.argv.slice(2);
if (!beats) { console.error("Usage: node grade.mjs <clip> <assets/name.mp4> <start-seconds> <beats> [bpm] [9:16]"); process.exit(2); }
const [w, h] = aspect === "9:16" ? [1080, 1920] : [1920, 1080];
execFileSync("ffmpeg", ["-y", "-v", "error", "-ss", start, "-t", String((beats * 60) / bpm + 0.2), "-i", src, "-an", "-vf", `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},fps=30,hue=s=0.32,eq=contrast=1.12:brightness=-0.03,colorbalance=rs=-.03:bs=.03,noise=alls=7:allf=t,format=yuv420p`, "-c:v", "libx264", "-crf", "16", "-preset", "medium", "-g", "15", dst], { stdio: "inherit" });
