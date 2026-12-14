"""Build the HyperFrames pose stage for The Pump: compositions/bN.html, index.html, STORYBOARD.md.
Reuses the approved SVG collage scenes from tools/gen_sb.py (exec'd up to the page builder), moves all
words into the IG safe band (168-1330 px) as HTML, and poses each shot statically (status: built).
Usage: python3 -I tools/build_hf.py   (run from the-pump-1854/)"""
import os, json, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HF = os.path.join(ROOT, "storyboard-v3-hyperframes")
src = open(os.path.join(ROOT, "tools", "gen_sb.py")).read()
src = src[: src.index("LIGHT = {4}")]                      # scenes only, no page output
# words leave the SVG (they become HTML in the safe band)
src = src.replace("def banner(text, y=372, rot=-3, size=30):", "def banner(text, y=372, rot=-3, size=30):\n    return ''")
src = src.replace("HOOK = (", "HOOK_OLD = (").replace("S[\"1a\"] = HOOK + s1", "S[\"1a\"] = s1")
# safe-band fixes: rings print in oxblood on newsprint; sign + notice move up into the band
src = src.replace('fill="none" stroke="{CREAM}" stroke-width="2" stroke-dasharray="4 6" opacity=".7"',
                  'fill="none" stroke="#8e1b14" stroke-width="2" stroke-dasharray="4 6" opacity=".8"')
src = src.replace("translate(40 330) rotate(-4)", "translate(40 170) rotate(-4)")
src = src.replace("scrap(150, 60, 92, 26, 5) + f'<text x=\"160\" y=\"80\" transform=\"rotate(5 150 60)\"", "scrap(118, 60, 92, 26, 5) + f'<text x=\"128\" y=\"80\" transform=\"rotate(5 118 60)\"")
src = src.replace("translate(150 250) rotate(5)", "translate(150 165) rotate(5)")
src = src.replace("translate(150 90) rotate(-30)", "translate(200 120) rotate(-30)")
ns = {"__name__": "gen_sb_scenes", "sys": __import__("sys")}
ns["sys"].argv = ["gen_sb.py", ROOT]
exec(compile(src, "gen_sb.py", "exec"), ns)
S, DEFS, docv = ns["S"], ns["DEFS"], ns["docv"]

# 10a rebuilt for the band: doctors + VS up top, quiz card is HTML below
S["10a"] = (docv(65, "F2") + docv(205, "REGISTRAR")).replace("translate(65 150)", "translate(65 100)") \
    .replace("translate(205 150)", "translate(205 100)").replace("translate(26 292)", "translate(26 242)") \
    .replace("translate(166 292)", "translate(166 242)") \
    + '<g filter="url(#cut)"><circle cx="135" cy="160" r="24" fill="#8e1b14"/></g><text x="135" y="168" text-anchor="middle" font-family="League Gothic" font-size="26" fill="#efe6cf">VS</text>' \


NEWS, SOOT, OX = "#e7ddc4", "#26262a", "#8e1b14"
GROUND = {1: NEWS, 2: SOOT, 3: NEWS, 4: NEWS, 5: NEWS, 6: NEWS, 7: NEWS, 8: "#3b2c1f", 9: NEWS, 10: "#2044D8"}
DARK = {2, 8, 10}
SHIFT = {"10a": -40, "1a": 0, "3a": 10, "4a": 0}
CAP_TOP = {"7a": 430}

beats = json.load(open(os.path.join(ROOT, "beats.json")))["beats"]
HEAD = {"1b": "LONDON, 1854", "2a": "500 DEAD", "3a": "BAD AIR?", "4a": "THE MAP", "5a": "ONE PUMP",
        "6a": "THE BREWERY", "7a": "NO HANDLE", "8a": "PATIENT ZERO", "9a": "FLORENCE, 1854"}
CAP = {"1b": "Except one.",
       "2a": "Soho, 1854.", "2b": "Cholera kills 500+ people in ten days.",
       "3a": "Doctors are certain: it's bad air.", "3b": "A poisonous fog they call miasma.",
       "4a": "John Snow, an anaesthetist, doesn't buy it.", "4b": "He marks every single death on a map.",
       "5a": "The deaths cluster around one water pump.", "5b": "On Broad Street.",
       "6a": "The brewery next door? Its workers drank beer.", "6b": "Almost none of them died.",
       "7a": "Snow convinces the council…", "7b": "…to take the pump's handle off.",
       "8a": "The source? A baby's nappies…", "8b": "…washed into a cesspit, feet from the well.",
       "9a": "Same year, Florence: Pacini sees the bacterium.", "9b": "Nobody listened to him either.",
       "10a": "Your turn. Which organism?", "10b": "Then battle real doctors 1v1."}
