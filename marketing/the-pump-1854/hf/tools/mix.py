"""Soundtrack mix for The Pump (pattern: appstore-ad/tools/storyboard-build/mix_vo_v9.py).
- VO clips placed from assets/vo/vo.json -> vo_mix.wav
- SFX (assets/sfx, tools/gen_sfx.py) placed on the visible actions -> sfx_mix.wav. Cue times are the storyboard times
  in pump_motion.py, scaled by each beat's retime factor k (timing.json), so they stay on the action if timing changes.
- music bed (assets/audio/music-cN.mp3) trimmed to the film, low end cut, faded, ducked under the VO only
  (sidechain threshold 0.02, ratio 4, attack 10 ms, release 400 ms)
- VO + SFX + ducked music, loudness-normalised to -16 LUFS, true peak -1.5 dB -> assets/audio/mix.wav
Usage (from hf/): python3 -I tools/mix.py [music candidate, default 1]"""
import json, os, subprocess, sys

HF = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, S = os.path.join(HF, "assets", "audio"), os.path.join(HF, "assets", "sfx")
cand = int(sys.argv[1]) if len(sys.argv) > 1 else 1
vo = json.load(open(os.path.join(HF, "assets", "vo", "vo.json")))
T = json.load(open(os.path.join(HF, "timing.json")))
DUR = T["total"]
MUSIC_GAIN = 0.55
GAIN = {"slap": 0.5, "clank": 0.6, "tick": 0.22, "whoosh": 0.35, "stamp": 0.45}

# (beat, storyboard-local time in s, sound): beat None = absolute film time
# times are when the paper LANDS (slap tweens end 0.18 s after they start, stamps 0.12 s)
CUES = [(None, 0.2, "slap")]                                             # the hook lands (beat 1's banner, 0.2 s later, stays silent)
CUES += [(n, 0.43, "slap") for n in range(2, 11)]                        # every other headline banner
CUES += [(2, 3.8, "slap"), (5, 3.78, "slap"), (7, 3.78, "slap")]         # 10 DAYS, BROAD STREET sign, BY ORDER notice
CUES += [(6, 2.72, "stamp"), (6, 5.92, "stamp")]                         # red crosses
CUES += [(7, 1.0, "clank")]                                              # the handle is pulled out of its socket
CUES += [(10, 1.0 + 0.5 * k, "tick") for k in range(11)]                 # stopwatch
CUES += [("endcard", 0.0, "whoosh")]                                     # end card slides in


def at(beat, t):
    if beat is None:
        return t
    if beat == "endcard":
        return T["endcard"]["start"] + t
    b = T[f"b{beat:02d}"]
    return b["start"] + t * b["k"]


def run(args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)


# VO
args, chains = [], []
for i, (k, v) in enumerate(sorted(vo.items())):
    args += ["-i", os.path.join(HF, v["src"])]
    ms = int(round(v["start"] * 1000)); chains.append(f"[{i}]adelay={ms}|{ms}[a{i}]")
fc = ";".join(chains) + ";" + "".join(f"[a{i}]" for i in range(len(vo))) + f"amix=inputs={len(vo)}:normalize=0,apad,atrim=0:{DUR}[o]"
vo_mix = os.path.join(A, "vo_mix.wav")
run([*args, "-filter_complex", fc, "-map", "[o]", "-ar", "48000", "-ac", "1", vo_mix])

# SFX
args, chains = [], []
for i, (beat, t, name) in enumerate(CUES):
    args += ["-i", os.path.join(S, f"{name}.mp3")]
    ms = int(round(at(beat, t) * 1000))
    chains.append(f"[{i}]silenceremove=start_periods=1:start_threshold=-40dB,aresample=48000,volume={GAIN[name]},adelay={ms}|{ms}[s{i}]")
fc = ";".join(chains) + ";" + "".join(f"[s{i}]" for i in range(len(CUES))) + f"amix=inputs={len(CUES)}:normalize=0,apad,atrim=0:{DUR}[o]"
sfx_mix = os.path.join(A, "sfx_mix.wav")
run([*args, "-filter_complex", fc, "-map", "[o]", "-ar", "48000", "-ac", "1", sfx_mix])

# music ducked under the VO, then everything together
fc2 = (f"[0]atrim=0:{DUR},asetpts=N/SR/TB,highpass=f=50,volume={MUSIC_GAIN},afade=t=in:d=0.4,afade=t=out:st={DUR - 1.0:.2f}:d=1.0[b];"
       f"[1]loudnorm=I=-16:TP=-1.5,aresample=48000,asplit[v1][v2];"
       f"[b][v1]sidechaincompress=threshold=0.02:ratio=4:attack=10:release=400[bd];"
       f"[bd][v2][2]amix=inputs=3:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.84:level=disabled,atrim=0:{DUR}[o]")
out = os.path.join(A, "mix.wav")
run(["-i", os.path.join(A, f"music-c{cand}.mp3"), "-i", vo_mix, "-i", sfx_mix, "-filter_complex", fc2, "-map", "[o]", "-ar", "48000", "-ac", "2", out])
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
summary = meas[meas.rfind("Summary:"):]
print("mixed", DUR, "s,", len(CUES), "SFX cues ->", out)
print(" ".join(l.strip() for l in summary.splitlines() if l.strip().startswith(("I:", "Peak:", "LRA:"))))
for beat, t, name in CUES:
    print(f"  {at(beat, t):6.2f}s  {name}")
