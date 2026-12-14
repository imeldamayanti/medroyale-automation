"""Build beats.json + storyboard.html for 'The Pump' (vox-director beat map).
Usage: python3 -I gen.py <vox-director/scripts dir> <out project dir>
styles.py is pure (no imports) - used only to compose the same keyframe prompts the skill would."""
import sys, os, json, html

sys.path.insert(0, sys.argv[1])
import styles  # noqa: E402

OUT = sys.argv[2]
os.makedirs(OUT, exist_ok=True)

BAKEOFF = ["wpa-propaganda", "newsprint-editorial", "victorian-broadsheet (custom)"]
THEME = "wpa-propaganda"   # provisional; bake-off decides
CUSTOM_VICTORIAN = {
    "idiom": "Victorian broadsheet / penny-press engraving collage",
    "palette": "aged newsprint cream, gaslight amber, soot black, sickly olive green, oxblood red",
    "type_style": "Victorian wood-type poster lettering, condensed slab and ornate display",
    "finish": "fine engraving cross-hatch, letterpress ink spread, foxed aged paper",
}

BEATS = [
  dict(id=1, title_en="LONDON, 1854", bg="deep olive green", feel="ominous, curious", hook="pattern_interrupt",
       narration="Every doctor in London blamed the air. Except one.",
       overlay="Every doctor blamed the air. Except one.",
       shots=[
        dict(id="a", dur=3, title=True, shot_size="WIDE", camera_move="push_in",
             scene="a row of Victorian doctors in top hats holding handkerchiefs over their noses, a swirl of green paper fog, and one lone man in a dark coat turned the other way holding a folded street map, a torn gas-lamp silhouette",
             element_motion="green fog scraps drift left to right, top hats bob, the lone man's map flutters open"),
        dict(id="b", dur=3, title=False, shot_size="CLOSE", camera_move="pan",
             scene="close cut-in on the folded paper street map in a gloved hand, a red ink circle drawn on one street corner",
             element_motion="the map unfolds panel by panel, the red circle pulses like a heartbeat")]),
  dict(id=2, title_en="500 DEAD", bg="charcoal black", feel="grim, urgent", hook="",
       narration="Soho, 1854. Cholera kills more than five hundred people in just ten days.",
       shots=[
        dict(id="a", dur=3.5, title=True, shot_size="EST_WIDE", camera_move="pan",
             scene="a narrow Soho street of terraced houses at night, windows going dark one by one, a cart stacked with plain wooden coffins, a torn calendar strip reading AUGUST-SEPTEMBER 1854",
             element_motion="windows black out in sequence, the coffin cart rolls forward, calendar pages tear off and fall"),
        dict(id="b", dur=3.5, title=False, shot_size="DETAIL", camera_move="parallax",
             scene="close cut-in on a hand-drawn tally of black ink strokes on a ledger page, a big cut-out number 10 DAYS",
             element_motion="tally strokes stamp in one after another, ledger paper layers drift at different depths")]),
  dict(id=3, title_en="BAD AIR?", bg="sickly fog green", feel="misguided, eerie", hook="",
       narration="Doctors are certain the cause is bad air, a poisonous fog they call miasma.",
       shots=[
        dict(id="a", dur=3.5, title=True, shot_size="WIDE", camera_move="tilt",
             scene="Victorian physicians in frock coats pointing up at a giant cut-out cloud of green fog shaped like a skull, a torn medical journal clipping reading MIASMA, scattered plague-doctor scraps",
             element_motion="the fog cloud swells and drifts, pointing arms swing up, journal clipping flaps"),
        dict(id="b", dur=3.5, title=False, shot_size="CLOSE", camera_move="push_in",
             scene="close cut-in on a nose pressed into a perfumed handkerchief, green fog curling around it",
             element_motion="fog curls wrap around the handkerchief, the handkerchief flutters")]),
  dict(id=4, title_en="THE MAP", bg="aged sepia cream", feel="methodical, determined", hook="",
       narration="John Snow, an anaesthetist, doesn't buy it. He walks the streets and marks every single death on a map.",
       shots=[
        dict(id="a", dur=4, title=True, shot_size="MEDIUM", camera_move="parallax",
             scene="an engraved-style Victorian physician (generic, not a portrait likeness) at a candlelit desk with a quill, a large street map of Soho spread out, small black bars stacking on houses, a chloroform bottle on the desk",
             element_motion="the quill scratches, small black death bars pop onto the map one by one, the candle flame flickers"),
        dict(id="b", dur=4, title=False, shot_size="DETAIL", camera_move="pan",
             scene="extreme close cut-in of the map: black bars stacking higher and higher along one street",
             element_motion="black bars stack upward like a growing bar chart, paper scraps slide in from the edge")]),
  dict(id=5, title_en="ONE PUMP", bg="deep oxblood red", feel="revelation, chilling", hook="",
       narration="The deaths cluster around one water pump. On Broad Street.",
       shots=[
        dict(id="a", dur=3, title=True, shot_size="EST_WIDE", camera_move="push_in",
             scene="a cast-iron Victorian street water pump standing alone at the centre, the death map radiating around it like a target, ripples of black bars pointing inward",
             element_motion="map rings tighten toward the pump, black bars slide inward, a single water drop falls from the spout"),
        dict(id="b", dur=3, title=False, shot_size="CLOSE", camera_move="element",
             scene="close cut-in on the pump's iron handle and spout, a torn street sign reading BROAD STREET",
             element_motion="the street sign slides in from the edge and slaps into place, the handle creaks down once")]),
  dict(id=6, title_en="THE BREWERY", bg="warm amber", feel="twist, wry", hook="",
       narration="Then the strange part. The brewery next door? Its workers drank beer, not pump water. Almost none of them died.",
       shots=[
        dict(id="a", dur=4, title=True, shot_size="WIDE", camera_move="pan",
             scene="a Victorian brewery yard with stacked wooden barrels, cheerful brewery workers raising tankards of beer, a crossed-out cup of pump water, foam scraps",
             element_motion="tankards clink and lift, barrels roll, foam bubbles pop and scatter"),
        dict(id="b", dur=4, title=False, shot_size="CLOSE", camera_move="parallax",
             scene="close cut-in on a frothy tankard beside a glass of cloudy water with a red cross through it",
             element_motion="foam overflows the tankard rim, the red cross stamps onto the water glass")]),
  dict(id=7, title_en="NO HANDLE", bg="slate blue", feel="decisive", hook="",
       narration="Snow convinces the council to take the pump's handle off.",
       shots=[
        dict(id="a", dur=3, title=True, shot_size="MEDIUM", camera_move="element",
             scene="a council of stern Victorian men around a table, the doctor pointing at the map, a giant iron pump handle lifted out of its socket",
             element_motion="the handle lifts out and swings away off frame, council heads turn"),
        dict(id="b", dur=3, title=False, shot_size="DETAIL", camera_move="push_in",
             scene="the handle-less pump alone, an empty socket, a torn notice reading BY ORDER 8 SEPT 1854",
             element_motion="the notice is pasted on and its corners curl, a last water drop dries up")]),
  dict(id=8, title_en="PATIENT ZERO", bg="muddy umber", feel="tragic, unsettling", hook="",
       narration="The source? A baby's nappies, washed into a cesspit just feet from the well.",
       shots=[
        dict(id="a", dur=3.5, title=True, shot_size="WIDE", camera_move="tilt",
             scene="a cross-section cut-away of a Victorian house basement: a washbasin of cloth nappies above, a brick cesspit, and the pump well right beside it, a dotted seep line between them",
             element_motion="the seep line crawls from cesspit to well, a nappy cloth sways on a line"),
        dict(id="b", dur=3.5, title=False, shot_size="CLOSE", camera_move="parallax",
             scene="close cut-in on cracked bricks with dark water seeping between pit and well",
             element_motion="dark water trickles through the cracks, brick layers drift at different depths")]),
  dict(id=9, title_en="FLORENCE, 1854", bg="Italian terracotta", feel="ironic, bittersweet", hook="",
       narration="That same year, in Florence, Filippo Pacini saw the bacterium under a microscope. Nobody listened to him either.",
       shots=[
        dict(id="a", dur=4, title=True, shot_size="MEDIUM", camera_move="pan",
             scene="a brass Victorian microscope on a desk in Florence, terracotta rooftops behind, a lone scientist silhouette, comma-shaped bacteria cut-outs spilling from the eyepiece",
             element_motion="comma-shaped bacteria wriggle out and drift across the frame, rooftops parallax behind"),
        dict(id="b", dur=4, title=False, shot_size="WIDE", camera_move="pull_out",
             scene="a torn academic paper being ignored, a pile of unread journals gathering dust, the comma bacterium under a magnifying lens",
             element_motion="dust scraps settle on the journals, the magnifying lens slowly sweeps over the bacterium")]),
  dict(id=10, title_en="YOUR TURN", bg="MedRoyale blue #2044D8", feel="playful challenge, payoff", hook="",
       narration="Your turn. Profuse rice-water diarrhoea. Which organism? Comment your answer, then battle real doctors one-v-one on MedRoyale.",
       overlay="Profuse \"rice-water\" diarrhoea. Organism?\nA) Shigella  B) Vibrio cholerae\nC) E. coli O157  D) C. difficile",
       shots=[
        dict(id="a", dur=8, title=True, shot_size="MEDIUM", camera_move="static",
             scene="two paper cut-out young doctors facing each other in scrubs with labels F2 and REGISTRAR, a big VS between them, a cut-out quiz card with four blank answer slots, a stopwatch, a comma-shaped bacterium sticker",
             element_motion="the stopwatch hand ticks, the VS pulses, answer slots pop in one by one, the two doctors lean in")]),
]


