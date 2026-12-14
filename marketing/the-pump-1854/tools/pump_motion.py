"""Element motion for The Pump (loaded by gen_layers.py). Rigid paper only: slide, flap, pop, settle,
plus stop-motion steps on fours. Times are local to each beat's composition (shot b starts at shot a's duration).
Each beat is GSAP code that runs after the camera tweens; `$("name")` is the layer #bN-name."""

PRE = r"""const $ = (n) => "#@P" + n;
      const G = (b, a, z) => Array.from({ length: z - a + 1 }, (_, i) => $(b + (a + i))).join(",");
      let seed = @SEED; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const B = (n, v) => gsap.set($(n), v);
      const T = (n, v, t) => tl.to($(n), v, t);
      const slap = (n, t) => { B(n, { opacity: 0, scale: 1.4, rotation: 8, transformOrigin: "50% 50%" }); tl.set($(n), { opacity: 1 }, t);
        T(n, { scale: 1, rotation: 0, duration: 0.18, ease: "power4.in" }, t); T(n, { scaleY: 0.93, duration: 0.034, yoyo: true, repeat: 1, ease: "none" }, t + 0.18); };
      const pop = (n, t, d = 0.35) => { B(n, { scale: 0, transformOrigin: "50% 50%" }); T(n, { scale: 1, duration: d, ease: "back.out(2.2)" }, t); };
      const slide = (n, t, dx, dy, d = 0.5, ease = "power3.out") => { B(n, { x: dx, y: dy }); T(n, { x: 0, y: 0, duration: d, ease }, t); };
      const stamp = (n, t) => { B(n, { opacity: 0, scale: 1.5, transformOrigin: "50% 50%" }); tl.set($(n), { opacity: 1 }, t); T(n, { scale: 1, duration: 0.12, ease: "power4.in" }, t); };
      const steps = (n, t0, t1, prop, amp, every = 0.1333, origin = "50% 50%", base = 0) => { B(n, { transformOrigin: origin });
        let k = 0; for (let t = t0; t < t1 - 0.01; t += every, k++) tl.set($(n), { [prop]: base + (k % 2 ? 1 : -1) * amp * (0.6 + 0.4 * rnd()) }, t);
        tl.set($(n), { [prop]: base }, t1 - 0.001); };
      const drift = (n, t, d, v) => T(n, Object.assign({ duration: d, ease: "sine.inOut" }, v), t);
      const head = (t) => { slap("banner", t); pop("seal", t + 0.13, 0.25); };"""

LIT = [f"win{i + 1}{r}{c}L" for i in range(5) for r in range(3) for c in range(2) if (i + r + c) % 3 == 0]

MOTION = {}

MOTION[1] = """head(0.25);
      drift("fog1", 0, 6, { x: 30 }); drift("fog2", 0, 6, { x: 24 }); drift("fog3", 0, 6, { x: 34 }); drift("fog4", 0, 6, { x: 18 });
      steps("doc1", 0, 3, "y", 3); steps("doc2", 0.07, 3, "y", 3); steps("doc3", 0.13, 3, "y", 3);
      steps("snow", 0, 3, "rotation", 0.8, 0.1333, "50% 100%"); steps("lamp", 0, 3, "rotation", 0.6, 0.2, "50% 100%");
      steps("flame", 0, 3, "scaleY", 0.12, 0.1, "50% 100%", 1);
      B("snowmap", { scaleX: 0.2, transformOrigin: "0% 50%" }); T("snowmap", { scaleX: 1, duration: 0.35, ease: "back.out(1.8)" }, 1.2);
      // 1b: the map unfolds panel by panel, the red circle beats like a heart
      tl.set($("snowmap"), { scaleX: 0.34 }, 3.0);
      T("snowmap", { scaleX: 0.67, duration: 0.12, ease: "back.out(2)" }, 3.4); T("snowmap", { scaleX: 1, duration: 0.12, ease: "back.out(2)" }, 3.8);
      B("mapring", { transformOrigin: "50% 50%" }); T("mapring", { scale: 1.15, duration: 0.3, yoyo: true, repeat: 5, ease: "sine.inOut" }, 4.0);"""

