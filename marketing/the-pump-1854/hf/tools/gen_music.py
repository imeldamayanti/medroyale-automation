"""Music bed for The Pump (Imelda 21 Nov 2026: "tambahkan music"). ElevenLabs Music, same key as the VO
(web-editor/marketing/flow-light/.env, never printed). Length = the film (timing.json). Brief: dark Victorian chamber
strings with a slow ticking pulse; playful pizzicato on the quiz; instrumental. Writes assets/audio/music-cN.mp3.
Usage (from hf/): python3 -I tools/gen_music.py [candidate number, default 1]"""
import json, os, sys, urllib.error, urllib.request

HF = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for line in open(os.path.join(HF, "..", "..", "flow-light", ".env")):
    if "=" in line and not line.startswith("#"):
        k, v = line.strip().split("=", 1); os.environ.setdefault(k, v)
timing = json.load(open(os.path.join(HF, "timing.json")))
total, quiz = timing["total"], timing["b10"]["start"]
cand = int(sys.argv[1]) if len(sys.argv) > 1 else 1
prompt = (f"Instrumental underscore for a {total:.0f}-second animated history explainer about the 1854 London cholera outbreak. "
          "Dark Victorian chamber strings: cello, viola and violin, minor key, about 84 BPM, over a slow ticking clock pulse, "
          "mysterious and investigative, building tension gently without getting loud. "
          f"At about {quiz:.0f} seconds it turns into playful, light pizzicato strings for a quiz, still with the ticking, "
          "and ends on a short bright resolving pizzicato chord. No vocals, no drums, no big swells; it sits under a narrator.")
body = {"prompt": prompt, "music_length_ms": int(round(total * 1000)), "model_id": "music_v1"}
req = urllib.request.Request("https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128", data=json.dumps(body).encode(),
                             headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"], "Content-Type": "application/json"})
os.makedirs(os.path.join(HF, "assets", "audio"), exist_ok=True)
out = os.path.join(HF, "assets", "audio", f"music-c{cand}.mp3")
try:
    open(out, "wb").write(urllib.request.urlopen(req, timeout=300).read())
except urllib.error.HTTPError as e:
    print("HTTP", e.code, e.read().decode()[:300]); sys.exit(1)
print("wrote", out)
