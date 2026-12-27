---
name: explainer-video
description: >-
  Replicate the visual styles of 100+ iconic YouTube 3D & animation channels including Vox, Kurzgesagt, Fern, 3Blue1Brown, Johnny Harris, LEMMiNO, Branch Education, OverSimplified, TED-Ed, Hoog and MetaBallStudios in pure Three.js and Canvas code at $0 AI generation cost.
  Choose from 133 deterministic templates across 8 categories, including 32 developer 3D launch styles, CLI demos and Shorts.
  Use for youtube-animation, 3d-explainer videos, faceless documentaries, motion graphics, maps, SaaS product launches and open-source project reels.
  Also use for standalone thumbnails or cover images (缩略图、视频封面), editable text, hook variants, and horizontal or vertical cover art.
  Render 1080p MP4 in 16:9 or 9:16 with neural TTS, captions, Foley, -14 LUFS mastering and automated dual-aspect readcheck QA.
---

# Explainer Video Studio (`explainer-video`)

Turn any topic, article, codebase, or voiceover into a broadcast-grade **1080p H.264 MP4 explainer video** drawn 100% in deterministic code (`HTML5 + HiDPI Canvas + SVG + Three.js`) with **$0 image/video generation API cost**.

## House rules (the user's; they outrank everything below)
Details are in [references/house-rules.md](references/house-rules.md). Open only the section you need.

1. **Spend few tokens.** Take the cheaper route that still does the job. Search or read line ranges instead of whole files. Adapt the chosen style's demo instead of writing a scene from scratch. Send logs to a file and show only the tail. Use numeric checks before images, and one contact sheet instead of many frames. No subagents unless they save tokens.
2. **Hand off between phases** (§1): Story → Picture → Sound → Render and review → Publish kit. Write `HANDOFF.md` (under 40 lines) at each exit check, then start the next phase in a fresh session yourself. Jobs of about 90 s or less in an existing style stay in one session. Never stall silently.
3. **Real video clips come from the `video-finder` MCP** (§2): YouTube, Facebook, X, TikTok or any site link. If a login is needed or anything fails, tell the user immediately.
4. **Use HyperFrames as much as possible** (§3) for assembly, titles, captions, charts, transitions, audio and render. The Three.js / Canvas engine supplies the style's own scene.
5. **Make music and SFX from code** (§4) and mount them in HyperFrames. No stock or paid audio.
6. **Build stories the `infographics-long` way** (§5): own angle, concrete hook, something changes every chapter, an ending that answers the hook. Follow the method; never copy.
7. **Review the rendered video** (§6) for bad cuts, flicker and a weak ending. Fix and re-render only those ranges.
8. **Clean up automatically after the final render** (§7). Keep throwaway files in `<project>/.work/` and delete them, plus unused clips, frames and images. Never delete the user's own files.
9. **Save space too.** Download only the seconds needed at 1080p or less, and keep one final MP4 instead of a pile of versions.
10. **Good enough ships.** Fix what a viewer would notice at normal speed: wrong facts, unreadable text, flicker, bad cuts, a weak ending. Leave tiny alignment, texture and colour nitpicks.
11. **Let the user choose the style, every time** (§8). Before building, suggest 3-4 clearly different styles, show 2-3 example contact sheets for each, then ask which style or styles to use. Wait for the answer.
12. **Get the script approved before building** (§9). Show the full script in chat and wait for a clear yes before making the voiceover, on-screen text or any visual.

## Thumbnail requests