MOTION[2] = """head(0.25);
      LIT.forEach((n, i) => tl.set($(n) + " rect", { attr: { fill: "#111" } }, 0.8 + 0.18 * i));
      slide("cart", 0.3, -60, 0, 1.4, "power2.out");
      B("wheel1", { rotation: -400, transformOrigin: "50% 50%" }); B("wheel2", { rotation: -400, transformOrigin: "50% 50%" });
      T("wheel1", { rotation: 0, duration: 1.4, ease: "power2.out" }, 0.3); T("wheel2", { rotation: 0, duration: 1.4, ease: "power2.out" }, 0.3);
      B("cal", { transformOrigin: "0% 0%" }); T("cal", { y: 320, rotation: 35, duration: 0.7, ease: "power2.in" }, 2.5);
      // 2b: tally strokes stamp in, three depths drift apart
      slap("days", 3.62);
      for (let i = 1; i <= 40; i++) stamp("tally" + i, 3.75 + 0.06 * (i - 1));
      drift("ledger", 3.5, 3.5, { x: -6 }); tl.to(G("tally", 1, 40), { x: -10, duration: 3.5, ease: "sine.inOut" }, 3.5); drift("days", 3.5, 3.5, { x: -16 });"""

MOTION[3] = """head(0.25);
      B("skull", { transformOrigin: "50% 50%" }); drift("skull", 0, 3.5, { scale: 1.06, x: 8 });
      for (let i = 1; i <= 3; i++) { B("arm" + i, { rotation: 70, transformOrigin: "0% 100%" }); T("arm" + i, { rotation: 0, duration: 0.45, ease: "back.out(1.6)" }, 0.6 + 0.12 * (i - 1)); }
      steps("miasma", 1.0, 3.5, "rotation", 4, 0.2, "50% 0%");
      // 3b: fog curls around the kerchief, the kerchief flutters
      drift("zfog1", 3.5, 3.5, { x: -20 }); drift("zfog2", 3.5, 3.5, { x: 18 }); drift("zfog3", 3.5, 3.5, { x: -14 }); drift("zfog4", 3.5, 3.5, { x: 12 });
      steps("zkerch2", 3.5, 7, "rotation", 6, 0.1333, "50% 0%");"""

MOTION[4] = """head(0.25);
      for (let i = 1; i <= 26; i++) { B("bar" + i, { scaleY: 0, transformOrigin: "50% 100%" }); T("bar" + i, { scaleY: 1, duration: 0.15, ease: "back.out(2)" }, 0.5 + 0.09 * (i - 1)); }
      steps("quill", 0.3, 4, "rotation", 4, 0.0667, "100% 100%"); steps("flame", 0, 4, "scaleY", 0.12, 0.1, "50% 100%", 1);
      drift("map", 0, 4, { x: -6 }); ["candle", "flame", "bottle", "chloro"].forEach((n) => drift(n, 0, 4, { x: -10 }));
      drift("snow", 0, 4, { x: -16 }); drift("quill", 0, 4, { x: -16 });
      // 4b: the bars along Broad Street stack higher in three waves
      [1.6, 2.2, 2.8].forEach((s, w) => tl.to(G("bar", 1, 26), { scaleY: s, duration: 0.3, ease: "back.out(1.6)", stagger: 0.03 }, 4.4 + 1.2 * w));
      slide("tape2", 4.15, -80, 0, 0.4); slide("tape3", 4.45, 80, 0, 0.4);"""

MOTION[5] = """head(0.25);
      for (let k = 1; k <= 3; k++) { B("ring" + k, { scale: 1.15, transformOrigin: "50% 50%" }); T("ring" + k, { scale: 1, duration: 0.8, ease: "power3.out" }, 0.2 + 0.15 * (k - 1)); }
      for (let i = 0; i < 15; i++) { const a = i * 0.42; slide("tick" + (i + 1), 0.3 + 0.04 * i, 12 * Math.cos(a), 12 * Math.sin(a), 0.5); }
      T("drop", { y: 40, duration: 0.5, ease: "power2.in" }, 2.2); tl.set($("drop"), { opacity: 0 }, 2.72);
      // 5b: BROAD STREET slaps in, the handle creaks down once
      slide("sign", 3.5, 300, 0, 0.28, "power4.in"); B("sign", { transformOrigin: "50% 50%" });
      T("sign", { scaleY: 0.93, duration: 0.034, yoyo: true, repeat: 1, ease: "none" }, 3.78);
      B("handle", { transformOrigin: "100% 100%" }); T("handle", { rotation: -22, duration: 0.35, ease: "power2.in" }, 4.4);
      T("handle", { rotation: 0, duration: 0.5, ease: "power2.out" }, 4.9);"""

