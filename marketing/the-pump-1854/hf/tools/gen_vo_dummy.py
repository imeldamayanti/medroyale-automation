"""DUMMY voiceover for timing the motion preview (macOS `say`, voice Flo UK). Not the brand voice:
the real takes are ElevenLabs Verity (tools/gen_vo.py, Gate 3). Writes assets/vo/dummy/bNN.wav and assets/vo/vo.json,
which gen_layers.py reads to place one <audio> per beat. A take longer than its slot is re-spoken faster until it fits.
Usage (from hf/): python3 -I tools/gen_vo_dummy.py"""
import json, os, subprocess

HF = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HF, "assets", "vo", "dummy")
os.makedirs(OUT, exist_ok=True)
VOICE = "Flo (English (UK))"
LEAD, TAIL = 0.15, 0.25  # starts 0.15 s into its beat, ends 0.25 s before the beat ends (SPEC §6)

doc = json.load(open(os.path.join(os.path.dirname(HF), "beats.json")))
plan, t = {}, 0.0
for b in doc["beats"]:
    n = b["id"]
    beat_len = sum(s["dur"] for s in b["shots"])
    room = beat_len - LEAD - TAIL
    text = b["narration"].replace("MedRoyale", "Med Royale")
    wav = os.path.join(OUT, f"b{n:02d}.wav")
    rate = 185
    for _ in range(6):
        aiff = wav[:-4] + ".aiff"
        subprocess.run(["say", "-v", VOICE, "-r", str(rate), "-o", aiff, text], check=True)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", aiff, "-ar", "48000", "-ac", "1", wav], check=True)
        os.remove(aiff)
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav],
                                   capture_output=True, text=True, check=True).stdout)
        if dur <= room:
            break
        rate = int(rate * dur / room) + 6
    plan[f"b{n:02d}"] = {"src": f"assets/vo/dummy/b{n:02d}.wav", "start": round(t + LEAD, 3), "dur": round(dur, 3),
                         "room": round(room, 2), "rate": rate, "dummy": True}
    print(f"b{n:02d}  start {t + LEAD:6.2f}  {dur:5.2f}s / {room:.2f}s  rate {rate}")
    t += beat_len
json.dump(plan, open(os.path.join(HF, "assets", "vo", "vo.json"), "w"), indent=1)
