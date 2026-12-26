#!/usr/bin/env python3
"""astra_ozet.py isdir : Astra bolum raporlarini plan istatistigine cevirir (olcek, aci, kamera, gecis, efekt)."""
import collections as C, glob, json, statistics as st, sys
J = [json.load(open(f)) for f in sorted(glob.glob(sys.argv[1] + '/out_*.json'))]; S = [s for j in J for s in j['shots']]; D = {n: b - a for n, a, b in json.load(open(sys.argv[1] + '/shots.json'))}
o = dict(bolum=len(J), plan=len(S), toplam_plan=len(D), replik=sum(len(j['dialogue']) for j in J), muzik=sum(len(j['music']) for j in J), efekt_sesi=sum(len(j['sfx']) for j in J))
for k in ('size', 'angle', 'camera', 'transition_in'): o[k] = {a: round(100 * b / len(S), 1) for a, b in C.Counter(s[k] for s in S).most_common()}
o['olcege_gore_medyan_sn'] = {k: round(st.median(D[s['n']] for s in S if s['size'] == k and s['n'] in D), 2) for k in o['size']}
o['fx_en_sik'] = dict(C.Counter(w.lower() for s in S for w in s['fx']).most_common(25)); print(json.dumps(o, indent=1, ensure_ascii=False))
