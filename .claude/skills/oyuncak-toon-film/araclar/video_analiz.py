#!/usr/bin/env python3
"""video_analiz.py film.mp4 isdir [--bolum 16] : bir filmi olculebilir hale getirir.
Uretir: isdir/shots.json (kesmeler), sNN_P.jpg (HER planin bas+son karesi), sNN.mp3/json (Astra icin bolumler), olcum.json (kurgu, renk, kamera, ses).
Gerekli: ffmpeg, numpy, opencv-python-headless, pillow, scipy"""
import argparse, glob, json, os, re, subprocess as sp
from concurrent.futures import ProcessPoolExecutor
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
from scipy import signal
FPS = 10
def run(*c): return sp.run(c, capture_output=True, text=True)
def frame(d, t, last): return f'{d}/fr/{min(last, max(1, int(t * FPS) + 1)):06d}.jpg'
def sheet(a):
    d, g, p, ch, last = a; W, H = 400, 225; im = Image.new('RGB', (3 * (2 * W + 10), 8 * (H + 26)), '#111'); dr = ImageDraw.Draw(im); F = ImageFont.load_default(20)
    for j, (n, s, e) in enumerate(ch):
        x = (j % 3) * (2 * W + 10); y = (j // 3) * (H + 26); L = e - s
        for k, t in enumerate((s + max(.06, .12 * L), s + .85 * L)): im.paste(Image.open(frame(d, t, last)).resize((W, H)), (x + k * (W + 2), y + 24))
        dr.text((x + 4, y + 1), f'#{n}  {int(s // 60)}:{s % 60:05.2f}  ({L:.2f}s)', fill='#ff0', font=F)
    im.save(f'{d}/s{g:02d}_{p}.jpg', quality=88)
def measure(a):
    d, (n, s, e), last = a; im = cv2.imread(frame(d, (s + e) / 2, last)); L = (im[..., ::-1] / 255. @ [.2126, .7152, .0722]); S = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)[..., 1] / 255.; h, w = L.shape
    cor = np.mean([L[:h // 8, :w // 8].mean(), L[:h // 8, -w // 8:].mean(), L[-h // 8:, :w // 8].mean(), L[-h // 8:, -w // 8:].mean()]); r = dict(n=n, d=e - s, L=L.mean(), p5=np.percentile(L, 5), p95=np.percentile(L, 95), S=S.mean(), vig=cor / max(L[h // 4:3 * h // 4, w // 4:3 * w // 4].mean(), 1e-3), rgb=(im[..., ::-1].reshape(-1, 3).mean(0) / 255).tolist(), z=None)
    if e - s > .5:
        p, q = (cv2.imread(frame(d, t, last), 0) for t in (s + .1, e - .15)); o = cv2.ORB_create(600); k1, d1 = o.detectAndCompute(p, None); k2, d2 = o.detectAndCompute(q, None)
        if d1 is not None and d2 is not None and len(k1) > 30 and len(k2) > 30:
            m = cv2.BFMatcher(cv2.NORM_HAMMING, True).match(d1, d2)
            if len(m) > 25:
                M, inl = cv2.estimateAffinePartial2D(np.float32([k1[x.queryIdx].pt for x in m]), np.float32([k2[x.trainIdx].pt for x in m]), ransacReprojThreshold=3)
                if M is not None and inl.sum() > 20: r['z'] = float((np.hypot(M[0, 0], M[1, 0]) - 1) / (e - s) * 100)
    return {k: (float(v) if isinstance(v, np.floating) else v) for k, v in r.items()}
def main():
    a = argparse.ArgumentParser(); a.add_argument('video'); a.add_argument('dir'); a.add_argument('--bolum', type=int, default=0); x = a.parse_args(); d = os.path.abspath(x.dir); os.makedirs(d + '/fr', exist_ok=True)
    dur = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', x.video).stdout)
    # tek cozme gecisi: kucult -> (a) 10 fps kareler, (b) kesme skoru, (c) ses
    t = run('ffmpeg', '-hide_banner', '-v', 'error', '-y', '-skip_loop_filter', 'all', '-i', x.video, '-filter_complex', f"[0:v]scale=480:270:flags=fast_bilinear,split[a][b];[a]fps={FPS}[fr];[b]select='gt(scene,0.25)',metadata=print:file=-[cut]", '-map', '[fr]', '-q:v', '3', d + '/fr/%06d.jpg', '-map', '[cut]', '-f', 'null', '/dev/null', '-map', '0:a:0', '-ac', '2', '-ar', '44100', d + '/ses.wav').stdout
    cuts = [0.0]
    for c in map(float, re.findall(r'pts_time:([\d.]+)', t)):
        if c - cuts[-1] > .25: cuts.append(c)
    sh = [(i + 1, round(s, 2), round(e, 2)) for i, (s, e) in enumerate(zip(cuts, cuts[1:] + [dur]))]; json.dump(sh, open(d + '/shots.json', 'w')); last = len(glob.glob(d + '/fr/*.jpg')); N = x.bolum or max(1, round(dur / 138)); jobs = []
    for g in range(N):
        ch = [s for s in sh if g * dur / N <= s[1] < (g + 1) * dur / N]
        if not ch: continue
        jobs += [(d, g, p // 24, ch[p:p + 24], last) for p in range(0, len(ch), 24)]; run('ffmpeg', '-v', 'error', '-y', '-ss', str(ch[0][1]), '-t', str(ch[-1][2] - ch[0][1]), '-i', d + '/ses.wav', '-ac', '1', '-b:a', '64k', f'{d}/s{g:02d}.mp3'); json.dump(dict(start=ch[0][1], end=ch[-1][2], first=ch[0][0], last=ch[-1][0], total=N), open(f'{d}/s{g:02d}.json', 'w'))
    with ProcessPoolExecutor() as ex: list(ex.map(sheet, jobs)); m = list(ex.map(measure, [(d, s, last) for s in sh], chunksize=8))
    A = lambda k: np.array([r[k] for r in m if r[k] is not None]); D = A('d'); z = A('z'); o = dict(sure=round(dur, 1), plan=len(sh), plan_medyan=np.median(D), plan_ort=D.mean(), plan_p10_p90=np.percentile(D, [10, 90]).tolist(), parlaklik=A('L').mean(), p5=A('p5').mean(), p95=A('p95').mean(), doygunluk=A('S').mean(), vinyet=A('vig').mean(), rgb=A('rgb').mean(0).tolist(), zoom_medyan_yuzde_sn=float(np.median(z)) if len(z) else None, ileri_itis_orani=float((z > 1).mean()) if len(z) else None)
    w = np.frombuffer(sp.run(['ffmpeg', '-v', 'error', '-i', d + '/ses.wav', '-f', 'f32le', '-'], capture_output=True).stdout, 'f4').reshape(-1, 2); f, S = signal.welch(w.mean(1), 44100, nperseg=8192); B = [20, 60, 120, 250, 500, 1000, 2000, 4000, 8000, 16000]; o['bant_dB'] = {f'{p}-{q}': float(10 * np.log10(S[(f >= p) & (f < q)].sum() / S.sum() + 1e-12)) for p, q in zip(B, B[1:])}
    e = run('ffmpeg', '-hide_banner', '-i', d + '/ses.wav', '-af', 'ebur128=framelog=quiet', '-f', 'null', '-').stderr; o['LUFS'] = float(re.findall(r'I:\s+(-?[\d.]+)', e)[-1]); o['LRA'] = float(re.findall(r'LRA:\s+(-?[\d.]+)', e)[-1])
    R = lambda v: round(v, 3) if isinstance(v, float) else {k: R(u) for k, u in v.items()} if isinstance(v, dict) else [R(u) for u in v] if isinstance(v, list) else float(round(v, 3)) if isinstance(v, np.floating) else v
    json.dump(R(o), open(d + '/olcum.json', 'w'), indent=1, ensure_ascii=False); print(json.dumps(R(o), indent=1, ensure_ascii=False))
if __name__ == '__main__': main()
