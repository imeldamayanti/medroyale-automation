"""Subtitles for every VO line (the 3D cut's own look: Nunito 800 50 px, cream with a hard shadow, no box).
Text = the approved VO lines (below), timing = whisper words (assets/vo/words/bNN.json) aligned to the script,
because whisper mishears. Max 2 balanced lines (~36 chars). Box bottom at y 1560 (bottom: 360 px), x 90-930.
Over the light end card (from 62.55 s) captions switch to MedRoyale-blue ink.
Usage (from hf-3d/): python3 -I tools/gen_captions.py"""
import difflib, html, json, os, re

HF = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
vo = json.load(open(os.path.join(HF, "assets", "vo", "vo.json")))
T = json.load(open(os.path.join(HF, "assets", "timing.json")))
END = T["endcard"]["start"]
LINES = {
    "b01": "Every doctor in London blamed the air. Except one.",
    "b02": "Soho, 1854. Cholera kills more than five hundred people in just ten days.",
    "b03": "Doctors are certain the cause is bad air, a poisonous fog they call miasma.",
    "b04": "John Snow, an anaesthetist, doesn't buy it. He walks the streets and marks every single death on a map.",
    "b05": "The deaths cluster around one water pump. On Broad Street.",
    "b06": "Then the strange part. The brewery next door? Its workers drank beer, not pump water. Almost none of them died.",
    "b07": "Snow convinces the council to take the pump's handle off.",
    "b08": "The source? A baby's nappies, washed into a cesspit just feet from the well.",
    "b09": "That same year, in Florence, Filippo Pacini saw the bacterium under a microscope. Nobody listened to him either.",
    "b10": "Your turn. Profuse rice-water diarrhoea. Which organism? Comment your answer, then battle real doctors 1v1 on Med Royale.",
}
MAXC = 36
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())


def align(script, heard):
    st, en = [None] * len(script), [None] * len(script)
    sm = difflib.SequenceMatcher(None, [norm(w) for w in script], [norm(w["text"]) for w in heard], autojunk=False)
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op in ("equal", "replace") and j2 > j1:
            t0, t1 = heard[j1]["start"], heard[j2 - 1]["end"]
            for k in range(i1, i2):
                st[k] = t0 + (t1 - t0) * (k - i1) / (i2 - i1)
                en[k] = t0 + (t1 - t0) * (k - i1 + 1) / (i2 - i1)
    known = [k for k in range(len(script)) if st[k] is not None]
    for k in range(len(script)):
        if st[k] is None:
            prev = max([j for j in known if j < k], default=None)
            nxt = min([j for j in known if j > k], default=None)
            a = en[prev] if prev is not None else 0.0
            b = st[nxt] if nxt is not None else (heard[-1]["end"] if heard else a + 0.3)
            st[k], en[k] = a, max(b, a + 0.05)
    return st, en


def split_on(words, test):
    out, cur = [], []
    for w in words:
        cur.append(w)
        if test(w):
            out.append(cur); cur = []
    return out + ([cur] if cur else [])


def balanced(words):
    n = -(-len(" ".join(words)) // MAXC)
    if n <= 1:
        return [words]
    target, out, cur = len(" ".join(words)) / n, [], []
    for w in words:
        if cur and len(out) < n - 1 and len(" ".join(cur + [w])) > target + 6:
            out.append(cur); cur = []
        cur.append(w)
    return out + [cur]


def phrases(words):
    out = []
    for sent in split_on(words, lambda w: bool(re.search(r"[.?!]$", w))):
        if len(" ".join(sent)) <= MAXC:
            out.append(sent); continue
        for clause in split_on(sent, lambda w: w.endswith(",")):
            out += balanced(clause)
    merged = []
    for p in out:
        if merged and (len(p) == 1 or len(merged[-1]) == 1) and len(" ".join(merged[-1] + p)) <= MAXC:
            merged[-1] = merged[-1] + p
        else:
            merged.append(p)
    return merged


caps, clips = [], sorted(vo.items())
for idx, (key, v) in enumerate(clips):
    script = LINES[key].split()
    heard = json.load(open(os.path.join(HF, "assets", "vo", "words", f"{key}.json")))
    st, en = align(script, heard)
    nxt = clips[idx + 1][1]["start"] if idx + 1 < len(clips) else T["total"]
    k = 0
    groups = phrases(script)
    for g, words in enumerate(groups):
        w0 = k
        k += len(words)
        a = v["start"] + st[w0]
        b = (v["start"] + st[k]) if g + 1 < len(groups) else min(v["start"] + en[k - 1] + 0.35, nxt - 0.05)
        # a caption that runs onto the light end card is split at the cut, so each part keeps one ink
        if a < END < b and k - w0 > 1:
            cut = next((j for j in range(w0, k) if v["start"] + st[j] >= END - 0.05), None)
            if cut and cut > w0:
                caps.append([a, v["start"] + st[cut] - a, " ".join(script[w0:cut]), False])
                caps.append([v["start"] + st[cut], b - (v["start"] + st[cut]), " ".join(script[cut:k]), True])
                continue
        caps.append([a, max(b - a, 0.5), " ".join(words), a >= END - 0.05])
# a one-word stub left before the end-card split joins the caption before it
for i in range(len(caps) - 1, 0, -1):
    a, d, t, lt = caps[i]
    if not lt and len(t.split()) == 1 and caps[i + 1:i + 2] and caps[i + 1][3] and len(caps[i - 1][2] + " " + t) <= MAXC:
        caps[i - 1][2] += " " + t
        caps[i - 1][1] = a + d - caps[i - 1][0]
        del caps[i]
for i in range(len(caps) - 1):
    caps[i][1] = min(caps[i][1], caps[i + 1][0] - caps[i][0] - 0.02)
caps[-1][1] = min(caps[-1][1], T["total"] - caps[-1][0])

divs = "\n".join(
    f'    <div id="cap-{i + 1:02d}" class="cap clip{" light" if lt else ""}" data-start="{a:.3f}" data-duration="{d:.3f}" data-track-index="1">'
    f'<span>{html.escape(t)}</span></div>' for i, (a, d, t, lt) in enumerate(caps))
page = f'''<template>
  <!-- generated by tools/gen_captions.py: every VO line, synced to whisper word times, bottom of the Reels safe zone -->
  <style>
    #root {{ position: absolute; inset: 0; pointer-events: none; }}
    .cap {{ position: absolute; left: 90px; width: 840px; bottom: 360px; text-align: center; }}
    .cap span {{ display: inline-block; max-width: 840px; font-family: "Nunito"; font-weight: 800; font-size: 50px; line-height: 1.18;
      color: #fff8ea; text-wrap: balance; text-shadow: 0 3px 0 rgba(0,0,0,0.5), 0 0 26px rgba(0,0,0,0.6); }}
    .cap.light span {{ color: #2044d8; text-shadow: none; }}
  </style>
  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
{divs}
  </div>
  <script>
    (() => {{
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["captions"] = tl;
    }})();
  </script>
</template>
'''
open(os.path.join(HF, "compositions", "captions.html"), "w").write(page)
for a, d, t, lt in caps:
    print(f"{a:6.2f}-{a + d:6.2f} {'L' if lt else ' '} {t}")
print(len(caps), "captions")
