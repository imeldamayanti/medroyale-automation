"""Small paper SFX for The Pump (brief: paper slap on banners, a clank when the handle comes off, a tick on the stopwatch).
ElevenLabs Sound Effects, same key as the VO (web-editor/marketing/flow-light/.env, never printed).
Writes assets/sfx/<name>.mp3; tools/mix.py places them. Usage (from hf/): python3 -I tools/gen_sfx.py [names...]"""
import json, os, sys, urllib.error, urllib.request

HF = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for line in open(os.path.join(HF, "..", "..", "flow-light", ".env")):
    if "=" in line and not line.startswith("#"):
        k, v = line.strip().split("=", 1); os.environ.setdefault(k, v)
SOUNDS = {
    "slap": ("A sheet of thick card paper slapped flat onto a wooden desk. One short crisp paper slap, close and dry, no reverb.", 0.6),
    "clank": ("A heavy cast-iron water pump handle pulled out of its socket. One short metallic clank, dry, no music.", 1.0),
    "tick": ("A single crisp mechanical stopwatch tick, close and dry, one click only.", 0.5),
    "whoosh": ("A quick soft whoosh of a paper card sliding fast across a table, short and light.", 0.7),
    "stamp": ("A rubber stamp thumped once onto paper on a desk, one short dull thud.", 0.5),
}
only = set(sys.argv[1:]) or set(SOUNDS)
os.makedirs(os.path.join(HF, "assets", "sfx"), exist_ok=True)
for name, (text, dur) in SOUNDS.items():
    if name not in only:
        continue
    body = {"text": text, "duration_seconds": dur, "prompt_influence": 0.6}
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128", data=json.dumps(body).encode(),
                                 headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
    try:
        data = urllib.request.urlopen(req, timeout=120).read()
    except urllib.error.HTTPError as e:
        print(name, "HTTP", e.code, e.read().decode()[:200]); sys.exit(1)
    open(os.path.join(HF, "assets", "sfx", f"{name}.mp3"), "wb").write(data)
    print("wrote", name)
