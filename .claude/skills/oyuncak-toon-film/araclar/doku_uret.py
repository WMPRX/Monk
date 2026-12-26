#!/usr/bin/env python3
"""doku_uret.py istekler.json cikti_klasoru : stile uygun el boyamasi doku/arka plan uretir (Codex'in yerlesik gorsel araci, ChatGPT aboneligi).
istekler.json: {"tex_mermer": "polished ivory marble ...", "bg_orman": "..."}  tex_ -> dosenebilir 1024 kare doku, bg_ -> 16:9 plaka. JPG olarak kaydedilir."""
import json,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
T="Square seamless TILEABLE texture (edges wrap perfectly), viewed perfectly flat/orthographic straight-on, even flat lighting with no cast shadows, no perspective, no vignette, no text. Hand-painted storybook anime feature style: gouache brush strokes, thin dark-brown painted contour lines between elements, warm saturated local colour with small hue shifts. Subject: "
B="Landscape 16:9 background plate, no characters, no text, no border. Hand-painted anime feature matte painting: gouache/watercolour, visible brush strokes, soft atmospheric depth, storybook warmth. Subject: "
I=json.load(open(sys.argv[1])); O=os.path.abspath(sys.argv[2])+'/'; os.makedirs(O,exist_ok=True)
def run(n):
    if os.path.exists(O+n+'.jpg'): return n,'var'
    d=O+'.t_'+n; os.makedirs(d,exist_ok=True); p=f"Use your built-in image generation tool to create exactly ONE image, then copy it to ./{n}.png and reply DONE. Do not post-process it. Image prompt: {(T if n.startswith('tex_') else B)+I[n]}"
    for k in range(2):
        r=subprocess.run(['codex','exec','--model','gpt-6.3-astra','--skip-git-repo-check','--sandbox','workspace-write','--ephemeral',p],cwd=d,stdin=subprocess.DEVNULL,capture_output=True,text=True,timeout=400)
        if os.path.exists(f'{d}/{n}.png'):
            Image.open(f'{d}/{n}.png').convert('RGB').resize((1024,1024) if n.startswith('tex_') else (1920,1080),Image.LANCZOS).save(O+n+'.jpg',quality=88); os.remove(f'{d}/{n}.png'); os.rmdir(d) if not os.listdir(d) else None; return n,'tamam'
    return n,'HATA',(r.stdout+r.stderr)[-300:]
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(run,I): print(r,flush=True)
