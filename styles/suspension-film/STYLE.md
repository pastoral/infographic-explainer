# Suspension Film
## 悬念短片

[The Same Key](demo/index.html) · [Metadata](style.json) · [Project starter](template/new.mjs) · [Cover](../../docs/thumbnails/covers/133-suspension-film.jpg)

A faceless suspense explainer. Something is already happening to the viewer, and the film lets them find out one beat at a time. Dark steel objects, short white statements, one red accent, and a clock-and-drone score that every cut, word and silence obeys. Approved reference: *The Patient Thief* (88 s, encryption, 2026).

Use it for security, scams, surveillance, slow risks and hidden systems, 30-120 s. Skip it for cheerful, tutorial or product topics.

## Make a film with it

The demo is only a preview for choosing the style. **Real films start from the starter**, which holds the whole method:

```bash
node "$EXPLAINER_ROOT/styles/suspension-film/template/new.mjs" <project-folder>
cd <project-folder>            # then edit plan.json
node build.mjs --look 1,4,9    # page, 3D, sound, and stills at those seconds
node build.mjs --render out/film.mp4
python check.py out/film.mp4   # do cuts, silence and loudness follow the plan?
```

1. Write the story (below) and get the script approved (house rule 12).
2. Put it in `plan.json`. **All times are beats.** At 80 bpm a beat is 0.75 s and 36 beats are 27 s.
3. Pick a rig per shot. Get footage with `video-finder` and grade it with `node grade.mjs <clip> assets/x.mp4 <start-seconds> <beats>`.
4. `--fast` skips the sound while you adjust the picture. `build.mjs` stops on missing footage and overlapping lines, and warns about cuts off the beat, lines too fast to read and shots that sit still.
5. Render about 5 minutes per 90 s, in the background. Then `check.py` and one contact sheet.

For 9:16 set `"aspect": "9:16"`. Rigs, captions and cards have their own vertical layout.

## 1. Story: how the tension is built

Ideas are held back, never decorated. Each beat answers one question and opens the next.

| Beat | What happens | *The Patient Thief* | Length in beats |
| --- | --- | --- | --- |
| 1 Threat | A present-tense fact about *you* | Someone may be copying your secrets right now. | 4 |
| 2 False relief | The obvious worry is taken away | They can't read a single word. | 4 |
| 3 Silence | Black. No picture, no music | | 1 |
| 4 Turn | One or two words, huge, red | Yet. | 2 |
| 5 Stakes | Three quick personal things | Your payments. / Your messages. / Your medical records. | 2, 2, 3 |
| 6 Title | One word per half beat | The Patient Thief | 5 |
| 7 Ordinary life | An everyday act, followed physically | You buy a coffee. | 7 |
| 8 Threat enters | The watcher arrives mid-journey | Anyone on the route can **copy it.** | 4 |
| 9 Protection | Relief, and the mechanism | So your phone locks it first. | 4 |
| 10 Make it small | The idea in numbers a child can check | 61 × 53, easy to do, painful to **undo.** | 12 |
| 11 Make it real | The same idea at true scale, with a source | 617 digits. 2,700 years of work. | 12 |
| 12 Twist | The opponent changes the game | So the thief stopped picking locks. | 4 |
| 13 Proof | What they do now, a hard quote | Harvest now. **Decrypt later.** | 17 |
| 14 Deadline | What they are waiting for, echo of beat 4 | Nobody has built one that big. **Yet.** | 14 |
| 15 False hope | A fix exists, but not for this | New locks already exist. But they only protect what you send next. | 9 |
| 16 Reveal | Silence, then the thing you feared, small | Everything already copied is **still on the shelf.** *Click.* | 10 |

- 30 s: beats 1-4, 6, 8, 12, 16 (this is the demo). 60 s: add 5, 7, 11, 13. 90 s: all of them.
- This is a shape, not a script. Vary the turn, the object and the ending from film to film.
- **Plant and return.** The object in the first minute is the object that changes in the last shot. The word used as the turn comes back once, late.
- **One villain with one face.** Give the threat a name ("the thief") and always show it as the red eye.
- **Speak to one person.** You, your, they. Present tense. No greeting, no "in this video", no recap, no call to action over the ending.
- **End on an event, not advice.** Last line under six words. Hold it for three beats, cut to black for one.
- Statements run 2-9 words and one idea. If a line needs a comma, it is usually two lines.
- Every number and quote has a source opened and shown on screen in small type. Label invented cases.

## 2. Pacing: the beat grid