def theme_fields(name):
    t = styles.resolve_theme(name) if name in styles.THEME_PRESETS else CUSTOM_VICTORIAN
    return t["idiom"], t.get("palette"), t.get("type_style"), t.get("finish")


def build_doc():
    idiom, pal, typ, fin = theme_fields(THEME)
    beats = []
    for b in BEATS:
        nb = {k: v for k, v in b.items() if k not in ("shots", "overlay")}
        nb["title_cn"] = ""
        if b.get("overlay"):
            nb["post_overlay"] = b["overlay"]
        nb["shots"] = []
        for s in b["shots"]:
            ns = dict(s)
            ns["manual_prompt"] = styles.compose_collage_prompt(
                s["scene"], "", b["title_en"], b["bg"], "9:16", with_title=s["title"],
                style=idiom, palette=pal, type_style=typ, finish=fin)
            nb["shots"].append(ns)
        beats.append(nb)
    return {
        "project": "the-pump-1854",
        "topic": "Broad Street cholera outbreak, Soho 1854 (John Snow) - IG trial reel for UK medical students, CTA MedRoyale",
        "language": "en", "aspect": "9:16", "style": "collage",
        "arc": "timeline", "ending": "quick_cta",
        "theme": THEME, "theme_bakeoff_candidates": BAKEOFF,
        "custom_theme_victorian_broadsheet": CUSTOM_VICTORIAN,
        "constraints": "strict", "image_resolution": "2k",
        "video_model": "google/gemini-omni-flash/image-to-video",
        "voice": {"note": "brand VO = ElevenLabs Verity (oW8bn5YtBB89X2nJ0DT9, eleven_v4); xai/tts only as fallback",
                  "voice_id": "", "language": "en", "speed": 1.0},
        "music": "dark Victorian chamber strings with a slow ticking pulse, mysterious, builds to a playful pizzicato for the final quiz beat, instrumental, no vocals",
        "mix": {"music": 0.45, "voice": 1.25},
        "caption_style": "white", "captions": True, "watermark": "",
        "beats": beats,
    }