For a standalone thumbnail, skip the video workflow. For video plus cover, use the completed cut or confirmed script before packaging. Read [the thumbnail workflow](references/thumbnails.md) for five grounded hooks, three contrasting layouts and editable SVG/JPG exports. The [gallery](../../docs/index.html#thumbnails) pairs 133 examples with 22 composition ideas. For a new topic use `--reference` with the user’s material and fresh copy. Use `--case` only for the demonstration. Use clean artwork only for editable samples. One plate supports headline tests. Never pad a set with captioned demo frames. If imagery is missing, give the user the artwork brief and five headline options. Use the thumbnail script and assets from the same full checkout. Keep the original video, publishing copy and `--poster` output intact.

## 5-Step Custom Production Workflow

### Step 1 · Resolve Engine Root, Pick Style & Aspect Ratio
1. Resolve `$EXPLAINER_ROOT` (the engine directory containing `core/runtime/stage.js`, `styles/`, and `node_modules/three`):
   - Check `../../` relative to this `SKILL.md` first (full repository clone), then check `$HOME/.cache/doorlessai/explainer-video`.
   - If neither directory contains `core/runtime/stage.js` and `node_modules/three` (for example, when installed standalone via `npx skills add pastoral/infographic-explainer`), bootstrap the local 3D engine once:

```bash
mkdir -p "$HOME/.cache/doorlessai"
if [ ! -d "$HOME/.cache/doorlessai/explainer-video/.git" ]; then
  git clone --depth 1 https://github.com/pastoral/infographic-explainer.git "$HOME/.cache/doorlessai/explainer-video"
fi
npm --prefix "$HOME/.cache/doorlessai/explainer-video" install
```

     Then set `EXPLAINER_ROOT="$HOME/.cache/doorlessai/explainer-video"`.
2. Read [references/style-catalog.md](references/style-catalog.md) or `$EXPLAINER_ROOT/styles/INDEX.md` (or call `open_explainer_studio` / `list_explainer_styles` in Google Antigravity to open the interactive **Explainer Studio** side pane).
3. Shortlist 3-4 styles, show their contact sheets and get the user's choice first (house rule 11). Include any style they named. Match the topic to **133 templates across 8 categories**. Choose from **100+ YouTube 3D & animation styles** and **32 developer launch, CLI and Shorts templates**. After they choose, read `$EXPLAINER_ROOT/styles/<style-id>/STYLE.md` and inspect `$EXPLAINER_ROOT/styles/<style-id>/demo/index.html` as your visual quality bar.
   - **Suspension Film** (`suspension-film`, dark 3D suspense cut to an 80 bpm score): do not adapt its demo. Follow its `STYLE.md` and create the project with `styles/suspension-film/template/new.mjs`, a HyperFrames starter with its own beat plan, camera rigs, sound engine and checks. It replaces Steps 3-5 below.
   - **Unindexed channel style or beyond pure code** (realistic footage, human presenters, character acting): say so plainly and offer the closest template, or real clips via `video-finder`.
4. Confirm target aspect ratio:
   - **`16:9`** (`1920×1080`, default for YouTube explainers, product launches, lectures).
   - **`9:16`** (`1080×1920`, for YouTube Shorts, Reels, TikTok).
   - Author every scene using `st.isPortrait` and `st.safe` so both aspects work natively!

### Step 2 · Write Retention-First Narration & Shot Plan
**Stop for script approval (house rule 12)** once the words are written, before any TTS, scene or on-screen text.

Read [references/retention-hooks.md](references/retention-hooks.md) and [references/director-playbook.md](references/director-playbook.md):
- **0–3.5s Hook**: Start directly on a visual paradox, stark number, or counterintuitive contrast — never a generic "Welcome" slide.
- **Beat Pacing**: Change visual focal state or camera framing every **3.5–5.0 seconds**.
- **Voiceover Timing**: the user supplies the voiceover file (ElevenLabs or Gemini Flash TTS) in real projects; follow house-rules §4 and wait for it. The TTS below is only for when they ask for a generated voice.
  - **Free zero-key default**: Run `core/audio/tts_align.py` *first* (`edge-tts` + offline fallback) so exact `duration` and word-aligned `captions` cues drive your scene timestamps (`sceneWindow(t, start, end)`).

```bash
# Default free neural TTS ($0, zero API key):
python3 "$EXPLAINER_ROOT/core/audio/tts_align.py" \
  --script-file narration.txt \
  --lang en \
  --out-wav out/voice.wav \
  --out-json out/captions.json \
  --out-srt out/captions.srt
```

### Step 3 · Author Deterministic Scene HTML
Create `<project>/index.html` importing from `/core/runtime/stage.js`, `/core/runtime/motion.js`, `/core/runtime/physical-world.js` (`createPhysicalWorld`, `PhysicalMaterials`, `drawMonumentType`, `drawPhysicalCaption`, `drawBoringCorporateSlide`, `drawPaperTearOverlay` — Three.js `ACESFilmicToneMapping` + `PCFSoftShadowMap` real cast shadows!), `/core/runtime/cinema.js`, `/core/runtime/cinema-fx.js`, `/core/runtime/primitives.js`, `/core/runtime/sketch-fx.js`, `/core/runtime/shaders.js`, and `/core/runtime/three-helpers.js`:
- **Physical World Over Dashboards**: Follow `director-playbook.md` §0 — turn abstract ideas into lit 3D/spatial physical consequences (towers piercing clouds, draining glass tanks, desert monoliths, sunlit levers) rather than dark SaaS boxes of glowing rectangles. Alternate bright daylight/gallery worlds with dramatic dark scenes, and enforce a strict Type Budget (1 monumental phrase/number per beat, zero tiny badge clutter).
- **Multi-Act Cinema Structure**: Structure every film into 4–6 distinct camera acts with `resolveScene(t, SCENES)`, bespoke medium-matched captions (`drawStyledCaptions` — never a generic template box!), and filmic cuts (`drawCutTransition`).
- **Pure Function of `t`**: Never call `Math.random()` or `Date.now()`. Use `createRng(seed)` and `noise2D(x, y, seed)` from `motion.js`.
- **Anti-Slideshow Camera**: Wrap beats in `st.useCamera({ zoom, x, y, shake, t }, () => { ... })` so the frame breathes continuously.
- **Registered Typography**: Draw all primary headlines, numbers, labels, and chips via `st.drawText(...)`, `st.drawParagraph(...)`, and `st.drawChip(...)` so they are automatically projected and checked by `readcheck`.
- **Sound Events**: Populate `events: [{ t, sfx, gain }]` using the 14 built-in procedural Foley cues (`paper_flip`, `marker`, `whoosh`, `pop`, `click`, `keystroke`, `riser`, `sub_drop`, `chime`, `radar_ping`, `data_tick`, `glitch`, `shutter`, `stamp`).

### Step 4 · Mandatory Readcheck QA Gate
Before rendering MP4, ALWAYS run automated visual QA on the aspect being delivered (use `both` only when both are wanted; see [dual-aspect-qa.md](references/dual-aspect-qa.md)):

```bash
node "$EXPLAINER_ROOT/core/render/readcheck.mjs" <project-html-or-style> --aspect 16:9
```

- If `passed: false` (any text clipped near frame edges or overlapping another label >32%, or blank/frozen frames), fix layout coordinates in `index.html` and re-run until `"passed": true`! (Bound auto-repair loops to at most 3 passes.)

### Step 5 · Mix `-14 LUFS` Audio & Render Final 1080p MP4
Use the one-command film builder (or run `mix_master.py` + `render-video.mjs` directly, see [references/audio-tts-guide.md](references/audio-tts-guide.md)):

```bash
node "$EXPLAINER_ROOT/core/build-film.mjs" <project-html-or-style> \
  --aspect 16:9 \
  --fps 30 \
  --out out/explainer-16x9.mp4 \
  --poster out/poster.webp
```

Then review the rendered MP4, re-render only the weak ranges, and clean up (house rules 7 and 8) before delivering the MP4 path to the user.
