"""Sound effects for the 3D cut's visible actions, generated once with ElevenLabs Sound Effects.
Key: ELEVENLABS_API_KEY in web-editor/marketing/flow-light/.env (read here, never printed). Existing files are kept.
Usage (from hf-3d/): python3 -I tools/gen_sfx.py"""
import json, os, urllib.request

HF = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV = os.path.join(HF, "..", "..", "flow-light", ".env")
OUT = os.path.join(HF, "assets", "sfx")
os.makedirs(OUT, exist_ok=True)

SFX = {
    "map_unfold": ("a stiff folded paper map being unfolded, two crisp paper flaps opening, close up, dry", 1.2),
    "pen_circle": ("a dip pen quickly drawing a circle on rough paper, short scratchy stroke", 0.8),
    "cart_wheels": ("a wooden handcart with iron-rimmed wheels rolling slowly over cobblestones at night, creaking, no voices", 3.5),
    "chalk_tally": ("chalk on a slate board, rapid short tally strokes, many quick ticks speeding up", 3.2),
    "miasma": ("a low ominous rumbling whoosh of thick fog rolling in, dark cartoon menace, no music", 2.5),
    "sniff": ("a short polite sniff through a cloth handkerchief, one breath in", 0.8),
    "quill": ("a dip pen making short decisive marks on paper on a wooden desk, tick tick tick, quiet room", 3.5),
    "tile_drop": ("small hard wooden blocks dropping and stacking quickly, light clacks, cartoon toy", 2.0),
    "tankard_cheers": ("three pewter tankards clinking together in a cheers, a small happy cheer from men", 1.5),
    "tankard_slide": ("a heavy pewter mug sliding across a wooden table and stopping", 0.8),
    "stamp": ("a rubber stamp thumped down hard on a wooden table, single thud", 0.5),
    "gavel": ("a wooden gavel striking a sound block once in a quiet hall", 0.7),
    "handle_clank": ("a heavy cast iron pump handle being pried loose and pulled out of its socket, metal clank and scrape", 1.3),
    "pour": ("water poured from a wooden bucket into a deep brick pit, splash and gurgle", 1.6),
    "seep": ("slow thick dripping and oozing water seeping through brick, wet trickles, underground", 2.8),
    "microscope": ("a small brass microscope focus knob turning, fine mechanical clicks", 1.0),
    "dust": ("a soft dusty breath of air in an old quiet room, gentle", 2.0),
    "tick": ("a single crisp mechanical stopwatch tick", 0.5),
    "end_chime": ("a short bright friendly two-note chime, clean, modern app sound", 0.8),
}

key = None
for line in open(ENV):
    if line.startswith("ELEVENLABS_API_KEY="):
        key = line.split("=", 1)[1].strip().strip('"').strip("'")
assert key, "ELEVENLABS_API_KEY missing"

for name, (text, dur) in SFX.items():
    path = os.path.join(OUT, f"{name}.mp3")
    if os.path.exists(path):
        print("keep", name); continue
    body = json.dumps({"text": text, "duration_seconds": max(0.5, dur), "prompt_influence": 0.5}).encode()
    req = urllib.request.Request("https://api.elevenlabs.io/v1/sound-generation", data=body, method="POST",
                                 headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"})
    with urllib.request.urlopen(req, timeout=120) as r:
        open(path, "wb").write(r.read())
    print("made", name, os.path.getsize(path), "bytes")