MOTION[6] = """head(0.25);
      B("tank1", { transformOrigin: "0% 100%" }); B("tank2", { transformOrigin: "0% 100%" });
      T("tank1", { y: -14, rotation: 18, duration: 0.35, ease: "power2.out" }, 1.25); T("tank2", { y: -14, rotation: -12, duration: 0.35, ease: "power2.out" }, 1.3);
      T("tank1", { rotation: 26, duration: 0.06, yoyo: true, repeat: 1, ease: "none" }, 1.6);
      B("barrel4", { x: 40, rotation: 80, transformOrigin: "50% 50%" }); T("barrel4", { x: 0, rotation: 0, duration: 1.2, ease: "power2.out" }, 0.4);
      stamp("cross", 2.6);
      steps("brewer1", 0, 4, "rotation", 0.8, 0.1333, "50% 100%"); steps("brewer2", 0.07, 4, "rotation", 0.8, 0.1333, "50% 100%");
      // 6b: foam overflows the tankard, the red cross stamps the water
      [1, 2, 3].forEach((k) => pop("foam" + k, 4.5 + 0.3 * (k - 1), 0.3));
      B("drip", { scaleY: 0, transformOrigin: "50% 0%" }); T("drip", { scaleY: 1, duration: 0.8, ease: "power1.in" }, 5.2);
      stamp("xglass", 5.8);
      ["bigtank", "foam1", "foam2", "foam3", "drip"].forEach((n) => drift(n, 4, 4, { x: -14 })); drift("glass", 4, 4, { x: -8 }); drift("xglass", 4, 4, { x: -8 });"""

MOTION[7] = """head(0.25);
      B("handle", { x: -10, y: 70, rotation: -30, transformOrigin: "50% 100%" });
      T("handle", { x: 0, y: 0, rotation: 0, duration: 0.35, ease: "power2.out" }, 1.0);
      T("handle", { x: 220, y: -140, rotation: 110, duration: 0.5, ease: "power3.in" }, 1.6);
      B("swoosh", { opacity: 0 }); tl.set($("swoosh"), { opacity: 1 }, 1.55); T("swoosh", { x: 40, duration: 0.5, ease: "power3.in" }, 1.6);
      tl.set($("swoosh"), { opacity: 0 }, 2.15);
      for (let k = 1; k <= 4; k++) { B("council" + k, { transformOrigin: "50% 100%" }); T("council" + k, { rotation: 5, duration: 0.3, ease: "power2.out" }, 1.7 + 0.08 * k); }
      // 7b: BY ORDER is pasted on, its corners curl, the last drop dries up
      slap("notice", 3.6); T("notice", { skewX: 3, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut" }, 4.0);
      B("lastdrop", { transformOrigin: "50% 0%" }); T("lastdrop", { scale: 0, duration: 0.6, ease: "power2.in" }, 4.6);"""

MOTION[8] = """head(0.25);
      B("seep", { scaleX: 0, transformOrigin: "0% 50%" }); T("seep", { scaleX: 1, duration: 2.0, ease: "power1.inOut" }, 0.6);
      for (let k = 1; k <= 4; k++) steps("nappy" + k, 0.1 * k, 7, "rotation", 5, 0.2, "50% 0%");
      // 8b: dark water trickles through the cracks, the bricks drift apart
      for (let k = 1; k <= 3; k++) { B("trickle" + k, { opacity: 0 }); tl.set($("trickle" + k), { opacity: 1 }, 3.5);
        T("trickle" + k, { y: 26, duration: 0.9, ease: "power1.in", repeat: 2 }, 3.6 + 0.3 * (k - 1)); }
      drift("pit", 3.5, 3.5, { x: -6 }); drift("well", 3.5, 3.5, { x: 6 });"""

