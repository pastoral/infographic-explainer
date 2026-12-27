"""Score and effects for a Suspension Film, synthesised from scratch and read from plan.json.
Cuts, red phrases, reveals and black frames get their sound automatically; "sfx" in the plan adds extras.
Run: python audio.py  ->  assets/mix.wav, -15 LUFS"""
import json, os, subprocess, tempfile, numpy as np
from scipy import signal
from scipy.io import wavfile
P = json.load(open("plan.json", encoding="utf8")); B = 60 / P["bpm"]; SR = 48000; D = P["beats"] * B; N = int(D * SR); t = np.arange(N) / SR
R = np.random.default_rng(4); TR = P.get("root", 38) - 38; g_ = lambda k: P.get(k) or []
bus = {k: np.zeros((N, 2)) for k in ("music", "fx", "voice")}; cues = []

def filt(x, lo=None, hi=None, o=2):
    s = signal.butter(o, [lo, hi], "band", fs=SR, output="sos") if lo and hi else signal.butter(o, hi or lo, "low" if hi else "high", fs=SR, output="sos")
    return signal.sosfilt(s, x, axis=0)
def put(b, at, x, g=1, pan=0):  # at = seconds
    if x.ndim == 1: x = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.2
    a = int(at * SR)
    if a < 0: x = x[-a:]; a = 0
    x = x[:max(0, N - a)]; bus[b][a:a + len(x)] += x * g
def T(d): return np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m + TR - 69) / 12)

# ---------------- instruments
def strings(notes, d, a, r, cut):  # bowed cluster: detuned saws, dark filter, slow swell
    x = np.zeros((int(d * SR), 2)); u = T(d)
    for m in notes:
        for _ in range(5):
            f = hz(m) * (1 + R.normal(0, .0025)); vib = 1 + .0025 * np.sin(2 * np.pi * R.uniform(4.2, 5.6) * u + R.uniform(0, 6)); s = signal.sawtooth(2 * np.pi * np.cumsum(f * vib) / SR + R.uniform(0, 6)); p = R.uniform(.2, .8); x[:, 0] += s * (1 - p); x[:, 1] += s * p
    return filt(x, 90, cut) * (np.clip(u / a, 0, 1) ** 1.6 * np.clip((d - u) / r, 0, 1))[:, None] / len(notes) * .12
def tick(hi): u = T(.06); return filt(R.standard_normal(len(u)) * np.exp(-u * 190), 1500 if hi else 900, 6500 if hi else 3800)
def thump(f=52, dec=9): u = T(.5); return np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(f + 70 * np.exp(-u * 32)) / SR) * np.exp(-u * dec))
def pluck(m): u = T(.5); return filt(signal.sawtooth(2 * np.pi * hz(m) * u) * np.exp(-u * 11), 80, 1400)

