"""Soundtrack for the 3D cut (pattern: ../hf/tools/mix.py).
- VO clips placed from assets/vo/vo.json -> vo_mix.wav (untouched takes, approved times)
- SFX (tools/gen_sfx.py) on the visible 3D actions -> sfx_mix.wav. Cue times = film seconds of each action in src/shots/*.js
- music bed assets/audio/music-c1.mp3, low cut, faded, sidechain-ducked under the VO only (threshold 0.02, ratio 4, 10/400 ms)
- VO + SFX + ducked music -> loudnorm -16 LUFS, true peak -1.5 dB -> assets/audio/mix.wav
Usage (from hf-3d/): python3 -I tools/mix.py"""
import json, os, subprocess

HF = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A, S = os.path.join(HF, "assets", "audio"), os.path.join(HF, "assets", "sfx")
vo = json.load(open(os.path.join(HF, "assets", "vo", "vo.json")))
DUR = json.load(open(os.path.join(HF, "assets", "timing.json")))["total"]
MUSIC_GAIN = 0.5
GAIN = {"tick": 0.2, "cart_wheels": 0.4, "chalk_tally": 0.35, "miasma": 0.5, "quill": 0.3, "seep": 0.35, "dust": 0.22,
        "end_chime": 0.38, "gavel": 0.6, "stamp": 0.55, "handle_clank": 0.6, "tile_drop": 0.45, "tankard_cheers": 0.5}

# (film seconds, sound): where the action happens on screen
CUES = [
    (2.18, "map_unfold"), (3.08, "pen_circle"),            # 1b panels open, circle drawn
    (4.20, "cart_wheels"),                                  # 2a handcart rolls in
    (7.70, "chalk_tally"),                                  # 2b tally marks multiply
    (11.25, "miasma"),                                      # 3a cloud billows in
    (15.43, "sniff"),                                       # 3b sniff through the handkerchief
    (17.30, "quill"),                                       # 4a pen marks the map
    (25.00, "tile_drop"),                                   # 5a coffin tiles stack
    (30.20, "tankard_cheers"),                              # 6a tankards raised
    (33.73, "tankard_slide"), (35.43, "stamp"),             # 6b tankard slides in, cross stamps the jug
    (38.56, "gavel"),                                       # 7a gavel comes down
    (39.70, "handle_clank"),                                # 7b handle pried out
    (42.14, "pour"), (44.40, "seep"),                       # 8a bucket poured, 8b seepage
    (48.30, "microscope"), (51.40, "dust"),                 # 9a focus, 9b dust settles
    (62.57, "end_chime"),                                   # end card
]
# stopwatch: one identical tick every 0.5 s through the whole quiz (55.34-62.55): nothing in the sound hints the answer
t = 55.34
while t < 62.5:
    CUES.append((round(t, 2), "tick")); t += 0.5


def run(args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)


args, chains = [], []
for i, (k, v) in enumerate(sorted(vo.items())):
    args += ["-i", os.path.join(HF, v["src"])]
    ms = int(round(v["start"] * 1000)); chains.append(f"[{i}]adelay={ms}|{ms}[a{i}]")
fc = ";".join(chains) + ";" + "".join(f"[a{i}]" for i in range(len(vo))) + f"amix=inputs={len(vo)}:normalize=0,apad,atrim=0:{DUR}[o]"
vo_mix = os.path.join(A, "vo_mix.wav")
run([*args, "-filter_complex", fc, "-map", "[o]", "-ar", "48000", "-ac", "1", vo_mix])

args, chains = [], []
for i, (at, name) in enumerate(CUES):
    args += ["-i", os.path.join(S, f"{name}.mp3")]
    ms = int(round(at * 1000))
    chains.append(f"[{i}]silenceremove=start_periods=1:start_threshold=-40dB,aresample=48000,volume={GAIN.get(name, 0.45)},adelay={ms}|{ms}[s{i}]")
fc = ";".join(chains) + ";" + "".join(f"[s{i}]" for i in range(len(CUES))) + f"amix=inputs={len(CUES)}:normalize=0,apad,atrim=0:{DUR}[o]"
sfx_mix = os.path.join(A, "sfx_mix.wav")
run([*args, "-filter_complex", fc, "-map", "[o]", "-ar", "48000", "-ac", "1", sfx_mix])

fc2 = (f"[0]atrim=0:{DUR},asetpts=N/SR/TB,highpass=f=50,volume={MUSIC_GAIN},afade=t=in:d=0.4,afade=t=out:st={DUR - 1.0:.2f}:d=1.0[b];"
       f"[1]loudnorm=I=-16:TP=-1.5,aresample=48000,asplit[v1][v2];"
       f"[b][v1]sidechaincompress=threshold=0.02:ratio=4:attack=10:release=400[bd];"
       f"[bd][v2][2]amix=inputs=3:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.84:level=disabled,atrim=0:{DUR}[o]")
out = os.path.join(A, "mix.wav")
run(["-i", os.path.join(A, "music-c1.mp3"), "-i", vo_mix, "-i", sfx_mix, "-filter_complex", fc2, "-map", "[o]", "-ar", "48000", "-ac", "2", out])
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", out, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
summary = meas[meas.rfind("Summary:"):]
print("mixed", DUR, "s,", len(CUES), "SFX cues ->", out)
print(" ".join(l.strip() for l in summary.splitlines() if l.strip().startswith(("I:", "Peak:", "LRA:"))))
