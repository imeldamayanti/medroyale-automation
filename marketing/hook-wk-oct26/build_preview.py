import base64, html
items = [
 dict(n="01", f="01-marvelous-liliosa_t24", tag="NIGERIA · MATCH 3", lines=["Marvelous vs Liliosa:","Match 3 <em>winner?</em>"], top=110, note="clip 0:24–0:44 · cut start frame"),
 dict(n="02", f="02-sandy-ben_t100", tag="F3 VS F3 · TIED 3-3", lines=["Tied <em>3-3.</em>","Who cracks first?"], top=130, note="clip 1:40–1:58 · covers 'Powered by MedRoyale'"),
 dict(n="03", f="03-chinyere-ajulibe_t0", tag="NIGERIA · ROUND 2", lines=["Round 2 opens:","Chinyere vs <em>Ajulibe.</em>"], top=300, note="full 47s · covers baked title 0–1.5s"),
 dict(n="04", f="04-aamir-ash-syphilis_t0", tag="F1 VS F2 · EYES", lines=["<em>Holmes-Adie</em> or","Argyll Robertson?"], top=215, note="full 11s · covers 'Can you answer this Q?' till ~4.9s"),
 dict(n="05", f="05-sandy-wood_t3", tag="QUARTER-FINALS", lines=["Quarter-finals.","Sandy vs <em>Wood.</em>"], top=190, note="clip 0:03–0:25"),
 dict(n="06", f="06-akomolafe-adarsh_t84", tag="F3 VS F3 · DOWN 4-1", lines=["Ptosis, miosis, anhidrosis.","<em>Name it.</em>"], top=130, fs=22, note="clip 1:24–1:47 · covers 'Brought to you'"),
]
cards=""
for it in items:
    b=base64.b64encode(open(f"frames/{it['f']}.png","rb").read()).decode()
    cards+=f'''<figure><div class="ph" style="background-image:url(data:image/png;base64,{b})">
<div class="hook" style="top:{it['top']//2}px"><span class="tag">{it['tag']}</span><h1 style="font-size:{it.get('fs',27)}px">{'<br>'.join(it['lines'])}</h1></div></div>
<figcaption><b>{it['n']}</b> {it['note']}</figcaption></figure>'''
open("preview.html","w").write(f'''<!doctype html><html><head><meta charset="utf-8"><title>Hook preview wk Oct 26</title>
<link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@800;900&display=swap" rel="stylesheet">
<style>
:root{{--navy:#0a1030;--blue:#2b3bcd;--amber:#ffc53d}}
body{{margin:0;padding:24px;background:#14151c;font-family:-apple-system,Inter,sans-serif;color:#ddd}}
.grid{{display:grid;grid-template-columns:repeat(3,360px);gap:24px;justify-content:center}}
figure{{margin:0}}figcaption{{font-size:13px;margin-top:8px;color:#9aa}}figcaption b{{color:var(--amber)}}
.ph{{position:relative;width:360px;height:640px;background-size:cover;border-radius:14px;overflow:hidden}}
.hook{{position:absolute;left:18px;right:18px;transform-origin:top left;box-sizing:border-box;padding:16px 18px 18px;border-radius:16px;
 background:linear-gradient(160deg,#101a4d,var(--navy));border:2px solid var(--blue);box-shadow:0 0 28px rgba(43,59,205,.65),0 8px 24px rgba(0,0,0,.45)}}
.tag{{display:inline-block;font:800 10.5px 'Hanken Grotesk',sans-serif;letter-spacing:.12em;color:var(--navy);background:var(--amber);padding:3px 8px;border-radius:99px}}
h1{{margin:9px 0 0;font:900 27px/1.08 'Hanken Grotesk',-apple-system,sans-serif;color:#fff;letter-spacing:-.01em}}
em{{font-style:normal;color:var(--amber)}}
</style></head><body><div class="grid">{cards}</div></body></html>''')
