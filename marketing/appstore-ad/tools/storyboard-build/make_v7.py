import re
SRC = 'ad-v6.html'; DST = 'ad-v7.html'
s = open(SRC).read()

def rep(a, b, c=1):
    global s
    assert s.count(a) == c, (s.count(a), a[:80]); s = s.replace(a, b)

# ---------------------------------------------------------------- CSS
i = s.index("  .kick { left: 0; right: 0;"); j = s.index("  #kickWrap { left: 0;")
s = s[:i] + r"""  .cap { left: 230px; top: 1280px; width: 1150px; font-family: Hanken, system-ui; font-weight: 700; font-size: 112px; line-height: 1.08; letter-spacing: -0.02em; color: rgba(255,255,255,.94); text-shadow: 0 0 50px rgba(150,190,255,.35); }
  .cap .cw { display: inline-block; white-space: nowrap; }
  .cap .cc { display: inline-block; }
""" + s[j:]
rep("  #stage { background: linear-gradient(135deg, #5f74f5 0%, #1f3fb0 24%, #193aa1 62%, #3f58e6 100%); }",
r"""  #stage { background: #0e1a64; }
  #blobs { left: 0; top: 0; width: 3840px; height: 2560px; overflow: hidden; }
  .bl { border-radius: 50%; filter: blur(150px); }
  #bl1 { left: -300px; top: -400px; width: 1900px; height: 1900px; background: #7c8cff; opacity: .7; }
  #bl2 { left: 2300px; top: 1300px; width: 2100px; height: 2100px; background: #3f58e6; opacity: .9; }
  #bl3 { left: 1300px; top: -800px; width: 1500px; height: 1500px; background: #8fd0ff; opacity: .32; }
  #bl4 { left: 200px; top: 1500px; width: 1700px; height: 1700px; background: #2a3fd0; opacity: .85; }""")
i = s.rindex("  #open { left: 1920px;"); j = s.index("  #world {", i)
s = s[:i] + r"""  #open { left: 1920px; top: 1280px; width: 3840px; text-align: center; font-weight: 700; font-size: 250px; line-height: 1.12; letter-spacing: -0.03em; white-space: nowrap; text-shadow: 0 0 70px rgba(170,205,255,.55), 0 0 160px rgba(120,150,255,.4); }
  #open .w { display: inline-block; }
  #open .blue { color: #8fd0ff; }
  #open .l2 { display: inline-block; position: relative; }
  #open i { position: absolute; left: .02em; right: .02em; bottom: .02em; height: 14px; border-radius: 7px; background: #8fd0ff; transform-origin: 0 50%; box-shadow: 0 0 40px rgba(143,208,255,.8); }
""" + s[j:]
rep("#buzz { left: 0; top: 0; width: 2200px; height: 4618px; }",
    "#buzz { left: 0; top: 0; width: 2200px; height: 4618px; transform-style: preserve-3d; }\n  #phone, #phoneBack { backface-visibility: hidden; -webkit-backface-visibility: hidden; }\n  #phoneBack { left: 0; top: 0; width: 2200px; height: 4618px; border-radius: 330px; background: linear-gradient(165deg, #1c1e2b, #0a0b11); box-shadow: inset 0 0 0 7px #2c2e3c, 0 120px 260px rgba(8,12,70,.65); transform: rotateY(180deg); }\n  #phoneBack .plate { left: 1290px; top: 150px; width: 760px; height: 780px; border-radius: 190px; background: #12131b; box-shadow: inset 0 0 0 6px #2f3140; }\n  #phoneBack .lens { width: 250px; height: 250px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #3b3e55, #090a10 70%); box-shadow: 0 0 0 16px #1f212c, inset 0 0 0 4px #4b4f68; }\n  #phoneBack .fl { left: 520px; top: 110px; width: 90px; height: 90px; border-radius: 50%; background: #d9d6c4; box-shadow: 0 0 0 10px #1f212c; }")

# ---------------------------------------------------------------- HTML
rep('<div id="glow" class="o0"></div>', '<div id="blobs"><div id="bl1" class="bl"></div><div id="bl2" class="bl"></div><div id="bl3" class="bl"></div><div id="bl4" class="bl"></div></div>\n        <div id="glow" class="o0"></div>')
rep('</div>\n            <div id="finger" class="o0"></div>',
    '<div id="phoneBack"><div class="plate"><div class="lens" style="left:80px;top:90px"></div><div class="lens" style="left:80px;top:430px"></div><div class="lens" style="left:410px;top:260px"></div><div class="fl"></div></div></div>\n            </div>\n            <div id="finger" class="o0"></div>')