READS = {"1a": "hook box lands, VO says it (0.3-3.0s)", "1b": "the red circle on one corner (3.0-6.0s)"}
SOUND = {"1a": "bed enters low; paper slap on the hook", "5b": "sign slaps; handle creak", "7a": "iron clank as the handle comes off",
         "10a": "pizzicato turn; stopwatch ticks", "10b": "bed resolves; logo tap"}

# shot list incl. the end card
shots = []
t = 0.0
for b in beats:
    for s in b["shots"]:
        dur = s["dur"]
        if b["id"] == 10:
            dur = 6.5
        shots.append(dict(beat=b["id"], key=f'{b["id"]}{s["id"]}', start=t, dur=dur, move=s["camera_move"],
                          size=s["shot_size"], vo=b["narration"] if s["id"] == "a" else ""))
        t += dur
shots.append(dict(beat=10, key="10b", start=t, dur=1.5, move="static", size="END", vo=""))
TOTAL = round(t + 1.5, 2)


def svg_for(key, beat):
    dy = SHIFT.get(key, 40)
    return (f'<svg class="scene" viewBox="0 0 270 480" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">{DEFS}'
            f'<rect width="270" height="480" fill="{GROUND[beat]}"/>'
            f'<rect width="270" height="480" fill="url(#{"dotsL" if beat in DARK else "dots"})"/>'
            f'<g transform="translate(0 {dy})">{S[key]}</g>'
            f'<rect width="270" height="480" filter="url(#grain)" opacity=".9"/></svg>')


def shot_html(sh):
    k, bid = sh["key"], sh["beat"]
    loc = round(sh["start"] - beat_start[bid], 3)
    parts = [f'<div id="s{k}" class="clip shot" data-start="{loc}" data-duration="{sh["dur"]}" data-track-index="1">']
    if k == "10b":
        parts.append('<div class="end"><img class="icon" src="assets/brand/appicon.png" alt="">'
                     '<img class="mark" src="assets/brand/logo-blue.png" alt="MedRoyale">'
                     '<div class="endline">1v1 UKMLA battles.<br>Free on the App Store.</div></div>')
    else:
        parts.append(svg_for(k, bid))
    if k == "1a":
        parts.append('<div class="hook">Every doctor blamed the air. Except one.</div>')
    if k in HEAD:
        parts.append(f'<div class="head"><span>{html.escape(HEAD[k])}</span><i></i></div>')
    if k == "10a":
        opts = "".join(f'<div class="opt"><b>{l}</b>{html.escape(o)}</div>' for l, o in
                       zip("ABCD", ["Shigella", "Vibrio cholerae", "E. coli O157", "C. difficile"]))
        parts.append(f'<div class="quiz"><div class="yt">YOUR TURN</div><div class="q">Profuse “rice-water” diarrhoea.<br>Which organism?</div><div class="opts">{opts}</div></div>')
    elif k in CAP:
        top = f' style="top:{CAP_TOP[k]}px"' if k in CAP_TOP else ""
        parts.append(f'<div class="cap{" dark" if bid in DARK else ""}"{top}>{html.escape(CAP[k])}</div>')
    parts.append("</div>")
    return "".join(parts)


CSS = """
#root{position:absolute;inset:0;overflow:hidden;background:#e7ddc4}
.shot{position:absolute;inset:0}
.scene{position:absolute;inset:0;width:1080px;height:1920px}
.head{position:absolute;left:64px;top:206px;transform:rotate(-2.5deg);background:#efe6cf;padding:14px 40px 4px 34px;
  clip-path:polygon(0 6%,3% 0,40% 4%,71% 0,100% 5%,98% 52%,100% 96%,62% 100%,30% 95%,2% 100%,0 60%);
  filter:drop-shadow(6px 9px 4px rgba(0,0,0,.45))}
.head span{font-family:"League Gothic",sans-serif;font-size:170px;line-height:1;letter-spacing:.01em;color:#1c1915}
.head i{position:absolute;right:-18px;top:-10px;width:62px;height:62px;border-radius:50%;background:#8e1b14}
.hook{position:absolute;left:60px;top:210px;width:900px;background:#fff;border-radius:18px;padding:30px 36px;
  font-family:Inter,sans-serif;font-weight:900;font-size:60px;line-height:1.12;color:#111;letter-spacing:-.01em}
.cap{position:absolute;left:60px;top:1150px;max-width:900px;background:#efe6cf;padding:16px 26px;
  font-family:Inter,sans-serif;font-weight:800;font-size:46px;line-height:1.18;color:#1c1915;
  box-shadow:6px 9px 0 rgba(0,0,0,.28);transform:rotate(-1deg)}
.cap.dark{background:#efe6cf}
.quiz{position:absolute;left:60px;top:960px;width:900px;background:#fff;border-radius:22px;padding:30px 30px 26px}
.quiz .yt{font-family:"League Gothic",sans-serif;font-size:64px;line-height:1;color:#8e1b14;margin-bottom:8px}
.quiz .q{font-family:Inter,sans-serif;font-weight:900;font-size:44px;line-height:1.15;color:#111;margin-bottom:22px}
.opts{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.opt{font-family:Inter,sans-serif;font-weight:700;font-size:34px;color:#1d2b6b;background:#eef1fb;border:3px solid #2044D8;border-radius:14px;padding:14px 16px}
.opt b{margin-right:14px;color:#2044D8}
.end{position:absolute;inset:0;background:#e7ddc4;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;padding:0 90px 380px}
.end .icon{width:260px;height:260px;border-radius:58px;box-shadow:6px 9px 0 rgba(0,0,0,.25)}
.end .mark{width:760px;margin-top:56px}
.end .endline{font-family:Inter,sans-serif;font-weight:800;font-size:54px;line-height:1.2;color:#1c1915;margin-top:40px}
"""

