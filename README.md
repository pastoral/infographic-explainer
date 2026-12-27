# Infographic Explainer

A skill for AI coding agents (Claude Code, Google Antigravity and others) that turns a topic or script into a finished explainer video. Pictures, motion, music and sound effects are made from code, so there is no image or video generation bill.

You choose the style and approve the script. The agent builds, renders, reviews and cleans up.

| Paper map | Dark 3D map | Evidence board |
|---|---|---|
| ![Paper map style](docs/cards/vox-halftone.webp) | ![Dark 3D map style](docs/cards/spotlight-map-flyover.webp) | ![Evidence board style](docs/cards/magnates-corkboard.webp) |

There are 133 ready styles. Browse them in [styles/INDEX.md](styles/INDEX.md).

## Start here

- **Step-by-step guide:** [WORKFLOW.md](WORKFLOW.md), or the same guide as a [PDF](WORKFLOW.pdf)
- **The skill itself:** [SKILL.md](skills/explainer-video/SKILL.md)
- **The working rules in detail:** [house-rules.md](skills/explainer-video/references/house-rules.md)

## What you get

- 1080p MP4 in 16:9 (YouTube) or 9:16 (Shorts, Reels, TikTok)
- Your own voiceover from ElevenLabs or Gemini Flash TTS, or on-screen text only
- Music and sound effects made from code, mixed to about -14 LUFS
- Editable source files, so a change does not mean starting again

## Requirements

- Node.js 18 or newer
- Python 3 with NumPy and SciPy (`pip install numpy scipy`)
- FFmpeg and FFprobe
- Google Chrome or Microsoft Edge
- Optional: a `video-finder` MCP server, only if you want real clips from YouTube, Facebook, X, TikTok and similar sites. It is not included here.

## Install for Claude Code

The skill needs the whole repository, not only its own folder. Clone it to the place where the skill looks for it, then link the skill.

**Windows (PowerShell)**

```powershell
git clone --depth 1 https://github.com/pastoral/infographic-explainer.git "$HOME\.cache\doorlessai\explainer-video"
npm --prefix "$HOME\.cache\doorlessai\explainer-video" install
New-Item -ItemType Directory -Force "$HOME\.claude\skills"
New-Item -ItemType Junction -Path "$HOME\.claude\skills\explainer-video" -Target "$HOME\.cache\doorlessai\explainer-video\skills\explainer-video"
```

**macOS or Linux**

```bash
git clone --depth 1 https://github.com/pastoral/infographic-explainer.git "$HOME/.cache/doorlessai/explainer-video"
npm --prefix "$HOME/.cache/doorlessai/explainer-video" install
mkdir -p "$HOME/.claude/skills"
ln -s "$HOME/.cache/doorlessai/explainer-video/skills/explainer-video" "$HOME/.claude/skills/explainer-video"
```

Start a new Claude Code session and type `/explainer-video`.

## Quick example

```text
/explainer-video Make a 60 second 16:9 video about why Venice is sinking.
```

The agent suggests styles with contact sheets, shows you the script, and waits for your answers before it builds anything.

## The 12 rules it follows

1. Spend few tokens.
2. Hand off between phases on longer jobs.
3. Get real clips through the `video-finder` MCP, and report any login or failure at once.
4. Use HyperFrames as much as possible.
5. Make music and sound effects from code.
6. Build original stories with a clear angle, hook and ending.
7. Review the rendered video and re-render only the weak parts.
8. Clean up temporary files after the final render.
9. Save disk space.
10. Do not fuss over tiny visual details.
11. Let the user choose the style from several, with contact sheets.
12. Get the script approved before any voiceover or visuals.

## Repository layout

| Folder | Contents |
|---|---|
| `skills/explainer-video/` | The skill, its references and helper scripts |
| `styles/` | 133 styles, each with a spec and a working demo |
| `core/` | Rendering, audio and quality-check engine |
| `docs/` | Style previews, gallery and thumbnail assets |

## Checks

```bash
npm test
```

Two known limits come from the original project. The style check can time out on slower computers, because a few demos take more than 12 seconds to load. The last check needs a rendered trailer (`npm run trailer`) that is not stored in the repository.

## Credits and license

Based on [explainer-video](https://github.com/doorlessai/explainer-video) by Crazy Mei ([@kaomei](https://github.com/kaomei)), which supplies the engine and the styles. This version adds the working rules, style contact sheets, range re-rendering and the workflow guide, and leaves out the sponsor sections and translated READMEs.

Storytelling method informed by [infographics-long](https://github.com/pastoral/infographics-long).

MIT License. See [LICENSE](LICENSE). Styles are inspired by well-known channels and are not affiliated with or endorsed by them. Check the rights for any script, clip, music or voice you add.
