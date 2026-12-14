"""The Pump (London, 1854): collage layers for HyperFrames.
Same art as gen_sb.py (storyboard approved 19 Nov 2026), but every collage element is its own <g id="bN-name">,
text sits inside the Reels safe zone (x 15-240 u, y 45-400 u; 1 u = 4 px), and the camera is one SVG group (bN-cam).
Writes hf/compositions/b01..b10.html, hf/compositions/endcard.html and hf/index.html.
Usage: python3 -I gen_layers.py <the-pump-1854 dir>"""
import sys, os, json, html, math, random, runpy

_pm = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), "pump_motion.py"))
motion_js, OUTER = _pm["motion_js"], _pm["OUTER"]
P = sys.argv[1]
HF = os.path.join(P, "hf")
doc = json.load(open(os.path.join(P, "beats.json")))
TIMING = json.load(open(os.path.join(HF, "timing.json")))  # beat lengths fitted to the voiceover (tools/pick_vo.py)

CREAM, INK, RED, PAPER2 = "#efe6cf", "#1b1a17", "#b3261e", "#d9cfb3"
BG = {1: "#3d4a24", 2: "#26262a", 3: "#7c8f4e", 4: "#e3d3ad", 5: "#6e1c1c",
      6: "#c98a2b", 7: "#4a5d78", 8: "#5b4632", 9: "#b9583a", 10: "#2044D8"}
SERIF, SANS = "PumpSerif", "PumpSans"

DEFNAMES = ["cut", "torn", "dots", "dotsL", "brick", "news", "doc", "pump", "pumpbody", "pumphandle",
            "coffin", "barrel", "tankard", "bact", "micro"]
DEFS = f'''<defs>
 <filter id="cut" x="-10%" y="-10%" width="120%" height="120%">
  <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="3" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feDropShadow in="d" dx="1.6" dy="2.2" stdDeviation="1.1" flood-color="#000" flood-opacity=".45"/>
 </filter>
 <filter id="torn" x="-10%" y="-10%" width="120%" height="120%">
  <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="3" seed="7" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feDropShadow in="d" dx="1.5" dy="2.5" stdDeviation="1.2" flood-color="#000" flood-opacity=".5"/>
 </filter>
 <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="#000" opacity=".22"/></pattern>
 <pattern id="dotsL" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="#fff" opacity=".18"/></pattern>
 <pattern id="brick" width="16" height="8" patternUnits="userSpaceOnUse"><rect width="16" height="8" fill="#8a4b32"/>
  <path d="M0 .5H16M0 4.5H16M4 0V4M12 4V8" stroke="#3b2418" stroke-width="1"/></pattern>
 <pattern id="news" width="40" height="8" patternUnits="userSpaceOnUse"><rect width="40" height="8" fill="{PAPER2}"/>
  <rect x="2" y="2" width="36" height="1.4" fill="#555"/><rect x="2" y="5" width="28" height="1.4" fill="#555"/></pattern>
 <g id="doc"><path d="M-17 24 Q0 17 17 24 L22 78 L-22 78Z" fill="{INK}"/><circle cx="0" cy="12" r="8" fill="#d8b994"/>
  <rect x="-9" y="-16" width="18" height="18" fill="{INK}"/><rect x="-14" y="1" width="28" height="3.5" fill="{INK}"/></g>
 <g id="pumpbody"><rect x="-10" y="0" width="20" height="92" rx="3" fill="#2b2d31"/><rect x="-14" y="-10" width="28" height="12" rx="3" fill="#2b2d31"/>
  <circle cx="0" cy="-12" r="6" fill="#2b2d31"/><path d="M10 34 h22 v8 h-10 v6 h-12z" fill="#2b2d31"/>
  <rect x="-16" y="90" width="32" height="10" fill="#2b2d31"/><rect x="-6" y="10" width="3" height="70" fill="#4a4d55"/></g>
 <g id="pumphandle"><path d="M-12 18 Q-40 0 -46 -30" stroke="#2b2d31" stroke-width="5" fill="none" stroke-linecap="round"/></g>
 <g id="pump"><use href="#pumpbody"/><use href="#pumphandle"/></g>
 <g id="coffin"><path d="M0 -26 L10 -18 L8 26 L-8 26 L-10 -18Z" fill="#7a5233" stroke="#3b2418" stroke-width="1.2"/>
  <path d="M0 -12V8M-5 -4H5" stroke="#3b2418" stroke-width="1.5"/></g>
 <g id="barrel"><ellipse cx="0" cy="0" rx="18" ry="24" fill="#8a5a2b"/><path d="M-17 -10H17M-17 10H17" stroke="#3b2418" stroke-width="3"/>
  <ellipse cx="0" cy="-22" rx="12" ry="3" fill="#6e4521"/></g>
 <g id="tankard"><rect x="-12" y="-14" width="24" height="30" rx="3" fill="#b8b2a3"/><path d="M12 -8 q12 0 12 10 q0 10 -12 10" stroke="#b8b2a3" stroke-width="4" fill="none"/>
  <rect x="-10" y="-8" width="20" height="22" fill="#c98a2b" opacity=".9"/>
  <circle cx="-7" cy="-16" r="6" fill="#fffbef"/><circle cx="2" cy="-18" r="7" fill="#fffbef"/><circle cx="9" cy="-15" r="5" fill="#fffbef"/></g>
 <g id="bact"><path d="M0 0 C 14 -10, 26 4, 18 16 C 12 24, 2 20, 4 12 C 6 6, 14 8, 12 13" fill="none" stroke="#7fae3a" stroke-width="5" stroke-linecap="round"/>
  <path d="M18 16 q10 8 22 4" stroke="#7fae3a" stroke-width="2" fill="none"/></g>
 <g id="micro"><rect x="-6" y="-60" width="12" height="40" rx="2" fill="#b98a3b" transform="rotate(-18)"/>
  <rect x="-14" y="-20" width="28" height="6" fill="#8a6427"/><path d="M-4 -14 Q-26 20 4 40" stroke="#b98a3b" stroke-width="9" fill="none"/>
  <rect x="-26" y="40" width="52" height="8" rx="2" fill="#6e4f1f"/><circle cx="-12" cy="-74" r="5" fill="#2b2d31"/></g>
</defs>'''


