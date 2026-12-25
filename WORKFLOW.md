# How to Make a Video with Infographic Explainer

This guide follows one video from idea to finished MP4. At each step it shows what you do and what the agent does.

## The process at a glance

| Step | You | The agent |
|---|---|---|
| 1. Brief | Describe the video | Reads the brief and fills in sensible defaults |
| 2. Style | Choose one or more styles | Shows 3-4 styles with contact sheets |
| 3. Script | Approve it or ask for changes | Writes it and shows every word |
| 4. Voiceover | Record it, or say "no voiceover" | Prepares clean narration text, then waits |
| 5. Picture | Nothing | Builds the scenes to match the timing |
| 6. Sound | Nothing | Makes music and effects from code |
| 7. Render and review | Nothing | Renders, checks and fixes weak parts |
| 8. Delivery | Watch it and give notes | Sends the MP4 and cleans up |

Nothing is built until steps 2 and 3 have your answer.

## Before the first video

Install the skill once by following the [README](README.md). Then open Claude Code in the folder where your video projects should be saved.

## Step 1: Give the brief

Type `/explainer-video` followed by what you want. Useful details are:

- **Topic or script.** Paste a finished script if you have one.
- **Length.** For example, 60 seconds.
- **Shape.** 16:9 for YouTube, 9:16 for Shorts, Reels and TikTok.
- **Voiceover.** Your own recording, or none.
- **Clips.** Links to real footage you want used, if any.

Example:

```text
/explainer-video Make a 90 second 16:9 video about how Botswana avoided
the resource curse. I will provide the voiceover.
```

## Step 2: Choose the style

The agent suggests 3-4 clearly different styles. For each one you see 2-3 contact sheets, a line on why it suits the topic, and any drawback. One is marked as recommended.

- The contact sheets show the style's own demo, not your topic.
- Name a style in your brief and it will be in the list.
- Choose several styles to get one video in each, with the same script.

## Step 3: Approve the script

The agent shows the full script in chat: each beat with its time, the exact words, and what the picture shows.

- Reply "approved" to continue, or say what to change.
- If you supplied the script, corrections and additions are pointed out.
- Facts are checked, and any that still need a source are marked.
- If wording must change later, the agent asks you again.

Choosing a style does not count as approving the script.

## Step 4: Provide the voiceover

Skip this step if the video uses on-screen text only.

1. The agent gives you clean narration text with a note on tone and pace.
2. Paste it into ElevenLabs or Gemini Flash TTS.
3. Download the audio and give the agent the file.
4. The agent compares the recording with the approved script and tells you about missing, changed or misread lines.

One file for the whole video is easiest. Separate files also work if they are numbered in order. Your original file is never changed.

## Step 5: The picture is built

The agent adapts the chosen style to your story and fits every scene to the voice or the reading time. HyperFrames handles titles, captions, charts, transitions and assembly.

If you asked for real clips, the agent fetches only the seconds it needs. If a site needs a login or a download fails, it tells you straight away and offers other options. You are responsible for the right to use other people's footage.

## Step 6: The sound is made

Music and sound effects are generated from code. The music drops under the voice, and the mix is set to about -14 LUFS, a common level for online video.

## Step 7: Render and review

The agent checks the finished MP4 for:

- length, loudness, and black, frozen or silent parts
- bad cuts and flicker
- text that is clipped or hard to read
- pictures that do not match the line
- a weak ending

It re-renders only the parts that need fixing.

## Step 8: Delivery and changes

You get the final MP4. Temporary files are removed automatically. The editable source, the script and your own files are kept.

To change something, give the time and what you want:

```text
At 0:42 the map label is too small. Make it bigger.
```

Only that part is rendered again.

## Longer videos

Videos over about 90 seconds are split into phases: story, picture, sound, render and review, and the publish kit if you want one. After each phase the agent writes a short `HANDOFF.md` and continues in a fresh session, which uses fewer tokens. To resume by hand, start a new session and type:

```text
Read HANDOFF.md and continue the next phase of /explainer-video
```

## Titles, descriptions and thumbnails

Ask for these when you want them:

```text
Make a publish kit for this video, with 3 thumbnail options.
```

The agent prepares the files. It never uploads or posts them.

## Useful things to say

| You want | Say |
|---|---|
| Another look | Create the same video in another style |
| No voice | Do not use any voiceover |
| A vertical version | Make a 9:16 version for Shorts |
| The agent to pick the style | Choose the style for me |
| Real footage | Use a clip from this link between 1:10 and 1:16 |

## If something goes wrong

| Problem | What to do |
|---|---|
| `/explainer-video` is not found | Check the link in `~/.claude/skills`, then start a new session |
| "stage.js" or "three" is missing | Run `npm install` in the cloned repository |
| Chrome is not found | Install Chrome, or set `CHROME_PATH` to its location |
| A style's preview is horizontal in a 9:16 job | That demo loads slowly, so its ready-made preview was used. The video will still be vertical |
| A render stops | Ask the agent to read the log and resume |
| A clip will not download | Give another link or your own file |

## Checklist

- [ ] Brief has a topic, length and shape
- [ ] Style chosen
- [ ] Script approved
- [ ] Voiceover supplied, or "no voiceover" confirmed
- [ ] Final video watched from start to finish
- [ ] Facts, clips and script rights checked before publishing
