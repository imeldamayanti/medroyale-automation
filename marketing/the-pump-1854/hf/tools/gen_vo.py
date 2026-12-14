"""Verity voiceover CANDIDATES for The Pump (Gate 3). ElevenLabs voice oW8bn5YtBB89X2nJ0DT9 (Verity), eleven_v4.
Reads ELEVENLABS_API_KEY from web-editor/marketing/flow-light/.env (gitignored; never printed, never copied here).
Two takes per beat: t1 = calm storyteller (speed 1.0), t2 = livelier (more style, speed 1.06).
Beat 10 also gets t3 on eleven_multilingual_v2, because v4 once read "MedRoyale" as "MedHoyale" (appstore-header notes).
Writes assets/vo/cand/bNN-tK.mp3 (raw) + .wav (48 kHz mono, silence trimmed) and assets/vo/cand/takes.json.
Usage (from hf/): python3 -I tools/gen_vo.py [beat numbers...] [--reprocess]   (--reprocess = no API call, re-trim saved mp3)"""
import json, os, subprocess, sys, urllib.error, urllib.request

HF = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV = os.path.join(HF, "..", "..", "flow-light", ".env")
for line in open(ENV):
    if "=" in line and not line.startswith("#"):
        k, v = line.strip().split("=", 1)
        os.environ.setdefault(k, v)
KEY = os.environ["ELEVENLABS_API_KEY"]
VOICE, MODEL = "oW8bn5YtBB89X2nJ0DT9", "eleven_v4"
LEAD, TAIL = 0.15, 0.25
TAKES = [  # (take, model, voice_settings)
    (1, MODEL, {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": 1.0}),
    (2, MODEL, {"stability": 0.35, "similarity_boost": 0.8, "style": 0.5, "use_speaker_boost": True, "speed": 1.06}),
]
V2 = "eleven_multilingual_v2"  # v4 ignores `speed` (1.06 came out no shorter); v2 honours it (0.7-1.2)
EXTRA = {6: [(3, V2, {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": 1.15})],
         10: [(3, V2, {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": 1.06}),
              (4, V2, {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": 1.2})]}
ONLY_TAKES = next(({int(x) for x in a.split("=", 1)[1].split(",")} for a in sys.argv if a.startswith("--takes=")), None)

OUT = os.path.join(HF, "assets", "vo", "cand")
os.makedirs(OUT, exist_ok=True)
REPROCESS = "--reprocess" in sys.argv
only = {int(a) for a in sys.argv[1:] if not a.startswith("--")} or None
doc = json.load(open(os.path.join(os.path.dirname(HF), "beats.json")))
tj = os.path.join(OUT, "takes.json")
takes = json.load(open(tj)) if os.path.exists(tj) else {}

t0 = 0.0
for b in doc["beats"]:
    n = b["id"]; beat_len = sum(s["dur"] for s in b["shots"]); room = round(beat_len - LEAD - TAIL, 2)
    start = t0 + LEAD; t0 += beat_len
    if only and n not in only:
        continue
    text = b["narration"].replace("MedRoyale", "Med Royale")
    rows = []
    for take, model, vs in TAKES + EXTRA.get(n, []):
        raw = os.path.join(OUT, f"b{n:02d}-t{take}.mp3"); wav = raw[:-4] + ".wav"
        if not REPROCESS and (ONLY_TAKES is None or take in ONLY_TAKES):
            body = {"text": text, "model_id": model, "voice_settings": vs}
            req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
                                         data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
            try:
                open(raw, "wb").write(urllib.request.urlopen(req, timeout=90).read())
            except urllib.error.HTTPError as e:
                print(f"b{n:02d} t{take} HTTP {e.code} {e.read().decode()[:160]}"); sys.exit(1)
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af",
                        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,"
                        "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,areverse",
                        "-ar", "48000", "-ac", "1", wav], check=True)
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", wav]).decode())
        rows.append({"take": take, "model": model, "speed": vs["speed"], "dur": round(dur, 2), "room": room, "fits": dur <= room,
                     "src": f"assets/vo/cand/b{n:02d}-t{take}.wav", "start": round(start, 3)})
        print(f"b{n:02d} t{take} {model:24s} speed {vs['speed']:.2f}  {dur:5.2f}s / {room:.2f}s  {'ok' if dur <= room else 'LONG'}")
    takes[f"b{n:02d}"] = {"text": text, "takes": rows}
json.dump(takes, open(tj, "w"), indent=1)