- **80 bpm.** Cuts land on whole beats, words and hits on beats or half beats. Do not nudge by hundredths of a second; move by beats.
- Reading speed 1-3 words a second. A line is up for at least two beats.
- **Rhythm map for a full film:** slow open (4, 4) → silence (1) → punch (2) → quick (2, 2, 3) → title (5) → long tracking shots (7-12) → twist (4, 4) → long reveal (6+). Contrast between short and long is what reads as pace. Equal shots feel like a slideshow.
- Something new every 2-4 beats: a cut, a hop, a hit, a number, a light. A shot over 9 beats needs a card or a camera event inside it.
- **The red phrase arrives late.** The white half of the line lands, one or two beats pass, then the red half lands with its own bass note (`"hit"`).
- **Silence is a cut.** One beat of black before the turn, and about 0.36 s of nothing before the reveal. Two or three silences per film; more and they stop working.
- With a voiceover the recording sets the pace: see section 7.

## 3. Picture

| Colour | Use |
| --- | --- |
| `#0B0C0E` | Every background. Pure `#000` only for silence and the end |
| `#EFEBE2` | Statements, lamps, the parcel that travels |
| `#A4A9AE` / `#33373B` | Two steels: edges and bodies |
| `#FF3527` | The threat, the consequence, one phrase per line. Never a decoration |
| `#D2A15A` | Gold, for one extraordinary machine in the whole film |

- One key light, a very low room reflection, black fog, and a red rim that grows from behind when danger is named. Faces of objects stay dark so the edge tells the shape.
- Objects sit right of centre, words sit lower left, and they never cross. In 9:16 the object is above and the words are below.
- Vignette on every frame, plus a dark pool behind the captions.
- Objects are real things (a lock, a key, a phone, a shop), not icons, dashboards or glowing panels.

### Rigs: camera and animation

Set `"rig"` on a shot. Beats inside a shot count from its start.

| Rig | Move | Use it for | Options |
| --- | --- | --- | --- |
| `hero` | Slow rack-in, object turns out of shadow, light sweeps across, red rim grows | Openings, title, a rule | `object`, `turn` [from, to], `redAt` (null = no red), `openAt`, `size` |
| `follow` | Camera rides beside a glowing parcel, one hop per beat, then backs off as the red eye drops in, fires a beam and pulls out red copies | Journeys, money, data, "who touches it" | `nodes` [{`object`, `label`}], `hopFrom`, `hopBeats`, `watchAt`, `watchNode`, `lockAt` |
| `collect` | Starts close on a wall, hundreds of items fly in from behind the camera and cool from red to steel while it pulls far back | Scale, hoarding, repetition | `fill` (share of the shot, 0.62) |
| `reveal` | Slow push into that same wall; one item is different, and it opens | The last shot | `object`, `openAt` |
| `rise` | Starts low under a tall machine, rises and backs off as it turns | The thing they are waiting for | `object` |
| `field` | An ordered lattice grows round the object, the camera dollies past, the lock snaps shut | Protection, rules, hope | `object` |

Objects: `lock`, `key`, `phone`, `router`, `server`, `building`, `shop`, `document`, `crate`, `machine`. Add your own in the project's `src/film.js`: a function that returns a group about two units tall, centred, using the shared steels. Give it `userData.open(k)` if it must open. A film deserves at least one object made for its own topic.

Camera rules: always moving, never fast; ease out over the whole shot; one move per shot. No shake, no spin, no whip pans. The jump between shots supplies the energy.

### Real footage

Four to eight clips in 90 s, for human moments only: a street, hands typing, a corridor, a figure seen from behind. No faces, captions or logos. Two to four beats each.

- Grade with `grade.mjs`: saturation 32%, contrast up, slightly cool, fine grain. Then it sits next to the 3D.
- The page adds a slow push, in on one clip and out on the next (1.02 to 1.10), and a 0.28 s flash on the cut.
- Add `"type": true` for key sounds under a keyboard shot. Note every link; reuse rights are for the user to confirm.

## 4. Words on screen

- Statements in **League Gothic** 138 px, lower left, up to three lines. Labels, quotes and numbers in **IBM Plex Mono**.
- Words rise 46 px out of a 10 px blur, one every 32nd note (0.094 s). The whole line leaves in 0.16 s. In slowly, out fast.
- `"place": "mid"` is the turn: 300 px, centred, on black, settling from 1.22 scale. `"place": "title"`: 268 px capitals, one word per half beat, sliding up from behind a mask.
- `*asterisks*` make the red phrase. Add `"hit": beat` to hold it back.
- Set `"width"` to about 760-900 so the line wraps before it reaches the object.

Cards add evidence. One at a time, and keep the caption out of its way. In 9:16 quotes, bars and steps use the caption area, so show one or the other. Keep `steps` lines under 18 characters beside an object, and keep `count` away from `follow`, whose red eye uses the same corner.