doc = build_doc()
with open(os.path.join(OUT, "beats.json"), "w") as f:
    json.dump(doc, f, indent=2, ensure_ascii=False)

# ---------- storyboard.html ----------
BGHEX = {"deep olive green": "#3d4a24", "charcoal black": "#26262a", "sickly fog green": "#7c8f4e",
         "aged sepia cream": "#e9dcc0", "deep oxblood red": "#6e1c1c", "warm amber": "#c98a2b",
         "slate blue": "#4a5d78", "muddy umber": "#5b4632", "Italian terracotta": "#b9583a",
         "MedRoyale blue #2044D8": "#2044D8"}
LIGHT = {"aged sepia cream"}
t = 0.0
cards = []
for b in doc["beats"]:
    for s in b["shots"]:
        bg = BGHEX[b["bg"]]
        ink = "#1d1d24" if b["bg"] in LIGHT else "#f6f1e4"
        head = f'<div class="hl">{html.escape(b["title_en"])}</div>' if s["title"] else '<div class="hl small">cut-in · no headline</div>'
        ov = ""
        if b.get("post_overlay") and s["id"] == "a":
            ov = f'<div class="ov">{html.escape(b["post_overlay"]).replace(chr(10), "<br>")}</div>'
        cards.append(f'''
<article class="card">
  <div class="frame" style="background-color:{bg};color:{ink}">
    <div class="tc">{t:0.1f}–{t + s["dur"]:0.1f}s</div>
    {ov}
    <div class="scene">{html.escape(s["scene"])}</div>
    {head}
    <div class="tape"></div>
  </div>
  <div class="meta">
    <div class="row"><b>Beat {b["id"]}{s["id"]}</b> · {s["shot_size"]} · <span class="mv">{s["camera_move"]}</span> · {s["dur"]}s</div>
    {'<div class="vo">VO: “' + html.escape(b["narration"]) + '”</div>' if s["id"] == "a" else '<div class="vo dim">VO continues…</div>'}
    <div class="em"><b>Motion:</b> {html.escape(s["element_motion"])}</div>
    <details><summary>Image prompt</summary><p>{html.escape(s["manual_prompt"])}</p></details>
  </div>
</article>''')
        t += s["dur"]

