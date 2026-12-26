#!/usr/bin/env python3
"""voices.py lines.json outdir — ElevenLabs TTS. lines: [{"id","voice","text","speed"?}]. Skips lines that already exist (saves credits)."""
import json, os, sys, urllib.request
def tts(l, out, model="eleven_v4"):
    f = f'{out}/{l["id"]}.mp3'
    if os.path.exists(f): return f
    b = {"text": l["text"], "model_id": model, "language_code": l.get("lang", "tr"), "voice_settings": {"stability": l.get("stability", .4), "similarity_boost": .8, "speed": l.get("speed", 1.0)}}
    r = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{l["voice"]}?output_format=mp3_44100_128', json.dumps(b).encode(), {"content-type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy")})
    try: d = urllib.request.urlopen(r, timeout=90).read()
    except urllib.error.HTTPError as e: sys.exit(f'{l["id"]}: {e.code} {e.read()[:400]}')
    open(f, 'wb').write(d); return f
if __name__ == '__main__':
    os.makedirs(sys.argv[2], exist_ok=True)
    for l in json.load(open(sys.argv[1])): print(tts(l, sys.argv[2]))
