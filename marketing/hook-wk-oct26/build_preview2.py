import base64
# style = Imelda's own IG text: white bold, rounded solid fill, centered, 2 lines, above name labels
BLACK, TEAL, NAVY = "#000000", "#266a5b", "#1b4f8f"
items = [
 dict(n="01", f="01-marvelous-liliosa_t24", lines=["Marvelous vs Liliosa:","Match 3 winner?"], top=175, c=BLACK, mode="pill", note="clip 0:24–0:44"),
 dict(n="02", f="02-sandy-ben_t100", lines=["Tied 3-3.","Who cracks first?"], top=165, c=TEAL, mode="box", w=95, note="clip 1:40–1:58 · covers 'Powered by MedRoyale'"),
 dict(n="03", f="03-chinyere-ajulibe_t0", lines=["Round 2 opens:","Chinyere vs Ajulibe."], top=310, c=BLACK, mode="box", w=88, fs=27, note="full 47s · covers baked title 0–1.5s"),
 dict(n="04", f="04-aamir-ash-syphilis_t0", lines=["Holmes-Adie or","Argyll Robertson?"], top=212, c=NAVY, mode="box", w=94, note="full 11s · covers 'Can you answer this Q?' till ~4.9s"),
 dict(n="05", f="05-sandy-wood_t3", lines=["Quarter-finals.","Sandy vs Wood."], top=185, c=BLACK, mode="pill", note="clip 0:03–0:25"),
 dict(n="06", f="06-akomolafe-adarsh_t84", lines=["Ptosis, miosis,","anhidrosis. Name it."], top=150, c=TEAL, mode="box", w=88, fs=27, note="clip 1:24–1:47 · covers 'Brought to you'"),
]
cards = ""
for it in items:
    b = base64.b64encode(open(f"frames/{it['f']}.png", "rb").read()).decode()
    if it["mode"] == "pill":
        inner = "".join(f'<div class="pill" style="background:{it["c"]}">{l}</div>' for l in it["lines"])
        hook = f'<div class="hook" style="top:{it["top"]//2}px">{inner}</div>'
    else:
        inner = "<br>".join(it["lines"])
        hook = f'<div class="hook" style="top:{it["top"]//2}px"><div class="box" style="background:{it["c"]};width:{it.get("w",78)}%;font-size:{it.get("fs",29)}px;white-space:nowrap">{inner}</div></div>'
    cards += f'''<figure><div class="ph" style="background-image:url(data:image/png;base64,{b})">{hook}</div>
<figcaption><b>{it['n']}</b> {it['note']}</figcaption></figure>'''
open("preview2.html", "w").write(f'''<!doctype html><html><head><meta charset="utf-8"><title>Hook preview v2</title>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@600;700&display=swap" rel="stylesheet">
<style>
body{{margin:0;padding:24px;background:#14151c;font-family:-apple-system,Inter,sans-serif;color:#ddd}}
.grid{{display:grid;grid-template-columns:repeat(3,360px);gap:24px;justify-content:center}}
figure{{margin:0}}figcaption{{font-size:13px;margin-top:8px;color:#9aa}}figcaption b{{color:#ffc53d}}
.ph{{position:relative;width:360px;height:640px;background-size:cover;border-radius:14px;overflow:hidden}}
.hook{{position:absolute;left:0;right:0;text-align:center;font:700 29px/1.3 Poppins,-apple-system,sans-serif;color:#fff;letter-spacing:-.005em}}
.pill{{display:table;margin:0 auto -2px;padding:3px 17px 5px;border-radius:13px}}
.box{{display:block;margin:0 auto;box-sizing:border-box;padding:9px 14px 11px;border-radius:12px;line-height:1.3}}
</style></head><body><div class="grid">{cards}</div></body></html>''')