# ---------------- feels: div = notes per beat, g = level, th = heart thump, tk = clock level, dr = drone, chord = strings (gain, swell share, brightness)
FEEL = {
    "clock": dict(div=1, g=.8, notes=None, th=0, tk=.45, dr=.95, chord=None),                                              # a room, a clock, nothing else
    "pulse": dict(div=2, g=1.0, notes=(38, 38, 41, 38, 45, 38, 41, 44), th=1, tk=.3, dr=1.0, chord=((38, 50, 57, 62), 1, .1, 1100)),   # stakes, title
    "walk": dict(div=2, g=.7, notes=(50, 57, 53, 57), th=0, tk=.2, dr=.65, chord=None),                                    # an ordinary day
    "think": dict(div=2, g=.65, notes=(50, 53, 57, 53, 62, 57), th=0, tk=.35, dr=.65, chord=((62, 63), .5, .45, 1500)),    # a mechanism explained
    "push": dict(div=4, g=.9, notes=(38, 50, 41, 50, 45, 50, 44, 50), th=1, tk=.3, dr=.95, chord=((50, 51, 57), .8, .5, 1100)),   # evidence piles up
    "chase": dict(div=4, g=1.15, notes=(38, 50, 41, 53, 45, 57, 44, 56), th=1, tk=.3, dr=1.15, chord=((50, 53, 57, 62), 1.1, .7, 1300)),  # the twist, the peak
    "climb": dict(div=4, g=1.0, notes=(38, 45, 50, 45, 39, 46, 51, 46), th=1, tk=.3, dr=1.05, chord=((50, 57, 60, 63), 1.1, .6, 1300)),   # the machine, the deadline
    "hope": dict(div=2, g=.55, notes=(53, 60, 57, 65), th=0, tk=.2, dr=.6, chord=((53, 57, 60, 65), .75, .25, 1500)),      # relief that will not last
    "stalk": dict(div=1, g=1.0, notes=None, th=1, tk=.5, dr=1.1, chord=((50, 51, 57, 62), 1.2, .7, 1500)),                 # empty again, before the reveal
}
level = np.zeros(N)
for m in g_("music"):
    f = {**FEEL[m["feel"]], **{k: v for k, v in m.items() if k in ("div", "g", "notes", "th", "tk", "dr")}}; a, b = m["from"] * B, m["to"] * B; s = B / f["div"]; n = 0
    level[int(a * SR):int(b * SR)] = f["dr"]
    while a + n * s < b - .05:
        at = a + n * s; k = f["g"] * (.7 + .3 * (at - a) / (b - a))
        if f["notes"]: put("music", at, pluck(f["notes"][n % len(f["notes"])]), .15 * k, .35 * (-1) ** n)
        if n % f["div"] == 0: put("music", at, tick((n // f["div"]) % 2), f["tk"] * k, .2 * (-1) ** (n // f["div"]))
        if f["th"] and n % (f["div"] * 2) == 0: put("music", at, thump(), .36 * k); put("music", at + .2, thump(46, 13), .2 * k)
        n += 1
    if f["chord"]: c, g, sw, cut = f["chord"]; put("music", a, strings(c, b - a, max(.1, (b - a) * sw), min(.5, (b - a) / 4), cut), g)
level = signal.sosfiltfilt(signal.butter(1, 2.2, "low", fs=SR, output="sos"), level); drone = np.zeros((N, 2))
for f, g in ((hz(26), .5), (hz(38), .42), (hz(45), .2), (hz(50), .12)):
    for c in (0, 1):
        ph = 2 * np.pi * f * (1 + (.0018 if c else -.0018)) * t; drone[:, c] += g * (np.sin(ph) + .35 * np.sin(2 * ph + .6 * np.sin(2 * np.pi * .11 * t + c)) + .16 * np.sin(3 * ph)) * (.8 + .2 * np.sin(2 * np.pi * .07 * t + c * 1.3 + f))
bus["music"] += drone * (.17 * np.clip(level, 0, None) * np.clip(t / .9, 0, 1))[:, None]

# ---------------- effects
def boom(d=2.6, f=36): u = T(d); return np.tanh(1.7 * (np.sin(2 * np.pi * np.cumsum(f + 95 * np.exp(-u * 13)) / SR) * np.exp(-u * 2.1) + .5 * filt(R.standard_normal(len(u)), 60, 900) * np.exp(-u * 7)))
def whoosh(d=.7): u = T(d) / d; n = R.standard_normal((len(u), 2)); lo, hi = filt(n, 200, 900), filt(n, 1200, 5000); e = np.where(u < .62, (u / .62) ** 2.6, np.clip((1 - u) / .38, 0, 1) ** 1.6); return (lo * 1.3 + hi * (u * .9)[:, None]) * e[:, None]
def riser(d):
    u = T(d) / d; ph = 2 * np.pi * np.cumsum(90 * 2 ** (u ** 1.5 * 2.6)) / SR; x = .22 * signal.sawtooth(ph) + .22 * signal.sawtooth(ph * 1.007); n = filt(R.standard_normal(len(u)), 700, 7000) * .5
    x = (filt(x, 120, 3200) + n * u) * u ** 2.4 * (.75 + .25 * np.sin(2 * np.pi * np.cumsum(4 + 14 * u) / SR)); x[-400:] *= np.linspace(1, 0, 400); return x
def metal(fs, d, dec): u = T(d); return sum(np.sin(2 * np.pi * f * u + i) * np.exp(-u * dec * (1 + .35 * i)) / (1 + .5 * i) for i, f in enumerate(fs))
def clunk(big=1):  # a mechanism: scrape, snap, body
    u = T(.7); x = metal((412, 893, 1377, 2210, 3115), .7, 17) * .4 + filt(R.standard_normal(len(u)) * np.exp(-u * 120), 800, 8000) * 1.1 + np.sin(2 * np.pi * (74 + 60 * np.exp(-u * 40)) * u) * np.exp(-u * 17) * big
    y = np.zeros(int(.82 * SR)); y[:len(u)] += x * .55; k = int(.075 * SR); y[k:k + len(u)] += x[:len(y) - k]; return np.tanh(y)
def key(): u = T(.09); return filt(R.standard_normal(len(u)) * np.exp(-u * R.uniform(90, 150)), 500, 5200) + .35 * np.sin(2 * np.pi * R.uniform(170, 230) * u) * np.exp(-u * 70)
def blip(f=880): u = T(.09); return np.sin(2 * np.pi * f * u) * np.exp(-u * 55) * (1 - np.exp(-u * 900))
def glitch(d=.35): x = filt(R.standard_normal(int(d * SR)), 500, 7000); g = np.repeat(R.random(int(d * 60) + 1) > .45, SR // 60)[:len(x)]; return x * g * np.linspace(1, .3, len(x))
def scan(d=1.0): u = T(d); return filt(signal.sawtooth(2 * np.pi * (58 + 3 * np.sin(2 * np.pi * 7 * u)) * u), 100, 1100) * np.sin(np.pi * u / d) ** .5
def fx(at, x, g=1, pan=0, off=0): put("fx", at * B + off, x, g, pan)  # at = beats, off = seconds

shots = g_("shots"); ends = [s["at"] for s in shots[1:]] + [P["beats"]]; duck = np.ones(N); gate = np.ones(N)
def hush(a, b, both):  # seconds; both = effects too
    env = np.interp(t, [a - .07, a, b, b + .01], [1, 0, 0, 1]); (gate if both else duck).__imul__(env)
for s, e in zip(shots, ends):
    a = s["at"]; rig = s.get("rig"); L = (e - a) * B
    if s.get("black"):
        if a and e < P["beats"]: fx(a, riser(min(1.45, a * B)), .5, off=-min(1.45, a * B)); hush(a * B, next((l["at"] for l in g_("lines") if a <= l["at"] < e), e) * B, False)
        continue
    if a: fx(a, whoosh(), s.get("whoosh", .32), off=-.43)
    fx(a, boom(), .52 * s.get("boom", .5 if a else .4))
    if rig == "follow":
        n = len(s["nodes"]); [(fx(a + s.get("hopFrom", 1) + i * s.get("hopBeats", 1), whoosh(.55), .2), fx(a + s.get("hopFrom", 1) + i * s.get("hopBeats", 1), blip(660 + 110 * i), .2, -.5 + i / max(1, n - 1), .55)) for i in range(n - 1)]
        if s.get("watchAt") is not None: w = a + s["watchAt"]; fx(w, boom(), .26); fx(w, scan(2.2), .35, off=.5); [fx(w, glitch(.11), .17, .4, 1 + i * .42) for i in range(6) if w * B + 1 + i * .42 < e * B]
        if s.get("lockAt") is not None: fx(a + s["lockAt"], clunk(), .62)
    if rig == "collect": fill = L * s.get("fill", .62); [fx(a, metal((R.uniform(300, 420), R.uniform(800, 1100), 1900), .2, 34), .09 + .04 * R.random(), R.uniform(-.8, .8), .15 + fill * (i / 46) ** .8) for i in range(46)]
    if rig == "field": fx(a + 1, clunk(.7), .45, off=.25)
    if rig in ("reveal", "hero") and s.get("openAt") is not None:  # rise, near silence, then the mechanism, dry and loud
        o = a + s["openAt"]; d = min(3, (s["openAt"] - .5) * B); fx(o, riser(d), .5, off=-d - .42); hush(o * B - .36, o * B, True); fx(o, clunk(1.3), 1.0, off=.02); fx(o, boom(1.9, 33), .3, off=.06)
    if s.get("type"): [fx(a, key(), .24, R.uniform(-.4, .4), .1 + i * .14 + R.uniform(-.03, .03)) for i in range(int(L / .14) - 1)]  # typing under a keyboard shot
for l in g_("lines"):
    if l.get("place") == "title": fx(l["at"], riser(1.6), .4, off=-1.6); fx(l["at"], boom(), .5); fx(l["at"], glitch(.2), .2, off=-.22); fx(l["at"] + 1, boom(1.6), .36)
    elif l.get("place") == "mid": fx(l["at"], boom(), .52)
    if l.get("hit") is not None: fx(l["hit"], boom(1.3, 42), .3)
    elif l["text"].startswith("*") and not l.get("place"): fx(l["at"], boom(1.6, 42), .34)  # an all-red line is its own hit
for c in g_("cards"):
    a, L = c["at"], (c["out"] - c["at"]) * B; k = c["type"]
    if k == "quote": u = T(1.5); fx(a, whoosh(.5), .2, off=-.3); fx(a + 1, filt(R.standard_normal(len(u)), 1500, 5000) * np.sin(np.pi * u / 1.5) ** .4, .05)
    if k == "bars": [(fx(a + 1 + 2 * i, scan(.9), .25), r.get("hot") and fx(a + 1 + 2 * i, boom(1.2), .35)) for i, r in enumerate(c["rows"])]
    if k == "count": run = c.get("run", max(1, (c["out"] - a) * .6)) * B; [fx(a + .5, tick(1), .45, 0, x * run) for x in np.linspace(.12, .9, 12)]
    if k == "steps": [fx(a, key(), .36, 0, i * c.get("every", .5) * B) for i in range(sum(len(x.split(" ")) for x in c["lines"]))]
    if k == "digits": [fx(a, key(), .13, R.uniform(-.7, .7), i * .044) for i in range(32)]; fx(c.get("keepAt", a + 5), blip(880), .15)
BANK = dict(boom=boom, whoosh=whoosh, riser=lambda: riser(2), clunk=clunk, key=key, blip=blip, glitch=glitch, scan=scan, tick=lambda: tick(1), metal=lambda: metal((360, 950, 1900), .4, 20))
for s in g_("sfx"): x = BANK[s["name"]](); fx(s["at"], x, s.get("gain", .3), s.get("pan", 0), -len(x) / SR if s["name"] == "riser" else -.43 if s["name"] == "whoosh" else 0)  # risers and whooshes land ON the beat
for h in g_("hush"): hush(h["from"] * B, h["to"] * B, True)

# ---------------- the user's own voice recording: phrases placed on beats, never stretched
def load(f): raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout; return np.frombuffer(raw, np.float32).astype(float)
for v in g_("voice"): x = load(v["src"]); x = x[int(v.get("in", 0) * SR):int(v["out"] * SR) if v.get("out") else None].copy(); f = min(240, len(x) // 4); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); put("voice", v["at"] * B, x / max(1e-6, np.abs(x).max()), .62 * v.get("gain", 1))
ride = np.ones(N)
if g_("voice"): e = np.abs(bus["voice"]).max(1) > .02; e = signal.sosfiltfilt(signal.butter(1, 1.6, "low", fs=SR, output="sos"), e.astype(float)); ride = 1 - .55 * np.clip(e * 1.6, 0, 1)

# ---------------- room, glue, loudness
ir = R.standard_normal((int(2.4 * SR), 2)) * np.exp(-T(2.4) * 2.6)[:, None]; ir = filt(ir, 180, 4200); ir /= np.sqrt((ir ** 2).sum(0))
wet = lambda x: np.stack([signal.fftconvolve(x[:, c], ir[:, c])[:N] for c in (0, 1)], 1)
music = (bus["music"] + wet(bus["music"]) * .25) * (duck * ride)[:, None]; effects = bus["fx"] + wet(filt(bus["fx"], 160)) * .24
m = filt(music + effects * (.6 + .4 * ride)[:, None], 28) * gate[:, None] + bus["voice"]; m *= np.interp(t, [0, D - .25, D], [1, 1, 0])[:, None]; m /= np.abs(m).max()
pre = os.path.join(tempfile.gettempdir(), f"suspension-{os.getpid()}.wav"); wavfile.write(pre, SR, (m * .8 * 32767).astype("int16"))
def lufs(f):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr; g = lambda k: float(r.split(k)[-1].split()[0]); return g("I:"), g("Peak:")
G = -15 - lufs(pre)[0]
for _ in range(3):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", pre, "-af", f"volume={G}dB,aresample=192000,alimiter=limit=0.8:level=0:attack=4:release=120,aresample=48000", "-t", str(D), "assets/mix.wav"], check=True); l = lufs("assets/mix.wav"); G += -15 - l[0]
os.remove(pre); print("sound: %.1f LUFS, peak %.1f dB" % l)