i = s.index('<div id="open" class="o0">'); j = s.index('\n', i)
s = s[:i] + '<div id="open" class="o0"><span class="w">Medical</span> <span class="w">revision.</span> <span class="l2"><span class="w blue">Made</span> <span class="w blue">social.</span><i></i></span></div>' + s[j:]

# ---------------------------------------------------------------- JS blocks
i = s.index("// ---------- camera ----------"); j = s.index("// ---------- RECAP ----------")
blocks = r"""// ---------- camera, flip, captions ----------
const S = 2060 / 402;
const P = (x, y) => [70 + x * S, 70 + y * S];           // phone points -> world px
const focus = (t, x, y, sc = 1, d = .9, ease = 'expo.inOut', vx = 2620, vy = 1280) => {
  const [wx, wy] = P(x, y);
  tl.to('#world', { x: vx - wx * sc, y: vy - wy * sc, scale: sc, duration: d, ease }, t);
};
{ const [wx, wy] = P(201, 150); gsap.set('#world', { transformOrigin: '0 0', x: 2620 - wx, y: 1280 - wy, scale: 1 }); }
gsap.set('#buzz', { transformPerspective: 3200, transformOrigin: '50% 50%', rotationY: -8, rotationX: 3 });
let ry = -8;
// the phone spins to its back and comes round with the next screen (swap happens while the back faces us)
const flip = (ts, a, b) => {
  const from = ry; ry += 360;
  tl.fromTo('#buzz', { rotationY: from }, { rotationY: ry, duration: 1.0, ease: 'power2.inOut', immediateRender: false }, ts - .5);
  tl.set(a, { opacity: 0 }, ts); tl.set(b, { opacity: 1 }, ts);
};
function cap(id, text, tin, tout) {
  const k = document.createElement('div'); k.className = 'cap'; k.id = id;
  k.innerHTML = text.split(' ').map(w => '<span class="cw">' + [...w].map(c => '<span class="cc">' + c + '</span>').join('') + '</span>').join(' ');
  $('#kickWrap').appendChild(k); gsap.set(k, { yPercent: -50 });
  tl.fromTo(k.querySelectorAll('.cc'), { opacity: 0, filter: 'blur(12px)', y: 16 }, { opacity: 1, filter: 'blur(0px)', y: 0, duration: .45, ease: 'power2.out', stagger: .018 }, tin);
  tl.to(k, { opacity: 0, filter: 'blur(14px)', duration: .35, ease: 'power2.in' }, tout);
}
// soft light blobs drifting out and back (loop-safe)
[['#bl1', 900, 500], ['#bl2', -1000, -450], ['#bl3', -700, 600], ['#bl4', 1100, -500]].forEach(([id, x, y]) => {
  tl.to(id, { x, y, duration: DUR / 2, ease: 'sine.inOut' }, 0);
  tl.to(id, { x: 0, y: 0, duration: DUR / 2, ease: 'sine.inOut' }, DUR / 2);
});

// ---------- OPENING ----------
{
  const t = T.hook;
  tl.set('#open', { opacity: 1 }, t);
  document.querySelectorAll('#open .w').forEach((w, i) => tl.fromTo(w, { opacity: 0, filter: 'blur(28px)', y: 60, scale: 1.1 }, { opacity: 1, filter: 'blur(0px)', y: 0, scale: 1, duration: 1.0, ease: 'power3.out' }, t + .2 + i * .16));
  tl.fromTo('#open i', { scaleX: 0 }, { scaleX: 1, duration: .7, ease: 'power3.out' }, t + 1.2);
  tl.fromTo('#open', { scale: 1.05 }, { scale: .95, duration: 1.7, ease: 'none' }, t + .2);
  tl.to('#open', { opacity: 0, filter: 'blur(26px)', scale: 1.1, duration: .6, ease: 'power2.in' }, T.q - .65);
  glowTo(t + .1, .9, .8);
}
// ---------- PHONE: rises from the bottom, notification early, then the answers ----------
{
  const t = T.q;
  tl.fromTo('#phone', { opacity: 0 }, { opacity: 1, duration: .5 }, t - .4);
  tl.fromTo('#buzz', { y: 2900, rotationX: 32 }, { y: 0, rotationX: 3, duration: 1.4, ease: 'expo.out' }, t - .4);
  tl.fromTo('#notif', { y: -170, opacity: 0 }, { y: 0, opacity: 1, duration: .55, ease: 'back.out(1.5)' }, t + .6);
  shake(t + .72, 10, 5, '#phone');
  focus(t + .9, 201, 105, 1.15, 1.0, 'power3.out');                  // lean in on the notification
  tl.to('#notif', { y: -170, opacity: 0, duration: .35, ease: 'power2.in' }, t + 2.5);
  focus(t + 2.55, 201, 330, 1.0, .9);                                // down to the answers
  cap('c1', 'Swipe left to eliminate ←', t + 3.0, t + 4.3);
  let [fx, fy] = P(335, 313);
  fingerAt(t + 3.15, fx, fy);
  tl.to('#oA', { x: -60, duration: .35, ease: 'power2.inOut' }, t + 3.3);
  fingerMove(t + 3.3, P(170, 313)[0], fy, .35);
  fingerOff(t + 3.7);
  tl.to('#oA', { x: 0, duration: .25, ease: 'back.out(1.6)' }, t + 3.75);
  tl.fromTo('#stA', { scaleX: 0 }, { scaleX: 1, duration: .25, ease: 'power2.out' }, t + 3.8);
  tl.to('#oA', { backgroundColor: '#f8d7da', borderColor: '#e36773', duration: .25 }, t + 3.8);
  tl.fromTo('#pA', { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: .3, ease: 'back.out(3)' }, t + 3.95);
  cap('c2', 'Swipe right to answer →', t + 4.75, t + 6.0);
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
  focus(t + 5.55, 201, 150, 1.12, .8);                               // score
  tl.fromTo('#plus3', { opacity: 0, scale: 0, y: 14 }, { opacity: 1, scale: 1, y: 0, duration: .4, ease: 'back.out(3)' }, t + 5.8);
  tl.to('#plus3', { y: -24, opacity: 0, duration: .5, ease: 'sine.out' }, t + 6.25);
  focus(T.win - .95, 201, 437, .55, .55, 'power2.inOut');            // back off, the phone spins
}
// ---------- WIN ----------
{
  const t = T.win;
  flip(t, '#scrQ', '#scrWin');
  flash(t + .02, .55, .4); raysTo(t + .05, .38, .25); glowTo(t + .05, 1, .3);
  const cols = ['#ffd23f', '#ff5d8f', '#4ade80', '#ffffff', '#7dd3fc', '#ffffff'];
  for (let i = 0; i < 90; i++) {
    const c = document.createElement('div'); c.className = 'cf o0';
    const w = 30 + rnd() * 34, h = 14 + rnd() * 14;
    Object.assign(c.style, { left: '1920px', top: '900px', width: w + 'px', height: h + 'px', background: cols[i % cols.length] });
    $('#cfWrap').appendChild(c);
    const a = rnd() * Math.PI * 2, r = 700 + rnd() * 1500, ex = Math.cos(a) * r * 1.3, ey = Math.sin(a) * r * .8 - 300;
    tl.fromTo(c, { opacity: 1, x: 0, y: 0, rotation: 0 }, { x: ex, y: ey, rotation: rnd() * 720 - 360, duration: .7, ease: 'power3.out', immediateRender: false }, t + .45);
    tl.to(c, { y: ey + 900 + rnd() * 700, x: ex + (rnd() - .5) * 300, rotation: '+=' + Math.round(rnd() * 540), duration: 1.4, ease: 'power1.in' }, t + 1.15);
    tl.to(c, { opacity: 0, duration: .3 }, T.review - .8);
  }
  focus(t + .05, 201, 330, 1.0, .9, 'expo.out');
  focus(t + 1.3, 201, 420, 1.12, .8);
  raysTo(T.review - .8, 0, .5); glowTo(T.review - .8, .3, .5);
  focus(T.review - .95, 201, 437, .55, .55, 'power2.inOut');
}
// ---------- EXPLANATION ----------
{
  const t = T.review;
  flip(t, '#scrWin', '#scrExp');
  focus(t + .05, 201, 360, 1.0, .9, 'expo.out');
  cap('c3', 'Review every question', t + .35, t + 2.2);
  focus(t + 1.25, 201, 650, 1.05, .85);
  tl.fromTo('#mark', { scaleX: 0 }, { scaleX: 1, duration: .5, ease: 'power2.inOut' }, t + 1.75);
  focus(T.flash - .95, 201, 437, .55, .55, 'power2.inOut');
}
// ---------- REVIEW MODE ----------
{
  const t = T.flash;
  flip(t, '#scrExp', '#scrRev');
  focus(t + .05, 201, 290, 1.0, .9, 'expo.out');
  focus(t + .95, 201, 650, 1.05, .8);
  cap('c4', 'Rate it: Easy', t + 1.0, t + 2.2);
  let [fx, fy] = P(385, 800);
  fingerAt(t + 1.3, fx, fy);
  fingerMove(t + 1.35, P(343, 738)[0], P(343, 738)[1], .3, 'power2.out');
  fingerTap(t + 1.65);
  tl.fromTo('#easyH', { opacity: 0 }, { opacity: 1, duration: .1 }, t + 1.68);
  tl.fromTo('#easyP', { opacity: 0, scale: .3, y: 26 }, { opacity: 1, scale: 1, y: 0, duration: .4, ease: 'back.out(2.5)' }, t + 1.75);
  fingerOff(t + 1.95);
  focus(T.prof - .95, 201, 437, .55, .55, 'power2.inOut');
}
// ---------- PROFILE ----------
{
  const t = T.prof;
  flip(t, '#scrRev', '#scrProf');
  focus(t + .05, 201, 300, 1.0, .9, 'expo.out');
  cap('c5', 'Show off your badges', t + .35, t + 1.75);
  tl.fromTo('#glint2', { x: 0 }, { x: 640, duration: .7, ease: 'power2.inOut' }, t + .95);
  focus(T.recap - .75, 201, 437, .5, .75, 'power2.inOut', 2900, 1280);
}
"""
s = s[:i] + blocks + s[j:]

