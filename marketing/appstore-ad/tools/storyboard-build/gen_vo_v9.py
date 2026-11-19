# Generates the v9 App Store ad voiceover clips with ElevenLabs (same voice/settings as medroyale-flow-light-v4-vo).
# Reads ELEVENLABS_API_KEY from ../medroyale-flow-light-v4-vo/.env (never printed, never copied).
# Output: storyboard-appstore/v9/vo/voNN.wav (48k mono, silence trimmed) + raw mp3 in v9/vo/raw/.
# Usage: python3 gen_vo_v9.py [N ...] [--reprocess]   (--reprocess = re-run ffmpeg on saved mp3, no API call)
import os, json, subprocess, urllib.request, urllib.error, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ENV = os.path.join(os.path.dirname(ROOT), "medroyale-flow-light-v4-vo", ".env")
for line in open(ENV):
    if "=" in line and not line.startswith("#"):
        k, v = line.strip().split("=", 1); os.environ[k] = v
KEY = os.environ["ELEVENLABS_API_KEY"]
VOICE = "oW8bn5YtBB89X2nJ0DT9"   # Verity (British, fast-paced storyteller)
MODEL = "eleven_v4"
# (n, start s on the 28.5s display clock of ad-v9.html, window s, text)
# 5 Nov: line 7 -> "Win the one-v-one." only; 3.3s Flashcard beat added (slowed twice 5 Nov), line 9 -> "Rate the flashcard...", lines 9-11 moved.
# 4 Nov: swipe-left beat cut (line 4 removed, later lines moved up 1.8s); "mate" -> "friend" in lines 3, 7, 11.
LINES = [
    (1, 0.20, 2.8, "Medical revision. Made social."),   # runs over the "o" wipe on purpose
    (2, 3.00, 1.2, "Med Royale."),   # 9 Nov: NOT generated, cut from line 11 (candidates/9nov/closing_A.wav 1.76-2.58s, 12ms in / 30ms out fade) so both match
    (3, 4.40, 1.9, "Your friend just replied."),
    (5, 6.40, 1.8, "Swipe right to answer."),
    (6, 8.20, 2.5, "Right answer. Plus twenty points."),
    (7, 10.70, 3.0, "Win the one-v-one."),
    (8, 14.25, 1.8, "Review every question."),
    (9, 18.40, 2.7, "Rate the flashcard. Spaced repetition."),
    (10, 21.90, 1.7, "Show off your badges."),
    (11, 24.90, 2.8, "Revise with your friends, on Med Royale."),   # 9 Nov: "Med Royale" two words, eleven_v4, Imelda picked closing_A (stab .45 style .35) = candidates/9nov/closing_A.wav, copied to vo11.wav (not generated here); old R3 version = raw/vo11_v9h.bak.wav
]
MODEL_OVERRIDE = {}
SLICED = {2}   # built by hand from line 11, skipped here   # v4 reads "MedRoyale" as "MedHoyale"
TEMPO = {5: 1.1, 6: 1.1, 8: 1.1, 9: 1.15}
CUT_END = {7: 1.22}   # 5 Nov: cut the breath after "one-v-one" (60ms fade)   # v4 reads slower than the short beats allow (max ~1.12)
REPROCESS = "--reprocess" in sys.argv
args = [a for a in sys.argv[1:] if not a.startswith("--")]
only = set(int(a) for a in args) if args else None
OUT = os.path.join(ROOT, "storyboard-appstore/v9/vo")
os.makedirs(os.path.join(OUT, "raw"), exist_ok=True)
for n, t, win, text in LINES:
    if only and n not in only: continue
    if n in SLICED: print(f"vo{n:02d} skipped (sliced from line 11)"); continue
    body = {"text": text, "model_id": MODEL_OVERRIDE.get(n, MODEL),
            "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35, "use_speaker_boost": True, "speed": 1.0}}
    raw = os.path.join(OUT, f"raw/vo{n:02d}.mp3")
    if not REPROCESS:
        req = urllib.request.Request(f"https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_128",
                                     data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
        try: data = urllib.request.urlopen(req, timeout=60).read()
        except urllib.error.HTTPError as e: print(n, "HTTP", e.code, e.read().decode()[:160]); sys.exit(1)
        open(raw, "wb").write(data)
    out = os.path.join(OUT, f"vo{n:02d}.wav")
    af = "highpass=f=70,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.02,areverse"
    if n in TEMPO: af += f",atempo={TEMPO[n]}"
    if n in CUT_END: af += f",atrim=0:{CUT_END[n]},afade=t=out:st={CUT_END[n] - .06:.2f}:d=0.06"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", af, "-ar", "48000", "-ac", "1", out], check=True)
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", out]).decode())
    flag = "  OVER by %.2fs" % (d - win) if d > win else ""
    print(f"vo{n:02d} start {t:5.2f}s  dur {d:4.2f}s  window {win:.1f}s{flag}  | {text}")
