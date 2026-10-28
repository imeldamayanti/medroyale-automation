import re
SRC = 'ad-v5.html'; DST = 'ad-v6.html'
s = open(SRC).read()

def cut(a, b, text=None):
    text = s if text is None else text
    i = text.index(a); j = text.index(b, i)
    return i, j

# ------------------------------------------------------------------ CSS
css_add = r"""
  /* ===== v6: 28 Oct. One real phone, camera zooms to the part that matters ===== */
  #stage { background: linear-gradient(135deg, #5f74f5 0%, #1f3fb0 24%, #193aa1 62%, #3f58e6 100%); }
  .kick { left: 170px; top: 330px; width: 3200px; font-size: 150px; line-height: 1; white-space: nowrap; }
  #stage .kick i { width: 190px; height: 18px; margin-top: 30px; }
  #open { left: 0; top: 1280px; width: 3840px; text-align: center; font-weight: 700; font-size: 250px; line-height: 1.12; letter-spacing: -0.03em; white-space: nowrap; }
  #open .wm { display: inline-block; overflow: hidden; vertical-align: top; padding: 0 .02em; }
  #open .w { display: inline-block; }
  #open .blue .w { color: #8fd0ff; }
  #open .l2 { display: inline-block; position: relative; }
  #open i { position: absolute; left: .02em; right: .02em; bottom: .02em; height: 14px; border-radius: 7px; background: #8fd0ff; transform-origin: 0 50%; }
  #world { left: 0; top: 0; width: 0; height: 0; transform-origin: 0 0; }
  #buzz { left: 0; top: 0; width: 2200px; height: 4618px; }
  #phone { left: 0; top: 0; width: 2200px; height: 4618px; border-radius: 330px; background: #101117; box-shadow: inset 0 0 0 7px #3b3d4c, 0 120px 260px rgba(8,12,70,.65); }
  #scrW { left: 70px; top: 70px; width: 2060px; height: 4478px; border-radius: 268px; overflow: hidden; background: #fff; }
  .scr { left: 0; top: 0; width: 402px; height: 874px; transform-origin: 0 0; transform: scale(5.1244); font-family: InterL, system-ui; color: #111; overflow: hidden; }
  .scr > img { left: 0; top: 0; width: 402px; height: 874px; }
  .scr .tm9 { left: 44px; top: 17px; font: 600 17px InterL; }
  .scr .bat { right: 22px; top: 21px; width: 25px; height: 12px; border-radius: 4px; background: #111; }
  .scr .sig { right: 66px; top: 21px; width: 17px; height: 12px; background: linear-gradient(90deg,#111 0 3px,transparent 3px 5px,#111 5px 8px,transparent 8px 10px,#111 10px 13px,transparent 13px 15px,#111 15px 17px); clip-path: polygon(0 100%,0 75%,17px 0,17px 100%); }
  .scr .hi { left: 134px; top: 856px; width: 134px; height: 5px; border-radius: 3px; background: #111; }
  .scr .nm3 { top: 69px; font: 500 15px InterL; white-space: nowrap; }
  .scr .sc3 { top: 92px; font: 500 12.5px InterL; color: #6c6c89; white-space: nowrap; }
  .scr .av3 { top: 71px; width: 37px; height: 37px; border-radius: 9px; overflow: hidden; }
  .scr .av3 img { position: relative; width: 100%; height: 100%; display: block; }
  .scr .bar3 { left: 16px; top: 118px; width: 370px; height: 4px; border-radius: 2px; background: #121217; }
  .scr .qr3 { top: 131px; font: 500 13px InterL; color: #6c6c89; white-space: nowrap; }
  .scr .dv3 { left: 0; top: 159px; width: 402px; height: 1px; background: #ebebef; }
  .scr .stem3 { left: 16px; top: 167px; width: 372px; font: 500 13.7px/20.3px InterL; letter-spacing: .07px; }
  .scr .stem3 p { margin: 0 0 17px; }
  .scr .op3 { left: 16px; width: 370px; height: 46px; border-radius: 11px; background: #fff; border: 1px solid #ebebef; box-sizing: border-box; font: 500 15px/44px InterL; }
  .scr .op3 .ot { position: absolute; left: 15px; top: 0; white-space: nowrap; }
  .scr .op3 .st { position: absolute; left: 0; right: 0; top: 50%; height: 1.6px; background: #111; transform-origin: 0 50%; }
  .scr .pc { right: 0px; top: 33px; width: 38px; height: 17px; border-radius: 9px; color: #fff; font: 500 11.3px/17px InterL; text-align: center; }
  .scr .plus3 { left: 160px; top: 66px; font: 700 18px InterL; color: #fff; background: #219f60; padding: 2px 15px 4px; border-radius: 20px; }
  #notifW { z-index: 5; }
  #notif { left: 8px; top: 54px; width: 386px; height: 88px; border-radius: 24px; background: #f5f6fd; box-shadow: 0 10px 30px rgba(10,12,50,.35); font-family: InterL, system-ui; }
  #notif .ic { left: 13px; top: 15px; width: 41px; height: 41px; border-radius: 10px; overflow: hidden; }
  #notif .ic img { position: relative; width: 100%; height: 100%; display: block; }
  #notif .ti { left: 66px; top: 12px; font: 600 14.3px InterL; white-space: nowrap; color: #121212; }
  #notif .nw { right: 16px; top: 13px; font: 400 12px InterL; color: #8a8aa3; }
  #notif .bd { left: 66px; top: 33px; width: 306px; font: 400 13.7px/17.3px InterL; color: #121212; }
  .island { left: 138px; top: 11px; width: 126px; height: 37px; border-radius: 20px; background: #000; z-index: 4; }
  /* explanation screen */
  .scr .bk { left: 20px; top: 76px; width: 11px; height: 11px; border-left: 2.5px solid #111; border-bottom: 2.5px solid #111; transform: rotate(45deg); }
  .scr .ttl { left: 56px; top: 70px; font: 700 21.5px Hanken, system-ui; letter-spacing: -.2px; white-space: nowrap; }
  .scr .imp { left: 287px; top: 77px; width: 62px; height: 27px; border-radius: 14px; background: #f3f3f3; font: 500 14px/27px InterL; text-align: center; border: 1px solid #ececf0; box-sizing: border-box; }
  .scr .kb { right: 22px; top: 82px; width: 4px; height: 4px; border-radius: 2px; background: #111; box-shadow: 0 8px #111, 0 16px #111; }
  .scr .op4 { left: 16px; width: 370px; height: 50px; border-radius: 12px; background: #fff; border: 1px solid #ebebef; box-sizing: border-box; font: 500 15px/48px InterL; }
  .scr .op4 span { position: absolute; left: 15px; top: 0; white-space: nowrap; }
  .scr .sheet { left: 0; top: 619px; width: 402px; height: 270px; border-radius: 26px 26px 0 0; background: #fff; box-shadow: 0 -4px 22px rgba(0,0,0,.08); }
  .scr .hd4 { left: 183px; top: 10px; width: 36px; height: 4px; border-radius: 2px; background: #c8c9d6; }
  .scr .tab4 { top: 23px; height: 39px; border-radius: 13px; border: 1.5px solid #e6e7ee; box-sizing: border-box; font: 500 14.5px/36px InterL; text-align: center; background: #fff; }
  .scr .tab4.on { background: #f3f3f5; border-color: #1a1a22; }
  .scr .ex4 { left: 16px; top: 80px; width: 372px; font: 400 15px/18.4px InterL; }
  .scr .ex4 b { font-weight: 600; }
  #mark { left: 14px; top: 76px; width: 180px; height: 22px; background: #ffd23f; opacity: .5; border-radius: 3px; transform-origin: 0 50%; }
  /* review mode extras */
  #easyH { left: 300px; top: 717px; width: 86px; height: 39px; border-radius: 11px; background: rgba(52,60,198,.14); border: 2px solid #343cc6; box-sizing: border-box; }
  #easyP { left: 150px; top: 668px; white-space: nowrap; font: 600 15px InterL; background: #15172b; color: #fff; padding: 7px 18px 9px; border-radius: 26px; box-shadow: 0 10px 30px rgba(10,12,40,.35); }
  #easyP b { color: #ffd23f; font-weight: 600; }
  #glint2 { left: -140px; top: 262px; width: 70px; height: 100px; background: linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.8), rgba(255,255,255,0)); transform: skewX(-20deg); }
  /* recap pills */
  #pills { left: 0; top: 0; width: 3840px; height: 2560px; }
  .pl4 { left: 230px; width: 1560px; height: 196px; background-image: url(../assets/figma-28oct/pills.png); background-size: 1560px auto; background-repeat: no-repeat; filter: drop-shadow(0 18px 30px rgba(8,12,70,.35)); }
"""
i = s.index("</style>")
s = s[:i] + css_add + s[i:]

