# House Rules: details

Read only the section you need. The short version is in `SKILL.md`.

## 1. Phases and handoff
| Phase | Work | Exit check |
|---|---|---|
| 1 Story | Style choice (§8), hook, beats, on-screen text, narration if wanted, `SCRIPT.md` | User has chosen the style and approved the script (§9) |
| 2 Picture | Style scene, HyperFrames composition, clips | One contact sheet looks right, readcheck passes |
| 3 Sound | Music bed and SFX from code, mix | Length matches, about -14 LUFS, peak at or below -1 dBTP |
| 4 Render and review | Full render, review, range fixes, cleanup | The review list below is clean |
| 5 Publish kit | Only if asked: titles, description, tags, cover | Files exist. Never upload or post |

- At each exit check write `HANDOFF.md` (under 40 lines): topic, style, aspect, length, phase done, key beat times, files that matter, next step. It is the only memory between phases.
- Then start the next phase yourself in a fresh session (`start_session`, initiation "user_asked", context "fresh"). Brief: "read HANDOFF.md and run phase N of explainer-video". Do not wait for a click. If the app refuses, offer it as a card.
- **Antigravity or no `start_session`:** write `HANDOFF.md`, then continue from that file alone or ask the user to open a new chat with it.
- **Small jobs stay in one session:** about 90 s or less, using an existing style. A new session there costs more than it saves.
- **Never stall:** run renders in the background with a log. If a job dies or writes nothing for 5 minutes, read the log, fix it and resume. If only the user can unblock it, say why it stopped, what is done and the exact step to resume, and put the same under `## Stopped` in `HANDOFF.md`.

## 2. Video clips (video-finder MCP)
1. `search_videos` searches YouTube only. For Facebook, X, TikTok or any other site, pass the page link to the other tools.
2. `get_video_info`, then `preview_frames` to choose the moment before downloading.
3. `create_clips` with only the seconds needed, `max_height` 1080, `output_dir` = `<project>/assets/clips`. An empty `clips` list downloads the whole video, so avoid it. Follow with `job_status`.
4. `merge_clips` only when clips must be joined outside HyperFrames.
- **Login needed, blocked, private, removed, failed job, or the MCP is not connected: stop that clip and tell the user at once.** Give the link, the error and the choices (another link, their own file, or a code-drawn shot). Never enter a login, work around a block, or swap in another clip silently. Carry on with work that does not need the clip.
- Note each clip's link in `SCRIPT.md`. Tell the user when a clip is someone else's footage, since reuse rights are theirs to confirm.

## 3. HyperFrames first
- HyperFrames is the assembler: timeline, titles, captions, charts, maps, overlays, transitions, clips, audio and final render. Read the `hyperframes` skill first and search `hyperframes-registry` before hand-building a visual.
- Use this repo's Three.js / Canvas engine for what makes the chosen style (such as the corkboard set). Render that layer to MP4 with `core/render/render-video.mjs` and mount it in the composition as `<video class="clip" muted>`.
- If the style scene already draws all its own text and needs no clips or overlays, `core/build-film.mjs` alone is fine. Wrapping it adds a second render for nothing.
- Run `npx hyperframes check` before rendering. No Remotion unless HyperFrames cannot do it; say why.

## 4. Sound from code
- Make the bed and SFX with `core/audio/synth_audio.py` and `mix_master.py`, then mount the WAV as an `<audio>` clip in HyperFrames. No stock tracks, downloads or paid audio. This user rule outranks the `hyperframes` advice against writing music in code.
- Every effect has a visible cause. Vary repeated sounds.
- The single-pass master can land quiet with hot peaks (measured -16.5 LUFS, -0.1 dB without a voice). Measure with `ebur128=peak=true`, then correct with `volume` + `alimiter` and `-c:v copy`. No picture re-render.
- **Voiceover comes from the user** in real projects: they make it in ElevenLabs or Gemini Flash TTS and hand over the file. Never generate a stand-in voice unless they ask.
  1. After script approval (§9), give the narration as clean copy-paste text: spoken words only, numbers and abbreviations written as they should be said, plus a line on tone and pace. Then ask for the audio file and stop until it arrives.
  2. Get word timings with `npx hyperframes transcribe <file>` and compare the words with the approved script. Report missing, changed or misread lines with their times; do not cut or re-voice them silently.
  3. The recording sets the length and beat times. Fit the picture to it, never stretch the voice. Take caption wording from the approved script and timing from the transcript.
  4. Keep their original file untouched; work on a copy. Duck the music under the voice.
- No voiceover wanted, or a test video: on-screen text carries the story (`--no-voice`).

## 5. Storytelling
Based on how https://github.com/pastoral/infographics-long builds stories. Follow the construction; never copy its scripts, wording, characters or shots.
- **Find the angle first:** what this video claims that most coverage does not. The title is a consequence or verdict, not a subject.
- **Hook:** a concrete picture within 3 s and one clear question, which the video then answers. No greeting, no "in this video". Write 3 different kinds of opening and keep the best.
- **Change something every chapter:** what we know, who has the advantage, or how it feels. Put the strongest evidence after the middle.
- **Make it concrete:** a real place, person, object, time or number. Explain the mechanism through what happens to someone, with one everyday analogy.
- **Pull forward:** end chapters on a small open question, and bring an image from the hook back late.
- **Picture matches the line:** the place, number or object named is the one on screen, on that word. One big text at a time.
- **End on the answer** or a thought that lands. No recap filler, no "thanks for watching".
- **Vary it:** hook, structure, transitions and ending differ between videos. Four acts is one option, not the default.
- Every factual number has a source opened and noted in `SCRIPT.md`. Label invented cases as fictional.
- **Scale to length:** 60 s is a hook, 3-4 beats and an ending. Long videos use chapters of 60-90 s.