| Card | Shows | Fields besides `at`, `out` |
| --- | --- | --- |
| `quote` | Dark slab, red edge, highlighter wipe over `[[key words]]` | `text`, `source` |
| `bars` | True-scale bars, one every two beats | `title`, `rows` [{`label`, `value`, `show`, `hot`}], `source` |
| `count` | A huge number or year that runs | `from`, `to`, `year`, `prefix`, `suffix`, `label`, `run` |
| `steps` | Mono sums that type on the beat, `*?*` red | `lines`, `every` |
| `digits` | A wall of digits; all but the first few go dark. Give it an empty shot: `{ "at": n }` | `text`, `keep`, `keepAt` |
| `note` | A small fact or source, top left | `text` |

## 5. Music

Synthesised by `audio.py`, D minor (`"root": 38`), at the plan's bpm. Layers: a detuned drone that never resolves, a clock, a heartbeat every two beats with a soft echo, short plucks, and bowed clusters with a semitone rub that swell into the next section. Choose a feel per section:

| Feel | Sound | Where |
| --- | --- | --- |
| `clock` | Drone and ticks only | Opening |
| `pulse` | Low eighths, heartbeat | Stakes, title |
| `walk` | Light plucks, no heartbeat | Ordinary life |
| `think` | Turning figure, high held strings | The mechanism |
| `push` | Sixteenths | Threat enters, evidence |
| `chase` | Loudest sixteenths, full strings | The twist |
| `climb` | Rising sixteenths | The deadline |
| `hope` | Warm, thin, quiet | False hope |
| `stalk` | Clock and heartbeat, strings swelling | Before the reveal |

Leave a gap between sections to empty the room. Never give the last shot music after its reveal. Change `root` and `bpm` (72-92) between films so they do not all share one track.

## 6. Sound effects

Each has a visible cause. `audio.py` derives these from the plan:

- **Cut:** a whoosh that peaks on the cut, and a low drop.
- **Red phrase:** a bass hit exactly when it lands. **Turn and title:** a riser into them, then a full drop.
- **Follow:** a tone per hop, rising; a scan and digital tearing while copies are taken; a metal snap on `lockAt`.
- **Collect:** a rain of small metal clicks that thins out. **Cards:** keys, ticks or a scan as they draw.
- **Reveal:** riser, 0.36 s of true silence, then a dry, close mechanism. The loudest moment of the film is a small sound.

Extras go in `"sfx": [{"at": beat, "name": "boom|whoosh|riser|clunk|key|blip|glitch|scan|tick|metal", "gain": 0.3, "pan": 0}]`. Extra silences go in `"hush": [{"from": 12, "to": 12.5}]`. The master is -15 LUFS with peaks under -1 dB.

## 7. With a voiceover

Text-only is the default. In real projects the user supplies the voice (ElevenLabs or Gemini Flash TTS); never generate one unasked. For tone, ask for low, close, unhurried, with full stops, not trailing off.

1. Transcribe it for word times. Cut it at the pauses into phrases.
2. Place each phrase on a beat: `"voice": [{"src": "assets/vo.wav", "in": 3.1, "out": 5.4, "at": 8}]`. `in` and `out` are seconds in the recording, `at` is a beat. Stretch the pauses, never the voice.
3. Make each shot as long as its phrase, rounded up to a whole beat. Put `"hit"` on the half beat nearest the spoken word.
4. Cut the on-screen text to the three or four words that matter. The music drops under the voice by itself. Keep the silences free of speech.

## 8. Thumbnail

One steel object, large and right, caught at the moment it changes. Many shut ones behind it, cold. Red belongs only to the one that opened. On the left, a question of three to five words in League Gothic capitals with one word red, as big as the frame allows. It asks what the film answers and never repeats the title. [`cover.html`](cover.html) renders this from the scene kit: change the object, the words and the camera line, and add `?plate=1` for a clean picture. Check it at 168 px wide.

## 9. Before calling it done

- [ ] First frame already shows an object and a threat to *you* by beat 4.
- [ ] No two neighbouring shots use the same rig, and lengths vary.
- [ ] One red phrase per line at most, and red only means danger.
- [ ] No caption crosses an object that matters or a label.
- [ ] Every fact on screen has a source that was opened.
- [ ] `check.py` is clean: cuts on the beat, silence before the reveal, no frozen shot, loudness right.
- [ ] Watched once with sound. The ending lands without explanation.

## Files

`core/runtime/suspension-kit.js` holds materials, objects and rigs, and is shared by the demo and the starter. `template/starter/` holds the plan, page, sound engine, grading and checks. A new project gets its own copy, so changes there never affect the style. The demo carries the same plan as the starter.