beat_start, beat_dur = {}, {}
for sh in shots:
    beat_start.setdefault(sh["beat"], sh["start"])
    beat_dur[sh["beat"]] = round(sh["start"] + sh["dur"] - beat_start[sh["beat"]], 3)

os.makedirs(os.path.join(HF, "compositions"), exist_ok=True)
for bid in beat_start:
    body = "".join(shot_html(sh) for sh in shots if sh["beat"] == bid)
    comp = (f'<template>\n<style>{CSS}</style>\n'
            f'<div id="root" data-composition-id="b{bid}" data-width="1080" data-height="1920">{body}</div>\n'
            f'<script>(() => {{ const tl = gsap.timeline({{ paused: true }}); window.__timelines["b{bid}"] = tl; }})();</script>\n</template>\n')
    open(os.path.join(HF, "compositions", f"b{bid:02d}.html"), "w").write(comp)

hosts = "\n".join(
    f'      <div id="b{bid}" data-composition-id="b{bid}" data-composition-src="compositions/b{bid:02d}.html" '
    f'data-start="{beat_start[bid]}" data-duration="{beat_dur[bid]}" data-track-index="{bid}" data-track-kind="graphics" '
    f'data-width="1080" data-height="1920"></div>' for bid in beat_start)
index = f'''<!doctype html>
<html lang="en" data-composition-variables='[{{"id":"color-ground","type":"color","label":"Newsprint","default":"#e7ddc4"}},{{"id":"color-ink","type":"color","label":"Soot ink","default":"#1c1915"}},{{"id":"color-accent","type":"color","label":"Oxblood","default":"#8e1b14"}},{{"id":"font-display","type":"string","label":"Display font","default":"League Gothic"}}]'>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      :root {{ --color-ground:#e7ddc4; --color-ink:#1c1915; --color-accent:#8e1b14; --font-display:"League Gothic"; }}
      * {{ margin:0; padding:0; box-sizing:border-box; }}
      html, body {{ margin:0; width:1080px; height:1920px; overflow:hidden; background:var(--color-ground); }}
      #root {{ position:relative; width:1080px; height:1920px; }}
    </style>
  </head>
  <body>
    <!-- The Pump (London, 1854). POSE STAGE: every shot posed static for the storyboard (status built).
         Built by ../tools/build_hf.py from beats.json + the approved SVG collage scenes. -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1080" data-height="1920">
{hosts}
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
'''
open(os.path.join(HF, "index.html"), "w").write(index)

# STORYBOARD.md
lines = ["---", "format: 1080x1920", f"duration: {TOTAL:.0f}s",
         'message: "One doctor mapped the deaths and found the pump. Your turn: which organism?"',
         "arc: Hook → Wrong idea → Investigation → Turning point → Twist → Source → Irony → Quiz → End card",
         "audience: UK medical students who don't follow @medroyaleuk (IG trial reel)", "mode: collaborative",
         "music: dark Victorian chamber strings, slow tick, pizzicato on the quiz", "---", ""]
for i, sh in enumerate(shots, 1):
    k = sh["key"]
    title = f"{k} {HEAD[k]}" if k in HEAD else k
    lines += [f"## Frame {i}: {title} ({sh['start']:.1f}-{sh['start'] + sh['dur']:.1f}s)",
              f"- act: {sh['beat']}", "- status: built", f"- duration: {sh['dur']}s",
              f"- src: compositions/b{sh['beat']:02d}.html", f"- camera: {sh['move']} ({sh['size']})",
              f"- voiceover: {sh['vo'] or '(continues)'}", f"- caption: {CAP.get(k, '')}",
              f"- reads: {READS.get(k, CAP.get(k, '') + ' (whole shot)')}",
              f"- sound: {SOUND.get(k, 'bed under VO')}", ""]
open(os.path.join(HF, "STORYBOARD.md"), "w").write("\n".join(lines))
json.dump([{k: v for k, v in sh.items() if k != "vo"} for sh in shots], open(os.path.join(HF, "boards_shots.json"), "w"), indent=1)
print("ok", len(shots), "shots", TOTAL, "s")