## 6. Review the rendered video
Work on the finished MP4, not the preview.
1. **Numbers first:** `ffprobe` for length and frames; one `ffmpeg` pass with `blackdetect`, `freezedetect`, `silencedetect` and `ebur128`.
2. **One contact sheet** (a frame every 2-3 s, 1600 px wide or less). For a suspected flicker or bad cut, also view 4-6 consecutive frames there.
3. **List problems by timestamp:** bad or jumpy cuts, flicker and pops, unreadable or clipped text, picture not matching the line, dead holds, and a weak ending (stops abruptly, trails off, or the last line has no time to land).
4. **Fix and re-render only those ranges**, in Claude or Antigravity, whichever is running the job:
   - HyperFrames: `npx hyperframes render --start <s> --end <s> -o .work/fix.mp4`
   - Style engine: `node <skill>/scripts/render-range.mjs "$EXPLAINER_ROOT" index.html <start> <seconds> .work/fix.mp4`
   - Patch it in, keeping the audio (example: 36-37 s; the end value stops just before the last frame boundary):
     ```bash
     ffmpeg -y -i final.mp4 -i .work/fix.mp4 -filter_complex "[1:v]setpts=PTS-STARTPTS+36/TB[s];[0:v][s]overlay=enable='between(t,36,36.99)':eof_action=pass[v]" -map "[v]" -map 0:a -c:v libx264 -crf 18 -c:a copy .work/patched.mp4
     ```
   - Re-render everything only if timing changed or the fixes cover about a third of the film.
5. Check the patched spots and their edges once. Two fix rounds at most, then deliver and name anything left.

## 7. Cleanup after the final render
- **During work:** put every throwaway file in `<project>/.work/` (test frames, sheets, partial renders, raw downloads, logs). Cleanup is then one folder.
- **When:** automatically, once the final MP4 opens, has the right length and passed review.
- **Delete without asking:** `.work/`, and other files this job created that the final project does not use: old renders, duplicate or unused clips, extracted frames and images, one-off scripts.
- **Keep:** final MP4, cover, the editable scene or composition with every asset it loads, `SCRIPT.md`, `HANDOFF.md`, the publish kit.
- **Never delete:** files the user supplied or that existed before the job, anything outside the project folder, or anything you are unsure about. List those and ask.
- Delete by literal absolute path, never through a shell variable or a wildcard at the project root. If a delete is blocked, leave the files and tell the user.
- End with one line: what was removed and the space freed.

## 8. Style choice (before any building)
Applies to every new video, and when the user asks for "another style". Not to fixes on a video whose style is already chosen.
1. **Shortlist 3-4 styles** that suit the topic and differ clearly from each other (for example paper map, 3D scene, whiteboard). Find them with a search of `styles/INDEX.md`; do not read it all. If the user named a style, put it first and add 2-3 alternatives. Leave out styles already used for this story.
2. **Make the sheets:** 3 per style (opening, middle, ending of its demo), about 6 frames each.
   ```bash
   node <skill>/scripts/style-sheets.mjs "$EXPLAINER_ROOT" .work/styles 16:9 <style-id> <style-id> <style-id>
   ```
   A demo that is too slow to load (such as `vox-halftone`) uses the repo's ready-made preview, always 16:9. If a style still fails, replace it with another one. Show at least 2 sheets for every style offered.
3. **Show them** with `SendUserFile` (display "render"), grouped by style. In Antigravity, or without that tool, give the file links. Say once that these are the style's own demo, not the user's topic. Do not open every sheet yourself; the user is the one choosing.
4. **Describe each in one line:** what it looks like, why it suits this topic, and any drawback. Mark one as recommended.
5. **Ask which to use** with `AskUserQuestion` (multi-select, since they may want several versions), or in chat if that tool is missing. Name the styles in the question itself.
6. **Wait.** Do not write scenes, audio or renders before the answer. Only skip this if the user says to choose the style for them.
7. Write the choice in `SCRIPT.md` or `HANDOFF.md` so a later phase does not ask again. Several styles chosen: share the script, timing and data, and build one version per style.

## 9. Script approval (before voiceover and visuals)
1. **Show the whole script in chat**, not just a file link: a short table of beat, time, exact words (spoken and on screen), and one line on what the picture shows. Mark facts that still need a source.
2. **Ask for approval** as the last line, or with `AskUserQuestion` (approve / change something). The style question (§8) can go in the same ask.
3. **Wait for a clear yes.** Until then make no voiceover, captions, scenes, audio or renders. Silence, or choosing a style, is not script approval.
4. **The user supplied the script:** still show it back split into beats, with every correction or added line or figure pointed out, and get a yes.
5. **Changes:** revise, show only the changed lines, and ask again. If wording has to change after approval (timing, a wrong fact), show the new line and ask before using it.
6. Skip only if the user says in this job that they do not want to approve the script. Save the approved version in `SCRIPT.md`, marked approved with the date, so later phases do not ask again.