page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Pump Storyboard</title>
<style>
:root{{--bg:#f4efe4;--fg:#1d1d24;--muted:#6b6658;--card:#fffdf7;--line:#ddd4bf}}
@media (prefers-color-scheme:dark){{:root{{--bg:#16150f;--fg:#efe9da;--muted:#a59f8e;--card:#201e17;--line:#3a362b}}}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 -apple-system,system-ui,sans-serif}}
header{{padding:28px 16px 8px;max-width:1240px;margin:auto}}
h1{{font:900 34px/1.05 Georgia,serif;margin:0 0 6px}} header p{{margin:4px 0;color:var(--muted);max-width:820px}}
.chips span{{display:inline-block;border:1px solid var(--line);border-radius:99px;padding:2px 10px;margin:6px 6px 0 0;font-size:13px}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:18px;padding:16px;max-width:1240px;margin:auto}}
.card{{background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden}}
.frame{{aspect-ratio:9/16;position:relative;padding:14px;display:flex;flex-direction:column;justify-content:center;gap:10px;
  background-image:radial-gradient(rgba(0,0,0,.18) 1px,transparent 1.2px);background-size:6px 6px}}
.tc{{position:absolute;top:8px;left:10px;font:600 11px ui-monospace,monospace;opacity:.8}}
.scene{{font:italic 13px/1.35 Georgia,serif;opacity:.92}}
.hl{{align-self:flex-start;background:#f6f1e4;color:#1d1d24;font:900 22px/1 Georgia,serif;padding:8px 10px;transform:rotate(-2deg);
  clip-path:polygon(0 4%,100% 0,98% 100%,2% 94%);box-shadow:2px 3px 0 rgba(0,0,0,.35)}}
.hl.small{{font:600 11px system-ui;transform:none;opacity:.7}}
.ov{{position:absolute;top:30px;left:10px;right:10px;background:#fff;color:#111;font:800 13px/1.25 system-ui;padding:8px;border-radius:4px}}
.tape{{position:absolute;bottom:12px;right:14px;width:46px;height:14px;background:rgba(246,241,228,.55);transform:rotate(12deg)}}
.meta{{padding:10px 12px 12px;font-size:13px}} .row{{margin-bottom:6px}} .mv{{background:#2044D8;color:#fff;border-radius:4px;padding:0 5px}}
.vo{{margin:4px 0}} .dim{{color:var(--muted)}} .em{{color:var(--muted)}} details{{margin-top:6px}} summary{{cursor:pointer;color:#2044D8}}
details p{{font-size:12px;color:var(--muted)}}
</style></head><body>
<header>
<h1>THE PUMP — London, 1854</h1>
<p>IG trial reel · 9:16 · ~{t:0.0f}s · arc <b>timeline</b> · ending <b>quick_cta</b> · made with the vox-director beat map (gate 1: approve this before any image is generated).</p>
<p>Hook overlay (post, crisp text) at 0.5s: <b>“Every doctor blamed the air. Except one.”</b> Frames are placeholders: colour = beat background, italic = scene, label = baked headline.</p>
<div class="chips"><span>theme bake-off: {" · ".join(BAKEOFF)}</span><span>VO: ElevenLabs Verity</span><span>{len(cards)} shots / {len(doc["beats"])} beats</span></div>
</header>
<main class="grid">{"".join(cards)}</main></body></html>'''
with open(os.path.join(OUT, "storyboard.html"), "w") as f:
    f.write(page)
print("ok", len(cards), "shots", round(t, 1), "s")
