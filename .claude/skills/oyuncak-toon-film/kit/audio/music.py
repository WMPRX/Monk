#!/usr/bin/env python3
"""music.py cues.json outdir — ElevenLabs Music, instrumental cues. cues: [{"id","ms","prompt"}]. Skips existing files."""
import json, os, sys, urllib.request
os.makedirs(sys.argv[2], exist_ok=True)
for c in json.load(open(sys.argv[1])):
    f = f'{sys.argv[2]}/{c["id"]}.mp3'
    if os.path.exists(f): print(f, 'cached'); continue
    b = {"prompt": c["prompt"], "music_length_ms": c["ms"], "force_instrumental": True}
    r = urllib.request.Request('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_128', json.dumps(b).encode(), {"content-type": "application/json", "xi-api-key": os.environ.get("ELEVENLABS_API_KEY", "proxy")})
    try: open(f, 'wb').write(urllib.request.urlopen(r, timeout=300).read()); print(f)
    except urllib.error.HTTPError as e: print(c["id"], e.code, e.read()[:400])
