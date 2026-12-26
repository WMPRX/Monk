#!/usr/bin/env python3
"""astra_izle.py isdir ["film tanimi"] [bolum no ...] : video_analiz.py ciktisini Codex uzerinden Astra'ya izletir VE dinletir.
Codex'te ChatGPT ile giris gerekir (codex login --device-auth). Biten bolumler out_NN.json olarak onbelleklenir; kota dolarsa ayni komut kaldigi yerden devam eder."""
import json,glob,sys,os
from concurrent.futures import ThreadPoolExecutor
from astra import ask
R=os.path.abspath(sys.argv[1])+'/'; ARG=sys.argv[2:]; DESC=ARG.pop(0) if ARG and not ARG[0].isdigit() else 'film'; ALL=[int(os.path.basename(f)[1:3]) for f in sorted(glob.glob(R+'s[0-9][0-9].json'))]
S=lambda **k:{"type":"object","properties":k,"required":list(k),"additionalProperties":False}
st={"type":"string"}; A=lambda x:{"type":"array","items":x}; E=lambda *v:{"type":"string","enum":list(v)}
schema=S(
 shots=A(S(n={"type":"integer"},size=E("extreme_close_up","close_up","medium_close","medium","medium_wide","wide","extreme_wide","insert"),
   angle=E("eye","low","high","top_down","worm","dutch","pov","over_shoulder"),
   camera=E("static","push_in","pull_out","pan","tilt","track","orbit","crane","handheld_shake","whip","crash_zoom","unknown"),
   subject=st,action=st,
   transition_in=E("hard_cut","match_cut","whip_pan","flash_white","flash_black","fade","dissolve","object_wipe","impact_frame","other"),
   fx=A(st),light=st,emotion=st)),
 dialogue=A(S(t=st,speaker=st,voice=st,line=st,delivery=st)),
 music=A(S(t_start=st,t_end=st,instruments=st,mood=st,tempo=st,role=st)),
 sfx=A(S(t=st,sound=st,synced_to=st)),
 silence_and_mix=st, scene_summary=st, editing_rhythm=st, camera_language=st, lighting_color=st, character_acting=st, vfx_language=st, writing_devices=A(st), notable_style_details=A(st))
P="""You are a senior animation director reverse-engineering the STYLE of a {desc} so a team can reproduce the style with different characters and stories.
This is segment {g} (0-based) of {n}, covering {a:.2f}s-{b:.2f}s of the film. Attached: contact sheets, in order, holding EVERY shot of the segment, and the segment's full audio. Each cell pair = one shot: LEFT frame near its start, RIGHT frame near its end; the yellow label is #shot number, absolute start time (m:ss), duration. Compare left vs right to infer camera movement and acting. Audio time 0 = {a:.2f}s of the film; report all times as ABSOLUTE film time m:ss.s.
Look at every shot and listen to the entire audio. Do not use tools. Report only what you actually see or hear; use "unknown" when unsure. Give one `shots` entry for every shot #{f}-#{l}. Keep per-shot strings under 15 words. Transcribe ALL dialogue verbatim. List every distinct music cue and the significant sound effects with what picture event they sync to. In the prose fields be concrete and technical (light direction, shadow shape, colour, lens feel, blocking, pose, eye/brow/mouth shapes, cut-on-action, anticipation, holds, impact frames, whooshes, risers, silence), 80-200 words each. Write in English, dialogue in its original language."""
def run(g):
    o=f'{R}out_{g:02d}.json'
    if os.path.exists(o): return g,'cached'
    m=json.load(open(f'{R}s{g:02d}.json'))
    p=P.format(desc=DESC,n=m['total'],g=g,a=m['start'],b=m['end'],f=m['first'],l=m['last'])
    for k in range(3):
        try:
            t,u,w=ask(p,sorted(glob.glob(f'{R}s{g:02d}_*.jpg')),[f'{R}s{g:02d}.mp3'],schema,'medium',timeout=1500)
            j=json.loads(t); open(o,'w').write(json.dumps(j,ensure_ascii=False,indent=1))
            return g,len(j['shots']),m['last']-m['first']+1,len(j['dialogue']),u['totalTokens'],w
        except Exception as e:
            err=str(e)[:400]; print(g,'retry',err,flush=True)
            if 'usage limit' in err: break
    return g,'FAIL',err
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(run,[int(x) for x in ARG] or ALL): print(r,flush=True)
