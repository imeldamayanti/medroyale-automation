"""Place Imelda's Verity picks and fit the film to them.
Picks (21 Nov 2026, "speed 1.06"): t2 on eleven_v4 for beats 1-9, t3 on multilingual v2 for beat 10.
21 Nov feedback "jangan terlalu banyak ruang kosong": each beat is now as long as its voiceover + 0.4 s
(0.15 s before the line, 0.25 s after), so the silence between lines is ~0.4 s. Shot a/b keep their storyboard ratio.
Beat 10's line runs into the end card (fixed 1.5 s). Writes:
  assets/vo/bNN.wav, assets/vo/vo.json  (gen_layers.py places one <audio> per line / mix.py mixes them)
  timing.json                           (new beat lengths + scale vs beats.json; gen_layers.py retimes each beat)
Usage (from hf/): python3 -I tools/pick_vo.py"""
import json, os, shutil, subprocess

HF = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PICKS = {1: 2, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 3}
LEAD, TAIL, END_TAIL, ENDCARD = 0.15, 0.25, 0.15, 1.5
MIN_LEN = {1: 3.7}  # the hook holds until 3.5 s (brief)

takes = json.load(open(os.path.join(HF, "assets", "vo", "cand", "takes.json")))
doc = json.load(open(os.path.join(os.path.dirname(HF), "beats.json")))
plan, timing, t = {}, {}, 0.0
for b in doc["beats"]:
    n = b["id"]; key = f"b{n:02d}"
    row = next(x for x in takes[key]["takes"] if x["take"] == PICKS[n])
    dst = os.path.join(HF, "assets", "vo", f"{key}.wav")
    shutil.copyfile(os.path.join(HF, row["src"]), dst)
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst]).decode())
    nominal = sum(s["dur"] for s in b["shots"])
    if n == 10:
        nominal -= ENDCARD                      # beat 10's composition is the quiz; the end card follows
        length = max(LEAD + dur + END_TAIL - ENDCARD, 6.0)
    else:
        length = max(LEAD + dur + TAIL, MIN_LEN.get(n, 0))
    length = round(length, 2)
    plan[key] = {"src": f"assets/vo/{key}.wav", "start": round(t + LEAD, 3), "dur": round(dur, 3), "take": PICKS[n],
                 "model": row["model"], "dummy": False}
    timing[key] = {"start": round(t, 3), "len": length, "nominal": nominal, "k": round(length / nominal, 4),
                   "cut": round(b["shots"][0]["dur"] * length / nominal, 3) if len(b["shots"]) > 1 else None}
    print(f"{key} t{PICKS[n]}  line {t + LEAD:6.2f}-{t + LEAD + dur:6.2f}   beat {t:6.2f}-{t + length:6.2f}  ({nominal:g} s -> {length:g} s)")
    t += length
timing["endcard"] = {"start": round(t, 3), "len": ENDCARD}
timing["total"] = round(t + ENDCARD, 2)
print("total", timing["total"], "s")
json.dump(plan, open(os.path.join(HF, "assets", "vo", "vo.json"), "w"), indent=1)
json.dump(timing, open(os.path.join(HF, "timing.json"), "w"), indent=1)