# ------------------------------------------------------------------ HTML (stage inner)
i, j = cut('<div id="cam">', '<div id="flash" class="o0"></div>')
Q_OPTS = [('oA', 290.4, 'Chronic obstructive pulmonary disease'), ('oB', 343.6, 'Congestive cardiac failure'),
          ('oC', 398, 'Pulmonary fibrosis'), ('oD', 454.5, 'Pulmonary embolism'), ('oE', 507.6, 'Hepatocellular carcinoma')]
opts = ''
for oid, top, label in Q_OPTS:
    extra = '<i id="stA" class="st"></i>' if oid == 'oA' else ''
    opts += f'<div id="{oid}" class="op3" style="top:{top}px"><span class="ot">{label}{extra}</span></div>\n'
html = r'''<div id="cam">
          <div id="world">
            <div id="buzz">
              <div id="phone" class="o0">
                <div id="scrW">
                  <!-- question -->
                  <div id="scrQ" class="scr">
                    <div class="tm9">9:41</div><div class="sig"></div><div class="bat"></div>
                    <div class="av3" style="left:16px"><img src="../assets/vs/ikhsan.png" alt=""></div>
                    <div class="nm3" style="left:64px">ikhsansdq</div>
                    <div class="sc3" id="s0" style="left:64px">Score: 0</div><div class="sc3 o0" id="s1" style="left:64px">Score: 20</div>
                    <div class="av3" style="right:16px"><img src="../assets/vs/imeldaa.png" alt=""></div>
                    <div class="nm3" style="right:64px">imeldaa</div>
                    <div class="sc3" style="right:64px">Score: 0</div>
                    <div class="bar3"></div>
                    <div class="qr3" style="left:16px">Question 1 | +20 score</div><div class="qr3" style="right:16px">Time left: 30s</div>
                    <div class="dv3"></div>
                    <div class="stem3"><p>A 72-year-old woman presents with worsening breathlessness. She has a history of hypertension and haemochromatosis. She has a 30 pack-year smoking history. A chest x-ray shows upper lobe diversion.</p>Which is the most likely diagnosis?</div>
''' + opts + r'''                    <div id="pA" class="pc o0" style="background:#cc3939;left:350px;top:307px;right:auto">16%</div>
                    <div id="pB" class="pc o0" style="background:#219f60;left:350px;top:360px;right:auto">68%</div>
                    <div id="pD" class="pc o0" style="background:#555;left:340px;top:470px;right:auto">3%</div>
                    <div id="pE" class="pc o0" style="background:#555;left:340px;top:524px;right:auto">1%</div>
                    <div id="plus3" class="plus3 o0">+20</div>
                    <div class="hi"></div>
                  </div>
                  <!-- YOU WIN (Figma screen) -->
                  <div id="scrWin" class="scr o0">
                    <img src="../assets/figma-28oct/win.png" alt="">
                    <div style="left:146px;top:141px;width:150px;height:34px;background:#171d29"></div>
                    <div style="left:148px;top:140px;font:600 25px/36px Hanken,system-ui;color:#fff;letter-spacing:-.2px;white-space:nowrap">ikhsansdq</div>
                    <div style="left:138px;top:251px;width:24px;height:20px;background:#171d29"></div>
                    <div style="left:140px;top:252px;font-size:16px;line-height:18px">&#x1F1EC;&#x1F1E7;</div>
                  </div>
                  <!-- explanation -->
                  <div id="scrExp" class="scr o0">
                    <div class="tm9">9:41</div><div class="sig"></div><div class="bat"></div>
                    <div class="bk"></div><div class="ttl">Question details</div><div class="imp">Improve</div><div class="kb"></div>
                    <div class="dv3" style="top:126px"></div>
                    <div class="stem3" style="top:145px"><p style="margin-bottom:14px">A 72-year-old woman presents with worsening breathlessness. She has a history of hypertension and haemochromatosis. She has a 30 pack-year smoking history. A chest x-ray shows upper lobe diversion.</p>Which is the most likely diagnosis?</div>
                    <div class="op4" style="top:277.8px;background:#f8d7da;border-color:#e36773"><span>Chronic obstructive pulmonary disease</span></div>
                    <div class="op4" style="top:335.7px;background:#dbece5;border-color:#198754"><span>Congestive cardiac failure</span></div>
                    <div class="op4" style="top:393.6px"><span>Pulmonary fibrosis</span></div>
                    <div class="op4" style="top:451.8px"><span>Pulmonary embolism</span></div>
                    <div class="op4" style="top:509.7px"><span>Hepatocellular carcinoma</span></div>
                    <div class="sheet">
                      <div class="hd4"></div>
                      <div class="tab4 on" style="left:16px;width:118px">Explanation</div>
                      <div class="tab4" style="left:141px;width:118px">Flashcard</div>
                      <div class="tab4" style="left:267px;width:119px">&#9711; (14)</div>
                      <div id="mark"></div>
                      <div class="ex4"><b>Congestive cardiac failure:</b> upper lobe diversion on chest x-ray is a classic feature of pulmonary venous hypertension due to left-sided heart failure. The patient&rsquo;s history of hypertension and haemochromatosis both predispose to cardiomyopathy, and her breathlessness is consistent with decompensated cardiac failure.</div>
                    </div>
                    <div class="hi"></div>
                  </div>
                  <!-- review mode (Figma screen) -->
                  <div id="scrRev" class="scr o0">
                    <img src="../assets/figma-28oct/review.png" alt="">
                    <div id="easyH" class="o0"></div>
                    <div id="easyP" class="o0">Back in <b>2.2 months</b></div>
                  </div>
                  <!-- profile (Figma screen) -->
                  <div id="scrProf" class="scr o0">
                    <img src="../assets/figma-28oct/profile.png" alt="">
                    <div style="left:0;top:262px;width:402px;height:100px;overflow:hidden"><div id="glint2" style="top:0;height:100px"></div></div>
                  </div>
                  <div class="island"></div>
                  <div id="notifW" class="scr" style="overflow:visible">
                    <div id="notif" class="o0">
                      <div class="ic"><img src="../assets/figma-28oct/appicon.png" alt=""></div>
                      <div class="ti">ikhsansdq replied to your comment</div>
                      <div class="nw">now</div>
                      <div class="bd">Easy one to fall for. COPD causes pulmonary arterial hypertension, but upper lobe diversion points to the left heart.</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div id="finger" class="o0"></div>
          </div>
          <div id="pills">
            <div id="pl0" class="pl4 o0" style="top:640px;background-position:0 0"></div>
            <div id="pl1" class="pl4 o0" style="top:900px;background-position:0 -240px"></div>
            <div id="pl2" class="pl4 o0" style="top:1160px;background-position:0 -482px"></div>
            <div id="pl3" class="pl4 o0" style="top:1420px;background-position:0 -724px"></div>
          </div>
          <div id="cfWrap"></div>
          <img id="logo2" class="logo o0" src="v3/logo_hd.png" alt="">
          <div id="kickWrap"></div>
          <div id="fxWrap"></div>
        </div>
        <div id="open" class="o0"><span class="wm"><span class="w">Medical</span></span> <span class="wm"><span class="w">revision.</span></span> <span class="l2"><span class="wm blue"><span class="w">Made</span></span> <span class="wm blue"><span class="w">social.</span></span><i></i></span></div>
        '''
