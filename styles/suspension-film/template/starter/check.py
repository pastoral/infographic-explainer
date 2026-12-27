"""Does the finished film follow its own music?  python check.py out/film.mp4"""
import json, re, subprocess, sys, numpy as np
f = sys.argv[1]; P = json.load(open("plan.json", encoding="utf8")); B = 60 / P["bpm"]; ok = True
ff = lambda *a: subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, *a, "-f", "null", "-"], capture_output=True, text=True).stderr
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout)
def say(good, msg):
    global ok; ok &= bool(good); print("ok  " if good else "LOOK", msg)
say(abs(dur - P["beats"] * B) < .1, f"length {dur:.2f} s, plan {P['beats'] * B:.2f} s")
v = ff("-an", "-vf", "scale=320:-1,freezedetect=n=0.0006:d=1.5,select='gte(scene,0)',metadata=print")  # one change score per frame
ts = np.array([float(x) for x in re.findall(r"pts_time:([\d.]+)", v)]); sc = np.array([float(x) for x in re.findall(r"scene_score=([\d.]+)", v)]); n = min(len(ts), len(sc)); ts, sc = ts[:n], sc[:n]; off = []
for s in P["shots"][1:]:  # the biggest change around each planned cut must sit on that beat
    c = s["at"] * B; w = np.abs(ts - c) < .3; k = np.argmax(sc[w]); off.append((round(abs(ts[w][k] - c) * 1000), c, sc[w][k]))
say(all(o < 45 for o, _, _ in off), f"{len(off)} cuts, furthest from its beat: {max(off)[0]} ms at {max(off)[1]:.2f} s")
fr = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", v)]; black = [(s["at"] * B, (P["shots"][i + 1]["at"] if i + 1 < len(P["shots"]) else P["beats"]) * B) for i, s in enumerate(P["shots"]) if s.get("black")]
fr = [x for x in fr if not any(a - .1 <= x < b for a, b in black)]; say(not fr, f"frozen picture outside black: {fr or 'none'}")
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vn", "-ac", "1", "-ar", "24000", "-f", "f32le", "-"], capture_output=True).stdout; x = np.frombuffer(raw, np.float32); db = 20 * np.log10(np.array([np.sqrt((x[i:i + 240] ** 2).mean()) for i in range(0, len(x) - 240, 240)]) + 1e-6)
for s in P["shots"]:
    if s.get("openAt") is not None: a = int((s["at"] + s["openAt"]) * B * 100); say(db[a - 25:a - 5].max() < -45 and db[a:a + 20].max() > -25, f"reveal at {a / 100:.2f} s: {db[a - 25:a - 5].max():.0f} dB before, {db[a:a + 20].max():.0f} dB on it")
r = ff("-vn", "-af", "ebur128=peak=true:framelog=quiet"); g = lambda k: float(r.split(k)[-1].split()[0]); say(abs(g("I:") + 15) < 1 and g("Peak:") < -1, f"loudness {g('I:')} LUFS, peak {g('Peak:')} dB"); sys.exit(0 if ok else 1)
