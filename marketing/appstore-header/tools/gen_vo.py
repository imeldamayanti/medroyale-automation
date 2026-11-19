# Generates the header voiceover clips (script B, chosen by Imelda 4 Nov 2026) with ElevenLabs.
# Reads ELEVENLABS_API_KEY from the v4-vo project's gitignored .env (never printed, never copied here).
import os, json, subprocess, urllib.request, urllib.error, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV=os.path.join(ROOT,"..","medroyale-flow-light-v4-vo",".env")
for line in open(ENV):
    if "=" in line and not line.startswith("#"):
        k,v=line.strip().split("=",1); os.environ[k]=v
KEY=os.environ["ELEVENLABS_API_KEY"]
VOICE="oW8bn5YtBB89X2nJ0DT9"   # Verity (British, fast-paced storyteller), same voice as the earlier MedRoyale films
MODEL="eleven_v4"
# (n, start in the film in seconds, text)
LINES=[
 (1, 0.20,"Revision, on your own?"),
 (2, 2.60,"Not anymore."),
 (3, 7.60,"Find a match."),
 (4,10.40,"Answer. Score."),
 (5,14.30,"Beat your friend."),
 (6,18.30,"MedRoyale. Medical revision, made social."),
]
MODEL_OVERRIDE={6:"eleven_multilingual_v2"}   # v4 reads "MedRoyale" as "MedHoyale"; v2 says it right (Imelda's earlier pick)
REPROCESS="--reprocess" in sys.argv   # re-run ffmpeg on the saved raw mp3 (no API call, no credits)
args=[a for a in sys.argv[1:] if not a.startswith("--")]
only=set(int(a) for a in args) if args else None
os.makedirs(os.path.join(ROOT,"assets/vo/raw"),exist_ok=True)
for n,t,text in LINES:
    if only and n not in only: continue
    body={"text":text,"model_id":MODEL_OVERRIDE.get(n,MODEL),"voice_settings":{"stability":0.45,"similarity_boost":0.8,"style":0.35,"use_speaker_boost":True,"speed":1.0}}
    req=urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",data=json.dumps(body).encode(),headers={"xi-api-key":KEY,"Content-Type":"application/json"})
    raw=os.path.join(ROOT,f"assets/vo/raw/vo{n:02d}.mp3")
    if not REPROCESS:
        try: data=urllib.request.urlopen(req,timeout=60).read()
        except urllib.error.HTTPError as e: print(n,"HTTP",e.code,e.read().decode()[:160]); sys.exit(1)
        open(raw,"wb").write(data)
    out=os.path.join(ROOT,f"assets/vo/vo{n:02d}.wav")
    # 48k mono wav, trim leading/trailing silence so the start time above is where speech actually begins
    subprocess.run(["ffmpeg","-y","-v","error","-i",raw,"-af","silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,areverse","-ar","48000","-ac","1",out],check=True)
    d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",out]).decode())
    print(f"vo{n:02d} start {t:5.2f}s  dur {d:4.2f}s  ends {t+d:5.2f}s  | {text}")
