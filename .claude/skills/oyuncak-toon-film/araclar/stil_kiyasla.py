#!/usr/bin/env python3
"""stil_kiyasla.py film.mp4 [isdir] : yaptigin filmi referans stilin olcumleriyle karsilastirir; sapan maddeleri isaretler."""
import json, os, subprocess as sp, sys, tempfile
H = os.path.dirname(os.path.abspath(__file__)); d = sys.argv[2] if len(sys.argv) > 2 else tempfile.mkdtemp(); r = sp.run([sys.executable, H + '/video_analiz.py', sys.argv[1], d], capture_output=True, text=True)
if r.returncode: sys.exit(r.stderr[-1500:])
M = json.load(open(d + '/olcum.json')); R = json.load(open(H + '/../referans/olcumler.json'))['hedef']; bad = 0
for k, (v, tol) in R.items():
    x = M.get(k); ok = x is not None and abs(x - v) <= tol; bad += not ok; print(f"{'OK  ' if ok else 'SAPMA'} {k:24s} film {x}  hedef {v} +/- {tol}")
print(f'{len(R) - bad}/{len(R)} madde hedefte'); [print('  bant', k, v) for k, v in M['bant_dB'].items()]