def L(name, inner):
    """One animatable collage layer. '@' becomes the beat prefix (b1-, b2-, ...)."""
    return f'<g id="@{name}">{inner}</g>'


def banner(text, y=56, rot=-3, size=30):
    w = min(len(text) * size * 0.68 + 26, 214)
    return (L("banner", f'<g transform="translate(22 {y}) rotate({rot})">'
                        f'<rect width="{w:.0f}" height="{size + 18}" fill="{CREAM}" filter="url(#torn)"/>'
                        f'<text x="13" y="{size + 6}" textLength="{w - 26:.0f}" lengthAdjust="spacingAndGlyphs" font-family="{SERIF}" '
                        f'font-weight="700" font-size="{size}" fill="{INK}">{html.escape(text)}</text></g>')
            + L("seal", f'<circle cx="22" cy="{y + 2}" r="10" fill="{RED}" filter="url(#cut)"/>'))


def scrap(x, y, w, h, rot, fill=PAPER2):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" transform="rotate({rot} {x} {y})" filter="url(#torn)"/>'


def tape(x, y, rot=-20):
    return f'<rect x="{x}" y="{y}" width="34" height="11" fill="#f3ecd2" opacity=".75" transform="rotate({rot} {x} {y})"/>'


def fit(text, size, room):
    est = len(text) * size * 0.62
    return f' textLength="{room}" lengthAdjust="spacingAndGlyphs"' if est > room else ''


def label(x, y, w, h, rot, text, size, color=INK, fill=CREAM, family=SERIF, weight=700):
    """A paper strip with text fitted inside it (text can never run off its paper)."""
    return (f'<g transform="translate({x} {y}) rotate({rot})"><rect width="{w}" height="{h}" fill="{fill}" filter="url(#torn)"/>'
            f'<text x="{w / 2}" y="{h / 2 + size * .36:.1f}" text-anchor="middle"{fit(text, size, w - 12)} '
            f'font-family="{family}" font-weight="{weight}" font-size="{size}" fill="{color}">{html.escape(text)}</text></g>')


def map_sheet(x, y, w, h, bars=True, circle=False, rot=-4):
    streets = ''.join(f'<path d="M{x} {y + h * f} H{x + w}" stroke="#9c9076" stroke-width="2"/>' for f in (.25, .5, .75))
    streets += ''.join(f'<path d="M{x + w * f} {y} V{y + h}" stroke="#9c9076" stroke-width="2"/>' for f in (.3, .62))
    b = ''
    if bars:
        r = random.Random(4)
        for i in range(26):
            bx = x + w * .62 + r.uniform(-w * .28, w * .28); by = y + h * .5 + r.uniform(-h * .3, h * .3)
            hh = max(2, 16 - abs(bx - (x + w * .62)) * .35)
            b += L(f"bar{i + 1}", f'<rect x="{bx:.1f}" y="{by - hh:.1f}" width="3" height="{hh:.1f}" fill="{INK}"/>')
    c = L("mapring", f'<circle cx="{x + w * .62}" cy="{y + h * .5}" r="13" fill="none" stroke="{RED}" stroke-width="3"/>') if circle else ''
    return (f'<g transform="rotate({rot} {x + w / 2} {y + h / 2})" filter="url(#cut)"><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f2ead2"/>'
            f'{streets}{b}{c}</g>')


def shift(dy, inner):
    return f'<g transform="translate(0 {dy})">{inner}</g>'


def rename(inner, pre):  # second copy of a layer set inside one beat (e.g. 3b reuses the beat-1 doctors)
    return inner.replace('id="@', f'id="@{pre}')


# ---------------- scenes (A = shot a layers, B = shot b layers if b is not a cut-in, SCR = screen-space b extras) ----------------
FOG = ''.join(L(f"fog{i + 1}", f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#9fb86a" opacity=".55" filter="url(#torn)"/>')
              for i, (x, y, rx, ry) in enumerate([(60, 250, 70, 22), (190, 225, 80, 20), (120, 300, 110, 18), (220, 290, 50, 16)]))
DOCS1 = ''.join(L(f"doc{i + 1}", f'<g transform="translate({x} 250) scale(1.05)" filter="url(#cut)"><use href="#doc"/></g>'
                  + L(f"kerch{i + 1}", f'<g transform="translate({x} 250) scale(1.05)" filter="url(#cut)"><circle cx="0" cy="17" r="5" fill="#fff"/></g>'))
                for i, x in enumerate((42, 92, 142)))
S1 = (FOG + DOCS1
      + L("snow", '<g transform="translate(215 240) scale(1.25)" filter="url(#cut)"><use href="#doc"/></g>')
      + L("snowmap", map_sheet(182, 262, 50, 38, bars=False, circle=True, rot=8))
      + L("lamp", '<g filter="url(#cut)"><rect x="24" y="206" width="4" height="44" fill="#2b2d31"/></g>')
      + L("flame", '<g filter="url(#cut)"><path d="M14 206 h24 l-4 -16 h-16z" fill="#e8b04a"/></g>')
      + L("news1", scrap(96, 204, 70, 18, 6, "url(#news)")) + L("tape1", tape(96, 200)))

# beat 2
houses = ''
for i, x in enumerate(range(8, 270, 52)):
    h = 150 + (i % 3) * 22
    win = ''.join(L(f"win{i + 1}{r}{c}" + ("L" if (i + r + c) % 3 == 0 else ""),
                    f'<rect x="{x + 8 + c * 16}" y="{330 - h + 30 + r * 34}" width="10" height="16" fill="{"#e8b04a" if (i + r + c) % 3 == 0 else "#111"}"/>')
                  for r in range(3) for c in range(2))
    houses += L(f"house{i + 1}", f'<g filter="url(#cut)"><rect x="{x}" y="{330 - h}" width="48" height="{h}" fill="#4b3f36"/>'
                                 f'<path d="M{x - 3} {330 - h} l27 -20 l27 20z" fill="#3a302a"/></g>{win}')
S2 = (houses + L("street", '<rect x="-60" y="330" width="390" height="210" fill="#1d1d20"/>')
      + L("cart", '<g filter="url(#cut)"><rect x="40" y="356" width="120" height="14" fill="#6e4521"/></g>'
                  + L("wheel1", '<circle cx="60" cy="378" r="12" fill="#2b2d31" filter="url(#cut)"/>')
                  + L("wheel2", '<circle cx="140" cy="378" r="12" fill="#2b2d31" filter="url(#cut)"/>')
                  + ''.join(L(f"coffin{k + 1}", f'<g transform="translate({x} {y}) rotate(90)" filter="url(#cut)"><use href="#coffin"/></g>')
                            for k, (x, y) in enumerate([(70, 344), (110, 344), (90, 326)])))
      + L("cal", label(146, 118, 90, 24, 5, "AUG–SEPT 1854", 11)))
tally = ''.join(L(f"tally{i + 1}", f'<path d="M{50 + (i % 10) * 17} {200 + (i // 10) * 46} l4 34" stroke="{INK}" stroke-width="4"/>') for i in range(40))
S2B = (L("ledger", f'<g filter="url(#torn)"><rect x="30" y="160" width="210" height="220" fill="#efe6cf" transform="rotate(-3 135 270)"/></g>')
       + f'<g transform="rotate(-3 135 270)">{tally}</g>'
       + L("days", label(56, 66, 154, 66, 4, "10 DAYS", 40, color=CREAM, fill=RED, weight=700)))

# beat 3 (A shifted up 34 u so the banner sits below the doctors; B = cut-in on the beat-1 doctor's kerchief)
skull = (L("skull", '<g filter="url(#torn)"><ellipse cx="135" cy="150" rx="95" ry="70" fill="#b8cf86"/><ellipse cx="70" cy="180" rx="45" ry="30" fill="#b8cf86"/>'
                    '<ellipse cx="200" cy="178" rx="50" ry="32" fill="#b8cf86"/></g>'
                    + L("eyes", '<ellipse cx="105" cy="145" rx="18" ry="22" fill="#2f3a1a"/><ellipse cx="165" cy="145" rx="18" ry="22" fill="#2f3a1a"/>'
                                '<path d="M135 165 l-8 18 h16z" fill="#2f3a1a"/><path d="M110 200 h50" stroke="#2f3a1a" stroke-width="5" stroke-dasharray="6 4"/>')))
S3 = shift(-10, skull + ''.join(
    L(f"doc{i + 1}", f'<g transform="translate({x} 285) scale(1.1)" filter="url(#cut)"><use href="#doc"/></g>'
      + L(f"arm{i + 1}", f'<g transform="translate({x} 285) scale(1.1)" filter="url(#cut)"><path d="M14 30 L32 -6" stroke="{INK}" stroke-width="7" stroke-linecap="round"/></g>'))
    for i, x in enumerate((55, 135, 210)))
    + L("miasma", label(146, 238, 92, 24, -6, "MIASMA", 16, color=RED)))
S3B = rename(FOG + DOCS1, "z")

# beat 4 (shifted up 20 u)
S4 = shift(10, L("map", map_sheet(30, 190, 210, 150, bars=True, rot=-3))
           + L("snow", '<g transform="translate(70 120) scale(1.1)" filter="url(#cut)"><use href="#doc"/></g>')
           + L("candle", '<g filter="url(#cut)"><rect x="190" y="110" width="12" height="40" fill="#f2ead2"/></g>')
           + L("flame", '<g filter="url(#cut)"><path d="M196 96 q6 8 0 14 q-6 -6 0 -14z" fill="#e8b04a"/></g>')
           + L("bottle", '<g filter="url(#cut)"><rect x="214" y="122" width="18" height="28" rx="3" fill="#6b8f8a"/><rect x="219" y="112" width="8" height="10" fill="#4a6662"/></g>')
           + L("quill", f'<path d="M110 150 L150 230" stroke="{INK}" stroke-width="3"/><path d="M104 140 q-6 -20 10 -26 q-2 18 -10 26z" fill="#f2ead2"/>')
           + L("chloro", label(178, 158, 56, 14, 4, "CHLOROFORM", 7.5)))
SCR4 = L("tape2", tape(30, 60, -12)) + L("tape3", tape(196, 420, 18))

# beat 5
ticks = ''
for i in range(15):
    a = i * 0.42; px, py = 135 + 105 * math.cos(a), 265 + 105 * math.sin(a)
    ticks += L(f"tick{i + 1}", f'<rect x="{px - 2:.0f}" y="{py - 9:.0f}" width="4" height="14" fill="{INK}" transform="rotate({a * 57.3 + 90:.0f} {px:.0f} {py:.0f})"/>')
rings = ''.join(L(f"ring{k + 1}", f'<circle cx="135" cy="265" r="{r}" fill="none" stroke="{CREAM}" stroke-width="2" stroke-dasharray="4 6" opacity=".7"/>')
                for k, r in enumerate((60, 95, 130)))
S5 = (rings + ticks
      + L("pumpcast", '<g transform="translate(135 190) scale(1.35)" filter="url(#cut)"><use href="#pumpbody"/></g>'
                  + L("handle", '<g transform="translate(135 190) scale(1.35)" filter="url(#cut)"><use href="#pumphandle"/></g>'))
      + L("drop", '<path d="M181 254 q3 10 0 14 q-3 -4 0 -14z" fill="#8fc3e8"/>'))
SCR5 = L("sign", f'<g transform="translate(40 330) rotate(-4)"><rect width="190" height="46" fill="{CREAM}" filter="url(#torn)"/>'
                 f'<rect x="5" y="5" width="180" height="36" fill="none" stroke="{INK}" stroke-width="2"/>'
                 f'<text x="95" y="31" text-anchor="middle" textLength="160" lengthAdjust="spacingAndGlyphs" font-family="{SERIF}" font-weight="700" font-size="20" fill="{INK}">BROAD STREET</text></g>')

# beat 6 (shifted up 40 u)
S6 = shift(0, ''.join(L(f"barrel{k + 1}", f'<g transform="translate({x} {y}) scale(1.2)" filter="url(#cut)"><use href="#barrel"/></g>')
                        for k, (x, y) in enumerate([(40, 330), (82, 330), (61, 286), (230, 330)]))
           + ''.join(L(f"brewer{k + 1}", f'<g transform="translate({x} 215) scale(1.05)" filter="url(#cut)"><path d="M-17 24 Q0 17 17 24 L22 78 L-22 78Z" fill="#5a3a1c"/>'
                                         f'<circle cx="0" cy="12" r="8" fill="#d8b994"/><rect x="-11" y="2" width="22" height="5" fill="#3b2418"/></g>'
                     + L(f"tank{k + 1}", f'<g transform="translate({x + 18.9:.1f} 215) scale(.63)" filter="url(#cut)"><use href="#tankard"/></g>'))
                     for k, x in enumerate((120, 175)))
           + L("cup", '<g filter="url(#cut)"><rect x="196" y="120" width="24" height="30" fill="#cfd8d6" opacity=".9"/></g>')
           + L("cross", f'<path d="M190 115 L226 155 M226 115 L190 155" stroke="{RED}" stroke-width="5"/>'))
S6B = (L("bigtank", '<g transform="translate(95 260) scale(3)" filter="url(#cut)"><use href="#tankard"/></g>')
       + L("glass", '<g filter="url(#cut)"><rect x="170" y="215" width="60" height="90" rx="4" fill="#cfd8d6" opacity=".95"/><rect x="176" y="240" width="48" height="60" fill="#9aa58a"/></g>')
       + ''.join(L(f"foam{k + 1}", f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fffbef" filter="url(#cut)"/>') for k, (x, y, r) in enumerate([(66, 216, 9), (92, 208, 11), (120, 216, 8)]))
       + L("drip", '<rect x="62" y="218" width="9" height="34" rx="4" fill="#fffbef"/>')
       + L("xglass", f'<path d="M160 205 L236 315 M236 205 L160 315" stroke="{RED}" stroke-width="9" stroke-linecap="round"/>'))

# beat 7
S7 = (L("table", '<g filter="url(#cut)"><rect x="20" y="300" width="230" height="22" fill="#3a2a1d"/><rect x="34" y="322" width="8" height="70" fill="#3a2a1d"/><rect x="228" y="322" width="8" height="70" fill="#3a2a1d"/></g>')
      + ''.join(L(f"council{k + 1}", f'<g transform="translate({x} 232) scale(.95)" filter="url(#cut)"><use href="#doc"/></g>') for k, x in enumerate((55, 100, 170, 215)))
      + L("map", map_sheet(110, 270, 60, 34, bars=True, circle=True, rot=3))
      + L("handle", '<g transform="translate(190 150) rotate(-30)" filter="url(#cut)"><path d="M0 0 Q-34 -22 -44 -60" stroke="#2b2d31" stroke-width="9" fill="none" stroke-linecap="round"/></g>')
      + L("swoosh", f'<path d="M196 172 q20 -14 36 -6" stroke="{CREAM}" stroke-width="2" stroke-dasharray="3 4" fill="none"/>'))
S7B = (L("pumpb", '<g transform="translate(110 150) scale(1.9)" filter="url(#cut)"><use href="#pumpbody"/></g>')
       + L("socket", '<g transform="translate(110 150) scale(1.9)"><circle cx="-12" cy="18" r="4" fill="#111" stroke="#666"/></g>')
       + L("notice", f'<g transform="translate(140 250) rotate(5)"><rect width="100" height="120" fill="{CREAM}" filter="url(#torn)"/>'
                     f'<text x="10" y="30" textLength="80" lengthAdjust="spacingAndGlyphs" font-family="{SERIF}" font-weight="700" font-size="15" fill="{INK}">BY ORDER</text>'
                     f'<text x="10" y="54" font-family="{SERIF}" font-weight="700" font-size="12" fill="{INK}">8 SEPT 1854</text>'
                     + ''.join(f'<rect x="10" y="{66 + i * 9}" width="{80 - i * 9}" height="3" fill="#777"/>' for i in range(5)) + '</g>')
       + L("lastdrop", '<path d="M137 226 q3 10 0 14 q-3 -4 0 -14z" fill="#8fc3e8"/>'))

# beat 8 (shifted up 24 u)
S8 = shift(0, L("soil", '<rect x="-60" y="150" width="390" height="390" fill="#3b2c1f"/><rect x="-60" y="150" width="390" height="14" fill="#2a8a3a" opacity=".6"/>')
           + L("pit", '<g filter="url(#cut)"><rect x="24" y="250" width="90" height="120" fill="url(#brick)"/><rect x="36" y="262" width="66" height="96" fill="#2a2015"/></g>')
           + L("well", '<g filter="url(#cut)"><rect x="170" y="200" width="44" height="200" fill="url(#brick)"/><rect x="180" y="200" width="24" height="200" fill="#1f3a52"/></g>')
           + L("seep", '<path d="M102 320 C130 330, 150 300, 180 330" stroke="#7a6a2a" stroke-width="4" stroke-dasharray="5 5" fill="none"/>')
           + L("line", f'<path d="M100 112 H250" stroke="{CREAM}" stroke-width="1.5"/>')
           + ''.join(L(f"nappy{k + 1}", f'<g filter="url(#cut)"><path d="M{x} 112 l14 0 l-2 26 l-10 0z" fill="#fffbef"/></g>') for k, x in enumerate((112, 152, 192, 228)))
           + L("basin", '<g filter="url(#cut)"><ellipse cx="55" cy="142" rx="34" ry="10" fill="#8a7a60"/></g>')
           + ''.join(L(f"trickle{k + 1}", f'<path d="M{x} {y} q3 8 0 11 q-3 -3 0 -11z" fill="#1a140c"/>') for k, (x, y) in enumerate([(128, 322), (148, 312), (166, 322)])))

# beat 9 (shifted up 30 u)
roofs = ''.join(L(f"roof{k + 1}", f'<g filter="url(#cut)"><rect x="{x}" y="{h}" width="44" height="{540 - h}" fill="#9a4630"/><path d="M{x - 4} {h} l26 -14 l26 14z" fill="#7a3322"/></g>')
                for k, (x, h) in enumerate([(-46, 135), (0, 150), (46, 120), (92, 165), (138, 110), (184, 140), (230, 125), (276, 150)]))
S9 = shift(-30, roofs + L("desk", '<rect x="-60" y="250" width="390" height="290" fill="#6b3a24"/>')
           + L("scope", '<g transform="translate(120 300) scale(1.3)" filter="url(#cut)"><use href="#micro"/></g>')
           + ''.join(L(f"bact{k + 1}", f'<g transform="translate({x} {y}) scale({s}) rotate({r})" filter="url(#cut)"><use href="#bact"/></g>')
                     for k, (x, y, s, r) in enumerate([(150, 170, 1.1, 20), (190, 210, .9, -30), (200, 150, .8, 60), (226, 190, 1, 10)])))
S9B = (''.join(L(f"journal{i + 1}", f'<g filter="url(#cut)"><rect x="{50 + i * 3}" y="{330 - i * 16}" width="150" height="15" fill="{["#e3d3ad", "#c9b98f", "#efe6cf"][i % 3]}"/></g>') for i in range(7))
       + L("lens", '<g filter="url(#cut)"><circle cx="150" cy="170" r="55" fill="#dfeee9" opacity=".85" stroke="#b98a3b" stroke-width="8"/><rect x="190" y="210" width="14" height="60" fill="#6e4f1f" transform="rotate(-40 197 240)"/></g>')
       + L("germ", '<g transform="translate(132 160) scale(1.6)"><use href="#bact"/></g>')
       + ''.join(L(f"dust{k + 1}", f'<rect x="{x}" y="{y}" width="{w}" height="5" fill="#e9dcc0" transform="rotate({r} {x} {y})" filter="url(#cut)"/>')
                 for k, (x, y, w, r) in enumerate([(70, 222, 14, -8), (104, 226, 10, 12), (140, 220, 16, 4), (172, 228, 9, -14), (190, 222, 12, 9)])))

# beat 10 (re-stacked for the safe zone: banner top, doctors + VS middle, HTML quiz card y 286-390 u)
SCRUB = "#2fa39a"


def docv(x, name, lab):
    return (L(name, f'<g transform="translate({x} 96) scale(.8)" filter="url(#cut)"><path d="M-26 40 Q0 28 26 40 L32 130 L-32 130Z" fill="{SCRUB}"/>'
                    f'<circle cx="0" cy="18" r="16" fill="#d8b994"/><path d="M-16 12 q16 -18 32 0" fill="{INK}"/></g>')
            + L(f"lab-{name}", label(x - 39, 206, 78, 22, -3, lab, 13, family=SANS, weight=800)))


S10 = (docv(65, "f2", "F2") + docv(205, "reg", "REGISTRAR")
       + L("vs", f'<g filter="url(#cut)"><circle cx="135" cy="150" r="22" fill="{RED}"/></g>'
                 f'<text x="135" y="158" text-anchor="middle" font-family="{SERIF}" font-weight="700" font-size="20" fill="{CREAM}">VS</text>')
       + L("stopwatch", '<g filter="url(#cut)"><circle cx="216" cy="70" r="20" fill="#f2ead2" stroke="#2b2d31" stroke-width="4"/><rect x="212" y="44" width="8" height="6" fill="#2b2d31"/></g>'
                        + L("hand", '<path d="M216 70 L216 56" stroke="#2b2d31" stroke-width="3" stroke-linecap="round"/>'))
       + L("germ", '<g transform="translate(150 98) scale(.7) rotate(-20)" filter="url(#cut)"><use href="#bact"/></g>')
       + banner("YOUR TURN", y=52, size=24, rot=-2))


def cam(cx, cy, s):
    return f"translate(135 240) scale({s:g}) translate({-cx:g} {-cy:g})"


# shot table: camera (start, end) as (cx, cy, scale); A/B sets; things hidden in b; screen extras in b
BEATS = {
    1: dict(A=S1 + banner("LONDON, 1854", y=146), a=((135, 240, 1), (140, 246, 1.08)), b=((200, 282, 3.2), (214, 282, 3.2)), hide=["banner", "seal"]),
    2: dict(A=S2 + banner("500 DEAD", y=56), B=S2B, a=((122, 250, 1.06), (148, 250, 1.06)), b=((135, 240, 1), (135, 240, 1))),
    3: dict(A=S3 + banner("BAD AIR?"), B=S3B, a=((135, 286, 1.08), (135, 238, 1.08)), b=((92, 268, 3.0), (92, 268, 3.3))),
    4: dict(A=S4 + banner("THE MAP"), SCR=SCR4, a=((135, 240, 1.04), (135, 240, 1.04)), b=((148, 275, 3.0), (172, 275, 3.0)),
            hide=["quill", "banner", "seal", "chloro", "snow", "candle", "flame", "bottle"]),
    5: dict(A=S5 + banner("ONE PUMP"), SCR=SCR5, a=((135, 240, 1), (135, 252, 1.12)), b=((128, 200, 2.4), (128, 200, 2.4)),
            hide=[f"ring{k}" for k in (1, 2, 3)] + [f"tick{k}" for k in range(1, 16)] + ["drop", "banner", "seal"]),
    6: dict(A=S6 + banner("THE BREWERY", size=26), B=S6B, a=((122, 236, 1.06), (148, 236, 1.06)), b=((135, 240, 1), (135, 240, 1))),
    7: dict(A=S7 + banner("NO HANDLE"), B=S7B, a=((135, 240, 1), (135, 240, 1)), b=((150, 240, 1), (150, 248, 1.1))),
    8: dict(A=S8 + banner("PATIENT ZERO", size=26), a=((135, 286, 1.08), (135, 238, 1.08)), b=((140, 320, 2.6), (140, 320, 2.6)),
            hide=["banner", "seal"]),
    9: dict(A=S9 + banner("FLORENCE, 1854", size=24), B=S9B, a=((122, 240, 1.06), (148, 240, 1.06)), b=((135, 240, 1.15), (135, 240, 1.0))),
    10: dict(A=S10, a=((135, 240, 1), (135, 240, 1))),
}

FONTS = '''@font-face { font-family: "PumpSerif"; src: local("Georgia Bold"), local("Georgia-Bold"); font-weight: 700; }
    @font-face { font-family: "PumpSans"; src: local("SF Pro Display Heavy"), local("SFProDisplay-Heavy"); font-weight: 800; }
    @font-face { font-family: "PumpSans"; src: local("SF Pro Display Semibold"), local("SFProDisplay-Semibold"); font-weight: 600; }'''

HOOK_CSS = '''#b1-hook { position: absolute; left: 64px; top: 200px; width: 888px; z-index: 5; }
    #b1-hookbox { background: #fff; border-radius: 20px; padding: 34px 38px 36px; box-shadow: 0 10px 0 rgba(0,0,0,.18);
                  font: 800 52px/1.18 "PumpSans"; color: #111; letter-spacing: -0.4px; transform-origin: 30% 0%; }'''
HOOK_HTML = ('<div id="b1-hook" class="clip" data-start="0" data-duration="3.5" data-track-index="1">'
             '<div id="b1-hookbox">Every doctor blamed the air.<br/>Except one.</div></div>')

QUIZ_CSS = '''#b10-quiz { position: absolute; left: 96px; top: 976px; width: 848px; z-index: 5; }
    #b10-card { background: #fff; border-radius: 32px; padding: 38px 40px 40px; box-shadow: 0 12px 0 rgba(0,0,0,.2); }
    #b10-q { font: 800 50px/1.16 "PumpSans"; color: #111; letter-spacing: -0.4px; margin-bottom: 28px; }
    #b10-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .b10-opt { font: 600 40px/1 "PumpSans"; color: #1d2b6b; background: #eef1fb; border: 3px solid #2044D8; border-radius: 14px;
               padding: 20px 18px; white-space: nowrap; }
    .b10-opt b { font-weight: 800; margin-right: 14px; }'''
QUIZ_HTML = ('<div id="b10-quiz" class="clip" data-start="0.5" data-duration="6" data-track-index="1"><div id="b10-card">'
             '<div id="b10-q">Profuse “rice-water”<br/>diarrhoea. Organism?</div><div id="b10-opts">'
             + ''.join(f'<div class="b10-opt" id="b10-opt{k}"><b>{k}</b>{t}</div>'
                       for k, t in zip("ABCD", ["Shigella", "V. cholerae", "E. coli O157", "C. difficile"]))
             + '</div></div></div>')


def prefixed(svg, p):
    for n in DEFNAMES:
        svg = svg.replace(f'id="{n}"', f'id="{p}{n}"').replace(f'#{n}"', f'#{p}{n}"').replace(f'#{n})', f'#{p}{n})')
    return svg.replace('id="@', f'id="{p}')


def composition(n, beat, spec):
    p, cid = f"b{n}-", f"b{n:02d}"
    shots = beat["shots"]
    da = shots[0]["dur"]; dur = sum(s["dur"] for s in shots)
    dots = "dots" if n == 4 else "dotsL"
    B = f'<g id="@B" opacity="0">{spec["B"]}</g>' if "B" in spec else ''
    SCR = f'<g id="@SCR" opacity="0">{spec["SCR"]}</g>' if "SCR" in spec else ''
    svg = (f'<svg id="@svg" viewBox="0 0 270 480" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">{DEFS}'
           f'<rect x="-10" y="-10" width="290" height="500" fill="{BG[n]}"/><rect width="270" height="480" fill="url(#{dots})"/>'
           f'<g id="@cam" transform="{cam(*spec["a"][0])}"><g id="@A">{spec["A"]}</g>{B}</g>{SCR}</svg>')
    svg = prefixed(svg, p)
    q = lambda name: f'"#{p}{name}"'
    (a0, a1) = spec["a"]
    # baselines live outside the timeline (frame 0 and any backward seek land on them)
    js = [f'gsap.set({q("cam")}, {{ attr: {{ transform: "{cam(*a0)}" }} }});', f'gsap.set({q("A")}, {{ opacity: 1 }});']
    if B: js.append(f'gsap.set({q("B")}, {{ opacity: 0 }});')
    if SCR: js.append(f'gsap.set({q("SCR")}, {{ opacity: 0 }});')
    js += ['const tl = gsap.timeline({ paused: true });', 'const once = { immediateRender: false };']
    js.append(f'tl.to({q("cam")}, {{ attr: {{ transform: "{cam(*a1)}" }}, duration: {da}, ease: "sine.inOut" }}, 0);')
    if len(shots) > 1:
        (b0, b1) = spec["b"]
        js.append(f'// shot {n}b: hard cut at {da} s')
        js.append(f'tl.set({q("cam")}, {{ attr: {{ transform: "{cam(*b0)}" }} }}, {da});')
        js.append(f'tl.to({q("cam")}, {{ attr: {{ transform: "{cam(*b1)}" }}, duration: {shots[1]["dur"]}, ease: "sine.inOut" }}, {da});')
        if B:
            js += [f'tl.set({q("A")}, {{ opacity: 0 }}, {da});', f'tl.set({q("B")}, {{ opacity: 1 }}, {da});']
        if SCR: js.append(f'tl.set({q("SCR")}, {{ opacity: 1 }}, {da});')
        for name in spec.get("hide", []):
            js.append(f'tl.set({q(name)}, {{ opacity: 0 }}, {da});')
    js.append(motion_js(p, n))
    nom, new = TIMING[cid]["nominal"], TIMING[cid]["len"]
    js += [f'tl.set({{}}, {{}}, {dur});',
           f'// retimed to the voiceover: {nom:g} s of storyboard motion plays in {new:g} s',
           'const film = gsap.timeline({ paused: true });',
           f'film.add(tl.tweenFromTo(0, {nom}, {{ duration: {new}, ease: "none" }}), 0);']
    if n in OUTER:
        js.append(OUTER[n].replace("@P", p))
    js += [f'film.set({{}}, {{}}, {new});', f'window.__timelines["{cid}"] = film;']
    dur = new
    css = f'#root {{ position: absolute; inset: 0; overflow: hidden; background: {BG[n]}; }}\n    #{p}svg {{ position: absolute; left: 0; top: 0; display: block; }}'
    extra_css, extra_html = '', ''
    if n == 1: extra_css, extra_html = HOOK_CSS, HOOK_HTML
    if n == 10: extra_css, extra_html = QUIZ_CSS, QUIZ_HTML.replace('data-duration="6"', f'data-duration="{dur - 0.5:g}"')
    body = "\n      ".join(js)
    return f'''<template>
  <!-- generated by tools/gen_layers.py: edit the generator, not this file -->
  <style>
    {FONTS}
    {css}
    {extra_css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="1080" data-height="1920">
    {svg}
    {extra_html}
  </div>
  <script>
    (() => {{
      {body}
    }})();
  </script>
</template>
''', dur


ENDCARD = f'''<template>
  <!-- generated by tools/gen_layers.py -->
  <style>
    {FONTS}
    #root {{ position: absolute; inset: 0; overflow: hidden; background: #2044D8; }}
    #end-svg {{ position: absolute; left: 0; top: 0; display: block; }}
    #end-icon {{ position: absolute; left: 390px; top: 520px; width: 300px; height: 300px; border-radius: 68px; overflow: hidden;
                box-shadow: 0 10px 0 rgba(0,0,0,.18); }}
    #end-icon img {{ width: 100%; height: 100%; display: block; }}
    #end-word {{ position: absolute; left: 240px; top: 880px; width: 600px; }}
    #end-tag {{ position: absolute; left: 140px; top: 1040px; width: 800px; text-align: center; font: 800 64px/1 "PumpSans"; color: #1b1a17; letter-spacing: -0.5px; }}
    /* Apple's official "Download on the App Store" badge (black, en-us, unmodified SVG from the Apple marketing toolbox) */
    #end-badge {{ position: absolute; left: 145px; top: 1250px; width: 359px; height: 120px; display: block; }}
    /* Google's official "Get it on Google Play" badge (en, unmodified PNG); its transparent padding (41 px of 646 x 250)
       is clipped so the visible badge is 120 px tall, the same height as the App Store badge, which stays first */
    #end-play {{ position: absolute; left: 532px; top: 1250px; width: 403px; height: 120px; overflow: hidden; }}
    #end-play img {{ position: absolute; left: -29.3px; top: -29.3px; width: 461.4px; height: 178.6px; display: block; }}
  </style>
  <div id="root" data-composition-id="endcard" data-width="1080" data-height="1920">
    {prefixed(f'<svg id="end-svg" viewBox="0 0 270 480" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">{DEFS}<rect width="270" height="480" fill="url(#dotsL)"/>'
               f'<g id="end-paper"><rect x="32" y="112" width="206" height="178" fill="{CREAM}" filter="url(#torn)" transform="rotate(-2 135 200)"/>'
               f'{tape(40, 106, -18)}{tape(200, 102, 16)}</g></svg>', "end-")}
    <div id="end-icon"><img src="assets/brand/appicon.png" alt="MedRoyale app icon" /></div>
    <img id="end-word" src="assets/brand/logo-blue.png" alt="MedRoyale" />
    <div id="end-tag">1v1 UKMLA battles</div>
    <img id="end-badge" src="assets/brand/apple/appstore-badge-black-en-us.svg" alt="Download on the App Store" />
    <div id="end-play"><img src="assets/brand/google/googleplay-badge-en.png" alt="Get it on Google Play" /></div>
  </div>
  <script>
    (() => {{
      const tl = gsap.timeline({{ paused: true }});
      {motion_js("end-", 11, "end")}
      tl.set({{}}, {{}}, 1.5);
      window.__timelines["endcard"] = tl;
    }})();
  </script>
</template>
'''

os.makedirs(os.path.join(HF, "compositions"), exist_ok=True)
hosts, t = [], 0.0
for b in doc["beats"]:
    n = b["id"]
    src, dur = composition(n, b, BEATS[n])
    open(os.path.join(HF, "compositions", f"b{n:02d}.html"), "w").write(src)
    hosts.append((f"b{n:02d}", f"compositions/b{n:02d}.html", t, dur, n))
    t += dur
open(os.path.join(HF, "compositions", "endcard.html"), "w").write(ENDCARD)
hosts.append(("endcard", "compositions/endcard.html", t, 1.5, 11))
TOTAL = t + 1.5

vo_path = os.path.join(HF, "assets", "vo", "vo.json")  # dummy now (tools/gen_vo_dummy.py), Verity picks later
vo = json.load(open(vo_path)) if os.path.exists(vo_path) else {}
VO_NOTE = "DUMMY voiceover (macOS say, Flo UK), for timing only" if any(v.get("dummy") for v in vo.values()) else "voiceover: ElevenLabs Verity"
mix = os.path.exists(os.path.join(HF, "assets", "audio", "mix.wav"))
if mix:
    VO_NOTE = "soundtrack: Verity VO + ducked music (+ SFX), mixed by tools/mix.py to about -16 LUFS"
vo_html = f'      <audio id="mix" class="clip" src="assets/audio/mix.wav" data-start="0" data-duration="{TOTAL:g}" data-track-index="20" data-volume="1"></audio>' if mix else "\n".join(
    f'      <audio id="vo-{k}" class="clip" src="{v["src"]}" data-start="{v["start"]:g}" data-duration="{v["dur"]:g}" '
    f'data-track-index="{20 + i}" data-volume="1"></audio>' for i, (k, v) in enumerate(sorted(vo.items())))
if os.path.exists(os.path.join(HF, "compositions", "captions.html")):
    hosts.append(("captions", "compositions/captions.html", 0, TOTAL, 12))
host_html = "\n".join(
    f'      <div id="{i}" data-composition-id="{i}" data-composition-src="{s}" data-start="{st:g}" data-duration="{d:g}" '
    f'data-track-index="{k}" data-track-kind="{"captions" if i == "captions" else "graphics"}" data-width="1080" data-height="1920"{' style="z-index: 60"' if i == "captions" else ""}></div>' for i, s, st, d, k in hosts)
INDEX = f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1080px; height: 1920px; overflow: hidden; background: #1b1a17; }}
      #root {{ position: relative; width: 1080px; height: 1920px; }}
      /* paper grain over everything, fixed to the screen (not zoomed by the cut-ins) */
      #grain {{ position: absolute; inset: 0; z-index: 50; pointer-events: none; }}
    </style>
  </head>
  <body>
    <!-- The Pump (London, 1854). Generated by ../tools/gen_layers.py. 10 beats + end card, {TOTAL:g} s. See SPEC.md. -->
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL:g}" data-width="1080" data-height="1920">
{host_html}
      <!-- {VO_NOTE} -->
{vo_html}
      <svg id="grain" viewBox="0 0 270 480" width="1080" height="1920" xmlns="http://www.w3.org/2000/svg">
        <filter id="grainf"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="2"/>
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0"/></filter>
        <rect width="270" height="480" filter="url(#grainf)" opacity=".9"/>
      </svg>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
'''
open(os.path.join(HF, "index.html"), "w").write(INDEX)
print("ok", len(hosts), "scenes", TOTAL, "s")