# ---------------------------------------------------------------- beats copy
i = s.index("const BEATS = ["); j = s.index("const DECIDE = [")
beats = r"""const BEATS = [
  { k: 'hook', name: 'Opening: Medical revision. Made social.', end: T.q,
    screen: 'Soft blue light blobs drift behind. "Medical revision. Made social." glows in the centre in Hanken, "Made social." in light blue with an underline.',
    motion: 'Each word blurs in (blur 28px to 0, rise 60px, scale 1.1 to 1, 1.0s, 0.16s apart). The line drifts slowly smaller, then blurs out as the phone rises.',
    text: '"Medical revision. Made social."',
    out: 'Line blurs and grows away; the phone climbs in from the bottom edge, tilted.' },
  { k: 'q', name: 'Phone: notification, then the answers', end: T.win,
    screen: 'One real-size iPhone on the right, tilted 8 degrees, camera on the part that matters. Captions in Hanken on the left.',
    motion: 'Phone rises (expo.out 1.4s). Notification drops in at +0.6s and the phone buzzes; camera leans in 1.15x. Pan to the answers: swipe left strikes COPD (red 16%), swipe right turns CCF green (68%). Captions type in letter by letter with a blur. Score 0 to 20.',
    text: '"Swipe left to eliminate", "Swipe right to answer"',
    out: 'Camera backs off and the phone spins to its back.' },
  { k: 'win', name: 'YOU WIN!', end: T.review,
    screen: 'The Figma result screen on the same phone.',
    motion: 'Phone spins a full turn (power2.inOut 1.0s); the screen swaps while its back faces us. Flash and confetti when it comes round.',
    text: 'none',
    out: 'Camera backs off, the phone spins again.' },
  { k: 'review', name: 'Review every question', end: T.flash,
    screen: 'Question details with the explanation sheet.',
    motion: 'Camera on the red and green answers, then down to the sheet. Yellow marker sweeps under "Congestive cardiac failure:".',
    text: '"Review every question"',
    out: 'Spin to the next screen.' },
  { k: 'flash', name: 'Review mode: rate it', end: T.prof,
    screen: 'Review mode, answer revealed.',
    motion: 'Camera on the answer list, then the rating buttons. Finger taps Easy, a dark pill pops "Back in 2.2 months".',
    text: '"Rate it: Easy"',
    out: 'Spin to the profile.' },
  { k: 'prof', name: 'Profile: badges', end: T.recap,
    screen: 'ikhsansdq profile, Weekly #15, The Conqueror banner with three Neurology badges.',
    motion: 'Camera on the banner, a white glint sweeps across the badges.',
    text: '"Show off your badges"',
    out: 'Camera backs off and slides the phone right.' },
  { k: 'recap', name: 'Recap: four features', end: T.end,
    screen: 'Phone small on the right, the four feature pills from the Figma IG post on the left.',
    motion: 'Pills slide in one by one (0.14s apart).',
    text: 'The four pills',
    out: 'Everything fades, white flash, logo.' },
  { k: 'end', name: 'Logo close → loop', end: DUR,
    screen: 'White MedRoyale logo (HD). Nothing else.',
    motion: 'Logo slams from scale 1.8 to 1 (expo.out 0.55s), ring, soft rays. Holds, then shrinks into the loop.',
    text: 'Logo only',
    out: 'Blobs only for the last 0.25s, identical to the first frame.' },
];

"""
s = s[:i] + beats + s[j:]
rep("storyboard v6 (28 Oct: one full phone, camera zooms)", "storyboard v7 (28 Oct: reference style, blur-in type, 3D phone spins, our font)")
open(DST, 'w').write(s)
print('ok', len(s))
