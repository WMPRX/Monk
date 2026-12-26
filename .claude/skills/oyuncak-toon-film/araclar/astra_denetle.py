#!/usr/bin/env python3
"""astra_denetle.py film.mp4 [-r referans.jpg ...] [-o rapor.json] : Astra bitmis filmi izler + dinler, kusur listesi cikarir.
Kare sayfasi saniyede 1,6 karedir: Astra hizli hareketi goremez. Her bulguyu duzeltmeden once karede kendin dogrula."""
import argparse, json, os, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from astra import ask
a = argparse.ArgumentParser(); a.add_argument('film'); a.add_argument('-r', nargs='*', default=[]); a.add_argument('-o', default='rapor.json'); x = a.parse_args()
O = lambda **k: {"type": "object", "properties": k, "required": list(k), "additionalProperties": False}; s = {"type": "string"}; L = lambda i: {"type": "array", "items": i}
K = L(O(time=s, problem=s, severity={"type": "string", "enum": ["obvious", "minor"]}, fix=s))
sema = O(picture_defects=K, audio_defects=K, story_without_text=s, resembles_reference_character=s, top_improvements=L(s))
d = tempfile.mkdtemp(prefix='denetle_'); ff = lambda *k: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', x.film, *k], check=True)
n = int(float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', x.film])) * 1.6) + 1
ff('-vf', "fps=1.6,scale=480:-1,drawtext=text='%{pts\\:hms}':fontsize=22:fontcolor=yellow:borderw=2:x=6:y=6,tile=6x8", '-q:v', '3', d + '/k%02d.jpg'); ff('-vn', '-b:a', '96k', d + '/ses.mp3')
P = f"""You are a strict senior animation director doing a quality review of a short film. Do not use tools. Do not flatter; report only what you see or hear.
{f'The first {len(x.r)} image(s) are contact sheets of a REFERENCE film: match its STYLE only; characters and story must not be copied. ' if x.r else ''}The {'next' if x.r else 'attached'} image(s) are our film, one frame every 0.625 s ({n} frames) with yellow timecodes, left to right, top to bottom. The audio is our full soundtrack.
List picture defects with time (clipping, floating parts, blocked mouths or objects, confusing causes, unreadable contacts, wrong time of day, repeated framing between cuts) and audio defects with time (levels, unnatural voice, sounds that do not match the picture, missing physical sounds, abrupt music). Say whether the story reads without text, whether any character resembles a specific reference character ("n/a" without a reference), and give the five most valuable improvements first."""
t, u, w = ask(P, list(x.r) + sorted(os.path.join(d, f) for f in os.listdir(d) if f.endswith('.jpg')), [d + '/ses.mp3'], sema, 'medium', timeout=1500)
json.dump(json.loads(t), open(x.o, 'w'), ensure_ascii=False, indent=1); print(x.o, u)
