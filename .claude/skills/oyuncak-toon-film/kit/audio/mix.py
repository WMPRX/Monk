#!/usr/bin/env python3
"""mix.py film/mix.json out.wav [--env film/env.json]
mix.json: {"dur":s,"vo":[{"f","t","g","rev"?}],"music":[{"f","t","end","g","from"?,"fade"?,"cut"?}],"sfx":[{"s":"boom","t","g","pan"?,"a":{}}]}
Rules baked in: voice centred & dry-ish, music ducks 7 dB under voice, hard music cuts allowed (cut:true), master -14 LUFS / -1 dBTP."""
import json, sys, subprocess, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import sfx
SR = 44100
def load(f): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').reshape(-1, 2).copy()
M = json.load(open(sys.argv[1])); n = int(M['dur'] * SR); vo, mu, fx = (np.zeros((n, 2)) for _ in range(3)); envs = {}
def put(b, x, t, g=1): i = int(t * SR); x = x[max(0, -i):]; i = max(0, i); m = min(len(x), n - i); m > 0 and b.__setitem__(slice(i, i + m), b[i:i + m] + x[:m] * g)
for v in M['vo']:
    x = load(v['f']).mean(1); x /= np.sqrt((x[np.abs(x) > .02] ** 2).mean()) / .16; h = SR // 50; e = np.sqrt((x[:len(x) // h * h].reshape(-1, h) ** 2).mean(1)); envs[v.get('id') or os.path.basename(v['f'])[:-4]] = {"rate": 50, "v": [round(float(q), 3) for q in np.clip(e / np.percentile(e, 95), 0, 1)]}
    y = sfx.reverb(x, .9, v['rev']) if v.get('rev') else x; put(vo, np.stack([y, y], 1), v['t'], v.get('g', 1))
if '--env' in sys.argv: json.dump(envs, open(sys.argv[sys.argv.index('--env') + 1], 'w'))
for m in M['music']:
    x = load(m['f'])[int(m.get('from', 0) * SR):]; x = x[:int((m['end'] - m['t']) * SR)]; k = np.ones(len(x)); f = int((.012 if m.get('cut') else m.get('fade', .5)) * SR); k[-f:] = np.linspace(1, 0, f); a = int(m.get('in', .01) * SR); k[:a] = np.linspace(0, 1, a); put(mu, x * k[:, None], m['t'], m.get('g', .3))
for s in M['sfx']:
    x = getattr(sfx, s['s'])(**s.get('a', {})); x = sfx.reverb(x, s.get('len', 1.2), s['rev']) if s.get('rev') else x; p = s.get('pan', 0); d = int(.011 * SR); w = np.stack([x * min(1, 1 - p), x * min(1, 1 + p)], 1)
    if s.get('wide'): w[:, 1] = np.concatenate([np.zeros(d), w[:-d, 1]])
    put(fx, w, s['t'], s.get('g', .5))
e = np.abs(vo).max(1); h = 441; q = np.repeat(np.array([e[i:i + h].max() for i in range(0, n, h)]), h)[:n]; g = np.zeros(n); a = 0.0
for i in range(0, n, h): tgt = 1.0 if q[i] > .03 else 0.0; a += (tgt - a) * (.45 if tgt > a else .06); g[i:i + h] = a
mu *= (10 ** (-7 * g / 20))[:, None]; mix = vo + mu + fx * (10 ** (-2 * g / 20))[:, None]; mix = np.tanh(mix * .9) / .9
os.makedirs(os.path.dirname(os.path.abspath(sys.argv[2])), exist_ok=True); tmp = sys.argv[2] + '.raw.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', tmp], input=mix.astype('<f4').tobytes(), check=True); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'highpass=f=34,bass=g=-8:f=62:w=0.7,equalizer=f=3400:t=q:w=0.8:g=2.5,treble=g=2:f=9000,loudnorm=I=-14:TP=-1:LRA=9', '-ar', '48000', sys.argv[2]], check=True); os.remove(tmp); print('wrote', sys.argv[2])