s = s[:i] + html + s[j:]

# ------------------------------------------------------------------ JS
pre = s[:s.index("const DUR = ")]
helpers = s[s.index("// ---------- helpers ----------"):s.index("// ---------- OPENING ----------")]
tail = s[s.index("// values that are pure functions of time"):]
tail = re.sub(r"function derived\(t\) \{.*?\n\}\n", "function derived(t) {\n  gsap.set('#rays', { rotation: t * 12 });\n}\n", tail, count=1, flags=re.S)

consts = r"""const DUR = 23.75;
// Beat start times (seconds). Every tween below is written relative to these.
const T = { hook: 0, q: 2.5, win: 9.5, review: 11.9, flash: 14.7, prof: 17.3, recap: 19.5, end: 21.7 };

const BEATS = [
  { k: 'hook', name: 'Opening: Medical revision. Made social.', end: T.q,
    screen: 'One line, 250px, centred: "Medical revision." in white, "Made social." in light blue with an underline (copy and colours from the Figma IG post).',
    motion: 'Each word slides up out of its own mask (expo.out 0.7s, 0.12s apart). The underline draws under "Made social." The whole line pushes in slowly.',
    text: '"Medical revision. Made social."',
    out: 'The line zooms THROUGH the camera (scale 8, blur) and the phone is already rising behind it.' },
  { k: 'q', name: 'Full phone: notification, then the answers', end: T.win,
    screen: 'One real-size iPhone, full height. The camera starts wide so the whole phone is visible, then zooms into the notification, then into the answer band (wrong answer red 16%, right answer green 68%), then into the score.',
    motion: 'Phone rises. A notification drops in at +0.55s and the phone buzzes. Camera push 1.75x on the notification, pan to the answers. Swipe left strikes COPD (red, 16%). Swipe right turns Congestive cardiac failure green (68%). Score 0 to 20, +20 pops.',
    text: '"Swipe left to eliminate", "Swipe right to answer"',
    out: 'Camera pulls back to the full phone, the screen swaps to the result.' },
  { k: 'win', name: 'YOU WIN!', end: T.review,
    screen: 'The Figma result screen inside the same phone. Camera on the result cards and "YOU WIN!".',
    motion: 'Flash + confetti on the swap. Camera push 1.45x then 1.75x onto "YOU WIN!".',
    text: 'none (the screen carries it)',
    out: 'Camera pulls back to the full phone.' },
  { k: 'review', name: 'Review every question', end: T.flash,
    screen: 'Question details with the explanation sheet. Camera on the wrong/right answers, then on the explanation text.',
    motion: 'Camera 1.7x on COPD red / CCF green, then 1.55x on the sheet. A yellow marker sweeps under "Congestive cardiac failure:".',
    text: '"Review every question"',
    out: 'Camera pulls back, screen swaps to review mode.' },
  { k: 'flash', name: 'Review mode: rate it', end: T.prof,
    screen: 'Review mode, answer revealed. Camera on the bullet list, then on Again / Hard / Good / Easy.',
    motion: 'Camera 1.7x on the answers, 2.0x on the rating buttons. Finger taps Easy, a dark pill pops "Back in 2.2 months".',
    text: '"Rate it: Easy"',
    out: 'Camera pulls back, screen swaps to the profile.' },
  { k: 'prof', name: 'Profile: badges', end: T.recap,
    screen: 'ikhsansdq profile, Weekly #15, The Conqueror banner with three Neurology badges. Camera on the banner.',
    motion: 'Camera 1.8x on the banner, white glint sweeps across the badges.',
    text: '"Show off your badges"',
    out: 'Camera pulls back and slides the phone to the right.' },
  { k: 'recap', name: 'Recap: four features', end: T.end,
    screen: 'Phone small on the right, the four feature pills from the Figma IG post on the left.',
    motion: 'Pills slide in one by one (0.14s apart): Real-time 1v1, UKMLA questions, Editable textbook, Pre-made flashcards.',
    text: 'The four pills',
    out: 'Everything fades, white flash, logo.' },
  { k: 'end', name: 'Logo close → loop', end: DUR,
    screen: 'White MedRoyale logo (HD) on the brand gradient. Nothing else.',
    motion: 'Logo slams from scale 1.8 to 1 (expo.out 0.55s), ring, soft rays. Holds, then shrinks into the loop.',
    text: 'Logo only',
    out: 'Plain gradient for the last 0.25s, identical to the first frame, then the headline starts again.' },
];

const DECIDE = [
  '<b>Usernames.</b> Figma uses qs2medic (notification) and ikhsansdqq (two q). This preview uses only ikhsansdq and imeldaa, including the notification and the win screen (patched on top of the Figma image).',
  '<b>Percentages</b> come from the Figma screen: COPD 16%, Congestive cardiac failure 68%, Pulmonary embolism 3%, Hepatocellular carcinoma 1%.',
  '<b>Leaderboard</b> is not in this cut: the Figma leaderboard screen shows other usernames (primealex, dan.mu21...). Say if it should come back with imeldaa / ikhsansdq.',
  '<b>University.</b> The Figma IG post says Leeds; the in-app profile and result screens say Manchester. This cut uses the in-app screens (Manchester).',
  '<b>Logo file.</b> v3/logo_hd.png is still the 1520px logo from the landing page; export an SVG of the white logo from Figma for the final.',
];

"""

