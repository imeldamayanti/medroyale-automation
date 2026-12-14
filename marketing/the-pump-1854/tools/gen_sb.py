"""Storyboard v2 for The Pump: hand-built SVG paper-collage frames (no AI images needed).
Usage: python3 -I gen_sb.py <project dir with beats.json>"""
import sys, os, json, html, math, random

P = sys.argv[1]
doc = json.load(open(os.path.join(P, "beats.json")))

CREAM, INK, RED, PAPER2 = "#efe6cf", "#1b1a17", "#b3261e", "#d9cfb3"
BG = {1: "#3d4a24", 2: "#26262a", 3: "#7c8f4e", 4: "#e3d3ad", 5: "#6e1c1c",
      6: "#c98a2b", 7: "#4a5d78", 8: "#5b4632", 9: "#b9583a", 10: "#2044D8"}

DEFS = f'''
<defs>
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
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="2"/>
  <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .22 0"/></filter>
 <pattern id="dots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="#000" opacity=".22"/></pattern>
 <pattern id="dotsL" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1.1" fill="#fff" opacity=".18"/></pattern>
 <pattern id="brick" width="16" height="8" patternUnits="userSpaceOnUse"><rect width="16" height="8" fill="#8a4b32"/>
  <path d="M0 .5H16M0 4.5H16M4 0V4M12 4V8" stroke="#3b2418" stroke-width="1"/></pattern>
 <pattern id="news" width="40" height="8" patternUnits="userSpaceOnUse"><rect width="40" height="8" fill="{PAPER2}"/>
  <rect x="2" y="2" width="36" height="1.4" fill="#555"/><rect x="2" y="5" width="28" height="1.4" fill="#555"/></pattern>
 <g id="doc"><path d="M-17 24 Q0 17 17 24 L22 78 L-22 78Z" fill="{INK}"/><circle cx="0" cy="12" r="8" fill="#d8b994"/>
  <rect x="-9" y="-16" width="18" height="18" fill="{INK}"/><rect x="-14" y="1" width="28" height="3.5" fill="{INK}"/></g>
 <g id="pump"><rect x="-10" y="0" width="20" height="92" rx="3" fill="#2b2d31"/><rect x="-14" y="-10" width="28" height="12" rx="3" fill="#2b2d31"/>
  <circle cx="0" cy="-12" r="6" fill="#2b2d31"/><path d="M10 34 h22 v8 h-10 v6 h-12z" fill="#2b2d31"/>
  <path d="M-12 18 Q-40 0 -46 -30" stroke="#2b2d31" stroke-width="5" fill="none" stroke-linecap="round"/>
  <rect x="-16" y="90" width="32" height="10" fill="#2b2d31"/><rect x="-6" y="10" width="3" height="70" fill="#4a4d55"/></g>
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


def frame(inner, bg, light=False):
    dots = "dots" if light else "dotsL"
    return (f'<svg viewBox="0 0 270 480" xmlns="http://www.w3.org/2000/svg">{DEFS}'
            f'<rect width="270" height="480" fill="{bg}"/><rect width="270" height="480" fill="url(#{dots})"/>'
            f'{inner}<rect width="270" height="480" filter="url(#grain)" opacity=".9"/></svg>')


def banner(text, y=372, rot=-3, size=30):
    w = min(len(text) * size * 0.68 + 26, 226)
    return (f'<g transform="translate(22 {y}) rotate({rot})" filter="url(#torn)">'
            f'<rect width="{w:.0f}" height="{size + 18}" fill="{CREAM}"/>'
            f'<text x="13" y="{size + 6}" textLength="{w - 26:.0f}" lengthAdjust="spacingAndGlyphs" font-family="Georgia,serif" font-weight="900" font-size="{size}" fill="{INK}">{html.escape(text)}</text></g>'
            f'<circle cx="22" cy="{y + 2}" r="10" fill="{RED}" filter="url(#cut)"/>')


HOOK = ('<g><rect x="16" y="40" width="238" height="58" rx="5" fill="#fff"/>'
        '<text x="28" y="64" font-family="-apple-system,Helvetica,sans-serif" font-weight="800" font-size="15.5" fill="#111">Every doctor blamed the air.</text>'
        '<text x="28" y="86" font-family="-apple-system,Helvetica,sans-serif" font-weight="800" font-size="15.5" fill="#111">Except one.</text></g>')


def scrap(x, y, w, h, rot, fill=PAPER2):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" transform="rotate({rot} {x} {y})" filter="url(#torn)"/>'


def tape(x, y, rot=-20):
    return f'<rect x="{x}" y="{y}" width="34" height="11" fill="#f3ecd2" opacity=".75" transform="rotate({rot} {x} {y})"/>'


def zoom(inner, s, cx, cy):  # camera cut-in: scale the scene around (cx, cy)
    return f'<g transform="translate(135 240) scale({s}) translate({-cx} {-cy})">{inner}</g>'


FOG = ''.join(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#9fb86a" opacity=".55" filter="url(#torn)"/>'
              for x, y, rx, ry in [(60, 250, 70, 22), (190, 225, 80, 20), (120, 300, 110, 18), (220, 290, 50, 16)])


def map_sheet(x, y, w, h, bars=True, circle=False, rot=-4):
    streets = ''.join(f'<path d="M{x} {y + h * f} H{x + w}" stroke="#9c9076" stroke-width="2"/>' for f in (.25, .5, .75))
    streets += ''.join(f'<path d="M{x + w * f} {y} V{y + h}" stroke="#9c9076" stroke-width="2"/>' for f in (.3, .62))
    b = ''
    if bars:
        r = random.Random(4)
        for _ in range(26):
            bx = x + w * .62 + r.uniform(-w * .28, w * .28); by = y + h * .5 + r.uniform(-h * .3, h * .3)
            hh = max(2, 16 - abs(bx - (x + w * .62)) * .35)
            b += f'<rect x="{bx:.1f}" y="{by - hh:.1f}" width="3" height="{hh:.1f}" fill="{INK}"/>'
    c = f'<circle cx="{x + w * .62}" cy="{y + h * .5}" r="13" fill="none" stroke="{RED}" stroke-width="3"/>' if circle else ''
    return (f'<g transform="rotate({rot} {x + w / 2} {y + h / 2})" filter="url(#cut)"><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#f2ead2"/>'
            f'{streets}{b}{c}</g>')


S = {}
# ---- 1: London, doctors in fog, one man with map ----
s1 = (FOG + ''.join(f'<g transform="translate({x} 250) scale(1.05)" filter="url(#cut)"><use href="#doc"/><circle cx="0" cy="17" r="5" fill="#fff"/></g>' for x in (42, 92, 142))
      + '<g transform="translate(215 240) scale(1.25)" filter="url(#cut)"><use href="#doc"/></g>'
      + map_sheet(182, 262, 50, 38, bars=False, circle=True, rot=8)
      + '<g filter="url(#cut)"><rect x="24" y="130" width="4" height="120" fill="#2b2d31"/><path d="M14 130 h24 l-4 -16 h-16z" fill="#e8b04a"/></g>'
      + scrap(160, 130, 70, 18, 6, "url(#news)") + tape(160, 126))
S["1a"] = HOOK + s1 + banner("LONDON, 1854")
S["1b"] = zoom(s1, 3.2, 207, 282)
# ---- 2: Soho at night, coffins ----
houses = ''
for i, x in enumerate(range(8, 270, 52)):
    h = 150 + (i % 3) * 22
    win = ''.join(f'<rect x="{x + 8 + c * 16}" y="{330 - h + 30 + r * 34}" width="10" height="16" fill="{"#e8b04a" if (i + r + c) % 3 == 0 else "#111"}"/>'
                  for r in range(3) for c in range(2))
    houses += f'<g filter="url(#cut)"><rect x="{x}" y="{330 - h}" width="48" height="{h}" fill="#4b3f36"/><path d="M{x - 3} {330 - h} l27 -20 l27 20z" fill="#3a302a"/>{win}</g>'
s2 = (houses + '<rect y="330" width="270" height="150" fill="#1d1d20"/>'
      + '<g filter="url(#cut)"><rect x="40" y="356" width="120" height="14" fill="#6e4521"/><circle cx="60" cy="378" r="12" fill="#2b2d31"/><circle cx="140" cy="378" r="12" fill="#2b2d31"/></g>'
      + ''.join(f'<g transform="translate({x} {y}) rotate(90)" filter="url(#cut)"><use href="#coffin"/></g>' for x, y in [(70, 344), (110, 344), (90, 326)])
      + scrap(150, 60, 92, 26, 5) + f'<text x="160" y="80" transform="rotate(5 150 60)" font-family="Georgia" font-weight="700" font-size="11" fill="{INK}">AUG–SEPT 1854</text>')
S["2a"] = s2 + banner("500 DEAD", y=410)
tally = ''.join(f'<path d="M{50 + (i % 10) * 17} {200 + (i // 10) * 46} l4 34" stroke="{INK}" stroke-width="4"/>' for i in range(40))
S["2b"] = (f'<g filter="url(#torn)"><rect x="30" y="160" width="210" height="220" fill="#efe6cf" transform="rotate(-3 135 270)"/></g>'
           + f'<g transform="rotate(-3 135 270)">{tally}</g>'
           + f'<g filter="url(#torn)"><rect x="60" y="62" width="150" height="70" fill="{RED}" transform="rotate(4 60 62)"/></g>'
           + f'<text x="72" y="116" transform="rotate(4 60 62)" font-family="Georgia" font-weight="900" font-size="40" fill="{CREAM}">10 DAYS</text>')
# ---- 3: miasma skull cloud ----
skull = ('<g filter="url(#torn)"><ellipse cx="135" cy="150" rx="95" ry="70" fill="#b8cf86"/><ellipse cx="70" cy="180" rx="45" ry="30" fill="#b8cf86"/>'
         '<ellipse cx="200" cy="178" rx="50" ry="32" fill="#b8cf86"/></g>'
         '<ellipse cx="105" cy="145" rx="18" ry="22" fill="#2f3a1a"/><ellipse cx="165" cy="145" rx="18" ry="22" fill="#2f3a1a"/>'
         '<path d="M135 165 l-8 18 h16z" fill="#2f3a1a"/><path d="M110 200 h50" stroke="#2f3a1a" stroke-width="5" stroke-dasharray="6 4"/>')
s3 = (skull + ''.join(f'<g transform="translate({x} 285) scale(1.1)" filter="url(#cut)"><use href="#doc"/><path d="M14 30 L32 -6" stroke="{INK}" stroke-width="7" stroke-linecap="round"/></g>' for x in (55, 135, 210))
      + scrap(150, 240, 96, 24, -6, CREAM) + f'<text x="160" y="258" transform="rotate(-6 150 240)" font-family="Georgia" font-weight="900" font-size="16" fill="{RED}">MIASMA</text>')
S["3a"] = s3 + banner("BAD AIR?", y=410)
S["3b"] = zoom(s1, 3.0, 92, 268)
# ---- 4: the map ----
s4 = (map_sheet(30, 190, 210, 150, bars=True, rot=-3)
      + '<g transform="translate(70 120) scale(1.1)" filter="url(#cut)"><use href="#doc"/></g>'
      + '<g filter="url(#cut)"><rect x="190" y="110" width="12" height="40" fill="#f2ead2"/><path d="M196 96 q6 8 0 14 q-6 -6 0 -14z" fill="#e8b04a"/></g>'
      + '<g filter="url(#cut)"><rect x="214" y="122" width="18" height="28" rx="3" fill="#6b8f8a"/><rect x="219" y="112" width="8" height="10" fill="#4a6662"/></g>'
      + f'<path d="M110 150 L150 230" stroke="{INK}" stroke-width="3"/><path d="M104 140 q-6 -20 10 -26 q-2 18 -10 26z" fill="#f2ead2"/>'
      + scrap(196, 158, 50, 14, 4, CREAM) + f'<text x="199" y="169" transform="rotate(4 196 158)" font-family="Georgia" font-size="7.5" font-weight="700" fill="{INK}">CHLOROFORM</text>')
S["4a"] = s4 + banner("THE MAP", y=400)
S["4b"] = zoom(map_sheet(30, 190, 210, 150, bars=True, rot=-3), 3.0, 160, 265) + tape(30, 60, -12) + tape(210, 420, 18)
# ---- 5: one pump ----
ticks = ''
for i in range(15):
    a = i * 0.42; px, py = 135 + 105 * math.cos(a), 265 + 105 * math.sin(a)
    ticks += f'<rect x="{px - 2:.0f}" y="{py - 9:.0f}" width="4" height="14" fill="{INK}" transform="rotate({a * 57.3 + 90:.0f} {px:.0f} {py:.0f})"/>'
rings = ''.join(f'<circle cx="135" cy="265" r="{r}" fill="none" stroke="{CREAM}" stroke-width="2" stroke-dasharray="4 6" opacity=".7"/>' for r in (60, 95, 130))
s5 = (rings + ticks + '<g transform="translate(135 190) scale(1.35)" filter="url(#cut)"><use href="#pump"/></g>'
      + '<path d="M181 254 q3 10 0 14 q-3 -4 0 -14z" fill="#8fc3e8"/>')
S["5a"] = s5 + banner("ONE PUMP", y=410)
S["5b"] = (zoom('<g transform="translate(135 190) scale(1.35)"><use href="#pump"/></g>', 2.4, 128, 200)
           + f'<g transform="translate(40 330) rotate(-4)" filter="url(#torn)"><rect width="190" height="46" fill="{CREAM}"/>'
           + f'<rect x="5" y="5" width="180" height="36" fill="none" stroke="{INK}" stroke-width="2"/>'
           + f'<text x="18" y="31" font-family="Georgia" font-weight="900" font-size="20" fill="{INK}">BROAD STREET</text></g>')
# ---- 6: brewery ----
s6 = (''.join(f'<g transform="translate({x} {y}) scale(1.2)" filter="url(#cut)"><use href="#barrel"/></g>' for x, y in [(40, 330), (82, 330), (61, 286), (230, 330)])
      + ''.join(f'<g transform="translate({x} 215) scale(1.05)" filter="url(#cut)"><path d="M-17 24 Q0 17 17 24 L22 78 L-22 78Z" fill="#5a3a1c"/><circle cx="0" cy="12" r="8" fill="#d8b994"/>'
                f'<rect x="-11" y="2" width="22" height="5" fill="#3b2418"/><g transform="translate(18 0) scale(.6)"><use href="#tankard"/></g></g>' for x in (120, 175))
      + '<g filter="url(#cut)"><rect x="196" y="120" width="24" height="30" fill="#cfd8d6" opacity=".9"/></g>'
      + f'<path d="M190 115 L226 155 M226 115 L190 155" stroke="{RED}" stroke-width="5"/>')
S["6a"] = s6 + banner("THE BREWERY", y=410, size=26)
S["6b"] = ('<g transform="translate(95 260) scale(3)" filter="url(#cut)"><use href="#tankard"/></g>'
           + '<g filter="url(#cut)"><rect x="170" y="215" width="60" height="90" rx="4" fill="#cfd8d6" opacity=".95"/><rect x="176" y="240" width="48" height="60" fill="#9aa58a"/></g>'
           + f'<path d="M160 205 L240 315 M240 205 L160 315" stroke="{RED}" stroke-width="9" stroke-linecap="round"/>')
# ---- 7: council, handle removed ----
s7 = ('<g filter="url(#cut)"><rect x="20" y="300" width="230" height="22" fill="#3a2a1d"/><rect x="34" y="322" width="8" height="70" fill="#3a2a1d"/><rect x="228" y="322" width="8" height="70" fill="#3a2a1d"/></g>'
      + ''.join(f'<g transform="translate({x} 232) scale(.95)" filter="url(#cut)"><use href="#doc"/></g>' for x in (55, 100, 170, 215))
      + map_sheet(110, 270, 60, 34, bars=True, circle=True, rot=3)
      + '<g transform="translate(150 90) rotate(-30)" filter="url(#cut)"><path d="M0 0 Q-34 -22 -44 -60" stroke="#2b2d31" stroke-width="9" fill="none" stroke-linecap="round"/></g>'
      + f'<path d="M160 120 q20 -14 36 -6" stroke="{CREAM}" stroke-width="2" stroke-dasharray="3 4" fill="none"/>')
S["7a"] = s7 + banner("NO HANDLE", y=410)
S["7b"] = ('<g transform="translate(110 150) scale(1.9)" filter="url(#cut)"><rect x="-10" y="0" width="20" height="92" rx="3" fill="#2b2d31"/>'
           '<rect x="-14" y="-10" width="28" height="12" rx="3" fill="#2b2d31"/><circle cx="-12" cy="18" r="4" fill="#111" stroke="#666"/><path d="M10 34 h22 v8 h-10 v6 h-12z" fill="#2b2d31"/></g>'
           + f'<g transform="translate(150 250) rotate(5)" filter="url(#torn)"><rect width="100" height="120" fill="{CREAM}"/>'
           + f'<text x="10" y="30" font-family="Georgia" font-weight="900" font-size="15" fill="{INK}">BY ORDER</text>'
           + f'<text x="10" y="54" font-family="Georgia" font-size="12" fill="{INK}">8 SEPT 1854</text>'
           + ''.join(f'<rect x="10" y="{66 + i * 9}" width="{80 - i * 9}" height="3" fill="#777"/>' for i in range(5)) + '</g>')
# ---- 8: cross-section, cesspit next to well ----
s8 = ('<rect y="150" width="270" height="330" fill="#3b2c1f"/><rect y="150" width="270" height="14" fill="#2a8a3a" opacity=".6"/>'
      '<g filter="url(#cut)"><rect x="24" y="250" width="90" height="120" fill="url(#brick)"/><rect x="36" y="262" width="66" height="96" fill="#2a2015"/></g>'
      '<g filter="url(#cut)"><rect x="170" y="200" width="44" height="200" fill="url(#brick)"/><rect x="180" y="200" width="24" height="200" fill="#1f3a52"/></g>'
      '<path d="M102 320 C130 330, 150 300, 180 330" stroke="#7a6a2a" stroke-width="4" stroke-dasharray="5 5" fill="none"/>'
      f'<path d="M20 70 H250" stroke="{CREAM}" stroke-width="1.5"/>'
      + ''.join(f'<g filter="url(#cut)"><path d="M{x} 70 l14 0 l-2 26 l-10 0z" fill="#fffbef"/></g>' for x in (50, 90, 130, 170, 210))
      + '<g filter="url(#cut)"><ellipse cx="70" cy="140" rx="40" ry="10" fill="#8a7a60"/></g>')
S["8a"] = s8 + banner("PATIENT ZERO", y=410, size=26)
S["8b"] = zoom(s8, 2.6, 140, 320)
# ---- 9: Florence, microscope ----
roofs = ''.join(f'<g filter="url(#cut)"><rect x="{x}" y="{h}" width="44" height="{480 - h}" fill="#9a4630"/><path d="M{x - 4} {h} l26 -14 l26 14z" fill="#7a3322"/></g>'
                for x, h in [(0, 150), (46, 120), (92, 165), (138, 110), (184, 140), (230, 125)])
s9 = (roofs + '<rect y="250" width="270" height="230" fill="#6b3a24"/>'
      + '<g transform="translate(120 300) scale(1.3)" filter="url(#cut)"><use href="#micro"/></g>'
      + ''.join(f'<g transform="translate({x} {y}) scale({s}) rotate({r})" filter="url(#cut)"><use href="#bact"/></g>'
                for x, y, s, r in [(150, 170, 1.1, 20), (190, 210, .9, -30), (200, 150, .8, 60), (230, 190, 1, 10)]))
S["9a"] = s9 + banner("FLORENCE, 1854", y=410, size=24)
S["9b"] = (''.join(f'<g filter="url(#cut)"><rect x="{50 + i * 3}" y="{330 - i * 16}" width="150" height="15" fill="{["#e3d3ad", "#c9b98f", "#efe6cf"][i % 3]}"/></g>' for i in range(7))
           + '<g filter="url(#cut)"><circle cx="150" cy="170" r="55" fill="#dfeee9" opacity=".85" stroke="#b98a3b" stroke-width="8"/><rect x="190" y="210" width="14" height="60" fill="#6e4f1f" transform="rotate(-40 197 240)"/></g>'
           + '<g transform="translate(132 160) scale(1.6)"><use href="#bact"/></g>')
# ---- 10: quiz, F2 vs Registrar ----
SCRUB = "#2fa39a"


def docv(x, lab):
    return (f'<g transform="translate({x} 150)" filter="url(#cut)"><path d="M-26 40 Q0 28 26 40 L32 130 L-32 130Z" fill="{SCRUB}"/>'
            f'<circle cx="0" cy="18" r="16" fill="#d8b994"/><path d="M-16 12 q16 -18 32 0" fill="{INK}"/></g>'
            f'<g transform="translate({x - 39} 292) rotate(-3)" filter="url(#torn)"><rect width="78" height="22" fill="{CREAM}"/>'
            f'<text x="39" y="16" text-anchor="middle" font-family="Helvetica" font-weight="800" font-size="13" fill="{INK}">{lab}</text></g>')


opts = ''.join(f'<g transform="translate({12 + (i % 2) * 102} {48 + (i // 2) * 26})"><rect width="96" height="21" rx="5" fill="#eef1fb" stroke="#2044D8"/>'
               f'<text x="7" y="15" font-family="-apple-system,Helvetica" font-size="10.5" font-weight="600" fill="#1d2b6b">{t}</text></g>'
               for i, t in enumerate(["A  Shigella", "B  V. cholerae", "C  E. coli O157", "D  C. difficile"]))
S["10a"] = (docv(65, "F2") + docv(205, "REGISTRAR")
            + f'<g filter="url(#cut)"><circle cx="135" cy="205" r="22" fill="{RED}"/></g><text x="135" y="213" text-anchor="middle" font-family="Georgia" font-weight="900" font-size="20" fill="{CREAM}">VS</text>'
            + '<g transform="translate(26 318)"><rect width="218" height="104" rx="8" fill="#fff"/>'
            + '<text x="12" y="22" font-family="-apple-system,Helvetica" font-weight="800" font-size="12.5" fill="#111">Profuse "rice-water" diarrhoea.</text>'
            + '<text x="12" y="38" font-family="-apple-system,Helvetica" font-weight="800" font-size="12.5" fill="#111">Organism?</text>' + opts + '</g>'
            + '<g filter="url(#cut)"><circle cx="230" cy="70" r="20" fill="#f2ead2" stroke="#2b2d31" stroke-width="4"/></g><path d="M230 70 L230 56 M230 70 L240 76" stroke="#2b2d31" stroke-width="3"/>'
            + '<g transform="translate(30 62) scale(1.2)" filter="url(#cut)"><use href="#bact"/></g>'
            + banner("YOUR TURN", y=448, size=24, rot=-2))

LIGHT = {4}
t = 0.0
cards = []
for b in doc["beats"]:
    for s in b["shots"]:
        key = f'{b["id"]}{s["id"]}'
        svg = frame(S[key], BG[b["id"]], light=b["id"] in LIGHT)
        vo = html.escape(b["narration"]) if s["id"] == "a" else ""
        cards.append(f'<figure class="card"><div class="fr">{svg}</div>'
                     f'<figcaption><span class="k">{key}</span><span class="t">{t:.1f}–{t + s["dur"]:.1f}s</span>'
                     f'<span class="mv">{s["camera_move"].replace("_", " ")}</span>'
                     f'{"<p>" + vo + "</p>" if vo else ""}</figcaption></figure>')
        t += s["dur"]

page = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>The Pump Storyboard</title><style>
:root{{--bg:#f1ece0;--fg:#1d1d24;--muted:#77705f;--card:#fffdf7;--line:#e0d7c3}}
@media (prefers-color-scheme:dark){{:root:not([data-theme=light]){{--bg:#15140f;--fg:#efe9da;--muted:#a59f8e;--card:#1f1d17;--line:#36322a}}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--fg);font:14px/1.4 -apple-system,system-ui,sans-serif}}
header{{max-width:1300px;margin:auto;padding:24px 16px 4px}}h1{{font:900 30px Georgia,serif;margin:0}}header p{{margin:4px 0 0;color:var(--muted)}}
.grid{{max-width:1300px;margin:auto;padding:16px;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px}}
.card{{margin:0;background:var(--card);border:1px solid var(--line);border-radius:10px;overflow:hidden}}
.fr svg{{display:block;width:100%;height:auto}}
figcaption{{padding:8px 10px 10px;font-size:12px}}.k{{font-weight:800;margin-right:6px}}.t{{color:var(--muted);margin-right:6px}}
.mv{{background:#2044D8;color:#fff;border-radius:4px;padding:0 5px;font-size:11px}}figcaption p{{margin:6px 0 0;color:var(--muted);font-size:12px}}
</style></head><body><header><h1>THE PUMP — London, 1854</h1>
<p>Storyboard · 9:16 · {t:.0f}s · {len(cards)} shots. Collage sketches for story &amp; framing; final art comes from the theme bake-off.</p></header>
<main class="grid">{"".join(cards)}</main></body></html>'''
open(os.path.join(P, "storyboard.html"), "w").write(page)
print("ok", len(cards))
