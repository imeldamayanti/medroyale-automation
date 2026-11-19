# Generates the VO clips listed in ../script.json with ElevenLabs. Reads ELEVENLABS_API_KEY from ../.env (never printed).
# Usage: python3 tools/gen_vo.py --dry-run        estimate each line against its max_dur, no API call
#        python3 tools/gen_vo.py [N ...]          generate all lines, or only lines N
#        python3 tools/gen_vo.py --reprocess [N]  re-run ffmpeg on the saved raw mp3 (no API call, no credits)
import os, json, subprocess, urllib.request, urllib.error, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT=json.load(open(os.path.join(ROOT,"script.json")))
VO_DIR=os.path.join(ROOT,"project","assets","vo")
WPS=2.7   # words per second Verity read at in the MedRoyale video
DRY="--dry-run" in sys.argv
REPROCESS="--reprocess" in sys.argv
args=[a for a in sys.argv[1:] if not a.startswith("--")]
only=set(int(a) for a in args) if args else None
lines=[l for l in SCRIPT["vo"] if not only or l["n"] in only]

if DRY:
    for l in lines:
        est=len(l["text"].split())/WPS/l.get("tempo",1.0)
        flag="ok" if est<=l["max_dur"] else "LIKELY TOO LONG"
        print(f"vo{l['n']:02d} est {est:4.2f}s  max {l['max_dur']:4.2f}s  {flag:15} | {l['text']}")
    sys.exit(0)

for line in open(os.path.join(ROOT,".env")):
    if "=" in line and not line.startswith("#"):
        k,v=line.strip().split("=",1)
        if v: os.environ[k]=v
KEY=os.environ["ELEVENLABS_API_KEY"]
voice=SCRIPT["voice"]
VOICE=os.environ.get("ELEVENLABS_VOICE_ID") or voice["voice_id"]
os.makedirs(os.path.join(VO_DIR,"raw"),exist_ok=True)

for l in lines:
    n=l["n"]
    raw=os.path.join(VO_DIR,f"raw/vo{n:02d}.mp3")
    if not REPROCESS:
        body={"text":l.get("tts_text") or l["text"],"model_id":l.get("model") or voice["model"],"voice_settings":voice["settings"]}
        req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",data=json.dumps(body).encode(),headers={"xi-api-key":KEY,"Content-Type":"application/json"})
        try: data=urllib.request.urlopen(req,timeout=60).read()
        except urllib.error.HTTPError as e: print(n,"HTTP",e.code,e.read().decode()[:160]); sys.exit(1)
        open(raw,"wb").write(data)
    out=os.path.join(VO_DIR,f"vo{n:02d}.wav")
    # 48k mono wav, trim leading/trailing silence so "start" is where speech actually begins
    af="silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,areverse"
    # soft_end: keep 120ms of decay (to -60dB) and fade the last 80ms — for clips whose raw mp3 stops mid-sound (vo21 turbo_v2 take)
    if l.get("soft_end"): af="silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.12,afade=t=in:d=0.08,areverse"
    # trim_end: cut a trailing filler sound (e.g. the "ah" eleven_v4 adds after "science royale") with a 50ms fade
    if l.get("trim_end"): te=l["trim_end"]; af+=f",atrim=end={te},afade=t=out:st={te-0.05:.3f}:d=0.05"
    if l.get("tempo"): af+=f",atempo={l['tempo']}"
    subprocess.run(["ffmpeg","-y","-v","error","-i",raw,"-af",af,"-ar","48000","-ac","1",out],check=True)
    d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",out]).decode())
    flag="ok" if d<=l["max_dur"] else f"TOO LONG by {d-l['max_dur']:.2f}s (shorten text or raise tempo, max 1.15)"
    print(f"vo{n:02d} dur {d:4.2f}s  max {l['max_dur']:4.2f}s  {flag} | {l['text']}")
    # paste into project/index.html in place of the old tag
    print(f'  <audio id="vo{n:02d}" src="assets/vo/vo{n:02d}.wav" data-start="{l["start"]:.2f}" data-duration="{d:.2f}" data-track-index="30" data-volume="1"></audio>')
