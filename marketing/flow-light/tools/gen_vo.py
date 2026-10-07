# Generates the voiceover clips from VO_SCRIPT-style lines with ElevenLabs. Reads ELEVENLABS_API_KEY from ./.env (never printed).
import os, json, subprocess, urllib.request, urllib.error, sys
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for line in open(os.path.join(ROOT,".env")):
    if "=" in line and not line.startswith("#"):
        k,v=line.strip().split("=",1); os.environ[k]=v
KEY=os.environ["ELEVENLABS_API_KEY"]
VOICE="oW8bn5YtBB89X2nJ0DT9"   # Verity (British, fast-paced storyteller)
MODEL="eleven_v4"
LINES=[
 (1,0.30,"Find a match."),
 (2,1.55,"No one around? Play a bot."),
 (3,4.00,"Swipe left to eliminate."),
 (4,6.90,"Swipe right to answer."),
 (5,10.15,"Now, review it."),
 (6,12.20,"Review every question."),
 (7,13.40,"Tap any question to read the explanation, and see what other students say."),
 (8,18.90,"Open its flashcard."),
 (9,21.00,"Swipe up for the answer."),
 (10,23.20,"Like it? Add it to review mode."),
 (11,25.40,"Then open review mode."),
 (12,27.30,"Swipe up to open it."),
 (13,29.20,"Rate it. Easy."),
 (14,31.00,"Jump to the textbook, straight from the question."),
 (15,34.40,"Then open another one."),
 (16,39.00,"Two textbooks, open at once."),
 (17,42.20,"Check the leaderboards."),
 (18,45.20,"Filter by your university, and see where you stand."),
 (19,49.30,"Show off your badges."),
 (20,52.70,"Make your way to Diamond."),
 (21,56.60,"MedRoyale."),
]
MODEL_OVERRIDE={21:"eleven_multilingual_v2"}   # v4 reads "MedRoyale" as "MedHoyale"; v2 says it right (chosen by Imelda)
TEMPO={6:1.15,10:1.1,11:1.1}   # v4 reads a bit slower than v2; these lines sit in short windows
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
    # 48k mono wav, trim leading silence so the start time in the script is where speech actually begins
    subprocess.run(["ffmpeg","-y","-v","error","-i",raw,"-af","silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,areverse"+(f",atempo={TEMPO[n]}" if n in TEMPO else ""),"-ar","48000","-ac","1",out],check=True)
    d=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",out]).decode())
    print(f"vo{n:02d} start {t:5.2f}s  dur {d:4.2f}s  ends {t+d:5.2f}s  | {text}")
