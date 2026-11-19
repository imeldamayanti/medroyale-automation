# 9 Nov: "MedRoyale" spoken as two words "Med Royale", eleven_v4, more expressive settings.
# Candidates only (audio goes to Imelda first, nothing is wired into the ad yet).
# Key is read from ../medroyale-flow-light-v4-vo/.env (never printed).
# Output: storyboard-appstore/v9/vo/candidates/9nov/{beat3s,closing}_{A,B,C}.wav (+ raw mp3 in raw/)
import os, json, subprocess, urllib.request, urllib.error, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ENV = os.path.join(os.path.dirname(ROOT), "medroyale-flow-light-v4-vo", ".env")
for line in open(ENV):
    if "=" in line and not line.startswith("#"):
        k, v = line.strip().split("=", 1); os.environ[k] = v
KEY = os.environ["ELEVENLABS_API_KEY"]
VOICE = "oW8bn5YtBB89X2nJ0DT9"   # Verity, same voice as the rest of the ad
MODEL = "eleven_v4"
TEXTS = {
    "beat3s": "Med Royale.",                                   # 3s beat (display 3.00s, window 1.2s)
    "closing": "Revise with your friends, on Med Royale.",     # closing line (display 24.90s, window 2.8s)
}
# A = same settings as the approved VO, new spelling only; B/C = more expressive
SETTINGS = {
    "A": {"stability": 0.45, "style": 0.35},
    "B": {"stability": 0.30, "style": 0.55},
    "C": {"stability": 0.20, "style": 0.75},
}
OUT = os.path.join(ROOT, "storyboard-appstore/v9/vo/candidates/9nov")
os.makedirs(os.path.join(OUT, "raw"), exist_ok=True)
AF = ("highpass=f=70,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,"
      "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,areverse,"
      "loudnorm=I=-16:TP=-1.5:LRA=7")
for name, text in TEXTS.items():
    for tag, s in SETTINGS.items():
        body = {"text": text, "model_id": MODEL,
                "voice_settings": {"stability": s["stability"], "similarity_boost": 0.8, "style": s["style"],
                                   "use_speaker_boost": True, "speed": 1.0}}
        raw = os.path.join(OUT, f"raw/{name}_{tag}.mp3")
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
                                     data=json.dumps(body).encode(),
                                     headers={"xi-api-key": KEY, "Content-Type": "application/json"})
        try: data = urllib.request.urlopen(req, timeout=60).read()
        except urllib.error.HTTPError as e: print(name, tag, "HTTP", e.code, e.read().decode()[:160]); sys.exit(1)
        open(raw, "wb").write(data)
        out = os.path.join(OUT, f"{name}_{tag}.wav")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", AF, "-ar", "48000", "-ac", "1", out], check=True)
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                           "-of", "default=nw=1:nk=1", out]).decode())
        print(f"{name}_{tag}  stab {s['stability']} style {s['style']}  dur {d:.2f}s  | {text}")