MOTION[9] = """head(0.25);
      [[150, 170], [190, 210], [200, 150], [226, 190]].forEach(([x, y], i) => { const n = "bact" + (i + 1);
        B(n, { x: 104 - x, y: 204 - y, scale: 0.3, transformOrigin: "50% 50%" });
        T(n, { x: 0, y: 0, scale: 1, duration: 0.7, ease: "power3.out" }, 0.5 + 0.35 * i);
        T(n, { x: 10, rotation: i % 2 ? -14 : 14, duration: 1.6, ease: "sine.inOut" }, 1.25 + 0.35 * i); });
      for (let k = 1; k <= 8; k++) drift("roof" + k, 0, 4, { x: 8 });
      // 9b: dust settles on the unread journals, the lens sweeps over the bacterium
      for (let k = 1; k <= 5; k++) { B("dust" + k, { y: -90, rotation: 40, transformOrigin: "50% 50%" });
        T("dust" + k, { y: 0, rotation: 0, duration: 0.8, ease: "power2.out" }, 4.3 + 0.35 * (k - 1)); }
      B("lens", { x: 50, y: -10 }); T("lens", { x: 0, y: 0, duration: 3, ease: "sine.inOut" }, 4.3);
      steps("germ", 4, 8, "rotation", 6, 0.2);"""

MOTION[10] = """head(0.25);
      B("f2", { transformOrigin: "50% 100%" }); B("reg", { transformOrigin: "50% 100%" });
      slide("f2", 0.1, -140, 0, 0.5); slide("reg", 0.1, 140, 0, 0.5); pop("lab-f2", 0.55, 0.25); pop("lab-reg", 0.6, 0.25);
      T("f2", { rotation: 4, duration: 0.4, ease: "power2.inOut" }, 1.0); T("reg", { rotation: -4, duration: 0.4, ease: "power2.inOut" }, 1.0);
      pop("vs", 0.6, 0.3); T("vs", { scale: 1.12, duration: 0.25, yoyo: true, repeat: 5, ease: "sine.inOut" }, 1.3);
      pop("germ", 0.8, 0.3); steps("germ", 1.2, 6.5, "rotation", 6, 0.2);
      pop("stopwatch", 0.4, 0.3); B("hand", { transformOrigin: "50% 100%" });
      for (let k = 1; k <= 11; k++) tl.set($("hand"), { rotation: 30 * k }, 1.0 + 0.5 * (k - 1));
      B("card", { y: 60, rotation: -2, scale: 0.96 }); T("card", { y: 0, rotation: 0, scale: 1, duration: 0.45, ease: "back.out(1.6)" }, 0.5);
      ["A", "B", "C", "D"].forEach((L, i) => { B("opt" + L, { scale: 0.6, opacity: 0 }); tl.set($("opt" + L), { opacity: 1 }, 1.2 + 0.2 * i);
        T("opt" + L, { scale: 1, duration: 0.3, ease: "back.out(2)" }, 1.2 + 0.2 * i); });"""

MOTION["end"] = """slide("paper", 0, 280, 0, 0.3);
      pop("icon", 0.2, 0.35);
      B("word", { opacity: 0, y: 30 }); tl.set($("word"), { opacity: 1 }, 0.35); T("word", { y: 0, duration: 0.3, ease: "power3.out" }, 0.35);
      B("tag", { opacity: 0, y: 30 }); tl.set($("tag"), { opacity: 1 }, 0.45); T("tag", { y: 0, duration: 0.3, ease: "power3.out" }, 0.45);
      B("badge", { opacity: 0 }); tl.set($("badge"), { opacity: 1 }, 0.55);  // store badges: shown whole, never scaled or animated
      B("play", { opacity: 0 }); tl.set($("play"), { opacity: 1 }, 0.55);"""


# Motion that keeps real seconds (runs on the beat's outer `film` timeline, not scaled by the VO retime).
# The hook must read from 0.4 s and hold until 3.5 s whatever beat 1's length is.
OUTER = {1: """gsap.set("#@Phookbox", { scale: 1.25, rotation: -3 });
      film.to("#@Phookbox", { scale: 1, rotation: 0, duration: 0.2, ease: "power4.in" }, 0);
      film.to("#@Phookbox", { scaleY: 0, duration: 0.15, ease: "power3.in" }, 3.33);"""}


def motion_js(p, n, key=None):
    body = MOTION[key if key is not None else n]
    pre = PRE.replace("@P", p).replace("@SEED", str(n * 7919 + 17))
    if "LIT" in body:
        pre += "\n      const LIT = [" + ",".join(f'"{x}"' for x in LIT) + "];"
    return pre + "\n      " + body