blocks = r"""// ---------- camera ----------
const S = 2060 / 402;
const P = (x, y) => [70 + x * S, 70 + y * S];           // phone points -> world px
const focus = (t, x, y, sc, d = .9, ease = 'expo.inOut', vx = 1920, vy = 1440) => {
  const [wx, wy] = P(x, y);
  tl.to('#world', { x: vx - wx * sc, y: vy - wy * sc, scale: sc, duration: d, ease }, t);
};
const wide = (t, d = .6, vx = 1920) => focus(t, 201, 437, .42, d, 'power2.inOut', vx, 1280);
{ const [wx, wy] = P(201, 437); gsap.set('#world', { transformOrigin: '0 0', x: 1920 - wx * .42, y: 1280 - wy * .42, scale: .42 }); }
const swap = (t, a, b) => { tl.set(a, { opacity: 0 }, t); tl.set(b, { opacity: 1 }, t); tl.to('#cam', { filter: 'blur(7px)', duration: .18, ease: 'power1.in' }, t - .18); tl.to('#cam', { filter: 'blur(0px)', duration: .4, ease: 'power2.out' }, t); };

// ---------- OPENING ----------
{
  const t = T.hook;
  tl.set('#open', { opacity: 1 }, t);
  document.querySelectorAll('#open .w').forEach((w, i) => tl.fromTo(w, { yPercent: 118, rotation: 5 }, { yPercent: 0, rotation: 0, duration: .75, ease: 'expo.out' }, t + .15 + i * .12));
  tl.fromTo('#open i', { scaleX: 0 }, { scaleX: 1, duration: .6, ease: 'power3.out' }, t + 1.0);
  glowTo(t + .1, .8, .6);
  tl.fromTo('#open', { scale: 1 }, { scale: 1.06, duration: 1.7, ease: 'none' }, t + .3);
  tl.to('#open', { scale: 8, opacity: 0, filter: 'blur(16px)', duration: .5, ease: 'power3.in' }, T.q - .35);
}
// ---------- FULL PHONE: notification early, then the answers ----------
{
  const t = T.q;
  tl.fromTo('#phone', { opacity: 0, y: 1900 }, { opacity: 1, y: 0, duration: 1.0, ease: 'expo.out' }, t - .25);
  tl.fromTo('#notif', { y: -170, opacity: 0 }, { y: 0, opacity: 1, duration: .55, ease: 'back.out(1.5)' }, t + .55);
  shake(t + .66, 10, 5, '#buzz');
  focus(t + 1.1, 201, 92, 1.75, .9);                              // zoom on the notification
  tl.to('#notif', { y: -170, opacity: 0, duration: .35, ease: 'power2.in' }, t + 2.5);
  focus(t + 2.55, 201, 326, 1.75, .85);                           // pan down to the answers
  kicker('k1', 'Swipe left to eliminate <span class="ar">←</span>', t + 3.0, t + 4.25);
  let [fx, fy] = P(335, 313);
  fingerAt(t + 3.15, fx, fy);
  tl.to('#oA', { x: -60, duration: .35, ease: 'power2.inOut' }, t + 3.3);
  fingerMove(t + 3.3, P(170, 313)[0], fy, .35);
  fingerOff(t + 3.7);
  tl.to('#oA', { x: 0, duration: .25, ease: 'back.out(1.6)' }, t + 3.75);
  tl.fromTo('#stA', { scaleX: 0 }, { scaleX: 1, duration: .25, ease: 'power2.out' }, t + 3.8);
  tl.to('#oA', { backgroundColor: '#f8d7da', borderColor: '#e36773', duration: .25 }, t + 3.8);
  tl.fromTo('#pA', { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(3)' }, t + 3.95);
  kicker('k2', 'Swipe right to answer <span class="ar">→</span>', t + 4.35, t + 5.5);
  [fx, fy] = P(70, 367);
  fingerAt(t + 4.4, fx, fy);
  tl.to('#oB', { x: 55, duration: .35, ease: 'power2.inOut' }, t + 4.55);
  fingerMove(t + 4.55, P(230, 367)[0], fy, .35);
  fingerOff(t + 4.95);
  tl.to('#oB', { x: 0, duration: .25, ease: 'back.out(1.6)' }, t + 5.0);
  tl.to('#oB', { backgroundColor: '#dbece5', borderColor: '#198754', duration: .25 }, t + 5.0);
  tl.fromTo('#pB', { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(3)' }, t + 5.1);
  tl.fromTo(['#pD', '#pE'], { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: .25, ease: 'back.out(3)', stagger: .08 }, t + 5.35);
  tl.set('#s0', { opacity: 0 }, t + 5.1); tl.set('#s1', { opacity: 1 }, t + 5.1);
  focus(t + 5.55, 201, 108, 1.75, .8);                             // score
  tl.fromTo('#plus3', { opacity: 0, scale: 0, y: 14 }, { opacity: 1, scale: 1, y: 0, duration: .4, ease: 'back.out(3)' }, t + 5.8);
  tl.to('#plus3', { y: -24, opacity: 0, duration: .5, ease: 'sine.out' }, t + 6.25);
  wide(t + 6.4, .6);                                              // pull back to the full phone -> T.win
}
// ---------- WIN ----------
{
  const t = T.win;
  swap(t, '#scrQ', '#scrWin');
  flash(t + .02, .55, .4); raysTo(t + .05, .38, .25); glowTo(t + .05, 1, .3);
  shake(t + .12, 22, 6);
  const cols = ['#ffd23f', '#ff5d8f', '#4ade80', '#ffffff', '#7dd3fc', '#ffffff'];
  for (let i = 0; i < 90; i++) {
    const c = document.createElement('div'); c.className = 'cf o0';
    const w = 30 + rnd() * 34, h = 14 + rnd() * 14;
    Object.assign(c.style, { left: '1920px', top: '900px', width: w + 'px', height: h + 'px', background: cols[i % cols.length] });
    $('#cfWrap').appendChild(c);
    const a = rnd() * Math.PI * 2, r = 700 + rnd() * 1500, ex = Math.cos(a) * r * 1.3, ey = Math.sin(a) * r * .8 - 300;
    tl.fromTo(c, { opacity: 1, x: 0, y: 0, rotation: 0 }, { x: ex, y: ey, rotation: rnd() * 720 - 360, duration: .7, ease: 'power3.out', immediateRender: false }, t + .15);
    tl.to(c, { y: ey + 900 + rnd() * 700, x: ex + (rnd() - .5) * 300, rotation: '+=' + Math.round(rnd() * 540), duration: 1.4, ease: 'power1.in' }, t + .85);
    tl.to(c, { opacity: 0, duration: .3 }, T.review - .8);
  }
  focus(t + .1, 201, 335, 1.45, .9, 'expo.out');
  focus(t + 1.25, 201, 420, 1.75, .8);
  raysTo(T.review - .7, 0, .5); glowTo(T.review - .7, .3, .5);
  wide(T.review - .6, .6);
}
// ---------- EXPLANATION ----------
{
  const t = T.review;
  swap(t, '#scrWin', '#scrExp');
  focus(t + .1, 201, 335, 1.7, .9, 'expo.out');
  kicker('k3', 'Review every question', t + .3, t + 2.0);
  focus(t + 1.25, 201, 705, 1.55, .85);
  tl.fromTo('#mark', { scaleX: 0 }, { scaleX: 1, duration: .5, ease: 'power2.inOut' }, t + 1.75);
  wide(T.flash - .6, .6);
}
// ---------- REVIEW MODE ----------
{
  const t = T.flash;
  swap(t, '#scrExp', '#scrRev');
  focus(t + .1, 201, 292, 1.7, .9, 'expo.out');
  focus(t + .95, 201, 738, 2.0, .8);
  kicker('k4', 'Rate it: Easy', t + 1.0, t + 2.2);
  let [fx, fy] = P(385, 800);
  fingerAt(t + 1.3, fx, fy);
  fingerMove(t + 1.35, P(343, 738)[0], P(343, 738)[1], .3, 'power2.out');
  fingerTap(t + 1.65);
  tl.fromTo('#easyH', { opacity: 0 }, { opacity: 1, duration: .1 }, t + 1.68);
  tl.fromTo('#easyP', { opacity: 0, scale: .3, y: 26 }, { opacity: 1, scale: 1, y: 0, duration: .4, ease: 'back.out(2.5)' }, t + 1.75);
  fingerOff(t + 1.95);
  wide(T.prof - .6, .6);
}
// ---------- PROFILE ----------
{
  const t = T.prof;
  swap(t, '#scrRev', '#scrProf');
  focus(t + .1, 201, 311, 1.8, .9, 'expo.out');
  kicker('k5', 'Show off your badges', t + .3, t + 1.75);
  tl.fromTo('#glint2', { x: 0 }, { x: 640, duration: .7, ease: 'power2.inOut' }, t + .9);
  wide(T.recap - .75, .75, 2750);
}
// ---------- RECAP ----------
{
  const t = T.recap;
  ['#pl0', '#pl1', '#pl2', '#pl3'].forEach((id, i) => tl.fromTo(id, { opacity: 0, x: -420 }, { opacity: 1, x: 0, duration: .6, ease: 'expo.out' }, t + .25 + i * .14));
  tl.to(['#pl0', '#pl1', '#pl2', '#pl3', '#world'], { opacity: 0, duration: .3, ease: 'power2.in' }, T.end - .3);
}
// ---------- END + LOOP ----------
{
  const t = T.end;
  flash(t + .05, .9, .5);
  tl.fromTo('#logo2', { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: .55, ease: 'expo.out' }, t + .1);
  ring(t + .12, 1920, 1280, 4400, 50); raysTo(t + .1, .3, .3); glowTo(t + .1, 1, .3);
  tl.to('#logo2', { scale: 1.03, duration: .7, ease: 'sine.inOut' }, t + .65);
  tl.to('#logo2', { scale: .82, opacity: 0, duration: .4, ease: 'power2.in' }, T.end + 1.4);
  raysTo(T.end + 1.4, 0, .4); glowTo(T.end + 1.4, 0, .4);
}

"""
s = pre + consts + helpers + blocks + tail

# ------------------------------------------------------------------ page copy
def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:70]); s = s.replace(a, b)
rep("storyboard v5 (boss revisions: Made social opening, phone top half, early notification)", "storyboard v6 (28 Oct: one full phone, camera zooms)")
rep("<b>20.75s</b> loop", "<b>23.75s</b> loop"); rep("0.00 / 20.75", "0.00 / 23.75"); rep("' / 20.75'", "' / 23.75'")
for a, b in [("18.70–19.40", "21.70–22.40"), ("19.40–20.10", "22.40–23.10"), ("20.10–20.50", "23.10–23.50"), ("20.50–20.75", "23.50–23.75"), ("20.75, so the wrap", "23.75, so the wrap")]:
    rep(a, b)
open(DST, 'w').write(s)
print('written', DST, len(s))
