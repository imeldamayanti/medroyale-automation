# Mixes the v9 VO clips onto the 28.5s display clock of ad-v9.html, then ducks the beat bed under them.
# Output: storyboard-appstore/v9/vo/vo_mix.wav (VO only) and vo_bed_mix.wav (VO + ducked beat, ~-16 LUFS).
# Start times must match LINES in gen_vo_v9.py. 5 Nov: beat bass cut (-10 dB shelf @110 Hz + HP 45) so the kick stops thumping.
import os, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
VO = os.path.join(ROOT, "storyboard-appstore/v9/vo")
BEAT = os.path.join(ROOT, "assets/audio/beat.wav")
DUR = 28.5
STARTS = {1: 0.20, 2: 3.00, 3: 4.40, 5: 6.40, 6: 8.20, 7: 10.70, 8: 14.25, 9: 18.40, 10: 21.90, 11: 24.90}

args, chains = [], []
for i, (n, t) in enumerate(STARTS.items()):
    args += ["-i", os.path.join(VO, f"vo{n:02d}.wav")]
    ms = int(round(t * 1000))
    chains.append(f"[{i}]adelay={ms}|{ms}[a{i}]")
k = len(STARTS)
fc = ";".join(chains) + ";" + "".join(f"[a{i}]" for i in range(k)) + f"amix=inputs={k}:normalize=0,apad,atrim=0:{DUR}[o]"
subprocess.run(["ffmpeg", "-y", "-v", "error", *args, "-filter_complex", fc, "-map", "[o]", "-ar", "48000", "-ac", "1",
                os.path.join(VO, "vo_mix.wav")], check=True)

fc2 = (f"[0]atrim=0:{DUR},asetpts=N/SR/TB,bass=g=-10:f=110:w=0.7,highpass=f=45,volume=0.62,afade=t=in:d=0.5,afade=t=out:st={DUR - .9:.2f}:d=0.9[b];"
       f"[1]loudnorm=I=-16:TP=-1.5,aresample=48000,asplit[v1][v2];"
       f"[b][v1]sidechaincompress=threshold=0.02:ratio=4:attack=10:release=400[bd];"
       f"[bd][v2]amix=inputs=2:normalize=0,volume=1.1dB,alimiter=limit=0.84:level=disabled,atrim=0:{DUR}[o]")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-stream_loop", "2", "-i", BEAT, "-i", os.path.join(VO, "vo_mix.wav"),
                "-filter_complex", fc2, "-map", "[o]", "-ar", "48000", "-ac", "2", os.path.join(VO, "vo_bed_mix.wav")], check=True)
print("mixed", DUR, "s")
